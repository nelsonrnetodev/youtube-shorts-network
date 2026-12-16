"""Motion design "explainer" (P-24, P-27): one grammar for every channel, themed per channel.

The daily agents (core/agents/) write scripts whose bracket directions pick a scene type
and its data; this design turns them into a HyperFrames composition in the channel's own
palette, fonts and texture. Every visual is drawn from code: Lucide icons (ISC licence,
motion/node_modules/lucide-static), numbers, bars and type. There is no stock or
AI-generated picture of a real person, place or event.

Scene types (docs/production/motion.md, "explainer"):
    [hook: Headline in a few words ; icon=rocket]
    [icon: globe | Label under the icon ; also=moon,sun]
    [number: 14 | times larger ; prefix=$ ; suffix=× ; from=0]
    [compare: Africa | 30.4 | Greenland | 2.2 ; unit=million km²]
    [steps: First thing | Second thing | Third thing]
    [date: 1912 | The year it sank]
    [quote: The line on screen | Attribution]
    [reveal: The payoff ; icon=lightbulb]

Grammar:
- Each scene enters on its first spoken word, with a transition and a sound cue.
- Elements fire on the narration words that name them (cue = prefix match on the word).
- The stage always drifts and pushes slowly, so nothing stands still (dead-zone gate).
- Captions light each word as it is spoken. A progress bar fills over the film.
- mood "analog" (horror): film grain, scanlines, a running VHS timecode, flicker cuts.
"""
from __future__ import annotations

import re
from functools import lru_cache

from core.channels.channel_config import ROOT
from core.production.motion.kit import H, W, Comp, captions, esc, fit_size, norm, progress_bar

ICONS = ROOT / "motion" / "node_modules" / "lucide-static" / "icons"
FALLBACK_ICON = "sparkles"
STAGE_TOP, STAGE_H = 250, 930
CAP_Y = 1300
RIGHT_SAFE = 150          # Shorts UI buttons live on the right edge
STOP = {"the", "a", "an", "of", "and", "to", "in", "on", "is", "it", "its", "that", "this", "for", "with", "was", "are",
        "by", "as", "at", "from", "or", "be", "you", "your", "but", "not", "than", "into", "about"}


# ---------------------------------------------------------------- icons

@lru_cache(maxsize=None)
def icon_names() -> frozenset[str]:
    return frozenset(p.stem for p in ICONS.glob("*.svg")) if ICONS.exists() else frozenset()


def has_icon(name: str) -> bool:
    return name in icon_names()


@lru_cache(maxsize=None)
def _icon_inner(name: str) -> str:
    name = name if has_icon(name) else FALLBACK_ICON
    svg = (ICONS / f"{name}.svg").read_text(encoding="utf-8")
    inner = svg[svg.index(">", svg.index("<svg")) + 1: svg.rindex("</svg>")]
    inner = re.sub(r"<!--.*?-->", "", inner, flags=re.S)
    # every stroke element can be drawn on: pathLength=1 + dash offset 1 -> 0
    return re.sub(r"<(path|circle|rect|line|polyline|polygon|ellipse)\b", r'<\1 pathLength="1" class="dr"', inner).strip()


def icon_svg(name: str, *, size: int, color: str, stroke: float = 1.6, id: str = "") -> str:
    return (f'<svg {f"id={chr(34)}{id}{chr(34)} " if id else ""}viewBox="0 0 24 24" width="{size}" height="{size}" fill="none" '
            f'stroke="{color}" stroke-width="{stroke}" stroke-linecap="round" stroke-linejoin="round" '
            f'style="overflow:visible">{_icon_inner(name)}</svg>')


# ---------------------------------------------------------------- numbers

NUM = re.compile(r"-?\d[\d,]*(?:\.\d+)?")


def parse_number(s: str) -> tuple[float, int] | None:
    m = NUM.search(str(s))
    if not m:
        return None
    raw = m.group(0).replace(",", "")
    decimals = len(raw.split(".")[1]) if "." in raw else 0
    return float(raw), decimals


def _counter_js(var: str, el: str, frm: float, to: float, decimals: int, prefix: str, suffix: str, t: float, dur: float,
                grouped: bool) -> str:
    fmt = (f"(o.v).toLocaleString('en-US',{{minimumFractionDigits:{decimals},maximumFractionDigits:{decimals}}})"
           if grouped else f"(o.v).toFixed({decimals})")
    return (f'tl.fromTo({var},{{v:{frm}}},{{v:{to},duration:{dur},ease:"power2.out",onUpdate:function(){{'
            f'var o={var};document.getElementById("{el}").textContent={prefix!r}+{fmt}+{suffix!r};}}}},{t});')


# ---------------------------------------------------------------- helpers

def _words_of(text: str) -> list[str]:
    return [w for w in re.findall(r"[A-Za-z0-9']+", text) if w.lower() not in STOP]


def _cue_for(c: Comp, i: int, text: str, default: float) -> float:
    """When the narration says the most telling word of `text` (longest non-stop word first)."""
    for w in sorted(_words_of(text), key=len, reverse=True)[:3]:
        t = c.cue(i, w[:max(4, len(w) - 2)] if len(w) > 5 else w, default=-1)
        if t >= 0:
            return t
    return default


