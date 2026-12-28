"""The daily agents (P-26, P-28): the hand-off between the agents and the pipeline.

The three agents of each channel (researcher, writer, reviewer) run as Claude Code subagents in a
scheduled Claude Code session at 08:30 America/Sao_Paulo, on the owner's Claude plan. OpenRouter is
used for narration only (owner, 2026-12-16). See docs/production/agents.md.

    python -m core.cli agents needs                         # Shorts to write per channel
    python -m core.cli agents brief ch01-space --role researcher --count 3
    python -m core.cli agents brief ch01-space --role writer --topic t.json
    python -m core.cli agents brief ch01-space --role reviewer --draft d.json
    python -m core.cli agents check d.json                  # code checks, as the pipeline will run them

The session writes one draft per Short to channels/<id>/scripts/drafts/<date>-<n>.json:
    {"channel", "date", "topic": {..., "facts": [{id, claim, source_url, quote}]},
     "draft": {title, format, hook, ..., scenes: [{direction, narration}]},
     "review": {verdict, scores, issues, required_changes}, "revisions": 0}
and pushes. The daily workflow then runs `finalize`: every fact is fetched and checked against its
page (sources.py; the cloud session's network cannot reach most sources, the runner can), the code
checks run again on the verified facts only, and only a draft that still passes becomes a script in
channels/<id>/scripts/auto/. A rejected draft is recorded and dropped: an empty slot is better than a
weak or wrong Short (rule 6).
"""
from __future__ import annotations

import json
import os
import re
import sqlite3
import urllib.parse
import urllib.request
from dataclasses import dataclass, field
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

import yaml

from core.agents import retention, roles, sources, variety
from core.production.motion import film_catalog
from core.production.motion import story as story_film
from core.channels.channel_config import ROOT, channel_dirs, load

LOGS = ROOT / "state" / "agents"
DEFAULT_MODELS = {"researcher": "openai", "writer": "openai", "reviewer": "claude-code (opus)"}  # P-30
MIN_FACTS = 3


@dataclass
class Result:
    draft: str
    channel: str = ""
    script: str = ""
    problems: list[str] = field(default_factory=list)


def settings() -> dict:
    net = yaml.safe_load((ROOT / "network" / "network.yaml").read_text(encoding="utf-8"))
    a = net.get("agents") or {}
    return {"models": {**DEFAULT_MODELS, **(a.get("models") or {})}, "max_topics": a.get("max_topics", 4),
            "signals": a.get("signals", True)}


def slugify(s: str) -> str:
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", s.lower())).strip("-")[:60] or "short"


def _own_titles(con: sqlite3.Connection | None, channel: str) -> list[str]:
    titles = []
    if con is not None:
        titles += [r[0] for r in con.execute("SELECT title FROM videos WHERE channel_id=? ORDER BY id DESC LIMIT 80", (channel,))]
    for p in sorted((ROOT / "channels" / channel / "scripts").rglob("*.md"), reverse=True)[:80]:
        m = re.search(r'^title:\s*"?(.*?)"?\s*$', p.read_text(encoding="utf-8"), re.M)
        if m and m.group(1) not in titles:
            titles.append(m.group(1))
    return titles


def recent_titles(con: sqlite3.Connection | None, channel: str, sisters: int = 15) -> list[str]:
    """The channel's own recent titles first, then the latest of its sister channels: two channels of one
    network covering the same story (the Mars orbiter on history AND engineering) reads as mass production."""
    own = _own_titles(con, channel)[:45]
    others: list[str] = []
    for d in sorted((ROOT / "channels").iterdir()):
        if d.is_dir() and d.name != channel:
            others += _own_titles(con, d.name)[:3]
    return own + [t for t in others if t not in own][:sisters]


def market_signals(cfg: dict, days: int = 14) -> list[str]:
    """Titles of the most-viewed recent Shorts in the niche (YouTube Data API, public data).
    Used for patterns only (rule 5). Empty when no API key is configured."""
    key = os.environ.get("YOUTUBE_API_KEY")
    if not key:
        return []
    after = (datetime.now(timezone.utc) - timedelta(days=days)).strftime("%Y-%m-%dT%H:%M:%SZ")
    q = f"{cfg.get('niche', '')} shorts"
    url = "https://www.googleapis.com/youtube/v3/search?" + urllib.parse.urlencode({
        "part": "snippet", "q": q, "type": "video", "videoDuration": "short", "order": "viewCount", "publishedAfter": after,
        "relevanceLanguage": "en", "maxResults": 15, "key": key})
    try:
        with urllib.request.urlopen(url, timeout=30) as r:
            return [i["snippet"]["title"] for i in json.loads(r.read()).get("items", [])]
    except Exception:  # noqa: BLE001 - signals are optional
        return []


