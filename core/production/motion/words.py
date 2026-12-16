"""Motion design for ch08 Word Origins (template "words"), P-24.

Grammar (docs/production/motion.md):
- The hero word is set large and LEFT-aligned at a fixed size for the whole film, so a
  word that grows out of another keeps its shared letters in place: "mus" stays put while
  "culus" slides in, and "cle" drops away. The change of the word IS the motion.
- A change of language inverts the page (cream -> ink) on a hard cut.
- Pictograms (original line art) act on the words that name them: the arm flexes on
  "flex", the mouse appears on "mouse" and shrinks on "little"; when both are on stage and
  the biceps is named, the mouse slides onto the bump (the joke behind the etymology).
- Route scenes draw the path from form to form while the mouse runs along it.
- Captions light each word as it is spoken; a progress bar fills over the film.
"""
from __future__ import annotations

from core.production.motion.kit import W, Comp, captions, esc, norm, progress_bar

HERO_TOP = 800
HERO_LEFT = 84
STAGE_TOP = 270
CAP_Y = 1250

LANG_WORDS = {"latin": ["latin", "roman"], "greek": ["greek"], "old english": ["english"], "french": ["french"],
              "old norse": ["norse"], "arabic": ["arabic"], "german": ["german"], "italian": ["italian"]}


# ---------------------------------------------------------------- pictograms (original line art)

def arm_svg(p: str, ink: str, paper: str, accent: str) -> str:
    """A flexed arm, 420x330 user units. Parts: #{p}-arm (group), #{p}-bump (biceps), #{p}-fist."""
    return f"""
    <g id="{p}-arm">
      <path d="M18,236 L232,236 C238,236 242,232 243,226 L262,92 C263,84 269,78 277,78 L311,78
               C319,78 325,85 324,93 L302,288 C300,304 288,316 272,316 L18,316 Z"
            fill="{paper}" stroke="{ink}" stroke-width="9" stroke-linejoin="round"/>
      <rect id="{p}-fist" x="252" y="20" width="86" height="70" rx="28" fill="{paper}" stroke="{ink}" stroke-width="9"/>
      <path d="M268,46 L322,46 M268,64 L322,64" stroke="{ink}" stroke-width="6" stroke-linecap="round"/>
      <path id="{p}-bump" d="M52,240 C70,150 206,140 232,232 Z" fill="{paper}" stroke="{ink}" stroke-width="9"
            stroke-linejoin="round"/>
      <path d="M96,206 C112,190 140,186 160,192" fill="none" stroke="{accent}" stroke-width="6" stroke-linecap="round"
            id="{p}-shine"/>
    </g>"""


def mouse_svg(p: str, ink: str, paper: str, accent: str) -> str:
    """A mouse in profile, 250x150 user units, back arc on top. Parts: #{p}-mouse, #{p}-tail, #{p}-body."""
    return f"""
    <g id="{p}-mouse">
      <path id="{p}-tail" d="M34,118 C4,112 -12,140 8,150 C26,158 44,146 38,136" fill="none" stroke="{ink}"
            stroke-width="7" stroke-linecap="round" pathLength="1" class="draw"/>
      <path id="{p}-body" d="M30,120 C38,58 128,26 190,66 C210,80 222,94 228,110 L238,114 C244,118 240,126 232,126
               L40,126 C32,126 28,124 30,120 Z" fill="{paper}" stroke="{ink}" stroke-width="8" stroke-linejoin="round"
            pathLength="1" class="draw"/>
      <circle cx="176" cy="58" r="17" fill="{paper}" stroke="{ink}" stroke-width="7"/>
      <circle cx="176" cy="58" r="7" fill="{accent}"/>
      <circle cx="208" cy="94" r="5.5" fill="{ink}"/>
      <path d="M226,106 L252,98 M228,112 L254,114" stroke="{ink}" stroke-width="4" stroke-linecap="round"/>
    </g>"""


# ---------------------------------------------------------------- helpers

def letters(c: Comp, word: str, *, size: int, color: str, prefix: str) -> tuple[str, list[str]]:
    ids = [c.uid(prefix) for _ in word]
    spans = "".join(f'<span class="ch" id="{i}">{esc(ch)}</span>' for i, ch in zip(ids, word))
    return spans, ids