def _clamp(t: float, s0: float, s1: float, tail: float = 0.35) -> float:
    return round(min(max(t, s0 + 0.08), max(s0 + 0.08, s1 - tail)), 3)


def _pal(th: dict) -> dict:
    col = th["colors"]
    return {"bg": col["bg"], "fg": col["fg"], "accent": col["accent"], "accent2": col.get("accent2", col["accent"]),
            "panel": col.get("panel", col["bg"]), "muted": col.get("muted", col["fg"])}


# ---------------------------------------------------------------- design

def design(plan: dict) -> Comp:
    th = plan["theme"]
    p = _pal(th)
    mood = th.get("mood", "dark")
    pattern = th.get("pattern", "dots")
    disp, text, mono = th["display"], th["text"], th["mono"]
    c = Comp(plan, title=plan["title"])
    analog = mood == "analog"

    c.css.append(f"""
    .bg {{ background: {p['bg']}; }}
    #root, #root * {{ font-variant-numeric: lining-nums; }}  /* old-style figures (Cormorant) read 1 as I */
    .tex {{ position: absolute; inset: -200px; will-change: transform; }}
    .stage {{ position: absolute; left: 0; top: {STAGE_TOP}px; width: {W}px; height: {STAGE_H}px; }}
    .center {{ position: absolute; left: 60px; right: {RIGHT_SAFE - 30}px; text-align: center; }}
    .hl {{ font-family: '{disp}'; font-weight: 800; color: {p['fg']}; line-height: 1.02; letter-spacing: -0.01em; }}
    .hl .k {{ display: inline-block; margin: 0 0.14em; transform-origin: 50% 85%; }}
    .hl .k.ac {{ color: {p['accent']}; }}
    .lab {{ font-family: '{text}'; font-weight: 700; color: {p['fg']}; font-size: 60px; line-height: 1.1; }}
    .chip {{ display: inline-block; font-family: '{mono}'; font-weight: 600; font-size: 38px; letter-spacing: 0.08em;
      color: {p['bg']}; background: {p['accent']}; padding: 10px 24px 8px; border-radius: 10px; text-transform: uppercase; }}
    .halo {{ position: absolute; border-radius: 50%; border: 6px solid {p['accent']}; opacity: .9; }}
    .halo.d {{ border-style: dashed; border-color: {p['muted']}; border-width: 4px; opacity: .6; }}
    .disc {{ position: absolute; border-radius: 50%; background: {p['panel']}; }}
    .dr {{ stroke-dasharray: 1; stroke-dashoffset: 0; }}
    .big {{ font-family: '{disp}'; font-weight: 900; color: {p['accent']}; line-height: 1; letter-spacing: -0.02em;
      font-variant-numeric: lining-nums tabular-nums; white-space: nowrap; }}
    .bar {{ position: absolute; left: 90px; height: 120px; border-radius: 18px; transform-origin: 0 50%; }}
    .bar-l {{ position: absolute; left: 90px; font-family: '{text}'; font-weight: 700; font-size: 52px; color: {p['fg']}; }}
    .bar-v {{ position: absolute; font-family: '{disp}'; font-weight: 900; font-size: 64px; color: {p['fg']};
      font-variant-numeric: lining-nums tabular-nums; white-space: nowrap; }}
    .step {{ position: absolute; left: 90px; right: {RIGHT_SAFE}px; display: flex; align-items: center; gap: 34px; }}
    .step .n {{ flex: none; width: 104px; height: 104px; border-radius: 50%; background: {p['accent']}; color: {p['bg']};
      font-family: '{disp}'; font-weight: 900; font-size: 58px; display: flex; align-items: center; justify-content: center; }}
    .step .t {{ font-family: '{text}'; font-weight: 700; font-size: 56px; color: {p['fg']}; line-height: 1.12; }}
    .rule {{ position: absolute; height: 10px; border-radius: 5px; background: {p['accent']}; transform-origin: 0 50%; }}
    .q {{ font-family: '{disp}'; font-weight: 700; font-style: italic; color: {p['fg']}; line-height: 1.12; }}
    .qm {{ font-family: '{disp}'; font-weight: 900; color: {p['accent']}; font-size: 300px; line-height: .8; }}
    .ray {{ position: absolute; left: 50%; top: 50%; width: 14px; height: 300px; margin-left: -7px; margin-top: -300px;
      transform-origin: 50% 100%; background: linear-gradient({p['accent']}, transparent); border-radius: 7px; }}
    .tick {{ position: absolute; top: 0; width: 6px; height: 46px; background: {p['muted']}; }}
    .wipe {{ position: absolute; inset: 0; background: {p['accent']}; }}
    .mark {{ position: absolute; left: 70px; top: 150px; font-family: '{mono}'; font-weight: 600; font-size: 30px;
      letter-spacing: .18em; color: {p['muted']}; text-transform: uppercase; z-index: 30; }}
    """)

    # ---- ambient layers: texture drift for the whole film (never a dead zone)
    c.clip(f'<div class="tex" id="tex">{_texture(pattern, p)}</div>', 0, c.total, cls="bg", track=0,
           role="background", style="z-index:0")
    c.fromTo("#tex", 0, c.total, {"x": 0, "y": 0, "rotation": 0},
             {"x": -60, "y": -180, "rotation": 2 if pattern in ("stars", "molecules") else 0}, "none", note="texture drift")
    if analog:
        _analog(c, p, mono)
    mark = (plan.get("series") or {}).get("name") or ""
    if mark:
        c.clip(f'<div class="mark" id="mk">{esc(mark)}</div>', 0, c.total, track=7, role="furniture")
        c.fromTo("#mk", 0.2, 0.6, {"opacity": 0, "x": -30}, {"opacity": 1, "x": 0}, "power2.out")

    for i, sc in enumerate(plan["scenes"]):
        fn = SCENES.get(sc["type"], _hook if i == 0 else _icon)
        fn(c, i, sc, p, th)
        if i:
            _transition(c, sc["start"], p, analog, i)

    captions(c, y=CAP_Y, size=62, font=text if analog else disp, fg=p["fg"], accent=p["accent"], stroke=p["bg"],
             max_words=4, max_chars=22, weight=800)
    progress_bar(c, color=p["accent"], track_color=f"{p['muted']}40")
    return c


