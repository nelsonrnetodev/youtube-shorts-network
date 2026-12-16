"""Motion design for ch07 True Size Maps (template "maps"), P-24.

One map for the whole film, filmed by a camera that moves (continuity: the viewer never
loses where they are). Data first: every shape is Natural Earth geometry projected with
d3-geo (motion/lib/geo.mjs), and the true-size move is computed frame by frame in the page
with the same projection: Greenland is rotated across the globe, never scaled by hand, so
what shrinks on screen is exactly Mercator's stretch being removed.

Beats come from the narration: labels pop on their names, the equator draws on "equator",
equal-area circles balloon toward the pole on "stretches", Greenland slides on "slide",
counters run on the spoken figures, fourteen Greenlands stamp in on "fourteen".
"""
from __future__ import annotations

import json
import re
import subprocess

from core.production.motion import kit
from core.production.motion.kit import W, Comp, captions, esc, progress_bar

FRAME = (40, 300, 1040, 1250)          # map window on the 1080x1920 page
CENTER = ((FRAME[0] + FRAME[2]) / 2, (FRAME[1] + FRAME[3]) / 2)
CAP_Y = 1330
NAMES = {"GRL": "GREENLAND", "AFRICA": "AFRICA"}
SPOKEN = {"GRL": ["greenland"], "AFRICA": ["africa"]}


def geo(focus: list[str], circles: list[list[float]]) -> dict:
    from core.production.motion import ENGINE
    arg = json.dumps({"extent": [[FRAME[0], FRAME[1]], [FRAME[2], FRAME[3]]], "fit": [[-62, -36], [62, 83]],
                      "focus": focus, "circles": circles})
    r = subprocess.run(["node", "lib/geo.mjs", arg], cwd=ENGINE, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"geo.mjs failed: {r.stderr[-1500:]}")
    return json.loads(r.stdout)


def _bbox(d: str) -> tuple[float, float, float, float]:
    nums = [float(x) for x in re.findall(r"-?\d+(?:\.\d+)?", d)]
    xs, ys = nums[0::2], nums[1::2]
    return min(xs), min(ys), max(xs), max(ys)