def shared_prefix(a: str, b: str) -> int:
    n = 0
    for x, y in zip(a.lower(), b.lower()):
        if x != y:
            break
        n += 1
    return n


def lang_of(sc: dict) -> str:
    return sc["args"][1].split(":", 1)[0].strip().lower() if len(sc["args"]) > 1 and ":" in sc["args"][1] else ""


def gloss_of(sc: dict) -> list[str]:
    if len(sc["args"]) < 2:
        return []
    g = sc["args"][1].split(":", 1)[1] if ":" in sc["args"][1] else sc["args"][1]
    return [x.strip() for x in g.replace(" AND ", "|").split("|") if x.strip()]


# ---------------------------------------------------------------- design

def design(plan: dict) -> Comp:
    th = plan["theme"]
    col = th["colors"]
    paper, ink, accent, pencil = col["bg"], col["fg"], col["accent"], col.get("muted", col["fg"])
    c = Comp(plan, title=plan["title"])
    disp, mono = th["display"], th["mono"]
    heroes = [sc["args"][0] for sc in plan["scenes"] if sc["type"] == "word" and sc["args"]]
    longest = max((len(h) for h in heroes), default=6)
    hero_size = max(110, min(230, int((W - 2 * HERO_LEFT - 20) / (longest * 0.6))))

    c.css.append(f"""
    .bg {{ background: {paper}; }}
    .bg.inv {{ background: {ink}; }}
    .dots {{ position: absolute; inset: -120px; background-image: radial-gradient({pencil}33 2.2px, transparent 2.6px);
      background-size: 46px 46px; }}
    .hero {{ position: absolute; left: {HERO_LEFT}px; top: {HERO_TOP}px; font-family: '{disp}'; font-weight: 900;
      font-size: {hero_size}px; line-height: 1; letter-spacing: -0.02em; white-space: nowrap; color: {ink}; }}
    .inv .hero, .inv .gloss, .inv .tag {{ color: {paper}; }}
    .ch {{ display: inline-block; transform-origin: 50% 90%; }}
    .ghost {{ color: {pencil}; }}
    .chip {{ position: absolute; left: {HERO_LEFT + 6}px; top: {HERO_TOP - 92}px; font-family: '{mono}'; font-weight: 500;
      font-size: 40px; letter-spacing: 0.16em; text-transform: uppercase; color: {paper}; background: {accent};
      padding: 10px 22px 8px; border-radius: 8px; }}
    .gloss {{ position: absolute; left: {HERO_LEFT + 4}px; top: {HERO_TOP + hero_size + 24}px; font-family: '{disp}';
      font-style: italic; font-weight: 600; font-size: 76px; color: {ink}; white-space: nowrap; }}
    .gloss .eq {{ color: {accent}; font-style: normal; margin-right: 0.25em; }}
    .uline {{ position: absolute; left: {HERO_LEFT + 4}px; height: 10px; background: {accent}; border-radius: 5px;
      transform-origin: 0 50%; }}
    .tag {{ position: absolute; left: {HERO_LEFT + 6}px; top: 190px; font-family: '{mono}'; font-size: 34px;
      letter-spacing: 0.2em; color: {pencil}; text-transform: uppercase; }}
    .stage {{ position: absolute; left: 0; top: {STAGE_TOP}px; width: {W}px; height: 520px; }}
    .stage svg {{ width: 100%; height: 100%; overflow: visible; }}
    .draw {{ stroke-dasharray: 1; stroke-dashoffset: 0; }}
    .wipe {{ position: absolute; top: 0; bottom: 0; left: 0; width: {W}px; background: {accent}; }}
    .route-node {{ position: absolute; left: 230px; font-family: '{disp}'; font-weight: 900; font-size: 112px; color: {ink};
      line-height: 1; }}
    .route-node small {{ display: block; font-family: '{mono}'; font-weight: 500; font-size: 30px; letter-spacing: 0.14em;
      color: {pencil}; text-transform: uppercase; margin-top: 8px; }}
    .route-node.last {{ color: {accent}; }}
    .dot {{ position: absolute; left: 150px; width: 44px; height: 44px; margin-top: 34px; border-radius: 50%;
      background: {paper}; border: 9px solid {ink}; box-sizing: border-box; }}
    .rail {{ position: absolute; left: 168px; width: 9px; background: {ink}; transform-origin: 50% 0; }}
    """)

    # persistent paper with a slow drift (ambient motion behind everything)
    c.clip('<div class="dots" id="dots"></div>', 0, c.total, cls="bg", track=0, role="background", style="z-index:0")
    c.fromTo("#dots", 0, c.total, {"x": 0, "y": 0}, {"x": -46, "y": -138}, "none", note="paper drift")

    prev_hero, prev_lang = None, None
    for i, sc in enumerate(plan["scenes"]):
        s0, s1 = sc["start"], sc["end"]
        lang = lang_of(sc)
        invert = bool(lang and prev_lang and lang != prev_lang)
        if sc["type"] == "route":
            _route(c, i, sc, ink=ink, paper=paper, accent=accent)
            prev_hero = None
        else:
            hero = sc["args"][0] if sc["args"] else plan["title"]
            _word(c, i, sc, hero, prev_hero if not invert else None, invert, hero_size=hero_size,
                  ink=ink, paper=paper, accent=accent)
            prev_hero = hero
        if i and (invert or sc["type"] == "route" or plan["scenes"][i - 1]["type"] == "route"):
            wid = c.uid("wp")
            c.clip(f'<div class="wipe" id="{wid}"></div>', s0 - 0.2, s0 + 0.24, track=8, role="transition",
                   style="z-index:50")
            c.fromTo(f"#{wid}", s0 - 0.2, 0.44, {"xPercent": -100}, {"xPercent": 100}, "power2.inOut", note="wipe")
            c.hit(s0 - 0.2, "whoosh")
        prev_lang = lang or prev_lang

    captions(c, y=CAP_Y, size=66, font=disp, fg=ink, accent=accent, stroke=paper, max_words=4, max_chars=20,
             dark=(paper, ink))
    progress_bar(c, color=accent, track_color=f"{pencil}40")
    return c


