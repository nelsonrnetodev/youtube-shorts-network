"""The developer agent (P-35): codes the drawings a video needs and builds its preview for the review.

The researcher names the props a topic needs (`topic.props`: id, what, look, moves) and the writer
puts their ids in the shots. Any id the channel cannot draw yet is coded by the developer, a Claude
Opus subagent in the daily Claude Code session, as `motion/lib/film/props/<channel>/<id>.js` in the
kit's own idiom (`film_catalog.PROP_API`). A prop then stays in the channel's library for good, so the
developer only works when a topic needs something new.

This module never calls a model. It writes the developer's brief and checks its work:

- `brief(draft)`    the instructions for one draft: what to draw, the contract, where to look in the kit
- `apply(draft)`    lint every new prop, build the film with estimated timings (no narration, no spend),
                    preflight it in Chromium and save a contact sheet for the reviewer; the result is
                    stored in the draft file under "dev"

Generated code only ever draws: the lint refuses network, DOM, timers, eval and randomness, and the
film page forbids network access with a Content-Security-Policy (`motion/film.py`).
"""
from __future__ import annotations

import hashlib
import json
import re
import shutil
import subprocess
import tempfile
from datetime import date
from pathlib import Path

from core.agents import roles
from core.channels.channel_config import load
from core.production.motion import film_catalog

ROOT = Path(__file__).resolve().parents[2]
PREVIEWS = ROOT / "renders" / "previews"
MAX_BYTES = 12_000
# anything that reaches outside the canvas, keeps running, or is not reproducible frame by frame
BANNED = re.compile(r"\b(fetch|XMLHttpRequest|WebSocket|EventSource|navigator|document|window|globalThis|localStorage|"
                    r"sessionStorage|indexedDB|importScripts|import|require|eval|Function|setTimeout|setInterval|"
                    r"requestAnimationFrame|Worker|postMessage|Image|Audio|location|cookie|Date|performance)\b|"
                    r"Math\.random|__proto__|constructor\s*\[")


def _rel(p: Path) -> str:
    p = Path(p)
    return p.relative_to(ROOT).as_posix() if p.is_relative_to(ROOT) else p.as_posix()


def prop_path(channel: str, pid: str) -> Path:
    return film_catalog.PROPS_DIR / channel / f"{pid}.js"


def _record(path: Path) -> dict:
    return json.loads(Path(path).read_text(encoding="utf-8"))


def directions_sha(d: dict) -> str:
    if d["draft"].get("film"):      # a story film (P-48): the film code and the words it follows
        from core.production.motion import story
        p = story.film_path(d["draft"]["film"])
        return hashlib.sha256(((p.read_text(encoding="utf-8") if p.exists() else "") + "\n".join(s["direction"] + s["narration"] for s in d["draft"]["scenes"])).encode()).hexdigest()[:16]
    return hashlib.sha256(("\n".join(s["direction"] for s in d["draft"]["scenes"]) + str((d["draft"].get("opening") or {}).get("text", ""))).encode()).hexdigest()[:16]


def needed(d: dict) -> tuple[list[str], dict[str, dict]]:
    """(new prop ids the draft's shots ask for, the researcher's description of every prop)."""
    ch = d["channel"]
    described = {str(p.get("id", "")).lower().strip(): p for p in d["topic"].get("props") or [] if isinstance(p, dict)}
    new = film_catalog.missing_props(ch, [s["direction"] for s in d["draft"]["scenes"]])
    # a prop coded today is no longer "missing", but it is still this draft's work to check
    mine = [p for p in film_catalog.props_used(ch, [s["direction"] for s in d["draft"]["scenes"]])
            if p in described and p not in film_catalog.PROP_API[ch]["native"]]
    return sorted(set(new) | set(mine)), described