def explainer_assets(channel: str) -> list[str]:
    """What every explainer render of this channel uses, as registered in production/assets.yaml (QA check 3)."""
    from core.production.themes import EXPLAINER
    fams = list(dict.fromkeys(f[0] for f in EXPLAINER.get(channel, {}).get("fonts", [])))
    return ["template/explainer", "icons/lucide-static", *[f"font/{f}" for f in fams]]


def script_text(cfg: dict, draft: dict, topic: dict, review: dict, models: dict, today: str) -> str:
    fic = roles.fiction(cfg)
    used = [f for f in topic.get("facts", []) if f["id"] in (draft.get("fact_ids") or [])]
    meta = {
        "channel": cfg["id"], "title": draft["title"].strip(), "design": "story" if draft.get("film") else "film" if roles.film(cfg) else "explainer",
        **({"film": draft["film"]} if draft.get("film") else {}),
        "format": draft["format"],
        "hook": draft["hook"], "unique_insight": draft.get("unique_insight", ""), "original": True, "fiction": fic,
        "sources": sorted({f["source_url"] for f in used}) if not fic else [],
        "assets": story_film.assets(cfg["id"], draft["film"]) if draft.get("film") else film_catalog.assets(cfg["id"]) if roles.film(cfg) else explainer_assets(cfg["id"]),
        "synthetic_media": False, "sensitive_advice": False, "paid_product_placement": False,
        "description": draft.get("description", "").strip(), "tags": [str(t) for t in (draft.get("tags") or [])][:10],
        "auto": True,
        "agents": {"date": today, "models": models, "review": {"verdict": review.get("verdict"), "scores": review.get("scores")},
                   "facts": [{"claim": f["claim"], "source_url": f["source_url"], "quote": f["quote"]} for f in used]},
    }
    if roles.film(cfg):   # how this film looks, chosen against the channel's last ones and kept with the script (P-43)
        history = variety.past(cfg["id"], skip_title=str(draft["title"]))
        draft = variety.repair(draft, cfg, history)
        meta["shape"] = draft.get("shape", "")
        meta["question"], meta["answer"] = str(draft.get("question") or ""), str(draft.get("answer") or "")
        meta["talk"] = str(draft.get("talk") or "").strip()
        if meta["talk"] and meta["talk"] not in meta["description"]:   # the same line opens the conversation under the video (P-46)
            meta["description"] = f"{meta['description']}\n\n{meta['talk']}".strip()
        if not draft.get("film"):
            meta["look"] = variety.look(cfg["id"], draft, history)
    body = "\n".join(f"{s['direction']}\n{s['narration']}" for s in draft["scenes"])
    return "---\n" + yaml.safe_dump(meta, sort_keys=False, allow_unicode=True, width=1000) + "---\n" + body + "\n"


HARD = ("not in the verified facts", "bad direction", "non-English", "no verified fact", "motion graphics only",
        "must be a hook", "story film", "film labels",  "must be a reveal", "no narration",
        # film shots and the horror series (P-32, P-34, P-35)
        "last scene must be", "must be a number", "is not on the map", "on-screen text too long", "is not a valid number",
        "must be lon,lat", "must be a time", "has no arguments", "neither drawn", "new props",
        "never says his name", "'my name'", "labels the story", "preview fails",
        "opening line: numbers", variety.SIMILAR, retention.LOSES)


def drafts_dir(channel: str) -> Path:
    return ROOT / "channels" / channel / "scripts" / "drafts"


def pending_drafts() -> list[Path]:
    return sorted(ROOT.glob("channels/*/scripts/drafts/*.json"))


def _load_draft(path: Path) -> dict:
    d = json.loads(Path(path).read_text(encoding="utf-8"))
    for k in ("channel", "topic", "draft", "review"):
        if k not in d:
            raise ValueError(f"{Path(path).name}: missing {k!r}")
    return d


def check(path: Path, *, fetch=None, verify: bool = False) -> tuple[dict, list[str], dict, dict]:
    """The code checks of a draft file. With verify, every fact is fetched and only verified facts
    count (the pipeline always verifies). Returns (record, problems, topic, draft)."""
    d = _load_draft(path)
    cfg = load(ROOT / "channels" / d["channel"])
    topic = dict(d["topic"])
    problems: list[str] = []
    if not roles.fiction(cfg):
        facts = topic.get("facts") or []
        if verify:
            facts = sources.verify(facts, fetch)
            d["facts_checked"] = facts
            facts = [f for f in facts if f.get("verified")]
        if len(facts) < MIN_FACTS:
            problems.append(f"no verified fact: {len(facts)} verified, {MIN_FACTS} needed")
        topic["facts"] = facts
    words = roles.word_target(cfg, d["draft"].get("format") or topic.get("format", "F1"))
    draft, found = roles.validate(d["draft"], cfg, topic, words)
    problems += found
    if not roles.passes(d["review"]):
        problems.append(f"reviewer did not pass it: {d['review'].get('verdict')} {d['review'].get('scores')}")
    from core.agents import developer
    problems += developer.status(d)
    return d, problems, topic, draft