def _word(c: Comp, i: int, sc: dict, hero: str, prev: str | None, invert: bool, *, hero_size: int,
          ink: str, paper: str, accent: str) -> None:
    s0, s1 = sc["start"], sc["end"]
    keep = shared_prefix(prev, hero) if prev else 0
    keep = keep if keep >= 2 else 0
    spans, ids = letters(c, hero, size=hero_size, color=ink, prefix="L")
    ghost_ids: list[str] = []
    ghost = ""
    if prev and keep and len(prev) > keep and not hero.lower().startswith(prev.lower()):
        dropped = prev[keep:]
        ghost_ids = [c.uid("G") for _ in dropped]
        ghost = "".join(f'<span class="ch ghost" id="{g}">{esc(ch)}</span>' for g, ch in zip(ghost_ids, dropped))
    lang = lang_of(sc)
    glosses = gloss_of(sc)
    parts = [f'<div class="hero">{spans}{ghost}</div>']
    chip_id = c.uid("chip")
    if lang:
        parts.append(f'<div class="chip" id="{chip_id}">{esc(lang)}</div>')
    gl_ids = []
    if glosses:
        gid = c.uid("gl")
        inner = "".join(f'<span id="{gid}-{k}" style="display:inline-block">{"<span class=eq>=</span>" if k == 0 else "<span class=eq>&amp;</span>"}'
                        f'{esc(g)}</span> ' for k, g in enumerate(glosses))
        parts.append(f'<div class="gloss" id="{gid}">{inner}</div>')
        gl_ids = [f"{gid}-{k}" for k in range(len(glosses))]
        ul = c.uid("ul")
        parts.append(f'<div class="uline" id="{ul}" style="top:{HERO_TOP + hero_size + 118}px;width:{min(860, 46 * len(" & ".join(glosses)) + 70)}px"></div>')
    if invert:
        c.dark.append((s0, s1))
    stage, acts = _stage(c, i, sc, ink=paper if invert else ink, paper=ink if invert else paper, accent=accent)
    for a in acts:      # actions may still add markup to the stage (the mice)
        a()
    parts.insert(0, str(stage))
    parts[1] = parts[1].replace('<div class="hero">', f'<div class="hero" id="h{i}">', 1)
    c.clip("".join(parts), s0, s1, cls="bg inv" if invert else "", track=2, role="scene", style="z-index:5")

    # hero letters: kept letters hold (match cut), new letters arrive in a staggered phrase
    t_in = s0 + (0.05 if keep else 0.12)
    new = ids[keep:]
    if keep:
        c.fromTo(f"#{ids[0]}", s0, 0.3, {"y": 0}, {"y": -10}, "sine.inOut", note="kept letters breathe")
        c.to(f"#{ids[0]}", s0 + 0.3, 0.3, {"y": 0}, "sine.inOut")
    for k, lid in enumerate(new):
        c.fromTo(f"#{lid}", t_in + 0.045 * k, 0.42, {"y": -140 if keep else 120, "opacity": 0, "rotation": -14 if k % 2 else 10},
                 {"y": 0, "opacity": 1, "rotation": 0}, "back.out(1.8)" if k % 2 else "expo.out", note="letter in")
    if new:
        c.hit(t_in, "paper" if keep else "whoosh", 0.9)
    for k, g in enumerate(ghost_ids):
        c.fromTo(f"#{g}", s0 + 0.04 * k, 0.55, {"y": 0, "rotation": 0, "opacity": 1},
                 {"y": 520, "rotation": 38 + 12 * k, "opacity": 0}, "power2.in", note="dropped letters fall")
    if ghost_ids:
        c.hit(s0 + 0.42, "thud", 0.8)
    if lang:
        t = c.cue(i, *LANG_WORDS.get(lang, [lang]), default=s0 + 0.45)
        t = min(max(t, s0 + 0.2), s1 - 0.3)
        c.fromTo(f"#{chip_id}", t, 0.4, {"x": -260, "opacity": 0}, {"x": 0, "opacity": 1}, "expo.out", note="language chip")
        c.hit(t, "tick")
    for k, (gl, g) in enumerate(zip(gl_ids, glosses)):
        t = c.cue(i, g.split()[-1], nth=0, default=s0 + 0.8 + 0.5 * k)
        if len(glosses) > 1 and k:
            t = max(t, c.cue(i, g.split()[-1], nth=1, default=t))
        t = min(max(t, s0 + 0.3), s1 - 0.25)
        c.fromTo(f"#{gl}", t, 0.38, {"y": 40, "opacity": 0, "skewX": -12}, {"y": 0, "opacity": 1, "skewX": 0},
                 "power4.out", note="gloss")
        c.hit(t, "pop")
        if k == len(glosses) - 1:
            c.fromTo(f"#{ul}", t + 0.12, 0.5, {"scaleX": 0}, {"scaleX": 1}, "power3.inOut", note="underline draw")
    # a slow push on the hero keeps the hold alive while the narration explains
    c.fromTo(f"#h{i}", s0, s1 - s0, {"scale": 1, "transformOrigin": "0% 50%"}, {"scale": 1.045}, "none", note="hero push")