def brief(draft_path: Path) -> str:
    d = _record(draft_path)
    ch = d["channel"]
    api = film_catalog.PROP_API.get(ch)
    cfg = load(ROOT / "channels" / ch)
    kit = f"motion/lib/film/{ch}.js"
    if not api:
        work = "This channel takes no props (its films are built from parts or real maps). Nothing to draw."
        todo = []
    else:
        todo, described = needed(d)
        parts = []
        for pid in todo:
            p = described.get(pid, {})
            parts.append(f"- `{pid}` → write `{_rel(prop_path(ch, pid))}`"
                         + (" (exists: check it fits this film, improve it only if it does not)" if prop_path(ch, pid).exists() else "")
                         + f"\n  what: {p.get('what', pid)}\n  look: {p.get('look', '(not described: draw the plain thing)')}"
                         + f"\n  moves: {p.get('moves', '(nothing special)')}")
        work = ("Draw these props:\n" + "\n".join(parts)) if parts else "Every prop of this film is already in the library. Nothing to draw."
    contract = "" if not api else f"""
## Contract of {ch}
- File: `F.prop("{ch}", "<id>", <function>);` and nothing else at top level (a short comment is fine).
- Function: {api['signature']}.
- `api` gives: {api['api']}. The shared engine `F` gives F.rrect, F.circle, F.stroke, F.spline, F.lerp, F.clamp,
  F.seg, F.noise, F.fbm, F.rgba, F.mix, F.rng, F.hash (see motion/lib/film/core.js).
- Study the kit before you draw: {kit}, {api['study']}. Match its line weights, palette (api.C), lighting and
  motion so the prop looks like it was always part of the channel ({film_catalog.LOOK.get(ch, '')}).
- The shots that show it: {api['shots']}; the writer names it with `{api['key']}=<id>`.
"""
    return f"""# ROLE
You are the motion developer of the YouTube Shorts channel {ch} ({cfg.get('working_name', ch)}). You draw in code
(Canvas 2D, inside the channel's film kit) the things the researcher described, so the film can show them.
You write drawing code only. You never call a paid API and never edit any file but the prop files named below.

# TASK
Draft: {Path(draft_path).as_posix()} — "{d['draft'].get('title', '')}"
{work}
{contract}
## Rules
- Pure drawing: only calls on `g` (the canvas) and the helpers above. No network, DOM, window/document, timers,
  eval, Date or Math.random (use F.noise(t, seed) or the R/seed you are given): every frame must come out the same.
- Recognisable at a glance on a phone: a clear silhouette first, then 2-4 details. No text, logos, brand marks or
  real faces on it. Keep it inside the box of the contract; at most about 120 lines and {MAX_BYTES // 1000} KB.
- Animate with `t` (and `p` where the contract has it) the way "moves" says, gently.

## Then
1. Run `python -m core.cli agents apply-dev {Path(draft_path).as_posix()}`. It lints your files, builds the film with
   estimated timings and preflights every shot. Fix what it reports and run it again (at most 3 runs).
2. Open the contact sheet it prints (Read the image) and check that each prop reads as the thing described and
   suits the channel. If not, improve the drawing and run apply-dev once more.
3. Reply with one line per prop: id, file, one-sentence description of what you drew, and the sheet path.
"""


def lint(channel: str, pid: str) -> list[str]:
    f = prop_path(channel, pid)
    if not f.exists():
        return [f"prop {pid!r} was not written ({_rel(f)})"]
    src = f.read_text(encoding="utf-8")
    out = []
    if len(src.encode()) > MAX_BYTES:
        out.append(f"prop {pid!r} is {len(src.encode())} bytes (max {MAX_BYTES})")
    code = re.sub(r"/\*.*?\*/|//[^\n]*", "", src, flags=re.S)    # comments may say anything
    code = re.sub(r"(\"|')(?:\\.|(?!\1).)*\1", '""', code)        # so may strings (colours, the id)
    bad = sorted({m.group(0) for m in BANNED.finditer(code)})
    if bad:
        out.append(f"prop {pid!r} uses what a drawing may not: {', '.join(bad)}")
    if not re.search(r'F\.prop\(\s*["\']' + re.escape(channel) + r'["\']\s*,\s*["\']' + re.escape(pid) + r'["\']', src):
        out.append(f'prop {pid!r} must register as F.prop("{channel}", "{pid}", ...)')
    node = shutil.which("node")
    if node:
        r = subprocess.run([node, "--check", str(f)], capture_output=True, text=True, timeout=30)
        if r.returncode:
            out.append(f"prop {pid!r} does not parse: {(r.stderr.strip().splitlines() or ['?'])[-1][:200]}")
    return out


