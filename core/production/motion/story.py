"""Motion design "story" (P-48): one 3D world per film, one camera that never cuts, people who act the story out.

The script names its film (`film: <id>` in the front matter) and marks its scenes with `[story: what we see]`. The film itself is
code, motion/lib/story/films/<id>.js: it builds the world, moves the camera and the cast from the times the narration says each
word, and names its sounds in a comment `/* sound: {...json...} */` (see score.bed). The engine (motion/lib/story/*.js) draws it with
three.js into the same canvas the other designs use, so the preflight and the renderer need nothing new.
"""
from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path

from core.channels.channel_config import ROOT
from core.production.motion import film_catalog, score
from core.production.motion.kit import H, W, Comp

LIB = ROOT / "motion" / "lib" / "story"
FILMS = LIB / "films"
MODULES = ROOT / "motion" / "node_modules"
ENGINE_FILES = ("engine.js", "cast.js", "sets.js")
WORLD = "world-atlas/countries-50m.json"
SOUND = re.compile(r"/\*\s*sound:\s*(\{.*?\})\s*\*/", re.S)
FILM_ID = re.compile(r"^[a-z0-9][a-z0-9-]{2,60}$")


def film_path(film: str) -> Path:
    if not FILM_ID.match(film or ""):
        raise ValueError(f"bad film id {film!r}: lower-case letters, digits and dashes")
    return FILMS / f"{film}.js"


def sound_of(src: str) -> dict:
    m = SOUND.search(src)
    return json.loads(m.group(1)) if m else {}


def _norm(s: str) -> str:
    return re.sub(r"[^a-z0-9']", "", s.lower())


def cue_times(plan: dict):
    """at("word"), at("two words"), at("word#2"), at("s3") (start of scene 3, from 0), at("end"), each with an optional +1.5 / -0.4."""
    ws = plan["words"]
    total = plan["durationInFrames"] / plan["fps"]

    def at(c) -> float:
        if isinstance(c, (int, float)):
            return float(c)
        m = re.match(r"^(.*?)(?:#(\d+))?\s*([+-]\d+(?:\.\d+)?)?$", str(c).strip())
        name, nth, off = m.group(1).strip(), int(m.group(2) or 1), float(m.group(3) or 0)
        if name == "end":
            return total + off
        if name == "start":
            return off
        if re.fullmatch(r"s\d+", name):
            return plan["scenes"][min(int(name[1:]), len(plan["scenes"]) - 1)]["start"] + off
        want, seen = [_norm(x) for x in name.split()], 0
        for k in range(len(ws)):
            if all(k + j < len(ws) and _norm(ws[k + j]["text"]) == x for j, x in enumerate(want)):
                seen += 1
                if seen == nth:
                    return ws[k]["start"] + off
        raise ValueError(f"sound cue {c!r}: the narration never says it")
    return at


