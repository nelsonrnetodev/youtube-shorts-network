#!/usr/bin/env python3
"""Build every brand asset for every channel.

    python core/brand/fetch_fonts.py     # once
    python core/brand/build.py           # writes channels/<id>/brand/* and brand/network-overview.png

Per channel (channels/<id>/brand/):
    logo-mark.svg / logo-mark.png        symbol only, transparent (1024 px)
    logo-horizontal.svg / .png           symbol + wordmark, primary colours, transparent
    logo-horizontal-alt.svg / .png       symbol + wordmark for the alternate background
    logo-on-brand.png                    the lockup on its brand background (preview)
    avatar.png                           800 x 800 profile picture (safe inside the circle crop)
    banner.jpg                           2560 x 1440 channel banner (content inside the 1546 x 423 safe area)
    watermark.png                        150 x 150 video watermark (single colour, transparent)
    shorts-title-card.jpg                1080 x 1920 title-card template (Shorts UI safe zones respected)
    guide.pdf                            visual identity guide

SVG files are self-contained (text converted to outlines). PNG/PDF are rendered by
Chromium through core/brand/render.mjs (Playwright).
"""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from core.brand.identities import IDENTITIES, Identity  # noqa: E402
from core.brand.typeset import path as tpath  # noqa: E402
from core.brand.typeset import run as trun  # noqa: E402

BUILD = ROOT / "brand" / ".build"
FONTS_CSS = ROOT / "brand" / "fonts" / "fonts.css"


def case(text: str, how: str) -> str:
    return {"upper": text.upper(), "lower": text.lower()}.get(how, text)


def load(cid: str) -> tuple[dict, dict]:
    cfg = yaml.safe_load((ROOT / "channels" / cid / "config" / "channel.yaml").read_text(encoding="utf-8"))
    brand = yaml.safe_load((ROOT / "channels" / cid / "brand" / "brand.yaml").read_text(encoding="utf-8"))
    return cfg, brand


# ------------------------------------------------------------------ vector pieces
def mark_body(idn: Identity, variant: str) -> str:
    """full = brand colours; mono = white (watermark); alt = one colour for the alternate background."""
    if variant == "alt":
        return idn.mark("mono").replace("#FFFFFF", idn.light_fg).replace("#000000", idn.light_bg)
    return idn.mark(variant)


def mark_svg(idn: Identity, size: float, x: float = 0, y: float = 0, variant: str = "full") -> str:
    s = size / 200
    return f'<g transform="translate({x:.2f} {y:.2f}) scale({s:.4f})">{mark_body(idn, variant)}</g>'


def lockup(idn: Identity, name: str, mark_h: float, fg: str, variant: str = "full") -> tuple[str, float, float]:
    """Mark + wordmark side by side. Returns (svg, width, height)."""
    word = case(name, idn.word_case)
    size = mark_h * 0.36
    r = trun(word, idn.word_font, size, idn.word_tracking)
    size *= (mark_h * 0.30) / r.cap          # normalise: cap height = 30 % of the mark
    gap = mark_h * 0.16
    r = trun(word, idn.word_font, size, idn.word_tracking)
    baseline = mark_h / 2 + r.cap / 2
    p, _ = tpath(word, idn.word_font, size, fg, mark_h + gap, baseline, idn.word_tracking)
    w = mark_h + gap + r.width
    return mark_svg(idn, mark_h, 0, 0, variant) + p, w, mark_h


def svg_doc(inner: str, w: float, h: float, pad: float = 0) -> str:
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-pad:.2f} {-pad:.2f} {w + 2 * pad:.2f} {h + 2 * pad:.2f}" '
            f'width="{w + 2 * pad:.0f}" height="{h + 2 * pad:.0f}">{inner}</svg>')


