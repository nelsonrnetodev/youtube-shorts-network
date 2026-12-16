"""The policy QA gate: every check that can be automated before a human signs off.

Checks 1-9 implement the originality checklist in
docs/monetization-policies/02-originality-and-content-policies.md (section 5).
Checks S1-S7 are Shorts/platform rules (duration, metadata limits, disclosures).

A video can only move to `approved` when the LATEST run passed every blocking check
AND a named person signs off (core.pipeline.flow.approve). Nothing here publishes.
"""
from __future__ import annotations

import json
import re
import sqlite3
from dataclasses import asdict, dataclass
from pathlib import Path

import yaml

from core.channels.channel_config import ROOT, load
from core.pipeline.scripts import Script, jaccard, parse, shingles, wpm_for

NETWORK = ROOT / "network" / "network.yaml"

GORE = re.compile(r"\b(gore|gory|dismember\w*|decapitat\w*|disembowel\w*|mutilat\w*|entrails|eviscerat\w*)\b", re.I)
PROFANITY = re.compile(r"\b(fuck\w*|shit\w*|cunt\w*|motherfuck\w*|bitch\w*)\b", re.I)
URL = re.compile(r"^https?://\S+$")
SHORTS_MAX_S = 180
CLAIMED_MUSIC_MAX_S = 60   # Shorts over 1 minute with Content ID-claimed content are blocked


@dataclass
class Check:
    id: str
    label: str
    ok: bool
    blocking: bool = True
    detail: str = ""


def media_seconds(path) -> float | None:
    """Real duration of a rendered file (ffprobe); None when ffprobe is unavailable."""
    import subprocess
    try:
        out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                             capture_output=True, text=True, timeout=60)
        return float(out.stdout.strip())
    except (OSError, ValueError, subprocess.SubprocessError):
        return None


def narration_record(render_path: str) -> dict | None:
    """The sidecar produce writes next to a narrated render: renders/<ch>/<slug>.narration.json."""
    import json
    p = (ROOT / render_path).with_suffix(".narration.json")
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def qa_settings() -> dict:
    net = yaml.safe_load(NETWORK.read_text(encoding="utf-8"))
    return {"similarity_threshold": 0.25, "similarity_window": 30, **(net.get("qa") or {})}


def _bool_declared(meta: dict, key: str) -> bool:
    return isinstance(meta.get(key), bool)