def blocking(problems: list[str], *, similar: bool = True) -> list[str]:
    """The problems that stop a draft. Being too similar to the last films, or losing viewers (P-44), stops it while it can still be
    edited (writer, reviewer); on the runner (similar=False) it is only recorded, never a reason for an empty slot."""
    return [p for p in problems if (any(h in p for h in HARD) or p.startswith("reviewer did not pass"))
            and (similar or not p.startswith((variety.SIMILAR, retention.LOSES)))]


def finalize(path: Path, *, fetch=None, today: str | None = None, out_dir: Path | None = None,
             log_dir: Path | None = None, keep: bool = False) -> Result:
    """Verify a draft and, if it still passes, write its script; the draft file is then removed
    (its full record goes to state/agents/<date>/)."""
    path = Path(path)
    res = Result(draft=path.name)
    try:
        d, problems, topic, draft = check(path, fetch=fetch, verify=True)
    except (ValueError, KeyError, OSError) as e:
        res.problems = [f"unreadable draft: {e}"]
        d, problems, topic, draft = {"channel": path.parent.parent.parent.name}, res.problems, {}, {}
    res.channel = d.get("channel", "")
    res.problems = problems
    today = today or d.get("date") or date.today().isoformat()
    if not blocking(problems, similar=False) and draft:
        cfg = load(ROOT / "channels" / res.channel)
        out = out_dir or ROOT / "channels" / res.channel / "scripts" / "auto"
        out.mkdir(parents=True, exist_ok=True)
        target = out / f"{path.stem}-{slugify(draft['title'])}.md"
        models = {**settings()["models"], **(d.get("agents") or {})}
        target.write_text(script_text(cfg, draft, topic, d["review"], models, today), encoding="utf-8")
        res.script = target.relative_to(ROOT).as_posix() if target.is_relative_to(ROOT) else str(target)
    logd = (log_dir or LOGS) / today
    logd.mkdir(parents=True, exist_ok=True)
    (logd / f"{res.channel}-{path.stem}.json").write_text(json.dumps(
        {**d, "result": {"script": res.script, "problems": problems}}, indent=1, ensure_ascii=False), encoding="utf-8")
    if not keep:
        path.unlink(missing_ok=True)
    return res


def finalize_all(*, fetch=None, today: str | None = None) -> list[Result]:
    return [finalize(p, fetch=fetch, today=today) for p in pending_drafts()]


def brief(channel: str, role: str, *, count: int = 1, topic: dict | None = None, draft: dict | None = None,
          con: sqlite3.Connection | None = None, today: str | None = None, preview: str | None = None) -> str:
    """The exact instructions of one agent, from the same prompts the code checks are built around."""
    cfg = load(ROOT / "channels" / channel)
    brand = yaml.safe_load((ROOT / "channels" / channel / "brand" / "brand.yaml").read_text(encoding="utf-8"))
    today = today or date.today().isoformat()
    if role == "researcher":
        st = settings()
        signals = market_signals(cfg) if st["signals"] and not roles.fiction(cfg) else []
        system, user = roles.researcher_prompt(cfg, brand, recent_titles(con, channel), signals,
                                               max(st["max_topics"], count + 2), today)
    elif role == "writer":
        if topic is None:
            raise ValueError("the writer needs --topic (one topic object from the researcher)")
        words = roles.word_target(cfg, topic.get("format", "F1"))
        system, user = roles.writer_prompt(cfg, brand, topic, words, (draft or {}).get("feedback"), (draft or {}).get("previous"))
    elif role == "reviewer":
        if topic is None or draft is None:
            raise ValueError("the reviewer needs --draft (a draft file with topic and draft)")
        words = roles.word_target(cfg, draft.get("format") or topic.get("format", "F1"))
        fixed, problems = roles.validate(draft, cfg, topic, words)
        system, user = roles.reviewer_prompt(cfg, brand, topic, fixed, problems)
        if preview:
            watch = str(preview).rsplit("/", 1)[0] + "/stills/watch.jpg"
            user += (f"\n\nThe developer built the film. First watch it: Read {watch}, one frame for every second, left to right, "
                     f"and answer \"watch\" from it. Then open its contact sheet {preview} (one larger frame per shot) "
                     "and judge the visuals too: every shot readable on a phone, the props recognisable, nothing cut, "
                     "nothing that contradicts the narration. If you change a direction, run "
                     "`python -m core.cli agents apply-dev <draft>` again before applying your review.")
    else:
        raise ValueError(f"unknown role {role!r}")
    return f"# ROLE\n{system}\n\n# TASK\n{user}\n"


def all_channels() -> list[str]:
    return [d.name for d in channel_dirs()]