def _stage(c: Comp, i: int, sc: dict, *, ink: str, paper: str, accent: str):
    """Pictograms for scene i, triggered by the words that name them."""
    s0, s1 = sc["start"], sc["end"]
    wants_arm = c.has(i, "arm", "flex", "biceps", "muscle")
    wants_mouse = c.has(i, "mouse", "mice")
    if not (wants_arm or wants_mouse):
        return "", []
    p = c.uid("p")
    both = wants_arm and wants_mouse
    arm_x, mouse_x = (200, 620) if both else (330, 410)
    svg = [f'<div class="stage"><svg viewBox="0 0 {W} 520">']
    if wants_arm:
        svg.append(f'<g transform="translate({arm_x},{90 if both else 70}) scale({1.0 if both else 1.15})">'
                   f'<g id="{p}-armwrap">{arm_svg(p, ink, paper, accent)}</g></g>')
    if wants_mouse:
        svg.append(f'<g transform="translate({mouse_x},{250 if both else 170})"><g id="{p}-mwrap">'
                   f'<g transform="scale({1.5 if both else 1.7})">{mouse_svg(p, ink, paper, accent)}</g></g></g>')
    svg.append("</svg></div>")
    acts = []

    def arm():
        t = min(c.cue(i, "arm", "flex", "biceps", "muscle", default=s0 + 0.2), s1 - 0.6)
        c.fromTo(f"#{p}-armwrap", max(s0, t - 0.15), 0.55, {"y": 320, "rotation": -18, "opacity": 0, "transformOrigin": "0% 100%"},
                 {"y": 0, "rotation": 0, "opacity": 1}, "expo.out", note="arm enters")
        c.hit(max(s0, t - 0.15), "whoosh", 0.7)
        flexes = [w["start"] for w in c.scene_words(i) if norm(w["text"]).startswith(("flex", "bump", "biceps", "show", "muscle", "moving"))]
        flexes = flexes or [t]
        last = -9.0
        for f in flexes:
            if f - last < 0.7 or f > s1 - 0.4:
                continue
            last = f
            c.fromTo(f"#{p}-bump", f, 0.28, {"scaleY": 0.55, "transformOrigin": "50% 100%"}, {"scaleY": 1.18}, "back.out(3)",
                     note="biceps flex")
            c.to(f"#{p}-bump", f + 0.28, 0.4, {"scaleY": 1.0}, "elastic.out(1, 0.4)")
            c.fromTo(f"#{p}-fist", f, 0.3, {"rotation": 0, "transformOrigin": "50% 100%"}, {"rotation": -9}, "power2.out")
            c.to(f"#{p}-fist", f + 0.3, 0.4, {"rotation": 0}, "power2.inOut")
            c.hit(f, "pop", 0.7)

    def mouse():
        t = min(c.cue(i, "mouse", "mice", default=s0 + 0.3), s1 - 0.6)
        c.fromTo(f"#{p}-body", t, 0.7, {"strokeDashoffset": 1}, {"strokeDashoffset": 0}, "power2.inOut", note="mouse draws")
        c.fromTo(f"#{p}-tail", t + 0.3, 0.5, {"strokeDashoffset": 1}, {"strokeDashoffset": 0}, "power1.out")
        c.fromTo(f"#{p}-mwrap", t, 0.5, {"x": 140, "opacity": 0}, {"x": 0, "opacity": 1}, "power3.out", note="mouse scurries in")
        c.hit(t, "paper")
        # tail wiggle through the hold (finite repeats)
        hold = max(0.0, s1 - (t + 0.8))
        reps = max(1, int(hold / 0.5))
        c.fromTo(f"#{p}-tail", t + 0.8, 0.25, {"rotation": -6, "transformOrigin": "100% 0%"},
                 {"rotation": 8, "repeat": reps, "yoyo": True}, "sine.inOut", note="tail wiggle")
        lit = c.cue(i, "little", default=-1)
        if lit > t:
            c.to(f"#{p}-mwrap", lit, 0.45, {"scale": 0.62, "transformOrigin": "50% 100%"}, "back.out(2.2)", note="little")
            c.hit(lit, "tick")
        if both:
            tb = c.cue(i, "biceps", "flexed", "joke", default=-1)
            if tb > t:
                # the mouse's back slides onto the bump: the picture behind the word
                c.to(f"#{p}-mwrap", tb, 0.9, {"x": arm_x + 30 - mouse_x, "y": -122, "scale": 0.86}, "power3.inOut",
                     note="mouse onto biceps")
                c.to(f"#{p}-body", tb + 0.9, 0.3, {"fill": accent, "fillOpacity": 0.25}, "power1.out")
                c.hit(tb, "swell")
                mv = c.cue(i, "moving", nth=0, default=-1)
                if mv > tb + 0.9:
                    c.fromTo(f"#{p}-mwrap", mv, 0.22, {"y": -122}, {"y": -136, "repeat": 3, "yoyo": True}, "sine.inOut",
                             note="moving under the skin")
        mice = c.cue(i, "mice", default=-1)
        if mice > 0:
            for k in range(5):
                mid = f"{p}-m{k}"
                svg.insert(-1, f'<g transform="translate({460 + 40 * k},{240})"><g id="{mid}" opacity="0">'
                               f'<g transform="scale(0.55)">{mouse_svg(mid, ink, paper, accent)}</g></g></g>')
                ang = [-1, 1, -0.5, 0.6, 0][k]
                c.fromTo(f"#{mid}", mice + 0.07 * k, 0.6, {"x": 0, "y": 0, "opacity": 0, "scale": 0.3},
                         {"x": ang * 380, "y": -120 + 60 * (k % 3), "opacity": 1, "scale": 1}, "back.out(1.6)",
                         note="mice burst")
                c.hit(mice + 0.07 * k, "pop", 0.8)

    if wants_arm:
        acts.append(arm)
    if wants_mouse:
        acts.append(mouse)
    return _Deferred(svg), acts