def check_script(s: Script, cfg: dict, *, recent_scripts: list[str] | None = None,
                 assets: dict[str, sqlite3.Row] | None = None, render_path: str | None = None,
                 require_render: bool = True, settings: dict | None = None) -> list[Check]:
    m, out = s.meta, []
    st = settings or qa_settings()
    assets = assets or {}
    fiction_channel = "fiction" in str(cfg.get("story_engine", {}).get("truth", "")).lower() and "nonfiction" not in str(cfg.get("story_engine", {}).get("truth", "")).lower()

    # --- originality checklist (doc 02 §5) -----------------------------------------
    insight = str(m.get("unique_insight") or "").strip()
    out.append(Check("1", "Unique thesis or reveal", len(insight.split()) >= 6,
                     detail=insight[:80] or "unique_insight missing or under 6 words"))
    out.append(Check("2", "Original script (not read from a site, Reddit or the news)", m.get("original") is True,
                     detail="" if m.get("original") is True else "set original: true only if we wrote it"))
    listed = list(m.get("assets") or [])
    missing = [a for a in listed if a not in assets]
    unlicensed = [a for a in listed if a in assets and not (assets[a]["license"] or "").strip()]
    out.append(Check("3", "Every asset registered with a licence", bool(listed) and not missing and not unlicensed,
                     detail=("no assets listed" if not listed else
                             f"not registered: {missing}" if missing else
                             f"no licence: {unlicensed}" if unlicensed else f"{len(listed)} assets")))
    mine = shingles(s.narration)
    worst, worst_path = 0.0, ""
    for other_path, other_text in (recent_scripts or [])[-st["similarity_window"]:]:
        sim = jaccard(mine, shingles(other_text))
        if sim > worst:
            worst, worst_path = sim, other_path
    out.append(Check("4", f"Similarity to the channel's last {st['similarity_window']} scripts below {st['similarity_threshold']}",
                     worst < st["similarity_threshold"], detail=f"max {worst:.2f}" + (f" vs {worst_path}" if worst_path else "")))
    out.append(Check("5", "Realistic synthetic media declared (true/false)", _bool_declared(m, "synthetic_media"),
                     detail=f"synthetic_media: {m.get('synthetic_media')!r}"))
    out.append(Check("6", "No AI persona giving health, finance, legal or political advice", m.get("sensitive_advice") is False,
                     detail=f"sensitive_advice: {m.get('sensitive_advice')!r}"))
    text = f"{m.get('title', '')} {s.narration}"
    bad = sorted({w.lower() for w in GORE.findall(text) + PROFANITY.findall(text)})
    out.append(Check("7", "No gore or profanity", not bad, detail=", ".join(bad)))
    srcs = [x for x in (m.get("sources") or []) if URL.match(str(x))]
    needs_sources = not fiction_channel
    out.append(Check("8", "Factual sources listed", (not needs_sources) or bool(srcs),
                     detail=f"{len(srcs)} source URLs" if needs_sources else "fiction channel: not required"))
    dur, dur_src = s.duration(wpm_for(cfg)), "estimate"
    if render_path and (ROOT / render_path).exists():
        real = media_seconds(ROOT / render_path)
        if real:
            dur, dur_src = real, "render"
    music = [a for a in listed if a in assets and assets[a]["kind"] == "music"]
    claimed = [a for a in music if assets[a]["content_id_claim"]]
    out.append(Check("9", "Music licensed; no Content ID-claimed track in a Short over 60 s",
                     not (claimed and dur > CLAIMED_MUSIC_MAX_S),
                     detail=f"claimed: {claimed}" if claimed else f"{len(music)} music assets"))

    # --- Shorts and platform rules ---------------------------------------------------
    out.append(Check("S1", f"Duration within the Shorts limit ({SHORTS_MAX_S} s)", 0 < dur <= SHORTS_MAX_S,
                     detail=f"{dur:.0f} s ({dur_src}, {s.words} words)"))
    fmt = next((f for f in cfg["formats"] if f["id"] == m.get("format")), None)
    hook_ok = m.get("hook") in {h["id"] for h in cfg["hooks"]}
    out.append(Check("S2", "Format and hook exist in the channel config", bool(fmt) and hook_ok,
                     detail=f"format={m.get('format')!r} hook={m.get('hook')!r}"))
    title = str(m.get("title") or "")
    desc = str(m.get("description") or "")
    tags = [str(t) for t in (m.get("tags") or [])]
    meta_ok = 0 < len(title) <= 100 and "<" not in title and ">" not in title and len(desc) <= 5000 and sum(len(t) for t in tags) <= 500
    out.append(Check("S3", "Title 1-100 chars, description <= 5000, tags <= 500 chars", meta_ok,
                     detail=f"title {len(title)}, description {len(desc)}, tags {sum(len(t) for t in tags)}"))
    non_ascii = sum(1 for ch in title + s.narration if ord(ch) > 127 and ch.isalpha())
    out.append(Check("S4", "Published content in English", non_ascii <= 3,
                     detail=f"{non_ascii} non-ASCII letters"))
    from core.youtube.publish import has_link   # owner rule 2026-12-16: links hold or restrict a Short
    linked = [k for k, v in (("title", title), ("description", desc), ("tags", " ".join(tags))) if has_link(v)]
    out.append(Check("S10", "No links in title, description or tags (sources cited by name)", not linked,
                     detail=f"link in {', '.join(linked)}" if linked else "no links"))
    out.append(Check("S5", "Paid product placement declared (true/false)", _bool_declared(m, "paid_product_placement"),
                     detail=f"paid_product_placement: {m.get('paid_product_placement')!r}"))
    claims_true = re.search(r"\btrue story\b|\bbased on real events\b", f"{title} {desc}", re.I)
    fiction_ok = (m.get("fiction") is True and not claims_true) if fiction_channel else (m.get("fiction") is not True)
    out.append(Check("S6", "Fiction labelled as fiction; nonfiction not marked fiction", fiction_ok,
                     detail=f"channel {'fiction' if fiction_channel else 'nonfiction'}, fiction: {m.get('fiction')!r}"))
    if require_render:
        exists = bool(render_path) and (ROOT / render_path).exists()
        out.append(Check("S7", "Rendered video file present", exists, detail=render_path or "no render_path"))
        prov = narration_record(render_path) if exists else None
        out.append(Check("S8", "Narration source recorded (AI voice model or recorded file)", bool(prov and prov.get("source")),
                         detail=(prov or {}).get("source", "no <render>.narration.json: render with produce --tts or --audio")))
        engine = (prov or {}).get("engine", "")
        out.append(Check("S9", "Rendered with the network engine (OpenMotion native / HyperFrames, P-24)",
                         engine.startswith("OpenMotion"), detail=engine or "engine not recorded: re-render with produce"))
    if fmt:
        rng = [int(x) for x in re.findall(r"\d+", fmt["duration"])][:2]
        if len(rng) == 2 and not (rng[0] * 0.8 <= dur <= rng[1] * 1.2):
            out.append(Check("W1", f"Length close to the format range ({fmt['duration']})", False, blocking=False,
                             detail=f"{dur:.0f} s"))
    return out


