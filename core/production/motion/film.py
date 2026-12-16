"""Motion design "film" (P-31): one code-drawn world per channel, a camera that moves through it.

Each channel has its own art direction (docs/production/art-direction/<channel>.md) and its own
kit, motion/lib/film/<channel>.js: palette, materials, drawables, shot kinds, camera grammar,
transitions, caption style and texture. The shared engine (motion/lib/film/core.js) only gives
maths, camera, drawing helpers, the shot clock and the compositor.

The picture is a pure function of time. The page holds one canvas; a single GSAP tween runs a
clock over the whole film and calls FILM.render(t) on every seek, so HyperFrames can capture
any frame in any order. Shots come from the script's bracket directions; their kinds and
arguments are the channel's catalogue (core/production/motion/film_catalog.py), checked
before a script is accepted. Captions are drawn in the canvas, in the channel's style.

Every visual is drawn from code: no stock picture, no AI-generated picture, no copied artwork.
"""
from __future__ import annotations

import json

from core.channels.channel_config import ROOT
from core.production.motion import film_catalog
from core.production.motion.kit import H, W, Comp

LIB = ROOT / "motion" / "lib" / "film"


MODULES = LIB.parent.parent / "node_modules"


def kit_path(channel: str):
    return LIB / f"{channel}.js"


def shots(plan: dict) -> list[dict]:
    words = plan["words"]
    out = []
    for i, sc in enumerate(plan["scenes"]):
        ws = words[sc["firstWord"]: sc["lastWord"] + 1] if sc["text"] else []
        out.append({"i": i, "kind": sc["type"], "args": sc["args"], "kv": sc["kv"], "text": sc["text"],
                    "t0": sc["start"], "t1": sc["end"],
                    "words": [{"text": w["text"], "start": w["start"], "end": w["end"]} for w in ws]})
    return out


def design(plan: dict) -> Comp:
    ch = plan["channel"]
    if not kit_path(ch).exists():
        raise FileNotFoundError(f"no film kit for {ch}: {kit_path(ch)}")
    c = Comp(plan, title=plan.get("title", ""))
    data = {"channel": ch, "title": plan.get("title", ""), "total": c.total, "fiction": plan.get("fiction", False),
            "shots": shots(plan), "words": [{"text": w["text"], "start": w["start"], "end": w["end"]} for w in plan["words"]]}
    c.files["data/film.js"] = "window.FILM_DATA = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n"
    c.files["lib/film/core.js"] = (LIB / "core.js").read_text(encoding="utf-8")
    c.files[f"lib/film/{ch}.js"] = kit_path(ch).read_text(encoding="utf-8")
    families = sorted({f["family"] for f in plan["theme"]["fonts"]})
    extra = ""
    for rel in film_catalog.LIBS.get(ch, []):   # vendored browser libraries a kit needs (e.g. d3-geo for maps)
        name = "lib/vendor/" + rel.replace("/", "_")
        src = (MODULES / rel).read_text(encoding="utf-8")
        c.files[name] = f"window.{film_catalog.DATA_VARS[rel]} = {src};\n" if rel in film_catalog.DATA_VARS else src
        extra += f'\n  <script src="{name}"></script>'
    props = ""
    for f in sorted((LIB / "props" / ch).glob("*.js")):   # drawings the developer agent added (P-35)
        name = f"lib/film/props/{ch}/{f.name}"
        c.files[name] = f.read_text(encoding="utf-8")
        props += f'\n  <script src="{name}"></script>'
    # generated code draws on the canvas and nothing else: no network, workers, frames or plugins
    c.head.append('<meta http-equiv="Content-Security-Policy" content="connect-src \'none\'; worker-src \'none\'; '
                  'frame-src \'none\'; object-src \'none\'; form-action \'none\'">\n  '
                  '<script src="data/film.js"></script>' + extra + '\n  <script src="lib/film/core.js"></script>\n'
                  f'  <script src="lib/film/{ch}.js"></script>' + props)
    c.css.append("    #film { position: absolute; left: 0; top: 0; width: %dpx; height: %dpx; }\n"
                 "    .fontwarm { position: absolute; left: -9999px; top: 0; opacity: 0; }" % (W, H))
    warm = "".join(f'<span class="fontwarm" style="font-family:\'{f}\'">Aa1</span>' for f in families)
    c.clip(f'<canvas id="film" width="{W}" height="{H}"></canvas>{warm}', 0, c.total, track=1, role="film", id="stage")
    c.scripts.append("const CLOCK = { t: 0 };\n    F.start();\n"
                     "    if (document.fonts) document.fonts.ready.then(() => F.render(CLOCK.t));")
    c.raw_tween(0, c.total, f'tl.to(CLOCK,{{t:{c.total},duration:{c.total},ease:"none",'
                            f'onUpdate:function(){{F.render(CLOCK.t);}}}},0);')
    sound = film_catalog.SOUND.get(ch, {})
    for k, sc in enumerate(plan["scenes"]):
        if k:
            c.hit(sc["start"], sound.get("cut", "whoosh"), sound.get("cut_gain", 0.8))
        kind_hit = sound.get(sc["type"])
        if kind_hit and plan["words"]:
            first = plan["words"][sc["firstWord"]]["start"] if sc["text"] else sc["start"]
            c.hit(first + 0.15, kind_hit, sound.get("kind_gain", 0.7))
    return c
