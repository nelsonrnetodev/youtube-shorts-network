"""Turn text into SVG outlines (kerned with HarfBuzz, drawn with fontTools).

Wordmarks are shipped as outlines so logo SVGs render identically everywhere, with no
font installed. Fonts come from brand/fonts/ (python core/brand/fetch_fonts.py).
"""
from __future__ import annotations

from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

FONTS = Path(__file__).resolve().parents[2] / "brand" / "fonts"


@dataclass
class Run:
    d: str          # SVG path data, baseline at y=0, origin at x=0
    width: float
    ascent: float   # cap-height-ish extent above the baseline (font ascender * scale)
    descent: float  # positive number below the baseline
    cap: float      # cap height


@lru_cache(maxsize=None)
def _font(name: str):
    path = FONTS / name
    if not path.exists():
        raise FileNotFoundError(f"{path} missing: run python core/brand/fetch_fonts.py")
    data = path.read_bytes()
    tt = TTFont(path)
    return hb.Font(hb.Face(data)), tt


def run(text: str, font: str, size: float, tracking: float = 0.0, features: dict | None = None) -> Run:
    """Shape `text` with `font` (file name in brand/fonts) at `size` px.

    tracking is in em units (0.05 = +5% of the size between letters).
    """
    hbfont, tt = _font(font)
    upem = tt["head"].unitsPerEm
    scale = size / upem
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(hbfont, buf, features or {"kern": True, "liga": True})
    glyphset = tt.getGlyphSet()
    order = tt.getGlyphOrder()
    pen = SVGPathPen(glyphset)
    x = 0.0
    n = len(buf.glyph_infos)
    for i, (info, pos) in enumerate(zip(buf.glyph_infos, buf.glyph_positions)):
        name = order[info.codepoint]
        gx = x + pos.x_offset * scale
        gy = pos.y_offset * scale
        glyphset[name].draw(TransformPen(pen, (scale, 0, 0, -scale, gx, -gy)))
        x += pos.x_advance * scale
        if i < n - 1:
            x += tracking * size
    os2 = tt["OS/2"]
    cap = getattr(os2, "sCapHeight", 0) or tt["hhea"].ascent * 0.7
    return Run(pen.getCommands(), x, tt["hhea"].ascent * scale, -tt["hhea"].descent * scale, cap * scale)


def path(text: str, font: str, size: float, fill: str, x: float = 0, y: float = 0,
         tracking: float = 0.0, anchor: str = "start", features: dict | None = None) -> tuple[str, Run]:
    """SVG <path> for text whose baseline starts at (x, y). anchor: start | middle | end."""
    r = run(text, font, size, tracking, features)
    dx = {"start": 0, "middle": -r.width / 2, "end": -r.width}[anchor]
    return f'<path transform="translate({x + dx:.2f} {y:.2f})" fill="{fill}" d="{r.d}"/>', r