def run(con: sqlite3.Connection, video_id: int, require_render: bool = True) -> tuple[bool, list[Check]]:
    v = con.execute("SELECT * FROM videos WHERE id=?", (video_id,)).fetchone()
    if not v:
        raise KeyError(f"video {video_id} not found")
    s = parse(ROOT / v["script_path"])
    cfg = load(ROOT / "channels" / v["channel_id"])
    recent = [(r["script_path"], parse(ROOT / r["script_path"]).narration)
              for r in con.execute("SELECT script_path FROM videos WHERE channel_id=? AND id<>? AND status<>'rejected' ORDER BY id",
                                   (v["channel_id"], video_id))
              if (ROOT / r["script_path"]).exists()]
    assets = {r["path"]: r for r in con.execute("SELECT * FROM assets WHERE channel_id IS NULL OR channel_id=?", (v["channel_id"],))}
    checks = check_script(s, cfg, recent_scripts=recent, assets=assets, render_path=v["render_path"], require_render=require_render)
    passed = all(c.ok for c in checks if c.blocking)
    con.execute("INSERT INTO qa_runs(video_id, passed, results) VALUES (?,?,?)",
                (video_id, int(passed), json.dumps([asdict(c) for c in checks])))
    if v["status"] in ("scripted", "produced", "qa_failed", "qa_passed"):
        new = "qa_passed" if passed else "qa_failed"
        if require_render or not passed:
            con.execute("UPDATE videos SET status=?, updated_at=datetime('now') WHERE id=?", (new, video_id))
    con.commit()
    return passed, checks


def report(checks: list[Check]) -> str:
    lines = []
    for c in checks:
        mark = "PASS" if c.ok else ("FAIL" if c.blocking else "WARN")
        lines.append(f"[{mark}] {c.id:>2} {c.label}" + (f" — {c.detail}" if c.detail else ""))
    return "\n".join(lines)


def latest(con: sqlite3.Connection, video_id: int) -> sqlite3.Row | None:
    return con.execute("SELECT * FROM qa_runs WHERE video_id=? ORDER BY id DESC LIMIT 1", (video_id,)).fetchone()


__all__ = ["Check", "check_script", "run", "report", "latest", "Path"]