class _Deferred:
    """SVG markup that actions may still extend; rendered when the scene clip is written."""

    def __init__(self, parts: list[str]):
        self.parts = parts

    def __str__(self) -> str:
        return "".join(self.parts)



def _route(c: Comp, i: int, sc: dict, *, ink: str, paper: str, accent: str) -> None:
    s0, s1 = sc["start"], sc["end"]
    nodes = [n.strip() for n in sc["args"][0].split(">")] if sc["args"] else []
    if not nodes:
        return
    top, step = 330, 290
    ids = [c.uid("rn") for _ in nodes]
    dots = [c.uid("rd") for _ in nodes]
    rails = [c.uid("rr") for _ in nodes[1:]]
    p = c.uid("rm")
    parts = []
    for k, (n, nid, did) in enumerate(zip(nodes, ids, dots)):
        y = top + k * step
        label = ["the root", "the form", "today"][min(k, 2)] if len(nodes) == 3 else ""
        parts.append(f'<div class="dot" id="{did}" style="top:{y}px"></div>')
        parts.append(f'<div class="route-node{" last" if k == len(nodes) - 1 else ""}" id="{nid}" style="top:{y}px">'
                     f'{esc(n)}{f"<small>{esc(label)}</small>" if label else ""}</div>')
        if k:
            parts.append(f'<div class="rail" id="{rails[k - 1]}" style="top:{y - step + 78}px;height:{step - 44}px"></div>')
    parts.append(f'<div style="position:absolute;left:0;top:0;width:{W}px;height:1200px"><svg viewBox="0 0 {W} 1200" '
                 f'style="width:100%;height:100%;overflow:visible"><g id="{p}-run" transform="translate(150,{top - 40})">'
                 f'<g transform="scale(0.45)">{mouse_svg(p, ink, paper, accent)}</g></g></svg></div>')
    c.clip("".join(parts), s0, s1, track=2, role="scene", style="z-index:5")
    times = []
    for k, n in enumerate(nodes):
        t = c.cue(i, n, default=-1)
        if k == 0 and t < 0:
            t = s0 + 0.25
        times.append(t)
    known = [(k, t) for k, t in enumerate(times) if t >= 0]
    last_k, last_t = known[-1]
    for k in range(len(times)):
        if times[k] < 0:
            times[k] = times[0] + (last_t - times[0]) * k / max(last_k, 1)
    for k, (nid, did, t) in enumerate(zip(ids, dots, times)):
        t = min(max(t, s0 + 0.15), s1 - 0.4)
        c.fromTo(f"#{did}", t, 0.35, {"scale": 0}, {"scale": 1}, "back.out(3)", note="route node")
        c.fromTo(f"#{nid}", t + 0.05, 0.45, {"x": 120, "opacity": 0}, {"x": 0, "opacity": 1}, "expo.out")
        c.hit(t, "pop")
        if k:
            prev = min(max(times[k - 1], s0 + 0.15), s1 - 0.4)
            c.fromTo(f"#{rails[k - 1]}", prev + 0.3, max(0.3, t - prev - 0.3), {"scaleY": 0}, {"scaleY": 1}, "power1.inOut",
                     note="rail draws")
            c.fromTo(f"#{p}-run", prev + 0.3, max(0.3, t - prev - 0.3), {"y": (k - 1) * step}, {"y": k * step},
                     "power2.inOut", note="mouse runs the route")
    c.fromTo(f"#{p}-run", s0 + 0.1, 0.4, {"opacity": 0}, {"opacity": 1}, "power1.out")
    c.fromTo(f"#{p}-tail", s0 + 0.5, 0.22, {"rotation": -8, "transformOrigin": "100% 0%"},
             {"rotation": 8, "repeat": max(1, int((s1 - s0) / 0.44)), "yoyo": True}, "sine.inOut")