def sheet(stills: Path, out: Path, cols: int = 4, width: int = 270) -> Path | None:
    """A contact sheet: the opening, the middle frame of every shot, the twist card and the last frame."""
    from PIL import Image
    frames = [*stills.glob("s00-opening.png"), *sorted(stills.glob("s*-middle.png")), *stills.glob("s98-twist.png"), *sorted(stills.glob("s*-end.png"))[-1:]]
    if not frames:
        return None
    ims = [Image.open(f).convert("RGB") for f in frames]
    h = int(width * ims[0].height / ims[0].width)
    rows = (len(ims) + cols - 1) // cols
    canvas = Image.new("RGB", (cols * width, rows * h), (0, 0, 0))
    for k, im in enumerate(ims):
        canvas.paste(im.resize((width, h)), ((k % cols) * width, (k // cols) * h))
    out.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out, quality=85)
    return out


def apply(draft_path: Path, *, today: str | None = None, preflight_fn=None) -> dict:
    """Lint the new props, preflight the film and store the result in the draft file ("dev")."""
    from core.agents import run as agents
    path = Path(draft_path)
    d = _record(path)
    ch = d["channel"]
    cfg = load(ROOT / "channels" / ch)
    today = today or date.today().isoformat()
    todo, _ = needed(d) if film_catalog.PROP_API.get(ch) and not d["draft"].get("film") else ([], {})
    problems = [p for pid in todo for p in lint(ch, pid)]
    out = PREVIEWS / today / f"{ch}-{path.stem}"
    preview = None
    if not problems:
        if preflight_fn is None:
            from core.production.motion import preflight
            preflight_fn = preflight.check_script
        text = agents.script_text(cfg, d["draft"], d["topic"], d.get("review") or {}, {}, today)
        with tempfile.TemporaryDirectory() as tmp:
            script = Path(tmp) / f"{path.stem}.md"
            script.write_text(text, encoding="utf-8")
            shutil.rmtree(out, ignore_errors=True)
            try:
                rep = preflight_fn(script, keep=out / "stills")
                problems += rep.problems()
            except Exception as e:  # noqa: BLE001
                problems.append(f"the film could not be built: {str(e)[-300:]}")
        s = sheet(out / "stills", out / "sheet.jpg") if (out / "stills").exists() else None
        preview = _rel(s) if s else None
    d["dev"] = {"date": today, "props": todo, "directions": directions_sha(d), "ok": not problems, "problems": problems, "preview": preview,
                "agent": "claude-code (opus)"}
    path.write_text(json.dumps(d, indent=1, ensure_ascii=False), encoding="utf-8")
    return d["dev"]


def status(d: dict) -> list[str]:
    """Blocking problems for the review and the accept step: the film must have been built and previewed."""
    ch = d["channel"]
    if not roles.film(load(ROOT / "channels" / ch)):
        return []
    dev = d.get("dev")
    if not dev:
        return ["preview fails: the developer has not built this film yet (agents apply-dev)"]
    if not dev.get("ok"):
        return [f"preview fails: {'; '.join(dev.get('problems') or [])[:300]}"]
    if dev.get("directions") and dev["directions"] != directions_sha(d):
        return ["preview fails: the shots changed after the preview (run agents apply-dev again)"]
    missing = [] if d["draft"].get("film") else film_catalog.missing_props(ch, [s["direction"] for s in d["draft"]["scenes"]])
    if missing:
        return [f"preview fails: props {missing} are not in the library"]
    return []


def apply_all(paths: list[Path], *, today: str | None = None) -> list[str]:
    """The free first pass of the morning: build and preflight every film. Only a draft that still needs a
    drawing goes to the developer (an Opus subagent), so tokens are spent only on what is new."""
    lines = []
    for path in paths:
        d = _record(path)
        if not roles.film(load(ROOT / "channels" / d["channel"])):
            continue
        todo = [p for p in (needed(d)[0] if not d["draft"].get("film") and film_catalog.PROP_API.get(d["channel"]) else []) if not prop_path(d["channel"], p).exists()]
        if todo:
            lines.append(f"NEEDS DEVELOPER {_rel(path)}: draw {', '.join(todo)}")
            continue
        dev = apply(path, today=today)
        lines.append(f"{'ok' if dev['ok'] else 'PREVIEW FAILS'} {_rel(path)}: " +
                     (dev["preview"] or "") + ("" if dev["ok"] else " — " + "; ".join(dev["problems"])[:240]))
    return lines