# ---------------------------------------------------------------- furniture

def _texture(pattern: str, p: dict) -> str:
    m = p["muted"]
    if pattern == "grid":
        return (f'<div style="position:absolute;inset:0;background-image:linear-gradient({m}22 2px,transparent 2px),'
                f'linear-gradient(90deg,{m}22 2px,transparent 2px);background-size:90px 90px"></div>')
    if pattern == "blueprint":
        return (f'<div style="position:absolute;inset:0;background-image:linear-gradient({m}30 2px,transparent 2px),'
                f'linear-gradient(90deg,{m}30 2px,transparent 2px),linear-gradient({m}14 1px,transparent 1px),'
                f'linear-gradient(90deg,{m}14 1px,transparent 1px);background-size:180px 180px,180px 180px,36px 36px,36px 36px"></div>')
    if pattern == "stars":
        dots = "".join(f'<circle cx="{(k * 397) % 1480}" cy="{(k * 677) % 2320}" r="{1.2 + (k % 4) * 0.7}" fill="{p["fg"]}" '
                       f'opacity="{0.25 + (k % 5) * 0.12:.2f}"/>' for k in range(170))
        return f'<svg width="1480" height="2320" style="position:absolute;left:0;top:0">{dots}</svg>'
    if pattern == "molecules":
        out = []
        for k in range(26):
            x, y, r = (k * 331) % 1400, (k * 523) % 2300, 14 + (k % 4) * 8
            col = [p["accent"], p["accent2"], p["muted"]][k % 3]
            out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{col}" opacity=".22"/>'
                       f'<line x1="{x}" y1="{y}" x2="{x + 60}" y2="{y + 44}" stroke="{col}" stroke-width="6" opacity=".22"/>'
                       f'<circle cx="{x + 60}" cy="{y + 44}" r="{r * .6:.0f}" fill="{col}" opacity=".22"/>')
        return f'<svg width="1480" height="2320" style="position:absolute;left:0;top:0">{"".join(out)}</svg>'
    if pattern == "paper":
        return (f'<div style="position:absolute;inset:0;background-image:repeating-linear-gradient(0deg,{m}18 0 2px,transparent 2px 58px)">'
                f'</div>')
    if pattern == "noise":
        return ('<svg width="1480" height="2320" style="position:absolute;left:0;top:0;opacity:.55"><filter id="nz">'
                '<feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="7"/>'
                '<feColorMatrix values="0 0 0 0 0.1  0 0 0 0 0.11  0 0 0 0 0.1  0 0 0 .9 0"/></filter>'
                '<rect width="1480" height="2320" filter="url(#nz)"/></svg>')
    return f'<div style="position:absolute;inset:0;background-image:radial-gradient({m}30 2.4px,transparent 2.8px);background-size:48px 48px"></div>'


def _analog(c: Comp, p: dict, mono: str) -> None:
    """Found-footage furniture: grain, scanlines, a vignette and a running VHS timecode."""
    c.css.append(f"""
    #grain {{ position: absolute; inset: -60px; opacity: .10; will-change: transform; background-image:
      repeating-radial-gradient(circle at 17% 32%, #fff 0 1px, transparent 1px 3px),
      repeating-radial-gradient(circle at 73% 61%, #fff 0 1px, transparent 1px 4px); }}
    #scan {{ position: absolute; inset: 0; background: repeating-linear-gradient(0deg, rgba(0,0,0,.22) 0 2px, transparent 2px 5px); }}
    #vig {{ position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,.75) 100%); }}
    #tc {{ position: absolute; left: 70px; top: 170px; font-family: '{mono}'; font-size: 54px; color: {p['fg']};
      letter-spacing: .06em; }}
    #tc b {{ color: {p['accent']}; font-weight: 400; }}
    """)
    c.clip('<div id="grain"></div><div id="scan"></div><div id="vig"></div>', 0, c.total, track=8, role="furniture",
           style="z-index:35;pointer-events:none")
    steps = max(1, int(c.total / 0.12))   # grain jumps ~8x a second: film-like, and the encoder can keep up
    c.fromTo("#grain", 0, c.total, {"x": 0, "y": 0}, {"x": 37, "y": -23, "ease": f"steps({steps})"}, "none", note="grain")
    c.clip('<div id="tc"><b>&#9679;</b> PLAY <span id="tcv">03:12:00</span></div>', 0, c.total, track=7,
           role="furniture", style="z-index:36")
    c.scripts.append("var TC={v:0};")
    c.raw_tween(0, c.total, f'tl.fromTo(TC,{{v:0}},{{v:{c.total},duration:{c.total},ease:"none",onUpdate:function(){{'
                            f'var s=Math.floor(TC.v),f=Math.floor((TC.v-s)*30);document.getElementById("tcv").textContent='
                            f'"03:"+String(12+Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")+":"+String(f).padStart(2,"0");}}}},0);')
    c.fromTo("#tc b", 0, 0.5, {"opacity": 1}, {"opacity": 0.15, "repeat": max(1, int(c.total / 0.5) - 1), "yoyo": True},
             "steps(1)", note="rec blink")