def design(plan: dict) -> Comp:
    path = film_path(plan.get("film") or "")
    if not path.exists():
        raise FileNotFoundError(f"no story film {path.relative_to(ROOT)}")
    src = path.read_text(encoding="utf-8")
    c = Comp(plan, title=plan.get("title", ""))
    fonts = plan["theme"]["fonts"]
    d, t = fonts[0], next((f for f in fonts if f["family"] in ("Inter", "Inter Tight", "Nunito", "IBM Plex Sans Condensed")), fonts[0])
    data = {"channel": plan["channel"], "title": plan.get("title", ""), "total": c.total, "name": plan.get("name", ""), "preview": bool(plan.get("preview")),
            "font": {"d": d["family"], "dw": int(str(d["weight"]).split()[0]), "t": t["family"], "tw": max(int(str(f["weight"]).split()[0]) for f in fonts if f["family"] == t["family"] and f["style"] == "normal")},
            "shots": [{"i": i, "kind": s["type"], "args": s["args"], "kv": s["kv"], "text": s["text"], "t0": s["start"], "t1": s["end"],
                       "words": plan["words"][s["firstWord"]: s["lastWord"] + 1] if s["text"] else []} for i, s in enumerate(plan["scenes"])],
            "words": [{"text": w["text"], "start": w["start"], "end": w["end"]} for w in plan["words"]]}
    c.files["data/film.js"] = "window.FILM_DATA = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n"
    c.files["lib/story/three.js"] = (LIB / "three.iife.min.js").read_text(encoding="utf-8")
    c.files["lib/film/core.js"] = (ROOT / "motion" / "lib" / "film" / "core.js").read_text(encoding="utf-8")
    for f in ENGINE_FILES:
        c.files[f"lib/story/{f}"] = (LIB / f).read_text(encoding="utf-8")
    world = ""
    if any(k in src for k in ("S.earth", "S.geo", "S.globePatch", "WORLD")):
        c.files["lib/vendor/world.js"] = f"window.WORLD = {(MODULES / WORLD).read_text(encoding='utf-8')};\n"
        world = '\n  <script src="lib/vendor/world.js"></script>'
    c.files["lib/story/film.js"] = src
    c.head.append('<meta http-equiv="Content-Security-Policy" content="connect-src \'none\'; worker-src \'none\'; frame-src \'none\'; '
                  'object-src \'none\'; form-action \'none\'">\n  <script src="data/film.js"></script>' + world
                  + '\n  <script src="lib/story/three.js"></script>\n  <script src="lib/film/core.js"></script>'
                  + "".join(f'\n  <script src="lib/story/{f}"></script>' for f in ENGINE_FILES) + '\n  <script src="lib/story/film.js"></script>')
    c.css.append("    #film { position: absolute; left: 0; top: 0; width: %dpx; height: %dpx; }\n"
                 "    .fontwarm { position: absolute; left: -9999px; top: 0; opacity: 0; }" % (W, H))
    faces = sorted({(f["family"], str(f["weight"]).split()[0], f["style"]) for f in fonts})
    warm = "".join(f'<span class="fontwarm" style="font-family:\'{f}\';font-weight:{w};font-style:{st}">Aa1</span>' for f, w, st in faces)
    c.clip(f'<canvas id="film" width="{W}" height="{H}"></canvas>{warm}', 0, c.total, track=1, role="film", id="stage")
    c.scripts.append("const CLOCK = { t: 0 };\n    F.start();\n"
                     "    if (document.fonts) document.fonts.ready.then(() => { F.start(); F.render(CLOCK.t); });")
    c.raw_tween(0, c.total, f'tl.to(CLOCK,{{t:{c.total},duration:{c.total},ease:"none",onUpdate:function(){{F.render(CLOCK.t);}}}},0);')
    spec, at = sound_of(src), cue_times(plan)
    seed = int(hashlib.sha256((plan.get("film") or "").encode()).hexdigest()[:8], 16)
    spec.setdefault("turn", c.total * 0.7)
    for cue in [spec["turn"], *(x for a in spec.get("air", []) for x in a[:2]), *(f[0] for f in spec.get("fx", []))]:
        at(cue)   # a cue the narration never says fails here, not after the narration is paid for
    c.mixer = lambda narration, dest: score.mix(narration, score.bed(c.total, spec, at, seed), c.total, dest)
    return c


# a film only draws: no network, page, clock or chance (the page's Content-Security-Policy blocks the network as well)
BANNED = re.compile(r"\b(fetch|XMLHttpRequest|WebSocket|EventSource|navigator|document|window|globalThis|localStorage|sessionStorage|indexedDB|"
                    r"importScripts|import|require|eval|Function|setTimeout|setInterval|requestAnimationFrame|Worker|postMessage|Image|Audio|location|"
                    r"cookie|Date|performance)\b|Math\.random|__proto__|constructor\s*\[")
STRING = re.compile(r'"(?:[^"\\\n]|\\.)*"')
LABEL = re.compile(r'\b(?:text|title):\s*("(?:[^"\\\n]|\\.)*")|\bS\.(?:sign|letters)\(\s*("(?:[^"\\\n]|\\.)*")')


def film_problems(channel: str, film: str) -> list[str]:
    """What is wrong with a film file before anything is drawn."""
    try:
        path = film_path(film)
    except ValueError as e:
        return [f"story film: {e}"]
    if not film.startswith(channel[:4] + "-"):
        return [f"story film: {film!r} must start with {channel[:4]}-"]
    if not path.exists():
        return [f"story film: {path.name} does not exist in motion/lib/story/films"]
    src = path.read_text(encoding="utf-8")
    code = STRING.sub('""', re.sub(r"/\*.*?\*/|(?<![:\"'])//[^\n]*", "", src, flags=re.S)).replace("S.window(", "S.pane(")      # the set piece, not the page
    out = [f"story film: {m!r} is not allowed (a film only draws)" for m in sorted({m.group(0) for m in BANNED.finditer(code)})]
    try:
        if not sound_of(src):
            out.append("story film: no /* sound: {...} */ line")
    except ValueError as e:
        out.append(f"story film: the sound line is not JSON ({e})")
    return out


def labels(film: str) -> list[str]:
    """The words a film writes on the picture (tags, title, signs, letters)."""
    path = film_path(film)
    return [json.loads(a or b) for a, b in LABEL.findall(path.read_text(encoding="utf-8"))] if path.exists() else []


def assets(channel: str, film: str) -> list[str]:
    fams = film_catalog.assets(channel)
    return ["template/story", "code/three", *(["data/natural-earth-countries-50m"] if any(k in film_path(film).read_text(encoding="utf-8") for k in ("S.earth", "S.geo", "S.globePatch")) else []),
            *[a for a in fams if a.startswith("font/")]]