# ------------------------------------------------------------------ raster pages
def page(inner_svg: str, w: int, h: int, bg: str | None = None) -> str:
    bgcss = f"background:{bg};" if bg else "background:transparent;"
    return (f'<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="{FONTS_CSS.as_uri()}">'
            f'<style>html,body{{margin:0;padding:0;{bgcss}}} svg{{display:block}}</style></head><body>'
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{inner_svg}</svg></body></html>')


def avatar(idn: Identity) -> str:
    w = 800
    inner = f'<rect width="{w}" height="{w}" fill="{idn.bg}"/>'
    # YouTube crops a circle; keep the mark inside ~70 % of the diameter
    inner += mark_svg(idn, 520, 140, 140)
    return page(inner, w, w)


def banner(idn: Identity, name: str, tagline: str) -> str:
    W, H = 2560, 1440
    safe_w, safe_h = 1546, 423
    sx, sy = (W - safe_w) / 2, (H - safe_h) / 2
    inner = idn.field_(W, H)
    # the lockup inside the all-devices safe area, tagline under the wordmark
    mark_h = 300
    lk, lw, lh = lockup(idn, name, mark_h, idn.fg)
    tag = case(tagline, idn.tag_case)
    tsize = 54
    tr = trun(tag, idn.tag_font, tsize, idn.tag_tracking)
    total_w = max(lw, mark_h * 1.16 + tr.width)
    if total_w > safe_w - 80:
        scale = (safe_w - 80) / total_w
        mark_h *= scale
        lk, lw, lh = lockup(idn, name, mark_h, idn.fg)
        tsize *= scale
        tr = trun(tag, idn.tag_font, tsize, idn.tag_tracking)
        total_w = max(lw, mark_h * 1.16 + tr.width)
    block_h = lh + tsize * 1.5
    x0 = sx + (safe_w - total_w) / 2
    y0 = sy + (safe_h - block_h) / 2
    inner += f'<g transform="translate({x0:.2f} {y0:.2f})">{lk}</g>'
    tp, _ = tpath(tag, idn.tag_font, tsize, idn.fg, x0 + mark_h * 1.16, y0 + lh + tsize * 1.05, idn.tag_tracking)
    inner += f'<g opacity="0.82">{tp}</g>'
    return page(inner, W, H)


def watermark(idn: Identity) -> str:
    inner = mark_svg(idn, 150, 0, 0, "mono")
    return page(f'<g opacity="0.92">{inner}</g>', 150, 150)


def title_card(idn: Identity, name: str, cfg: dict) -> str:
    W, H = 1080, 1920
    fmt = next(f for f in cfg["formats"] if f["type"] == "series")
    series = fmt["name"].split(" (")[0]
    for k, v in {"[Era]": "the Cold War", "[Dish]": "Steak", "[Theme]": "Love", "[Situation]": "Memory"}.items():
        series = series.replace(k, v)
    inner = idn.field_(W, H)
    # top band: mark + channel name (kept clear of the top 220 px status area)
    inner += mark_svg(idn, 120, 72, 230)
    np_, _ = tpath(case(name, idn.word_case), idn.word_font, 46, idn.fg, 214, 308, idn.word_tracking)
    inner += np_
    # series label and an episode counter, then the title block in the middle third
    lab = case(f"{series} · Episode 1", idn.tag_case)
    lab_color = idn.accent if contrast(idn.accent, idn.bg) >= 3 else idn.fg
    lsize = 44
    lw = trun(lab, idn.tag_font, lsize, idn.tag_tracking).width
    if lw > W - 144:
        lsize *= (W - 144) / lw
    lp, _ = tpath(lab, idn.tag_font, lsize, lab_color, 72, 760, idn.tag_tracking)
    inner += lp
    inner += f'<rect x="72" y="790" width="120" height="8" fill="{idn.accent}"/>'
    for i, line in enumerate(("Your title", "goes here")):
        tp, _ = tpath(case(line, idn.word_case), idn.word_font, 120, idn.fg, 72, 960 + i * 140, idn.word_tracking)
        inner += tp
    # Shorts UI overlays: right action rail and bottom caption area stay empty (guide shows them)
    return page(inner, W, H)


def on_brand(idn: Identity, name: str) -> str:
    W, H = 1600, 600
    lk, lw, lh = lockup(idn, name, 240, idn.fg)
    s = min(1, (W - 240) / lw)
    inner = f'<rect width="{W}" height="{H}" fill="{idn.bg}"/>'
    inner += f'<g transform="translate({(W - lw * s) / 2:.2f} {(H - lh * s) / 2:.2f}) scale({s:.4f})">{lk}</g>'
    return page(inner, W, H)


# ------------------------------------------------------------------ guide (PDF)
def guide_html(idn: Identity, cfg: dict, brand: dict, outdir: Path) -> str:
    a = cfg["aesthetic"]
    name, tagline = brand["name"], brand["tagline"]
    css = f"""
    @page {{ size: 1600px 900px; margin: 0 }}
    * {{ box-sizing: border-box }}
    body {{ margin:0; font-family: 'Inter', sans-serif; color:#151515; }}
    .pg {{ width:1600px; height:900px; position:relative; overflow:hidden; page-break-after: always; padding:80px 96px; background:#FAFAF7 }}
    .pg:last-child {{ page-break-after: auto }}
    .dark {{ background:{idn.bg}; color:{idn.fg} }}
    .kicker {{ font: 500 15px 'IBM Plex Mono', monospace; letter-spacing:.16em; text-transform:uppercase; opacity:.6 }}
    h1 {{ font: 600 54px 'Inter', sans-serif; margin:18px 0 0; letter-spacing:-.01em }}
    p {{ font: 400 19px/1.55 'Inter', sans-serif; max-width:760px; opacity:.8 }}
    .foot {{ position:absolute; left:96px; right:96px; bottom:44px; display:flex; justify-content:space-between;
            font: 400 13px 'IBM Plex Mono', monospace; letter-spacing:.08em; opacity:.45 }}
    .row {{ display:flex; gap:28px; align-items:stretch }}
    .sw {{ flex:1; height:420px; border-radius:6px; padding:22px; display:flex; flex-direction:column; justify-content:flex-end;
           font: 500 15px 'IBM Plex Mono', monospace; box-shadow: inset 0 0 0 1px rgba(0,0,0,.08) }}
    .sw b {{ font: 600 22px 'Inter', sans-serif; display:block; margin-bottom:6px }}
    .tile {{ border-radius:6px; overflow:hidden; box-shadow: 0 0 0 1px rgba(0,0,0,.08) }}
    img {{ display:block }}
    ul {{ margin:0; padding-left:20px; font: 400 18px/1.6 'Inter', sans-serif }}
    .two {{ display:grid; grid-template-columns: 1fr 1fr; gap:56px; margin-top:40px }}
    """
    def foot(n):
        return f'<div class="foot"><span>{name} — visual identity v1.0</span><span>{cfg["id"]} · {n:02d}</span></div>'
    img = lambda f, style="": f'<img src="{(outdir / f).as_uri()}" style="{style}">'  # noqa: E731
    spec = lambda f: f'<img src="{(BUILD / cfg["id"] / f).as_uri()}" style="width:100%;height:auto;border-radius:6px">'  # noqa: E731
    pal = "".join(
        f'<div class="sw" style="background:{c["hex"]};color:{_ink(c["hex"])}"><b>{c["name"]}</b>{c["hex"]}<br>{c["role"]}</div>'
        for c in a["palette"]
    )
    do = [f for f in cfg["editing"]["rules"]][:4]
    guard = [g for g in cfg["policy_guardrails"]][:4]
    pages = [
        # 1 cover
        f'<section class="pg dark" style="display:flex;flex-direction:column;justify-content:center">'
        f'{img("logo-horizontal.png", "height:300px;width:auto")}'
        f'<p style="font-size:28px;margin-top:54px;max-width:1000px;opacity:.85">{tagline}</p>{foot(1)}</section>',
        # 2 logo
        f'<section class="pg"><div class="kicker">01 · Logo</div><h1>Symbol and lockup</h1>'
        f'<p>{brand["rationale"]}</p>'
        f'<div class="row" style="margin-top:36px">'
        f'<div class="tile" style="background:{idn.bg};padding:40px;flex:1">{img("logo-mark.png", "height:260px;margin:auto")}</div>'
        f'<div class="tile" style="background:{idn.light_bg};padding:40px 48px;flex:2;display:flex;align-items:center">{img("logo-horizontal-alt.png", "width:100%;height:auto")}</div>'
        f'</div><p style="margin-top:26px;font-size:16px">Clear space: half the symbol height on every side. Minimum size: symbol 32 px; lockup 160 px wide. '
        f'Never recolour, stretch, outline, add effects or place the lockup on busy imagery.</p>{foot(2)}</section>',
        # 3 colour
        f'<section class="pg"><div class="kicker">02 · Colour</div><h1>Palette</h1>'
        f'<div class="row" style="margin-top:48px">{pal}</div>{foot(3)}</section>',
        # 4 type
        f'<section class="pg"><div class="kicker">03 · Typography</div><h1>Type</h1>'
        f'<div class="two"><div><div class="kicker">Display — wordmark and titles</div>'
        f'<div style="margin-top:20px">{spec("type-display.png")}</div>'
        f'<p style="font-size:16px">{a["typography"]["display"]}</p></div>'
        f'<div><div class="kicker">Text — captions, labels, taglines</div>'
        f'<div style="margin-top:20px">{spec("type-text.png")}</div>'
        f'<p style="font-size:16px">{a["typography"]["text"]}</p></div></div>{foot(4)}</section>',
        # 5 applications
        f'<section class="pg"><div class="kicker">04 · Applications</div><h1>Channel surfaces</h1>'
        f'<div class="row" style="margin-top:36px;align-items:flex-start">'
        f'<div style="width:250px"><div class="tile" style="border-radius:50%">{img("avatar.png", "width:250px")}</div>'
        f'<p style="font-size:14px">Avatar 800 × 800</p></div>'
        f'<div style="flex:1"><div class="tile" style="position:relative">{img("banner.jpg", "width:100%")}'
        f'<div style="position:absolute;left:19.8%;right:19.8%;top:35.3%;bottom:35.3%;outline:2px dashed rgba(255,0,80,.75)"></div></div>'
        f'<p style="font-size:14px">Banner 2560 × 1440. Dashed box: 1546 × 423 safe area visible on every device.</p></div>'
        f'<div style="width:190px"><div class="tile">{img("shorts-title-card.jpg", "width:190px")}</div>'
        f'<p style="font-size:14px">Shorts title card 1080 × 1920</p></div></div>{foot(5)}</section>',
        # 6 rules
        f'<section class="pg"><div class="kicker">05 · Rules</div><h1>Using the identity</h1>'
        f'<div class="two"><div><div class="kicker">Visual rules (from the channel strategy)</div><ul style="margin-top:18px">'
        + "".join(f"<li>{x}</li>" for x in do) +
        f'</ul><div class="kicker" style="margin-top:34px">Imagery</div><p style="font-size:17px">{a["imagery"]}</p>'
        f'<div class="kicker" style="margin-top:20px">Thumbnails</div><p style="font-size:17px">{a["thumbnail"]}</p></div>'
        f'<div><div class="kicker">Guardrails that block publishing</div><ul style="margin-top:18px">'
        + "".join(f"<li>{x}</li>" for x in guard) +
        f'</ul><div class="kicker" style="margin-top:34px">Watermark</div><div class="tile" style="width:140px;background:#3a3a3a;padding:20px;margin-top:12px">'
        f'{img("watermark.png", "width:100px")}</div></div></div>{foot(6)}</section>',
    ]
    return (f'<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="{FONTS_CSS.as_uri()}">'
            f'<style>{css}</style></head><body>{"".join(pages)}</body></html>')


def _lum(hexc: str) -> float:
    def ch(c):
        c = c / 255
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (int(hexc[i:i + 2], 16) for i in (1, 3, 5))
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)