def _transition(c: Comp, t: float, p: dict, analog: bool, i: int) -> None:
    wid = c.uid("tr")
    if analog:
        c.clip(f'<div id="{wid}" style="position:absolute;inset:0;background:{p["fg"]};mix-blend-mode:difference"></div>',
               t - 0.06, t + 0.16, track=8, role="transition", style="z-index:45")
        c.fromTo(f"#{wid}", t - 0.06, 0.2, {"opacity": 0.9, "x": -40}, {"opacity": 0, "x": 30}, "steps(4)", note="glitch cut")
        c.hit(t - 0.06, "thud", 0.7)
        return
    kind = i % 3
    if kind == 0:
        c.clip(f'<div class="wipe" id="{wid}"></div>', t - 0.22, t + 0.24, track=8, role="transition", style="z-index:45")
        c.fromTo(f"#{wid}", t - 0.22, 0.46, {"xPercent": -100}, {"xPercent": 100}, "power2.inOut", note="wipe")
    elif kind == 1:
        c.clip(f'<div class="wipe" id="{wid}" style="border-radius:50%;left:{W // 2 - 60}px;top:{H // 2 - 60}px;'
               f'width:120px;height:120px;inset:auto"></div>', t - 0.2, t + 0.22, track=8, role="transition", style="z-index:45")
        c.fromTo(f"#{wid}", t - 0.2, 0.42, {"scale": 0, "opacity": 1}, {"scale": 24, "opacity": 0}, "power2.in", note="iris")
    else:
        c.clip(f'<div class="wipe" id="{wid}"></div>', t - 0.22, t + 0.24, track=8, role="transition", style="z-index:45")
        c.fromTo(f"#{wid}", t - 0.22, 0.46, {"yPercent": 100}, {"yPercent": -100}, "power2.inOut", note="lift")
    c.hit(t - 0.2, "whoosh")


def _scene(c: Comp, i: int, inner: str, push: float = 1.06) -> str:
    sc = c.scenes[i]
    sid = f"s{i}"
    c.clip(f'<div class="stage" id="{sid}">{inner}</div>', sc["start"], sc["end"], track=2, role="scene", style="z-index:5")
    c.fromTo(f"#{sid}", sc["start"], max(0.5, sc["end"] - sc["start"]), {"scale": 1, "y": 0, "transformOrigin": "50% 50%"},
             {"scale": push, "y": -24}, "none", note="stage push")
    return sid


def _draw_icon(c: Comp, sel: str, t: float, dur: float = 0.9) -> None:
    c.fromTo(f"{sel} .dr", t, dur, {"strokeDashoffset": 1}, {"strokeDashoffset": 0, "stagger": 0.08}, "power2.inOut",
             note="icon draws")


def _halo(c: Comp, x: int, y: int, r: int, t: float, s1: float) -> str:
    a, b = c.uid("ha"), c.uid("hb")
    c.fromTo(f"#{a}", t, 0.5, {"scale": 0.2, "opacity": 0}, {"scale": 1, "opacity": 0.9}, "back.out(2)", note="halo")
    c.fromTo(f"#{b}", t, max(0.6, s1 - t), {"rotation": 0, "scale": 0.9}, {"rotation": 120, "scale": 1.04}, "none", note="halo spin")
    return (f'<div class="disc" style="left:{x - r}px;top:{y - r}px;width:{2 * r}px;height:{2 * r}px"></div>'
            f'<div class="halo" id="{a}" style="left:{x - r}px;top:{y - r}px;width:{2 * r - 12}px;height:{2 * r - 12}px"></div>'
            f'<div class="halo d" id="{b}" style="left:{x - r - 40}px;top:{y - r - 40}px;width:{2 * r + 72}px;height:{2 * r + 72}px"></div>')


