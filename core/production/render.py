"""Render a script to a vertical 1080x1920 MP4 with the channel's Remotion template.

    python -m core.cli produce channels/ch08-words/scripts/muscle-means-little-mouse.md --preview
    python -m core.cli produce <script> --tts                 # AI narration with the channel's voice (narrate.py)
    python -m core.cli produce <script> --audio narration.wav # a recorded narration

Outputs go to renders/<channel>/<slug>.mp4 (gitignored). A `--preview` render is silent,
timed at the channel's narration pace, and stamped PREVIEW so it can never be mistaken
for a finished video; the QA gate also refuses preview files (they live under renders/previews/).
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
from pathlib import Path

from core.channels.channel_config import ROOT, load
from core.pipeline.scripts import parse
from core.production import timeline
from core.production.themes import FONT_DIR, THEMES, theme

PROJECT = ROOT / "production"
PUBLIC = PROJECT / "public"
JOBS = PROJECT / ".jobs"
RENDERS = ROOT / "renders"


class RenderError(RuntimeError):
    pass


def browser_flags() -> list[str]:
    """Use a local Chrome/Chromium when REMOTION_BROWSER is set (machines that cannot download one)."""
    exe = os.environ.get("REMOTION_BROWSER")
    return [f"--browser-executable={exe}"] if exe else []


def _stage_fonts(th: dict) -> None:
    dest = PUBLIC / "fonts"
    dest.mkdir(parents=True, exist_ok=True)
    missing = [f["file"] for f in th["fonts"] if not (FONT_DIR / f["file"]).exists()]
    if missing:
        raise RenderError(f"fonts missing {missing}: run python core/brand/fetch_fonts.py")
    for f in th["fonts"]:
        shutil.copy2(FONT_DIR / f["file"], dest / f["file"])


def plan(script_path: Path, *, tts: bool = False, audio: Path | None = None, preview: bool = False,
         voice: dict | None = None) -> tuple[dict, Path]:
    s = parse(script_path)
    cfg = load(ROOT / "channels" / s.channel)
    th = theme(s.channel)
    slug = Path(script_path).stem
    timings, audio_rel, audio_dur, provenance = None, None, None, None
    if tts:
        from core.production import narrate
        v = {**THEMES[s.channel]["voice"], **(voice or {})}
        out = PUBLIC / "audio" / f"{slug}.mp3"
        timings = narrate.synthesize(s, v, out)
        provenance = narrate.provenance(s, v)
        audio_rel = f"audio/{slug}.mp3"
    elif audio:
        from core.production.narrate import audio_seconds
        dest = PUBLIC / "audio" / f"{slug}{Path(audio).suffix}"
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(audio, dest)
        audio_rel, audio_dur = f"audio/{dest.name}", audio_seconds(dest)
        provenance = {"source": f"recorded file {Path(audio).name}", "kind": "recording", "file": Path(audio).name}
    props = timeline.build(s, cfg, th, timings=timings, audio=audio_rel, audio_duration=audio_dur,
                           preview=preview or not (tts or audio))
    sub = "previews" if props["preview"] else s.channel
    out = RENDERS / sub / f"{slug}{'.preview' if props['preview'] else ''}.mp4"
    if provenance and not props["preview"]:
        props["provenance"] = {**provenance, "script": str(Path(script_path)), "duration_s": round(props["durationInFrames"] / props["fps"], 2)}
    return props, out


def template_sha() -> str:
    """Hash of everything in the template that shapes the picture: code, lockfile, map data."""
    import hashlib
    h = hashlib.sha256()
    files = sorted([*PROJECT.glob("src/**/*"), PROJECT / "package-lock.json", PROJECT / "remotion.config.ts"])
    for f in files:
        if f.is_file():
            h.update(f.relative_to(PROJECT).as_posix().encode() + b"\0" + f.read_bytes() + b"\0")
    return h.hexdigest()


def inputs_sha(props: dict) -> str:
    """Fingerprint of a render's inputs: the edit plan (script, timings, theme), the narration
    bytes, the template code and the fonts. Same inputs -> the same video, so a render rebuilt
    in a new machine keeps its sign-off; any change voids it."""
    import hashlib
    h = hashlib.sha256(json.dumps(props, sort_keys=True).encode())
    if props.get("audio"):
        h.update((PUBLIC / props["audio"]).read_bytes())
    for f in props["theme"]["fonts"]:
        h.update((FONT_DIR / f["file"]).read_bytes())
    h.update(template_sha().encode())
    return h.hexdigest()


def render(script_path: Path, *, tts: bool = False, audio: Path | None = None, preview: bool = False,
           frames: str | None = None, still: int | None = None, voice: dict | None = None) -> Path:
    props, out = plan(script_path, tts=tts, audio=audio, preview=preview, voice=voice)
    provenance = props.pop("provenance", None)
    _stage_fonts(props["theme"])
    JOBS.mkdir(parents=True, exist_ok=True)
    job = JOBS / f"{Path(script_path).stem}.json"
    job.write_text(json.dumps(props), encoding="utf-8")
    out.parent.mkdir(parents=True, exist_ok=True)
    if still is not None:
        out = out.with_suffix(f".f{still}.png")
        cmd = ["npx", "remotion", "still", "src/index.ts", "Short", str(out), f"--props={job}", f"--frame={still}", *browser_flags()]
    else:
        cmd = ["npx", "remotion", "render", "src/index.ts", "Short", str(out), f"--props={job}", "--codec=h264",
               "--crf=18", "--audio-codec=aac"]
        if frames:
            cmd.append(f"--frames={frames}")
        cmd += browser_flags()
    r = subprocess.run(cmd, cwd=PROJECT, capture_output=True, text=True)
    if r.returncode != 0:
        raise RenderError((r.stdout + r.stderr)[-3000:])
    if provenance and still is None and not frames:
        provenance["inputs_sha"] = inputs_sha(props)
        out.with_suffix(".narration.json").write_text(json.dumps(provenance, indent=1), encoding="utf-8")
    return out