def contrast(a: str, b: str) -> float:
    la, lb = sorted((_lum(a), _lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def _ink(hexc: str) -> str:
    r, g, b = (int(hexc[i:i + 2], 16) for i in (1, 3, 5))
    return "#111111" if (0.299 * r + 0.587 * g + 0.114 * b) > 150 else "#F5F5F5"


def type_specimen(font: str, sample: str, fg: str, bg: str, size: int) -> str:
    W = 1200
    lines = [sample, "Aa Bb Cc 0123456789"]
    inner = f'<rect width="{W}" height="300" fill="{bg}"/>'
    p1, _ = tpath(lines[0], font, size, fg, 40, 40 + size)
    p2, _ = tpath(lines[1], font, size * 0.55, fg, 40, 70 + size + size * 0.75)
    return page(inner + p1 + f'<g opacity="0.7">{p2}</g>', W, 300)


# ------------------------------------------------------------------ orchestration
def main() -> int:
    if not FONTS_CSS.exists():
        print("Fonts missing: run python core/brand/fetch_fonts.py", file=sys.stderr)
        return 2
    BUILD.mkdir(parents=True, exist_ok=True)
    jobs = []
    overview = []
    for cid, idn in IDENTITIES.items():
        cfg, brand = load(cid)
        out = ROOT / "channels" / cid / "brand"
        name, tagline = brand["name"], brand["tagline"]
        work = BUILD / cid
        work.mkdir(parents=True, exist_ok=True)

        # self-contained SVGs
        (out / "logo-mark.svg").write_text(svg_doc(idn.mark("full"), 200, 200, 6), encoding="utf-8")
        lk, lw, lh = lockup(idn, name, 200, idn.fg)
        (out / "logo-horizontal.svg").write_text(svg_doc(lk, lw, lh, 12), encoding="utf-8")
        lk2, lw2, lh2 = lockup(idn, name, 200, idn.light_fg, "alt")
        (out / "logo-horizontal-alt.svg").write_text(svg_doc(lk2, lw2, lh2, 12), encoding="utf-8")

        def add(fname, html, w, h, transparent=False):
            src = work / (fname + ".html")
            src.write_text(html, encoding="utf-8")
            jobs.append({"html": str(src), "out": str(out / fname), "w": w, "h": h, "transparent": transparent})

        add("logo-mark.png", page(mark_svg(idn, 1024), 1024, 1024), 1024, 1024, True)
        k = 1600 / lw
        add("logo-horizontal.png", page(f'<g transform="scale({k:.4f})">{lk}</g>', 1600, int(lh * k) + 2), 1600, int(lh * k) + 2, True)
        k2 = 1600 / lw2
        add("logo-horizontal-alt.png", page(f'<g transform="scale({k2:.4f})">{lk2}</g>', 1600, int(lh2 * k2) + 2), 1600, int(lh2 * k2) + 2, True)
        add("logo-on-brand.png", on_brand(idn, name), 1600, 600)
        add("avatar.png", avatar(idn), 800, 800)
        add("banner.jpg", banner(idn, name, tagline), 2560, 1440)
        add("watermark.png", watermark(idn), 150, 150, True)
        add("shorts-title-card.jpg", title_card(idn, name, cfg), 1080, 1920)
        # type specimens live in the build folder (only used by the guide)
        jobs.append({"html": str(_write(work / "type-display.html", type_specimen(idn.word_font, name, idn.fg, idn.bg, 92))),
                     "out": str(work / "type-display.png"), "w": 1200, "h": 300, "transparent": False})
        jobs.append({"html": str(_write(work / "type-text.html", type_specimen(idn.tag_font, tagline[:34], idn.fg, idn.bg, 54))),
                     "out": str(work / "type-text.png"), "w": 1200, "h": 300, "transparent": False})
        jobs.append({"html": str(_write(work / "guide.html", guide_html(idn, cfg, brand, out))),
                     "out": str(out / "guide.pdf"), "pdf": True, "after": True})
        overview.append((cid, name))

    manifest = BUILD / "manifest.json"
    manifest.write_text(json.dumps(jobs, indent=1), encoding="utf-8")
    subprocess.run(["node", str(ROOT / "core" / "brand" / "render.mjs"), str(manifest)], check=True)
    build_overview(overview)
    print(f"Built brand assets for {len(overview)} channels")
    return 0


def _write(p: Path, text: str) -> Path:
    p.write_text(text, encoding="utf-8")
    return p


def build_overview(items: list[tuple[str, str]]) -> None:
    cells = "".join(
        f'<div class="c"><img src="{(ROOT / "channels" / cid / "brand" / "avatar.png").as_uri()}"><span>{name}</span><i>{cid}</i></div>'
        for cid, name in items
    )
    html = (f'<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="{FONTS_CSS.as_uri()}"><style>'
            "body{margin:0;background:#F4F4F1;font-family:Inter}"
            ".g{display:grid;grid-template-columns:repeat(5,1fr);gap:48px;padding:80px 90px}"
            ".c{display:flex;flex-direction:column;align-items:center;gap:14px}"
            ".c img{width:220px;height:220px;border-radius:50%;box-shadow:0 0 0 1px rgba(0,0,0,.08)}"
            ".c span{font:600 22px Inter} .c i{font:400 14px 'IBM Plex Mono';font-style:normal;opacity:.5}"
            "</style></head><body><div class='g'>" + cells + "</div></body></html>")
    src = BUILD / "overview.html"
    src.write_text(html, encoding="utf-8")
    m = BUILD / "overview.json"
    m.write_text(json.dumps([{"html": str(src), "out": str(ROOT / "brand" / "network-overview.png"), "w": 1600, "h": 800, "transparent": False}]))
    subprocess.run(["node", str(ROOT / "core" / "brand" / "render.mjs"), str(m)], check=True)


if __name__ == "__main__":
    raise SystemExit(main())