def _headline(c: Comp, i: int, text: str, *, top: int, width: int, base: int, accent_last: bool = True) -> str:
    sc = c.scenes[i]
    words = text.split()
    size = fit_size(max(words, key=len) if words else text, width, base, ratio=0.62, lo=84)
    if len(text) > 18:
        size = min(size, int(base * 0.78))
    ids = [c.uid("k") for _ in words]
    spans = "".join(f'<span class="k{" ac" if accent_last and k == len(words) - 1 else ""}" id="{w_id}">{esc(w)}</span>'
                    for k, (w_id, w) in enumerate(zip(ids, words)))
    prev = sc["start"] - 0.02
    for k, (w_id, w) in enumerate(zip(ids, words)):
        t = c.cue(i, w, default=-1) if norm(w) and norm(w) not in STOP else -1
        t = t - 0.05 if t >= 0 else prev + 0.12          # unspoken words follow the one before them
        t = _clamp(max(t, prev + 0.08), sc["start"], sc["end"])
        prev = t
        c.fromTo(f"#{w_id}", t, 0.42, {"y": 110, "opacity": 0, "scale": 1.3, "rotation": -6 if k % 2 else 5},
                 {"y": 0, "opacity": 1, "scale": 1, "rotation": 0}, "back.out(1.7)", note="headline word")
        if k == len(words) - 1:
            c.hit(t, "pop")
    return f'<div class="center hl" style="top:{top}px;font-size:{size}px">{spans}</div>'


# ---------------------------------------------------------------- scene types

