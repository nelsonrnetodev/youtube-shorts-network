"""Building blocks for HyperFrames compositions (P-24): timed clips, one paused GSAP
timeline, word cues from the narration's timestamps, captions, sound cues.

A design (words.py, maps.py) turns a render plan (core/production/timeline.py) into a
`Comp`; `Comp.html()` writes the native HyperFrames document. Everything is
deterministic: the same plan gives the same bytes (no clock, no unseeded randomness),
which is what lets a rebuilt render keep its sign-off (core/production/render.py).
"""
from __future__ import annotations

import html as _html
import json
import re
from dataclasses import dataclass, field

W, H = 1080, 1920
FPS = 30


def esc(s: str) -> str:
    return _html.escape(str(s), quote=True)


def norm(word: str) -> str:
    return re.sub(r"[^a-z0-9×]", "", word.lower().replace("’", "'"))


def js(v) -> str:
    return json.dumps(v, ensure_ascii=False, separators=(",", ":"))


@dataclass
class Tween:
    sel: str
    start: float
    dur: float
    kind: str            # fromTo | to | set
    a: dict
    b: dict | None = None
    note: str = ""


@dataclass
class Comp:
    plan: dict
    title: str = ""
    body: list[str] = field(default_factory=list)
    css: list[str] = field(default_factory=list)
    head: list[str] = field(default_factory=list)
    scripts: list[str] = field(default_factory=list)   # extra inline JS run before the timeline is built
    tweens: list[Tween] = field(default_factory=list)
    sfx: list[tuple[float, str, float]] = field(default_factory=list)
    clips: list[tuple[str, float, float, str]] = field(default_factory=list)   # id, start, end, role
    dark: list[tuple[float, float]] = field(default_factory=list)   # spans on a dark page (captions flip colour)
    libs: list[str] = field(default_factory=list)                   # extra engine libraries (see motion.LIBS)
    files: dict[str, str] = field(default_factory=dict)             # extra project files (path -> text)
    raw: list[tuple[float, float, str]] = field(default_factory=list)  # (start, dur, JS line) for scripted tweens
    mixer: object = None        # (narration or None, dest) -> writes the whole sound track (story design); None: sfx.mix
    _ids: int = 0

    # ------------------------------------------------------------ timing
    @property
    def total(self) -> float:
        return round(self.plan["durationInFrames"] / self.plan["fps"], 3)

    @property
    def words(self) -> list[dict]:
        return self.plan["words"]

    @property
    def scenes(self) -> list[dict]:
        return self.plan["scenes"]

    def scene_words(self, i: int) -> list[dict]:
        sc = self.scenes[i]
        return self.words[sc["firstWord"]: sc["lastWord"] + 1]

    def cue(self, i: int, *needles: str, nth: int = 0, default: float | None = None, end: bool = False) -> float:
        """Start (or end) time of the first word in scene `i` that matches any needle (prefix match on
        the normalised word). Falls back to `default`, else the scene start."""
        hits = [w for w in self.scene_words(i) if any(norm(w["text"]).startswith(norm(n)) for n in needles)]
        if len(hits) > nth:
            return hits[nth]["end" if end else "start"]
        return self.scenes[i]["start"] if default is None else default

    def has(self, i: int, *needles: str) -> bool:
        return any(any(norm(w["text"]).startswith(norm(n)) for n in needles) for w in self.scene_words(i))

    # ------------------------------------------------------------ markup
    def uid(self, prefix: str = "e") -> str:
        self._ids += 1
        return f"{prefix}{self._ids}"

    def clip(self, inner: str, start: float, end: float, *, cls: str = "", style: str = "", track: int = 1,
             role: str = "content", id: str | None = None, tag: str = "div") -> str:
        id = id or self.uid()
        start, end = max(0.0, round(start, 3)), round(min(end, self.total), 3)
        klass = f"clip {cls}".strip()
        self.body.append(
            f'<{tag} id="{id}" data-hf-id="{id}" class="{klass}" data-start="{start}" '
            f'data-duration="{round(end - start, 3)}" data-track-index="{track}" style="{style}">{inner}</{tag}>')
        self.clips.append((id, start, end, role))
        return id

    # ------------------------------------------------------------ motion
    def fromTo(self, sel: str, t: float, dur: float, a: dict, b: dict, ease: str = "power3.out", note: str = "") -> None:
        self.tweens.append(Tween(sel, round(t, 3), dur, "fromTo", a, {**b, "duration": dur, "ease": ease}, note))

    def to(self, sel: str, t: float, dur: float, b: dict, ease: str = "power2.inOut", note: str = "") -> None:
        self.tweens.append(Tween(sel, round(t, 3), dur, "to", {**b, "duration": dur, "ease": ease}, None, note))

    def set(self, sel: str, t: float, a: dict) -> None:
        self.tweens.append(Tween(sel, round(t, 3), 0.0, "set", a))

    def hit(self, t: float, kind: str, gain: float = 1.0) -> None:
        """A sound cue at film time `t` (see sfx.py for the kinds)."""
        self.sfx.append((round(t, 3), kind, gain))

    def raw_tween(self, t: float, dur: float, code: str) -> None:
        """A timeline line written by hand (e.g. a tween that redraws a map path in onUpdate)."""
        self.raw.append((round(t, 3), dur, code))
        self.tweens.append(Tween("(raw)", round(t, 3), dur, "raw", {}))

    def timeline_js(self) -> str:
        out, seen = [], set()
        raws = sorted(self.raw)
        for tw in sorted(self.tweens, key=lambda x: x.start):
            if tw.kind == "raw":
                out.append(raws.pop(0)[2])
                continue
            props = {(tw.sel, k) for k in (tw.a if tw.kind != "to" else {}) if k not in ("transformOrigin",)}
            if tw.kind == "fromTo":
                b = dict(tw.b)
                # a later fromTo on a property that already moves must not jump it to its `from` at build time
                if props & seen:
                    b["immediateRender"] = False
                seen |= props
                out.append(f"tl.fromTo({js(tw.sel)},{js(tw.a)},{js(b)},{tw.start});")
            elif tw.kind == "to":
                seen |= {(tw.sel, k) for k in tw.a if k not in ("duration", "ease", "transformOrigin")}
                out.append(f"tl.to({js(tw.sel)},{js(tw.a)},{tw.start});")
            else:
                out.append(f"tl.set({js(tw.sel)},{js(tw.a)},{tw.start});")
        return "\n    ".join(out)

    # ------------------------------------------------------------ density (automacao-catalogo's gate, adapted)
    def dead_zones(self, min_gap: float = 1.0) -> list[tuple[float, float]]:
        """Stretches where no tween is running. A Short must keep something changing on screen:
        the gate fails any stretch longer than `min_gap` (docs/production/motion.md)."""
        spans = sorted((t.start, t.start + max(t.dur, 0.0) * (1 + (t.b or {}).get("repeat", 0)))
                       for t in self.tweens if t.kind != "set")
        gaps, cur = [], 0.0
        for a, b in spans:
            if a - cur > min_gap:
                gaps.append((round(cur, 2), round(a, 2)))
            cur = max(cur, b)
        if self.total - cur > min_gap:
            gaps.append((round(cur, 2), self.total))
        return gaps

    # ------------------------------------------------------------ document
    def html(self, *, fonts_css: str, libs: list[str], audio: str | None) -> str:
        audio_el = (f'<audio id="mix" data-hf-id="mix" src="{esc(audio)}" data-start="0" data-duration="{self.total}" '
                    f'data-track-index="0" data-volume="1"></audio>') if audio else ""
        lib_tags = "\n  ".join(f'<script src="{esc(l)}"></script>' for l in libs)
        return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{esc(self.title)}</title>
  {lib_tags}
  <style>
{fonts_css}
    html, body {{ margin: 0; padding: 0; background: #000; }}
    #root {{ position: relative; width: {W}px; height: {H}px; overflow: hidden; }}
    .clip {{ position: absolute; inset: 0; }}
{chr(10).join(self.css)}
  </style>
  {chr(10).join(self.head)}
</head>
<body>
  <div id="root" data-hf-id="root" data-composition-id="root" data-start="0" data-duration="{self.total}"
       data-width="{W}" data-height="{H}" data-fps="{FPS}">
    {audio_el}
    {chr(10).join("    " + b for b in self.body)}
  </div>
  <script>
    {chr(10).join(self.scripts)}
    window.__timelines = window.__timelines || {{}};
    const tl = gsap.timeline({{ paused: true }});
    {self.timeline_js()}
    window.__timelines["root"] = tl;
  </script>
</body>
</html>
"""


# ---------------------------------------------------------------- shared furniture

def captions(c: Comp, *, y: int, size: int, font: str, fg: str, accent: str, stroke: str | None = None,
             max_words: int = 4, max_chars: int = 22, upper: bool = False, weight: int = 800,
             dark: tuple[str, str] | None = None) -> None:
    """Kinetic captions from the narration's word timestamps: short groups that break at
    punctuation, the spoken word lit in the accent colour as it is said."""
    groups, cur = [], []
    for w in c.words:
        cur.append(w)
        text = " ".join(x["text"] for x in cur)
        if len(cur) >= max_words or len(text) >= max_chars or w["text"][-1:] in ".?!,:;—":
            groups.append(cur)
            cur = []
    if cur:
        groups.append(cur)
    c.css.append(f"""
    .cap {{ display: flex; justify-content: center; align-items: flex-start; }}
    .cap .row {{ position: absolute; top: {y}px; left: 70px; right: 150px; text-align: center; font-family: '{font}';
      font-weight: {weight}; font-size: {size}px; line-height: 1.08; color: {fg}; {'text-transform: uppercase;' if upper else ''}
      {f'-webkit-text-stroke: {max(4, size // 9)}px {stroke}; paint-order: stroke fill;' if stroke else ''} }}
    .cap .w {{ display: inline-block; margin: 0 0.12em; transform-origin: 50% 80%; }}""")
    if dark:
        c.css.append(f"""
    .cap.dk .row {{ color: {dark[0]}; {f'-webkit-text-stroke-color: {dark[1]};' if stroke else ''} }}""")
    for gi, g in enumerate(groups):
        start = g[0]["start"] - 0.06
        end = groups[gi + 1][0]["start"] - 0.06 if gi + 1 < len(groups) else c.total
        ids = [c.uid("w") for _ in g]
        inner = "".join(f'<span class="w" id="{i}">{esc(w["text"])}</span>' for i, w in zip(ids, g))
        on_dark = bool(dark) and any(a - 0.01 <= g[0]["start"] < b for a, b in c.dark)
        base = dark[0] if on_dark else fg
        c.clip(f'<div class="row">{inner}</div>', start, end, cls="cap dk" if on_dark else "cap", track=9,
               role="caption", style="z-index:40")
        for i, w in zip(ids, g):
            c.fromTo(f"#{i}", max(w["start"] - 0.05, start), 0.18, {"y": 26, "scale": 0.86, "opacity": 0.0},
                     {"y": 0, "scale": 1, "opacity": 1}, "back.out(2)", note="caption word")
            c.fromTo(f"#{i}", w["start"], 0.12, {"color": base}, {"color": accent}, "none")
            c.to(f"#{i}", max(w["end"], w["start"] + 0.2), 0.2, {"color": base}, "power1.out")


def progress_bar(c: Comp, *, color: str, track_color: str, y: int = 0, h: int = 10) -> None:
    """A thin bar that fills over the whole film: continuous, quiet motion that also tells the
    viewer how much is left (the loop point of a Short)."""
    c.css.append(f"""
    #pbar {{ position: absolute; left: 0; top: {y}px; width: {W}px; height: {h}px; background: {track_color}; z-index: 60; }}
    #pbar i {{ display: block; height: 100%; width: 100%; background: {color}; transform-origin: 0 50%; }}""")
    c.body.append(f'<div id="pbar" data-hf-id="pbar"><i id="pfill" data-hf-id="pfill"></i></div>')
    c.fromTo("#pfill", 0, c.total, {"scaleX": 0}, {"scaleX": 1}, "none", note="progress")


def fit_size(text: str, width: int, base: int, *, ratio: float = 0.58, lo: int = 80) -> int:
    """Font size that keeps `text` on one line within `width` (glyph width ≈ ratio × size)."""
    return max(lo, min(base, int(width / max(len(text), 1) / ratio)))