def design(plan: dict) -> Comp:
    th = plan["theme"]
    col = th["colors"]
    paper, navy, red, water, harbor = col["bg"], col["fg"], col["accent"], col.get("water", col["bg"]), col.get("muted", col["fg"])
    disp, text = th["display"], th["text"]
    c = Comp(plan, title=plan["title"])
    c.libs += ["d3-array", "d3-geo"]
    scenes = plan["scenes"]
    focus = []
    for sc in scenes:
        for code in sc["kv"].get("highlight", "").split(","):
            if code.strip() and code.strip() not in focus:
                focus.append(code.strip())
    circles = [[20, 0, 6], [20, 30, 6], [20, 52, 6], [-42, 72, 6]]
    g = geo(focus, circles)
    shapes = {f["code"]: f for f in g["focus"]}
    mover = focus[0] if focus else None
    target = focus[1] if len(focus) > 1 else None

    c.css.append(f"""
    .page {{ background: {paper}; }}
    #mapframe {{ position: absolute; left: {FRAME[0]}px; top: {FRAME[1]}px; width: {FRAME[2] - FRAME[0]}px;
      height: {FRAME[3] - FRAME[1]}px; border-radius: 30px; overflow: hidden; background: {water}; z-index: 2;
      box-shadow: 0 0 0 6px {navy}; }}
    #cam {{ position: absolute; left: {-FRAME[0]}px; top: {-FRAME[1]}px; width: {W}px; height: 1920px; transform-origin: 0 0; }}
    #cam svg {{ position: absolute; left: 0; top: 0; width: {W}px; height: 1920px; overflow: visible; }}
    .lbl {{ font-family: '{disp}'; font-weight: 900; font-size: 44px; letter-spacing: 3px; fill: #fff; stroke: {navy};
      stroke-width: 8px; paint-order: stroke; }}
    .chip {{ position: absolute; left: 60px; top: 176px; font-family: '{text}'; font-weight: 600; font-size: 40px;
      letter-spacing: 0.06em; color: #fff; background: {navy}; padding: 14px 24px; border-radius: 12px; white-space: nowrap; }}
    .chip b {{ color: {red}; filter: brightness(1.25); }}
    .eyebrow {{ position: absolute; left: 62px; top: 112px; font-family: '{text}'; font-weight: 600; font-size: 30px;
      letter-spacing: 0.22em; color: {harbor}; text-transform: uppercase; }}
    .big {{ position: absolute; left: 56px; top: 70px; font-family: '{disp}'; font-weight: 900; font-size: 210px;
      line-height: 1; display: flex; align-items: flex-end; gap: 26px; color: {red}; -webkit-text-stroke: 14px {paper}; paint-order: stroke fill; z-index: 20; }}
    .big small {{ display: block; font-size: 46px; line-height: 1.05; color: {navy}; -webkit-text-stroke: 0; letter-spacing: 0.02em;
      margin-bottom: 30px; max-width: 330px; }}
    .bars {{ position: absolute; left: 60px; right: 60px; top: 1470px; }}
    .bar {{ position: relative; height: 54px; margin-bottom: 22px; }}
    .bar i {{ position: absolute; left: 0; top: 0; bottom: 0; border-radius: 10px; transform-origin: 0 50%; }}
    .bar span {{ position: absolute; top: 8px; font-family: '{text}'; font-weight: 600; font-size: 32px;
      color: {navy}; white-space: nowrap; }}
    """)

    # ---------------------------------------------------------------- the map (whole film)
    d = shapes.get
    lbls = []
    for code, f in shapes.items():
        if code in NAMES:
            x, y = f["xy"]
            lbls.append(f'<text class="lbl" id="lb-{code}" x="{x}" y="{y + 14}" text-anchor="middle">{NAMES[code]}</text>')
    world = "".join(f'<path d="{p}"/>' for p in g["world"])
    par = "".join(f'<line id="par{p["lat"]}" x1="{FRAME[0]}" x2="{FRAME[2]}" y1="{p["y"]}" y2="{p["y"]}" '
                  f'stroke="{navy}" stroke-width="{4 if p["lat"] == 0 else 2.5}" stroke-dasharray="{"14 10" if p["lat"] == 0 else "6 10"}" '
                  f'opacity="0"/>' for p in g["parallels"])
    circ = "".join(f'<path id="tc{k}" d="{ci["d"]}" fill="{red}" fill-opacity="0.32" stroke="{red}" stroke-width="4" opacity="0"/>'
                   for k, ci in enumerate(g["circles"]))
    tgt = shapes.get(target)
    mov = shapes.get(mover)
    icons = ""
    svg = f"""<svg viewBox="0 0 {W} 1920">
      <path d="{g['graticule']}" fill="none" stroke="{navy}" stroke-opacity="0.10" stroke-width="1.5"/>
      <g id="world" fill="{paper}" stroke="{navy}" stroke-opacity="0.30" stroke-width="1.1">{world}</g>
      {f'<path id="sh-{target}" d="{tgt["d"]}" fill="{harbor}" stroke="{navy}" stroke-width="2"/>' if tgt else ''}
      {f'<path id="sh-{mover}" d="{mov["d"]}" fill="{red}" stroke="{navy}" stroke-width="2"/>' if mov else ''}
      {f'<path id="ghost" d="{mov["d"]}" fill="none" stroke="{red}" stroke-width="4" stroke-dasharray="10 10" opacity="0"/>' if mov else ''}
      {par}{circ}
      <g id="icons"></g>
      {f'<path id="mover" d="{mov["d"]}" fill="{red}" stroke="{navy}" stroke-width="2.5" opacity="0"/>' if mov else ''}
      {''.join(lbls)}
    </svg>"""
    c.clip(f'<div id="mapframe"><div id="cam">{svg}</div></div><div class="eyebrow" id="eyebrow">True size</div>',
           0, c.total, cls="page", track=1, role="scene", style="z-index:1")
    c.fromTo("#eyebrow", 0.1, 0.5, {"x": -80, "opacity": 0}, {"x": 0, "opacity": 1}, "expo.out")

    def cam(t: float, dur: float, scale: float, at: tuple[float, float], ease: str = "power3.inOut", note: str = "camera"):
        """Move the camera so page point `at` sits in the middle of the map window, at `scale`."""
        x = CENTER[0] - scale * at[0]
        y = CENTER[1] - scale * at[1]
        c.to("#cam", t, dur, {"scale": scale, "x": round(x, 1), "y": round(y, 1)}, ease, note=note)

    # the true-size move, computed in the page with the same projection as geo.mjs
    if mov and tgt:
        c.scripts.append(f"""
    const PROJ = d3.geoMercator().scale({g['projection']['scale']}).translate({json.dumps(g['projection']['translate'])});
    const PATH = d3.geoPath(PROJ);
    const MOVER = {json.dumps(mov['geo'], separators=(',', ':'))};
    const FROM = {json.dumps(mov['centroid'])}, TO = {json.dumps(tgt['centroid'])};
    function moved(p) {{
      const at = [FROM[0] + (TO[0] - FROM[0]) * p, FROM[1] + (TO[1] - FROM[1]) * p];
      const a = d3.geoRotation([-FROM[0], -FROM[1]]), b = d3.geoRotation([-at[0], -at[1]]);
      const ring = (r) => r.map((pt) => b.invert(a(pt)));
      const gm = MOVER.geometry;
      const coords = gm.type === 'Polygon' ? gm.coordinates.map(ring) : gm.coordinates.map((poly) => poly.map(ring));
      return {{type: 'Feature', geometry: {{type: gm.type, coordinates: coords}}}};
    }}
    const SLIDE = {{p: 0}};
    const drawMover = () => document.getElementById('mover').setAttribute('d', PATH(moved(SLIDE.p)));
    const ICON = PATH(moved(1));
    """)

    stamped = 0
    for i, sc in enumerate(scenes):
        s0, s1 = sc["start"], sc["end"]
        label = sc["kv"].get("label")
        if label:
            cid = c.uid("chip")
            body = esc(label).replace("·", "<b>·</b>")
            c.clip(f'<div class="chip" id="{cid}">{body}</div>', s0, s1, track=3, role="label", style="z-index:30")
            t = c.cue(i, *re.findall(r"[A-Za-z]+", label)[:1], default=s0 + 0.3)
            t = min(max(t, s0 + 0.1), s1 - 0.5)
            c.fromTo(f"#{cid}", t, 0.45, {"y": -40, "opacity": 0, "scale": 0.9}, {"y": 0, "opacity": 1, "scale": 1},
                     "back.out(2)", note="label")
            c.hit(t, "tick")

        if sc["type"] == "map" and sc["kv"].get("mode", "mercator") == "mercator" and i == 0:
            # open close on the mover, pull back to the whole map on "map"
            if mov:
                cam(0, 0.01, 2.3, tuple(mov["xy"]), "none", note="open close")
            cam(c.cue(i, "map", default=0.3), 1.6, 1.0, CENTER, "expo.inOut", note="pull back")
            c.hit(c.cue(i, "map", default=0.3), "whoosh")
            for code in shapes:
                t = c.cue(i, *SPOKEN.get(code, [code]), default=s0 + 0.5)
                c.fromTo(f"#lb-{code}", t, 0.4, {"scale": 0.3, "opacity": 0, "transformOrigin": "50% 50%"},
                         {"scale": 1, "opacity": 1}, "back.out(2.5)", note="name")
                c.fromTo(f"#sh-{code}", t, 0.5, {"fillOpacity": 0.3}, {"fillOpacity": 1}, "power2.out")
                c.hit(t, "pop")
            t = c.cue(i, "same", "size", default=s1 - 1.0)
            for code in shapes:
                c.fromTo(f"#sh-{code}", t, 0.25, {"scale": 1, "transformOrigin": "50% 50%"},
                         {"scale": 1.07, "repeat": 3, "yoyo": True}, "sine.inOut", note="same size?")
            c.hit(t, "thud", 0.6)

        elif sc["type"] == "map" and sc["kv"].get("mode", "mercator") == "mercator" and i < len(scenes) - 1:
            # explain the stretch: compass, equator, circles that balloon toward the pole
            t_eq = c.cue(i, "equator", default=s0 + 1.5)
            c.fromTo("#par0", t_eq - 0.1, 0.6, {"opacity": 0, "scaleX": 0, "transformOrigin": "0% 50%"},
                     {"opacity": 1, "scaleX": 1}, "power3.inOut", note="equator draws")
            c.hit(t_eq - 0.1, "whoosh", 0.8)
            t_st = c.cue(i, "stretch", default=t_eq - 1.0)
            for k in range(len(circles)):
                tk = t_st + 0.32 * k
                c.fromTo(f"#tc{k}", tk, 0.45, {"opacity": 0, "scale": 0.2, "transformOrigin": "50% 50%"},
                         {"opacity": 1, "scale": 1}, "back.out(1.7)", note="equal circles")
                c.hit(tk, "pop", 0.8 + 0.1 * k)
            for k, p in enumerate(g["parallels"][1:]):
                c.fromTo(f"#par{p['lat']}", t_eq + 0.4 + 0.15 * k, 0.4, {"opacity": 0}, {"opacity": 0.55}, "power1.out")
            t_n = c.cue(i, "north", "far", default=s1 - 1.2)
            if mov:
                cam(t_n - 0.3, 1.2, 1.45, (mov["xy"][0] + 60, mov["xy"][1] + 60), note="push to the north")
            cam(s1 - 0.5, 0.6, 1.0, CENTER, note="back to the map")

        elif sc["type"] == "map" and sc["kv"].get("mode") == "truesize" and mov and tgt:
            t = c.cue(i, "slide", default=s0 + 0.4)
            for k in range(len(circles)):
                c.to(f"#tc{k}", s0, 0.3, {"opacity": 0}, "power1.out")
            for p in g["parallels"]:
                c.to(f"#par{p['lat']}", s0, 0.3, {"opacity": 0.25 if p["lat"] == 0 else 0}, "power1.out")
            c.set("#mover", t, {"opacity": 1})
            c.fromTo("#ghost", t, 0.3, {"opacity": 0}, {"opacity": 0.9}, "power1.out", note="where it was")
            c.to(f"#sh-{mover}", t, 0.3, {"opacity": 0.0}, "power1.out")
            c.to(f"#lb-{mover}", t, 0.3, {"opacity": 0.0}, "power1.out")
            dur = max(2.2, min(3.4, c.cue(i, "real", "size", default=t + 2.6, end=True) - t))
            c.raw_tween(t, dur, f'tl.fromTo(SLIDE,{{p:0}},{{p:1,duration:{dur},ease:"power2.inOut",onUpdate:drawMover}},{t});')
            cam(t, dur, 1.35, tuple(tgt["xy"]), note="follow the slide")
            c.hit(t, "swell")
            c.hit(t + dur - 0.1, "thud")
            # the figures, as spoken
            bars = c.uid("bars")
            km = {code: f["km2"] for code, f in shapes.items()}
            big = max(km.values())
            rows = []
            for code, name, colr, needle in [(mover, "Greenland", red, "two"), (target, "Africa", harbor, "thirty")]:
                rows.append((code, name, colr, needle))
            nums = _figures(label or "")
            html = ['<div class="bars">']
            for k, (code, name, colr, needle) in enumerate(rows):
                w = round(960 * km[code] / big)
                w = max(w, 24)
                inside = w > 520
                html.append(f'<div class="bar"><i id="{bars}-{k}" style="width:{w}px;background:{colr}"></i>'
                            f'<span id="{bars}-t{k}" style="left:{18 if inside else w + 16}px;{"color:#fff" if inside else ""}">'
                            f'{name} {esc(nums[k]) if k < len(nums) else ""}</span></div>')
            html.append("</div>")
            c.clip("".join(html), s0, s1, track=4, role="data", style="z-index:25")
            for k, (code, name, colr, needle) in enumerate(rows):
                tk = min(max(c.cue(i, needle, default=t + dur + 0.5 * k), s0 + 0.3), s1 - 0.4)
                c.fromTo(f"#{bars}-{k}", tk, 0.9, {"scaleX": 0}, {"scaleX": 1}, "power4.out", note="area bar")
                c.fromTo(f"#{bars}-t{k}", tk + 0.2, 0.4, {"opacity": 0, "x": -20}, {"opacity": 1, "x": 0}, "power2.out")
                c.hit(tk, "tick")

        elif sc["type"] == "number":
            num = sc["args"][0] if sc["args"] else ""
            sub = sc["args"][1] if len(sc["args"]) > 1 else ""
            n = int(re.sub(r"\D", "", num) or 0)
            nid = c.uid("num")
            c.clip(f'<div class="big"><span><span id="{nid}">0</span>{esc(re.sub(r"[0-9]", "", num))}</span>'
                   f'<small>{esc(sub)}</small></div>', s0, s1, track=4, role="number", style="z-index:20")
            t = c.cue(i, "fourteen", num, default=s0 + 0.2)
            t = max(s0 + 0.05, t - 0.9)
            c.to("#world", s0, 0.4, {"opacity": 0.35}, "power1.out")
            c.to("#eyebrow", s0, 0.3, {"opacity": 0}, "power1.out")
            for code in shapes:
                c.to(f"#lb-{code}", s0, 0.3, {"opacity": 0}, "power1.out")
            c.to("#mover", s0, 0.4, {"opacity": 0.0}, "power1.out")
            c.to("#ghost", s0, 0.4, {"opacity": 0.0}, "power1.out")
            if tgt and mov and n:
                stamped = n
                # n true-size copies of the mover, stamped over the target in a grid
                x0, y0, x1, y1 = _bbox(tgt["d"])
                cols = 4
                rows_n = -(-n // cols)
                cw, ch = (x1 - x0) / cols, (y1 - y0) / rows_n
                c.scripts.append(f"""
    (function () {{
      const g = document.getElementById('icons');
      const ib = (() => {{ const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.setAttribute('d', ICON); g.appendChild(p); const b = p.getBBox(); g.removeChild(p); return b; }})();
      for (let k = 0; k < {n}; k++) {{
        const col = k % {cols}, row = Math.floor(k / {cols});
        const cx = {x0} + {cw} * (col + 0.5), cy = {y0} + {ch} * (row + 0.5);
        const wrap = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        wrap.setAttribute('transform', `translate(${{cx - (ib.x + ib.width / 2)}},${{cy - (ib.y + ib.height / 2)}})`);
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.setAttribute('d', ICON); p.setAttribute('id', 'ic' + k); p.setAttribute('fill', '{red}');
        p.setAttribute('stroke', '{paper}'); p.setAttribute('stroke-width', '2'); p.setAttribute('opacity', '0');
        wrap.appendChild(p); g.appendChild(wrap);
      }}
    }})();""")
                cam(s0, 0.8, 1.25, (round((x0 + x1) / 2), round((y0 + y1) / 2)), note="frame the target")
                step = 0.85 / n * 1.0
                for k in range(n):
                    tk = t + step * k
                    c.fromTo(f"#ic{k}", tk, 0.3, {"opacity": 0, "scale": 2.2, "transformOrigin": "50% 50%"},
                             {"opacity": 1, "scale": 1}, "back.out(2)", note="greenland stamp")
                    c.hit(tk, "pop", 0.7)
                c.fromTo(f"#{nid}", t, 0.85 + 0.3, {"textContent": 0}, {"textContent": n, "snap": {"textContent": 1}},
                         "power1.in", note="count")
                c.fromTo(".big", t, 0.35, {"scale": 0.6, "opacity": 0, "transformOrigin": "0% 50%"},
                         {"scale": 1, "opacity": 1}, "back.out(2)")
                c.hit(t + 1.15, "thud")
            for needle in ("twins", "close"):
                tn = c.cue(i, needle, default=-1)
                if tn > 0:
                    c.fromTo(".big", tn, 0.18, {"x": 0}, {"x": -16, "repeat": 3, "yoyo": True}, "sine.inOut", note="not twins")
                    c.hit(tn, "tick")

        elif sc["type"] == "map" and i == len(scenes) - 1:
            # back to the map we grew up with: the shape swells as it climbs (the lie, in motion)
            c.to("#world", s0, 0.4, {"opacity": 1}, "power1.out")
            c.to("#eyebrow", s0, 0.4, {"opacity": 1}, "power1.out")
            if target:
                c.to(f"#lb-{target}", s0 + 0.3, 0.4, {"opacity": 1}, "power1.out")
            for k in range(stamped):
                c.to(f"#ic{k}", s0 + 0.02 * k, 0.3, {"opacity": 0, "scale": 0.4}, "power2.in")
            cam(s0, 0.8, 1.0, CENTER, note="whole map")
            if mov and tgt:
                t = c.cue(i, "remember", "map", default=s0 + 0.6)
                dur = 2.4
                c.set("#mover", s0, {"opacity": 1})
                c.raw_tween(t, dur, f'tl.fromTo(SLIDE,{{p:1}},{{p:0,duration:{dur},ease:"power2.inOut",onUpdate:drawMover,'
                                    f'immediateRender:false}},{t});')
                c.hit(t, "swell")
            t_f = c.cue(i, "farther", default=s0 + 2.0)
            for k, p in enumerate(g["parallels"]):
                c.fromTo(f"#par{p['lat']}", t_f + 0.18 * k, 0.35, {"opacity": 0}, {"opacity": 0.8}, "power2.out",
                         note="latitudes light up")
                c.hit(t_f + 0.18 * k, "tick", 0.7)
            t_l = c.cue(i, "lie", default=s1 - 1.0)
            c.fromTo("#mover", t_l, 0.22, {"scale": 1, "transformOrigin": "50% 50%"}, {"scale": 1.06, "repeat": 3, "yoyo": True},
                     "sine.inOut", note="the lie")
            c.hit(t_l, "thud")

        # scene seams: a quick camera nudge so cuts land on motion
        if i:
            c.fromTo("#mapframe", s0, 0.3, {"rotation": 0}, {"rotation": 0.6 if i % 2 else -0.6, "repeat": 1, "yoyo": True},
                     "sine.inOut", note="seam")

    # quiet life in the water through the whole film
    c.fromTo("#world", 0, c.total, {"y": 0}, {"y": -6}, "none", note="drift")
    captions(c, y=CAP_Y, size=64, font=disp, fg=navy, accent=red, stroke=paper, max_words=3, max_chars=18, upper=True,
             weight=900)
    progress_bar(c, color=red, track_color=f"{harbor}40")
    return c


def _figures(label: str) -> list[str]:
    """'Greenland 2.17M km² · Africa 30.3M km²' -> ['2.17M km²', '30.3M km²'] (shown as written in the script)."""
    return re.findall(r"\d[\d.,]*\s*[A-Za-z]*\s*km²", label)