def _hook(c: Comp, i: int, sc: dict, p: dict, th: dict) -> None:
    s0, s1 = sc["start"], sc["end"]
    head = sc["args"][0] if sc["args"] and sc["args"][0] else c.plan["title"]
    icon = sc["kv"].get("icon", "")
    parts = []
    if icon:
        iid = c.uid("ic")
        parts.append(_halo(c, W // 2 - 30, 250, 170, s0 + 0.05, s1))
        parts.append(f'<div id="{iid}" style="position:absolute;left:{W // 2 - 30 - 110}px;top:{250 - 110}px">'
                     f'{icon_svg(icon, size=220, color=p["accent"], stroke=1.7)}</div>')
        _draw_icon(c, f"#{iid}", s0 + 0.1)
        c.fromTo(f"#{iid}", s0 + 0.1, 0.6, {"scale": 0.4, "rotation": -20}, {"scale": 1, "rotation": 0}, "back.out(2)")
        c.hit(s0 + 0.1, "swell", 0.8)
    parts.append(_headline(c, i, head, top=520 if icon else 330, width=W - 60 - RIGHT_SAFE, base=150))
    rid = c.uid("ru")
    parts.append(f'<div class="rule" id="{rid}" style="left:{W // 2 - 200}px;top:{880 if icon else 760}px;width:340px"></div>')
    c.fromTo(f"#{rid}", _clamp(s0 + 0.6, s0, s1), 0.5, {"scaleX": 0}, {"scaleX": 1}, "power3.inOut", note="underline")
    _scene(c, i, "".join(parts), push=1.08)


def _icon(c: Comp, i: int, sc: dict, p: dict, th: dict) -> None:
    s0, s1 = sc["start"], sc["end"]
    name = (sc["args"][0] if sc["args"] else "") or sc["kv"].get("icon", FALLBACK_ICON)
    label = sc["args"][1] if len(sc["args"]) > 1 else ""
    also = [a.strip() for a in sc["kv"].get("also", "").split(",") if a.strip()][:3]
    cx, cy = W // 2 - 30, 330
    iid = c.uid("ic")
    t = _clamp(min(_cue_for(c, i, label or name.replace("-", " "), s0 + 0.12), s0 + 0.35), s0, s1, 0.8)
    parts = [_halo(c, cx, cy, 230, max(s0, t - 0.15), s1),
             f'<div id="{iid}" style="position:absolute;left:{cx - 150}px;top:{cy - 150}px">'
             f'{icon_svg(name, size=300, color=p["accent"], stroke=1.5)}</div>']
    _draw_icon(c, f"#{iid}", t, 1.0)
    c.fromTo(f"#{iid}", t, 0.55, {"scale": 0.5, "y": 40}, {"scale": 1, "y": 0}, "back.out(1.8)", note="icon in")
    c.fromTo(f"#{iid}", t + 0.6, 0.9, {"rotation": 0}, {"rotation": 4, "repeat": max(1, int((s1 - t - 1.5) / 0.9)), "yoyo": True},
             "sine.inOut", note="icon sway")
    c.hit(t, "paper")
    for k, a in enumerate(also):
        aid = c.uid("ia")
        ang = [-1, 1, 0][k]
        x, y = cx + int(ang * 330) - 70 if ang else cx - 70, cy + (190 if ang else 330)
        parts.append(f'<div id="{aid}" style="position:absolute;left:{x}px;top:{y}px">'
                     f'{icon_svg(a, size=140, color=p["fg"], stroke=1.8)}</div>')
        ta = _clamp(_cue_for(c, i, a.replace("-", " "), t + 0.7 + 0.45 * k), s0, s1, 0.5)
        _draw_icon(c, f"#{aid}", ta, 0.6)
        c.fromTo(f"#{aid}", ta, 0.45, {"scale": 0, "opacity": 0}, {"scale": 1, "opacity": 1}, "back.out(2.5)", note="satellite icon")
        c.hit(ta, "pop", 0.8)
    if label:
        lid = c.uid("lb")
        size = 72 if len(label) < 18 else 58
        parts.append(f'<div class="center lab" id="{lid}" style="top:{cy + (520 if also else 300)}px;font-size:{size}px">'
                     f'{esc(label)}</div>')
        tl_ = _clamp(_cue_for(c, i, label, t + 0.5), s0, s1, 0.4)
        c.fromTo(f"#{lid}", tl_, 0.45, {"y": 50, "opacity": 0}, {"y": 0, "opacity": 1}, "power3.out", note="label")
    _scene(c, i, "".join(parts))


def _number(c: Comp, i: int, sc: dict, p: dict, th: dict) -> None:
    s0, s1 = sc["start"], sc["end"]
    raw = sc["args"][0] if sc["args"] else "0"
    label = sc["args"][1] if len(sc["args"]) > 1 else ""
    parsed = parse_number(raw) or (0.0, 0)
    val, dec = parsed
    prefix, suffix = sc["kv"].get("prefix", ""), sc["kv"].get("suffix", "")
    frm = float(sc["kv"].get("from", 0))
    shown = f"{prefix}{val:,.{dec}f}{suffix}"
    size = fit_size(shown, 600, 280, ratio=0.6, lo=90)
    nid, var = c.uid("nv"), f"N{c.uid('')}"
    t = _clamp(c.cue(i, re.sub(r"[^0-9]", "", raw)[:3] or "x", default=-1) if re.search(r"\d", raw) else -1, s0, s1, 1.0)
    if t <= s0 + 0.1:
        t = _clamp(_cue_for(c, i, label, s0 + 0.3), s0, s1, 1.0)
    t = min(t, _clamp(s0 + 0.45, s0, s1, 1.0))
    dur = min(1.6, max(0.7, s1 - t - 0.4))
    ring = c.uid("rg")
    circ = 2 * 3.14159 * 330
    parts = [f'<svg style="position:absolute;left:{W // 2 - 30 - 380}px;top:{400 - 380}px" width="760" height="760" viewBox="0 0 760 760">'
             f'<circle cx="380" cy="380" r="330" fill="none" stroke="{p["muted"]}" stroke-opacity=".25" stroke-width="26"/>'
             f'<circle id="{ring}" cx="380" cy="380" r="330" fill="none" stroke="{p["accent"]}" stroke-width="26" '
             f'stroke-linecap="round" stroke-dasharray="{circ:.0f}" transform="rotate(-90 380 380)"/></svg>',
             f'<div class="center big" style="top:{400 - size // 2 - 10}px;font-size:{size}px" id="{nid}">'
             f'{esc(prefix)}{frm:,.{dec}f}{esc(suffix)}</div>']
    c.scripts.append(f"var {var}={{v:{frm}}};")
    c.raw_tween(t, dur, _counter_js(var, nid, frm, val, dec, prefix, suffix, t, dur, grouped=abs(val) >= 10000))
    c.fromTo(f"#{ring}", t, dur, {"strokeDashoffset": circ}, {"strokeDashoffset": 0}, "power2.out", note="ring fills")
    c.fromTo(f"#{nid}", t + dur, 0.35, {"scale": 1}, {"scale": 1.12}, "power2.out", note="number lands")
    c.to(f"#{nid}", t + dur + 0.35, 0.4, {"scale": 1}, "back.out(2)")
    for k in range(6):
        c.hit(t + k * dur / 6, "tick", 0.7)
    c.hit(t + dur, "pop")
    if label:
        lid = c.uid("lb")
        parts.append(f'<div class="center lab" id="{lid}" style="top:850px">{esc(label)}</div>')
        c.fromTo(f"#{lid}", _clamp(t + dur * 0.6, s0, s1, 0.3), 0.45, {"y": 40, "opacity": 0}, {"y": 0, "opacity": 1}, "power3.out")
    _scene(c, i, "".join(parts), push=1.05)


def _compare(c: Comp, i: int, sc: dict, p: dict, th: dict) -> None:
    s0, s1 = sc["start"], sc["end"]
    a = sc["args"] + ["", "", "", ""]
    la, va, lb, vb = a[0], a[1], a[2], a[3]
    unit = sc["kv"].get("unit", "")
    na, nb = parse_number(va) or (1.0, 0), parse_number(vb) or (1.0, 0)
    hi = max(na[0], nb[0], 1e-9)
    maxw = W - 90 - RIGHT_SAFE - 20
    parts = []
    rows = [(la, na, 150), (lb, nb, 470)]
    for k, (lab, (v, dec), y) in enumerate(rows):
        bid, vid, lid, var = c.uid("br"), c.uid("bv"), c.uid("bl"), f"B{c.uid('')}"
        w = max(40, int(maxw * v / hi))
        win = v == hi
        parts.append(f'<div class="bar-l" id="{lid}" style="top:{y}px">{esc(lab)}</div>')
        parts.append(f'<div class="bar" id="{bid}" style="top:{y + 80}px;width:{w}px;background:{p["accent"] if win else p["muted"]}"></div>')
        vx = 90 + w + 24 if w < maxw - 300 else 90 + 26
        vcol = p["fg"] if w < maxw - 300 else p["bg"]
        parts.append(f'<div class="bar-v" id="{vid}" style="top:{y + 104}px;left:{vx}px;color:{vcol};opacity:0">0</div>')
        t = _clamp(_cue_for(c, i, lab, s0 + 0.2 + 1.2 * k), s0, s1, 1.0)
        t = min(t, s0 + 0.15) if k == 0 else max(t, s0 + 0.9)
        c.fromTo(f"#{lid}", t, 0.4, {"x": -80, "opacity": 0}, {"x": 0, "opacity": 1}, "expo.out", note="bar label")
        c.fromTo(f"#{bid}", t + 0.1, 0.9, {"scaleX": 0}, {"scaleX": 1}, "power3.out", note="bar grows")
        c.fromTo(f"#{vid}", t + 0.1, 0.2, {"opacity": 0}, {"opacity": 1}, "none")
        c.scripts.append(f"var {var}={{v:0}};")
        c.raw_tween(t + 0.1, 0.9, _counter_js(var, vid, 0, v, dec, "", f" {unit}" if unit else "", t + 0.1, 0.9, grouped=v >= 10000))
        c.hit(t + 0.1, "whoosh", 0.6)
        c.hit(t + 1.0, "pop", 0.8)
    lo = min(na[0], nb[0])
    if lo > 0 and hi / lo >= 1.5:
        rid = c.uid("rt")
        ratio = hi / lo
        txt = f"{ratio:.0f}×" if ratio >= 10 else f"{ratio:.1f}×"
        parts.append(f'<div class="center" style="top:790px"><span class="chip" id="{rid}" style="font-size:64px">{esc(txt)}</span></div>')
        tr = _clamp(max(_cue_for(c, i, "times larger bigger more", s1 - 1.0), s0 + 2.4), s0, s1, 0.5)
        c.fromTo(f"#{rid}", tr, 0.5, {"scale": 0, "rotation": -12}, {"scale": 1, "rotation": 0}, "back.out(2.4)", note="ratio")
        c.hit(tr, "swell")
    _scene(c, i, "".join(parts), push=1.04)


def _steps(c: Comp, i: int, sc: dict, p: dict, th: dict) -> None:
    s0, s1 = sc["start"], sc["end"]
    items = [x for x in sc["args"] if x][:4]
    n = max(len(items), 1)
    gap = min(230, int(820 / n))
    parts, last = [], s0
    span = (s1 - s0 - 0.6) / n
    for k, it in enumerate(items):
        sid = c.uid("st")
        y = 120 + k * gap
        parts.append(f'<div class="step" id="{sid}" style="top:{y}px"><div class="n">{k + 1}</div><div class="t">{esc(it)}</div></div>')
        t = _cue_for(c, i, it, s0 + 0.2 + span * k)
        t = _clamp(max(t, last + 0.35) if k else min(t, s0 + 0.15), s0, s1, 0.4)
        last = t
        c.fromTo(f"#{sid}", t, 0.5, {"x": 260, "opacity": 0}, {"x": 0, "opacity": 1}, "expo.out", note="step in")
        c.fromTo(f"#{sid} .n", t + 0.05, 0.45, {"scale": 0, "rotation": -90}, {"scale": 1, "rotation": 0}, "back.out(2)")
        c.hit(t, "pop")
    _scene(c, i, "".join(parts), push=1.03)


def _date(c: Comp, i: int, sc: dict, p: dict, th: dict) -> None:
    s0, s1 = sc["start"], sc["end"]
    raw = sc["args"][0] if sc["args"] else ""
    label = sc["args"][1] if len(sc["args"]) > 1 else ""
    year = parse_number(raw)
    parts = []
    did = c.uid("dt")
    size = fit_size(raw, W - 60 - RIGHT_SAFE, 280, ratio=0.62, lo=110)
    t = _clamp(c.cue(i, re.sub(r"\D", "", raw)[:2] or raw, default=-1) if raw else -1, s0, s1, 1.0)
    if t <= s0 + 0.1:
        t = s0 + 0.25
    t = min(t, _clamp(s0 + 0.4, s0, s1, 1.0))
    if year and 100 <= year[0] <= 2200 and year[1] == 0 and re.fullmatch(r"\s*\d{3,4}\s*", raw):
        var = f"Y{c.uid('')}"
        start = year[0] - 40
        parts.append(f'<div class="center big" id="{did}" style="top:260px;font-size:{size}px">{int(start)}</div>')
        c.scripts.append(f"var {var}={{v:{start}}};")
        c.raw_tween(t, 1.1, _counter_js(var, did, start, year[0], 0, "", "", t, 1.1, grouped=False))
        for k in range(8):
            c.hit(t + k * 0.13, "tick", 0.6)
    else:
        parts.append(f'<div class="center big" id="{did}" style="top:260px;font-size:{size}px">{esc(raw)}</div>')
        c.fromTo(f"#{did}", t, 0.6, {"y": 80, "opacity": 0, "scale": 1.2}, {"y": 0, "opacity": 1, "scale": 1}, "expo.out")
    # a timeline rail with ticks sliding under the date
    rail = c.uid("rl")
    ticks = "".join(f'<div class="tick" style="left:{k * 90}px;height:{70 if k % 5 == 0 else 40}px"></div>' for k in range(30))
    parts.append(f'<div style="position:absolute;left:60px;right:{RIGHT_SAFE - 30}px;top:640px;height:80px;overflow:hidden">'
                 f'<div id="{rail}" style="position:absolute;left:0;top:0;width:2700px;height:80px">{ticks}</div>'
                 f'<div style="position:absolute;left:50%;top:0;width:10px;margin-left:-5px;height:90px;background:{p["accent"]}"></div></div>')
    c.fromTo(f"#{rail}", s0, max(0.6, s1 - s0), {"x": 0}, {"x": -900}, "power1.inOut", note="timeline slides")
    c.hit(t + 1.1, "thud", 0.6)
    if label:
        lid = c.uid("lb")
        parts.append(f'<div class="center lab" id="{lid}" style="top:790px">{esc(label)}</div>')
        c.fromTo(f"#{lid}", _clamp(t + 0.7, s0, s1, 0.3), 0.45, {"y": 40, "opacity": 0}, {"y": 0, "opacity": 1}, "power3.out")
    _scene(c, i, "".join(parts), push=1.04)


def _quote(c: Comp, i: int, sc: dict, p: dict, th: dict) -> None:
    s0, s1 = sc["start"], sc["end"]
    text = sc["args"][0] if sc["args"] else ""
    who = sc["args"][1] if len(sc["args"]) > 1 else ""
    words = text.split()
    size = 88 if len(text) < 40 else 72 if len(text) < 80 else 60
    qm = c.uid("qm")
    ids = [c.uid("qw") for _ in words]
    spans = " ".join(f'<span id="{q}" style="display:inline-block">{esc(w)}</span>' for q, w in zip(ids, words))
    parts = [f'<div class="qm" id="{qm}" style="position:absolute;left:80px;top:40px">&ldquo;</div>',
             f'<div class="q" style="position:absolute;left:100px;right:{RIGHT_SAFE}px;top:250px;font-size:{size}px">{spans}</div>']
    c.fromTo(f"#{qm}", s0 + 0.05, 0.5, {"scale": 0.3, "opacity": 0, "rotation": -20}, {"scale": 1, "opacity": 1, "rotation": 0},
             "back.out(2)", note="quote mark")
    span = max(0.6, min(2.2, (s1 - s0) * 0.6))
    for k, q in enumerate(ids):
        t = c.cue(i, words[k], default=-1) if len(norm(words[k])) > 2 else -1
        t = t if t >= 0 else s0 + 0.25 + span * k / max(len(ids), 1)
        c.fromTo(f"#{q}", _clamp(t - 0.04, s0, s1, 0.2), 0.3, {"opacity": 0, "y": 24}, {"opacity": 1, "y": 0}, "power2.out",
                 note="quote word")
    c.hit(s0 + 0.05, "paper")
    if who:
        wid = c.uid("qa")
        parts.append(f'<div class="lab" id="{wid}" style="position:absolute;left:100px;right:{RIGHT_SAFE}px;top:820px;'
                     f'font-size:46px;color:{p["muted"]}">&mdash; {esc(who)}</div>')
        c.fromTo(f"#{wid}", _clamp(s0 + span + 0.4, s0, s1, 0.3), 0.4, {"x": -40, "opacity": 0}, {"x": 0, "opacity": 1}, "power2.out")
    _scene(c, i, "".join(parts), push=1.03)


def _reveal(c: Comp, i: int, sc: dict, p: dict, th: dict) -> None:
    s0, s1 = sc["start"], sc["end"]
    head = sc["args"][0] if sc["args"] else ""
    icon = sc["kv"].get("icon", "")
    parts = []
    rays = c.uid("ry")
    parts.append(f'<div id="{rays}" style="position:absolute;left:{W // 2 - 30}px;top:330px;width:0;height:0">'
                 + "".join(f'<div class="ray" style="transform:rotate({k * 30}deg)"></div>' for k in range(12)) + "</div>")
    t = _clamp(min(_cue_for(c, i, head, s0 + 0.25), s0 + 0.4), s0, s1, 0.8)
    c.fromTo(f"#{rays}", t, 0.6, {"scale": 0, "opacity": 0}, {"scale": 1.25, "opacity": 0.6}, "expo.out", note="rays burst")
    c.fromTo(f"#{rays}", t, max(0.6, s1 - t), {"rotation": 0}, {"rotation": 50}, "none", note="rays turn")
    if icon:
        iid = c.uid("ic")
        parts.append(f'<div id="{iid}" style="position:absolute;left:{W // 2 - 30 - 120}px;top:{330 - 120}px">'
                     f'{icon_svg(icon, size=240, color=p["fg"], stroke=1.7)}</div>')
        _draw_icon(c, f"#{iid}", t, 0.7)
        c.fromTo(f"#{iid}", t, 0.5, {"scale": 0.3}, {"scale": 1}, "back.out(2.2)")
    parts.append(_headline(c, i, head, top=640, width=W - 60 - RIGHT_SAFE, base=140))
    c.hit(t, "swell")
    _scene(c, i, "".join(parts), push=1.07)


SCENES = {"hook": _hook, "title": _hook, "icon": _icon, "number": _number, "compare": _compare, "steps": _steps,
          "date": _date, "quote": _quote, "reveal": _reveal, "card": _quote}
