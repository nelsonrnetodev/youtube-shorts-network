"""Preflight of a film before anything is paid for (P-31).

The film is built with estimated word timings (no narration needed), opened in a headless browser, and every shot is drawn at
three moments: just after its cut, its middle and just before its end. The check fails when:
- a shot, transition or caption throws (core.js records it in window.__FILM_ERRORS);
- text shows "NaN", "undefined" or "Infinity", or has no position;
- a frame is blank (one flat colour);
- a text is cut by the frame edge once the shot has settled (middle and end samples).

It runs in the daily run before narration, so a script whose picture would break never costs narration or render time.
"""
from __future__ import annotations

import glob
import os
import tempfile
from dataclasses import dataclass, field
from pathlib import Path

from core.production.motion.capture import GL_FLAGS     # a story film (P-48) needs software WebGL; the flags change nothing for the others

CHROME_CANDIDATES = [os.environ.get("PREFLIGHT_CHROME", ""), "/opt/pw-browsers/chromium",
                     *sorted(glob.glob(str(Path.home() / ".cache/hyperframes/chrome/*/chrome-headless-shell-linux64/chrome-headless-shell")))]


@dataclass
class Report:
    errors: list[str] = field(default_factory=list)
    blank: list[str] = field(default_factory=list)
    offscreen: list[str] = field(default_factory=list)
    samples: int = 0

    @property
    def ok(self) -> bool:
        return not (self.errors or self.blank or self.offscreen)

    def problems(self) -> list[str]:
        return ([f"picture error: {e}" for e in self.errors] + [f"blank frame: {b}" for b in self.blank] +
                [f"text cut by the frame: {o}" for o in self.offscreen])


STATS_JS = """() => {
  const c = document.getElementById('film'), g = c.getContext('2d');
  const d = g.getImageData(0, 0, c.width, c.height).data; let n = 0, s = 0, s2 = 0;
  for (let i = 0; i < d.length; i += 4 * 997) { const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; n++; s += l; s2 += l * l; }
  const m = s / n; return Math.sqrt(Math.max(0, s2 / n - m * m));
}"""


WATCH_JS = """([every, w, h, cols]) => {
  const c = document.getElementById('film'), n = Math.floor(window.F.data.total / every) + 1, o = new OffscreenCanvas(cols * w, Math.ceil(n / cols) * h), g = o.getContext('2d');
  g.imageSmoothingQuality = 'high';
  for (let i = 0; i < n; i++) {
    const x = (i % cols) * w, y = Math.floor(i / cols) * h; window.F.render(Math.min(i * every, window.F.data.total - 0.05)); g.drawImage(c, x, y, w - 3, h - 3);
    g.fillStyle = '#000'; g.fillRect(x, y, 46, 20); g.fillStyle = '#fff'; g.font = '14px sans-serif'; g.fillText((i * every).toFixed(0) + 's', x + 5, y + 15);
  }
  return o.convertToBlob({ type: 'image/jpeg', quality: 0.86 }).then((b) => new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(b); }));
}"""


def _launch(p):
    for exe in CHROME_CANDIDATES:
        if exe and Path(exe).exists():
            try:
                return p.chromium.launch(executable_path=exe, args=GL_FLAGS)
            except Exception:  # noqa: BLE001 - try the next browser
                continue
    return p.chromium.launch(args=GL_FLAGS)


def check_project(project: Path, shots: list[dict], *, keep: Path | None = None) -> Report:
    """Draw every shot of a built film project at three moments and collect what went wrong."""
    from playwright.sync_api import sync_playwright
    rep = Report()
    with sync_playwright() as p:
        b = _launch(p)
        page = b.new_page(viewport={"width": 1080, "height": 1920})
        page.add_init_script("window.__FILM_WATCH = true;")
        page_errors: list[str] = []
        page.on("pageerror", lambda e: page_errors.append(str(e)))
        page.goto((project / "index.html").as_uri())
        page.wait_for_function("window.F && window.F.render && document.fonts && document.fonts.status === 'loaded'"
                               " && (!window.S || !window.S.ready || window.S.ready())", timeout=60000)
        cut: dict[str, set] = {}
        for s in shots:
            t0, t1 = s["start"], s["end"]
            for tag, t in (("start", t0 + 0.35), ("middle", (t0 + t1) / 2), ("end", max(t0, t1 - 0.3))):
                page.evaluate("t => { window.__FILM_WARNS.length = 0; window.F.render(window.F.awake ? window.F.awake(t) : t); }", t)
                rep.samples += 1
                sd = page.evaluate(STATS_JS)
                if sd < 1.5:
                    rep.blank.append(f"scene {s['i'] + 1} ({s['type']}) at {t:.1f}s")
                if tag != "start":
                    for w in page.evaluate("() => window.__FILM_WARNS.slice()"):
                        key = f"scene {s['i'] + 1} ({s['type']}): {w['text'][:40]!r} spans x {w['x0']}..{w['x1']} of 1080"
                        cut.setdefault(f"{s['i']}|{w['text']}", set()).add(tag)
                        cut.setdefault("msg|" + f"{s['i']}|{w['text']}", set()).add(key)
                if keep:
                    keep.mkdir(parents=True, exist_ok=True)
                    page.screenshot(path=str(keep / f"s{s['i'] + 1:02d}-{tag}.png"))
        # the show layer (P-43): the very first frame and the twist are drawn too
        turn = page.evaluate("() => window.F.turnAt")
        for tag, t in (("opening", 0.0), *((("twist", turn + 0.5),) if turn is not None and turn > 0 else ())):
            page.evaluate("t => window.F.render(t)", t)
            rep.samples += 1
            if page.evaluate(STATS_JS) < 1.5:
                rep.blank.append(f"{tag} at {t:.1f}s")
            if keep:
                page.screenshot(path=str(keep / f"{'s00' if tag == 'opening' else 's98'}-{tag}.png"))
        if keep:   # the film second by second, as a viewer meets it (P-44): what the reviewer watches
            import base64
            keep.mkdir(parents=True, exist_ok=True)
            (keep / "watch.jpg").write_bytes(base64.b64decode(page.evaluate(WATCH_JS, [1, 180, 320, 10])))
        rep.errors = list(dict.fromkeys(page.evaluate("() => window.__FILM_ERRORS.slice()") + page_errors))
        b.close()
        # a text cut in one sample only (a camera passing over it) is motion; cut at middle AND end, it is a defect
        rep.offscreen = [sorted(cut["msg|" + k])[0] for k, tags in cut.items() if not k.startswith("msg|") and len(tags) >= 2]
    return rep


def check_script(script_path: Path, *, keep: Path | None = None) -> Report:
    """Build the script's film with estimated timings and preflight it. Needs no narration and spends nothing."""
    from core.production import motion, render as R
    props, _ = R.plan(Path(script_path))
    slug = "preflight-" + Path(script_path).stem
    project, _ = motion.build(props, slug, None)
    try:
        return check_project(project, [{**sc, "i": i} for i, sc in enumerate(props["scenes"])], keep=keep)
    finally:
        import shutil
        shutil.rmtree(project, ignore_errors=True)


def check_text(text: str, *, keep: Path | None = None) -> Report:
    """Preflight a script given as text (the agents' draft before it is written to the channel)."""
    with tempfile.TemporaryDirectory() as d:
        f = Path(d) / "draft.md"
        f.write_text(text, encoding="utf-8")
        return check_script(f, keep=keep)
