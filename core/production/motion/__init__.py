"""The network's video engine (P-24): OpenMotion's native format, HyperFrames.

A render plan (core/production/timeline.py: scenes + word timestamps + theme) goes to the
channel's motion design (words.py, maps.py), which writes a native HyperFrames project:

    motion/build/<channel>/<slug>/
        index.html          root composition, one paused GSAP timeline (seek-safe)
        mix.m4a             narration + original sound cues, -14 LUFS (sfx.py)
        fonts/  lib/  data/ local copies: the page loads nothing from the network

`render()` runs the pinned HyperFrames CLI (motion/package.json) and checks the MP4.
Gates before rendering: no dead zone (no change on screen) longer than DEAD_ZONE_S, and
`hyperframes lint` without errors. See docs/production/motion.md.
"""
from __future__ import annotations

import hashlib
import json
import shutil
import subprocess
from pathlib import Path

from core.channels.channel_config import ROOT
from core.production.motion import capture, explainer, film, maps, sfx, story, words
from core.production.motion.kit import Comp

ENGINE = ROOT / "motion"
BUILD = ENGINE / "build"
FONT_DIR = ROOT / "brand" / "fonts"
DEAD_ZONE_S = 1.0
DURATION_TOLERANCE_S = 0.15

DESIGNS = {"words": words.design, "maps": maps.design, "explainer": explainer.design, "film": film.design, "story": story.design}
LIBS = {"gsap": "node_modules/gsap/dist/gsap.min.js",
        "d3-array": "node_modules/d3-array/dist/d3-array.min.js",
        "d3-geo": "node_modules/d3-geo/dist/d3-geo.min.js"}


class MotionError(RuntimeError):
    pass


def has_design(template: str) -> bool:
    return template in DESIGNS


def engine_sha() -> str:
    """Hash of everything in the engine that shapes the picture or the sound."""
    h = hashlib.sha256()
    files = sorted([*Path(__file__).parent.glob("*.py"), ENGINE / "package-lock.json", ENGINE / "lib" / "geo.mjs",
                    *(ENGINE / "lib" / "film").rglob("*.js"), *(ENGINE / "lib" / "story").rglob("*.js")])
    for f in files:
        if f.is_file():
            h.update(f.relative_to(ROOT).as_posix().encode() + b"\0" + f.read_bytes() + b"\0")
    return h.hexdigest()


def fonts_css(theme: dict, dest: Path) -> str:
    dest.mkdir(parents=True, exist_ok=True)
    rules = []
    for f in theme["fonts"]:
        src = FONT_DIR / f["file"]
        if not src.exists():
            raise MotionError(f"font {f['file']} missing: run python core/brand/fetch_fonts.py")
        shutil.copy2(src, dest / f["file"])
        rules.append(f"    @font-face {{ font-family: '{f['family']}'; src: url('fonts/{f['file']}'); "
                     f"font-weight: {f['weight']}; font-style: {f['style']}; }}")
    return "\n".join(rules)


def compose(plan: dict) -> Comp:
    template = plan["theme"]["template"]
    if template not in DESIGNS:
        raise MotionError(f"no motion design for template '{template}' yet: the channel cannot render (P-24)")
    return DESIGNS[template](plan)


def build(plan: dict, slug: str, narration: Path | None) -> tuple[Path, Comp]:
    comp = compose(plan)
    gaps = comp.dead_zones(DEAD_ZONE_S)
    if gaps:
        raise MotionError(f"dead zones (nothing moving for >{DEAD_ZONE_S}s): {gaps}")
    d = BUILD / plan["channel"] / slug
    if d.exists():
        shutil.rmtree(d)
    (d / "lib").mkdir(parents=True)
    libs = []
    for name in ["gsap", *comp.libs]:
        src = ENGINE / LIBS[name]
        if not src.exists():
            raise MotionError(f"{src} missing: run npm ci in motion/")
        shutil.copy2(src, d / "lib" / src.name)
        libs.append(f"lib/{src.name}")
    for rel, data in comp.files.items():
        (d / rel).parent.mkdir(parents=True, exist_ok=True)
        (d / rel).write_text(data, encoding="utf-8")
    css = fonts_css(plan["theme"], d / "fonts")
    audio = None
    if comp.mixer:      # a story film brings its own music and sounds, with or without a voice
        comp.mixer(narration, d / "mix.m4a")
        audio = "mix.m4a"
    elif narration:
        sfx.mix(narration, comp.sfx, comp.total, d / "mix.m4a")
        audio = "mix.m4a"
    (d / "index.html").write_text(comp.html(fonts_css=css, libs=libs, audio=audio), encoding="utf-8")
    (d / "cues.json").write_text(json.dumps({"sfx": comp.sfx, "clips": comp.clips,
                                             "tweens": len(comp.tweens), "total": comp.total}, indent=1), encoding="utf-8")
    return d, comp


def _npx(*args: str, cwd: Path) -> subprocess.CompletedProcess:
    bin_ = ENGINE / "node_modules" / ".bin" / "hyperframes"
    if not bin_.exists():
        raise MotionError("HyperFrames is not installed: run npm ci in motion/")
    return subprocess.run([str(bin_), *args], cwd=cwd, capture_output=True, text=True)


def lint(project: Path) -> str:
    r = _npx("lint", str(project), cwd=ENGINE)
    out = r.stdout + r.stderr
    if r.returncode != 0:
        raise MotionError(f"hyperframes lint failed:\n{out[-3000:]}")
    return out


def render(project: Path, out: Path, *, total: float, quality: str = "delivery", start: float | None = None,
           end: float | None = None) -> Path:
    lint(project)
    out.parent.mkdir(parents=True, exist_ok=True)
    if (project / "lib" / "story" / "film.js").exists():     # story design: a 3D canvas, drawn by our own renderer (P-48)
        try:
            capture.render(project, out, total=total, start=start or 0.0, end=end)
        except capture.CaptureError as e:
            raise MotionError(f"story render failed: {e}") from e
        return _check_length(out, total) if start is None and end is None else out
    args = ["render", str(project), "-o", str(out), "--quality", quality, "--fps", "30", "--quiet"]
    if quality == "delivery":   # YouTube re-encodes anyway; 12 Mb/s peak keeps grain-heavy Shorts under ~60 MB
        args += ["--max-bitrate", "12M"]
    if start is not None:
        args += ["--start", str(start)]
    if end is not None:
        args += ["--end", str(end)]
    r = _npx(*args, cwd=ENGINE)
    if r.returncode != 0 or not out.exists():
        raise MotionError(f"hyperframes render failed:\n{(r.stdout + r.stderr)[-3000:]}")
    return _check_length(out, total) if start is None and end is None else out


def _check_length(out: Path, total: float) -> Path:
    got = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)],
                               capture_output=True, text=True).stdout.strip() or 0)
    if abs(got - total) > DURATION_TOLERANCE_S + 1 / 30:
        raise MotionError(f"render is {got:.2f}s, plan is {total:.2f}s")
    return out
