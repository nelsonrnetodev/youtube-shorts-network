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

from core.agents import retention
from core.channels.channel_config import ROOT
from core.production.motion.beats import beats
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


def turn(plan: dict) -> dict | None:
    """The line that turns the story, slammed on screen when it is said (P-43): word indexes and its start."""
    from core.agents.variety import twist
    ws = plan["words"]
    story = [w for w in ws if plan["scenes"][w["scene"]]["type"] != film_catalog.FOLLOW]
    hit = twist([w["text"] for w in story], [(w["start"], w["end"]) for w in story]) if plan.get("look") and len(story) > 3 else None
    return {"a": hit[0], "b": hit[1], "whole": hit[2], "at": ws[hit[0]]["start"]} if hit else None


def second_blow(plan: dict) -> float:
    """When the opening poster changes under the viewer: on the word said nearest to 0.9 s (P-44)."""
    return round(min((w["start"] for w in plan["words"] if 0.6 <= w["start"] <= 1.25), key=lambda x: abs(x - 0.9), default=0.9), 3)


def talk(plan: dict) -> dict | None:
    """The last line of the story, that the viewer answers or passes on (P-46), and when each of its words is said."""
    text = str((plan.get("look") or {}).get("talk") or "")
    story = [s for s in plan["scenes"] if s["type"] != film_catalog.FOLLOW and s["text"]]
    if not text or not story:
        return None
    ws = plan["words"][: story[-1]["lastWord"] + 1]
    at = retention.talk_at(text, [w for x in ws for w in retention._norm(x["text"])])
    n = len(text.split())
    if at < 0 or n > len(ws) - 1:
        return None
    ws = ws[-n:]
    return {"text": text, "t0": round(ws[0]["start"] - 0.12, 3), "send": not text.endswith("?"), "at": [w["start"] for w in ws]}


def design(plan: dict) -> Comp:
    ch = plan["channel"]
    if not kit_path(ch).exists():
        raise FileNotFoundError(f"no film kit for {ch}: {kit_path(ch)}")
    tw = turn(plan)
    tk = talk(plan)
    bt = beats(plan, tw, tk)      # a new view every ~2.5 s (P-44)
    c = Comp(plan, title=plan.get("title", ""))
    data = {"channel": ch, "title": plan.get("title", ""), "total": c.total, "fiction": plan.get("fiction", False),
            "look": plan.get("look"), "name": plan.get("name", ""), "turn": tw, "beats": bt, "openHit": second_blow(plan), "talk": tk,
            "shots": shots(plan), "words": [{"text": w["text"], "start": w["start"], "end": w["end"]} for w in plan["words"]]}
    c.files["data/film.js"] = "window.FILM_DATA = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n"
    c.files["lib/film/core.js"] = (LIB / "core.js").read_text(encoding="utf-8")
    c.files["lib/film/show.js"] = (LIB / "show.js").read_text(encoding="utf-8")   # openings, twist, subscribe call (P-43)
    c.files[f"lib/film/{ch}.js"] = kit_path(ch).read_text(encoding="utf-8")
    faces = sorted({(f["family"], str(f["weight"]).split()[0], f["style"]) for f in plan["theme"]["fonts"]})   # every weight: a canvas draws a face it has not loaded in a fallback letter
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
                  '  <script src="lib/film/show.js"></script>\n'
                  f'  <script src="lib/film/{ch}.js"></script>' + props)
    c.css.append("    #film { position: absolute; left: 0; top: 0; width: %dpx; height: %dpx; }\n"
                 "    .fontwarm { position: absolute; left: -9999px; top: 0; opacity: 0; }" % (W, H))
    warm = "".join(f'<span class="fontwarm" style="font-family:\'{f}\';font-weight:{w};font-style:{st}">Aa1</span>' for f, w, st in faces)
    c.clip(f'<canvas id="film" width="{W}" height="{H}"></canvas>{warm}', 0, c.total, track=1, role="film", id="stage")
    c.scripts.append("const CLOCK = { t: 0 };\n    F.start();\n"
                     "    if (document.fonts) document.fonts.ready.then(() => F.render(CLOCK.t));")
    c.raw_tween(0, c.total, f'tl.to(CLOCK,{{t:{c.total},duration:{c.total},ease:"none",'
                            f'onUpdate:function(){{F.render(CLOCK.t);}}}},0);')
    sound = film_catalog.SOUND.get(ch, {})
    if plan.get("look"):   # the opening lands, the twist hits, the subscribe button is pressed
        c.hit(0.05, "thud", 0.9)
        c.hit(second_blow(plan), "thud", 0.8)
        if data["turn"]:
            c.hit(max(0.0, data["turn"]["at"] - 0.1), "whoosh", 0.9)
            c.hit(data["turn"]["at"], "thud", 1.0)
        for b in bt:
            if b.get("slam"):
                c.hit(b["slam"]["at"], "thud" if b["slam"]["v"] == 0 else "pop", 0.75)
            elif b["view"] in ("card", "bands", "invert", "blackout"):
                c.hit(b["t0"], "whoosh", 0.55)
            elif b["view"] != "wide":
                c.hit(b["t0"], "tick", 0.5)
    for k, sc in enumerate(plan["scenes"]):
        if sc["type"] == film_catalog.FOLLOW:
            c.hit(sc["start"], "whoosh", 0.8)
            ws = plan["words"][sc["firstWord"]: sc["lastWord"] + 1]
            said = next((w["start"] for w in ws if w["text"].lower().startswith("subscribe")), sc["start"] + 0.8)
            c.hit(min(max(said + 0.62, sc["start"] + (c.total - sc["start"]) * 0.5), c.total - 0.9), "pop", 1.0)
            continue
        if k:
            c.hit(sc["start"], sound.get("cut", "whoosh"), sound.get("cut_gain", 0.8))
        kind_hit = sound.get(sc["type"])
        if kind_hit and plan["words"]:
            first = plan["words"][sc["firstWord"]]["start"] if sc["text"] else sc["start"]
            c.hit(first + 0.15, kind_hit, sound.get("kind_gain", 0.7))
    return c
