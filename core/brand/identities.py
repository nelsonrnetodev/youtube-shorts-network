"""The ten brand identities: symbol (mark), wordmark type, colours and banner field.

Every mark is drawn on a 200 x 200 grid and is original work for this network. Colours come
from each channel's palette in channels/<id>/config/channel.yaml (validated in Phase 2).
"""
from __future__ import annotations

import math
import random
from dataclasses import dataclass, field
from typing import Callable


def _f(x: float) -> str:
    return f"{x:.2f}".rstrip("0").rstrip(".")


@dataclass
class Identity:
    id: str
    bg: str                 # primary background
    fg: str                 # primary foreground (wordmark)
    accent: str             # the one accent
    muted: str              # secondary
    light_bg: str           # background of the alternate (light or dark) lockup
    light_fg: str
    word_font: str
    word_tracking: float
    word_case: str          # as-is | upper | lower
    tag_font: str
    tag_tracking: float
    tag_case: str
    mark: Callable[[str], str] = field(repr=False)        # variant: "full" | "mono"
    field_: Callable[[int, int], str] = field(repr=False)  # banner background field (w, h) -> svg


# ---------------------------------------------------------------- ch01 Starscale
def _space_mark(v: str) -> str:
    cyan, white, amber = ("#3DE0FF", "#F2F5F7", "#FFB347") if v == "full" else ("#FFFFFF",) * 3
    out = []
    # orbit: 300 degrees of a circle, open where the ruler exits
    r, cx, cy = 74, 100, 100
    a0, a1 = math.radians(-28), math.radians(-28 + 304)
    x0, y0 = cx + r * math.cos(a0), cy + r * math.sin(a0)
    x1, y1 = cx + r * math.cos(a1), cy + r * math.sin(a1)
    out.append(f'<path d="M{_f(x0)} {_f(y0)} A{r} {r} 0 1 1 {_f(x1)} {_f(y1)}" fill="none" stroke="{cyan}" stroke-width="3.2" stroke-linecap="round"/>')
    # the ruler: baseline + 13 ticks, every 4th is a major tick
    out.append(f'<line x1="30" y1="112" x2="186" y2="112" stroke="{white}" stroke-width="3.2" stroke-linecap="round"/>')
    for i in range(13):
        x = 36 + i * 12.5
        h = 15 if i % 4 == 0 else 7
        out.append(f'<line x1="{_f(x)}" y1="112" x2="{_f(x)}" y2="{_f(112 - h)}" stroke="{cyan if i % 4 else white}" stroke-width="2.2" stroke-linecap="round"/>')
    # a star (sun) and a planet at true-ish contrast of size
    out.append(f'<circle cx="64" cy="76" r="17" fill="{amber}"/>')
    out.append(f'<circle cx="150" cy="86" r="4.2" fill="{white}"/>')
    return "".join(out)


def _space_field(w: int, h: int) -> str:
    rnd = random.Random(1)
    out = [f'<rect width="{w}" height="{h}" fill="#05070D"/>',
           f'<radialGradient id="s-glow" cx="0.5" cy="0.5" r="0.6"><stop offset="0" stop-color="#0E1A2B"/><stop offset="1" stop-color="#05070D"/></radialGradient>',
           f'<rect width="{w}" height="{h}" fill="url(#s-glow)"/>']
    for _ in range(900):
        x, y = rnd.uniform(0, w), rnd.uniform(0, h)
        r = rnd.choice([0.7, 0.9, 1.1, 1.4, 2.0]) * (w / 2560)
        out.append(f'<circle cx="{_f(x)}" cy="{_f(y)}" r="{_f(r)}" fill="#F2F5F7" opacity="{_f(rnd.uniform(0.15, 0.8))}"/>')
    # a measuring line across the whole sky
    y = h * 0.5 + h * 0.19
    out.append(f'<line x1="0" y1="{_f(y)}" x2="{w}" y2="{_f(y)}" stroke="#3DE0FF" stroke-width="{_f(w / 1280)}" opacity="0.35"/>')
    step = w / 128
    for i in range(129):
        t = 18 if i % 8 == 0 else 7
        out.append(f'<line x1="{_f(i * step)}" y1="{_f(y)}" x2="{_f(i * step)}" y2="{_f(y - t * w / 2560)}" stroke="#3DE0FF" stroke-width="{_f(w / 1600)}" opacity="0.35"/>')
    return "".join(out)


# ---------------------------------------------------------- ch02 Exploded View
def _slab(c: float, top: str, side_l: str, side_r: str, line: str, half_w=58, half_h=29, t=13) -> str:
    cx = 100
    top_pts = f"{cx},{c - half_h} {cx + half_w},{c} {cx},{c + half_h} {cx - half_w},{c}"
    left = f"{cx - half_w},{c} {cx},{c + half_h} {cx},{c + half_h + t} {cx - half_w},{c + t}"
    right = f"{cx + half_w},{c} {cx},{c + half_h} {cx},{c + half_h + t} {cx + half_w},{c + t}"
    s = f'stroke="{line}" stroke-width="2.4" stroke-linejoin="round"'
    return (f'<polygon points="{left}" fill="{side_l}" {s}/><polygon points="{right}" fill="{side_r}" {s}/>'
            f'<polygon points="{top_pts}" fill="{top}" {s}/>')


def _eng_mark(v: str) -> str:
    line = "#EEF4ED" if v == "full" else "#FFFFFF"
    a = "#F9A620" if v == "full" else "#FFFFFF"
    ink, mid = ("#0B2545", "#13315C") if v == "full" else ("none", "none")
    out = []
    # explosion guides: dashed verticals through the outer corners
    for x in (42, 158):
        out.append(f'<line x1="{x}" y1="40" x2="{x}" y2="160" stroke="{"#8DA9C4" if v == "full" else "#FFFFFF"}" stroke-width="1.6" stroke-dasharray="3 5"/>')
    out.append(_slab(146, mid, ink, mid, line))
    out.append(_slab(100, a if v == "full" else "none", "#B97A10" if v == "full" else "none", "#D98E12" if v == "full" else "none", line))
    out.append(_slab(52, mid, ink, mid, line))
    return f'<g transform="translate(0 -12)">{"".join(out)}</g>'


def _eng_field(w: int, h: int) -> str:
    u = w / 2560
    out = [f'<rect width="{w}" height="{h}" fill="#0B2545"/>']
    for i in range(0, int(w / (40 * u)) + 1):
        major = i % 5 == 0
        out.append(f'<line x1="{_f(i * 40 * u)}" y1="0" x2="{_f(i * 40 * u)}" y2="{h}" stroke="#8DA9C4" stroke-width="{_f(u * (1.4 if major else 0.6))}" opacity="{0.28 if major else 0.14}"/>')
    for j in range(0, int(h / (40 * u)) + 1):
        major = j % 5 == 0
        out.append(f'<line x1="0" y1="{_f(j * 40 * u)}" x2="{w}" y2="{_f(j * 40 * u)}" stroke="#8DA9C4" stroke-width="{_f(u * (1.4 if major else 0.6))}" opacity="{0.28 if major else 0.14}"/>')
    # dimension line with arrows, like a drawing sheet
    y = h * 0.78
    out.append(f'<g stroke="#EEF4ED" stroke-width="{_f(1.6 * u)}" opacity="0.35"><line x1="{_f(w * 0.2)}" y1="{_f(y)}" x2="{_f(w * 0.8)}" y2="{_f(y)}"/>'
               f'<line x1="{_f(w * 0.2)}" y1="{_f(y - 22 * u)}" x2="{_f(w * 0.2)}" y2="{_f(y + 22 * u)}"/><line x1="{_f(w * 0.8)}" y1="{_f(y - 22 * u)}" x2="{_f(w * 0.8)}" y2="{_f(y + 22 * u)}"/></g>')
    return "".join(out)


# --------------------------------------------------------- ch03 The Case Ledger
def _biz_mark(v: str) -> str:
    g = "#C9A227" if v == "full" else "#FFFFFF"
    iv = "#F5F1E8" if v == "full" else "#FFFFFF"
    red = "#7A0F1E" if v == "full" else "#FFFFFF"
    return (
        f'<rect x="28" y="28" width="144" height="144" fill="none" stroke="{g}" stroke-width="2.6"/>'
        f'<rect x="37" y="37" width="126" height="126" fill="none" stroke="{g}" stroke-width="1"/>'
        # ledger rules
        f'<line x1="52" y1="62" x2="148" y2="62" stroke="{iv}" stroke-width="1" opacity="{0.25 if v == "full" else 0.6}"/>'
        f'<line x1="52" y1="138" x2="148" y2="138" stroke="{iv}" stroke-width="1" opacity="{0.25 if v == "full" else 0.6}"/>'
        # the decision: one line in, two outcomes out
        f'<circle cx="54" cy="100" r="5" fill="{iv}"/>'
        f'<path d="M54 100 L96 100" stroke="{iv}" stroke-width="4" fill="none"/>'
        f'<path d="M96 100 L134 74" stroke="{g}" stroke-width="4" stroke-linecap="square" fill="none"/>'
        f'<path d="M96 100 L134 126" stroke="{iv}" stroke-width="2" fill="none" opacity="{0.55 if v == "full" else 1}"/>'
        f'<polygon points="140,62 151,73 140,84 129,73" fill="{g}"/>'
        f'<rect x="132" y="120" width="13" height="13" fill="{red}" stroke="{iv if v == "full" else "none"}" stroke-width="0.8"/>'
    )


def _biz_field(w: int, h: int) -> str:
    u = w / 2560
    out = [f'<rect width="{w}" height="{h}" fill="#0A0A0A"/>']
    # ledger rules: hairlines with a double rule every fifth, the margin line in bordeaux
    for j, y in enumerate(range(int(60 * u), h, int(48 * u))):
        out.append(f'<line x1="0" y1="{y}" x2="{w}" y2="{y}" stroke="#C9A227" stroke-width="{_f(0.7 * u)}" opacity="{0.22 if j % 5 == 0 else 0.08}"/>')
    out.append(f'<line x1="{_f(w * 0.18)}" y1="0" x2="{_f(w * 0.18)}" y2="{h}" stroke="#7A0F1E" stroke-width="{_f(2 * u)}" opacity="0.55"/>')
    out.append(f'<line x1="{_f(w * 0.82)}" y1="0" x2="{_f(w * 0.82)}" y2="{h}" stroke="#7A0F1E" stroke-width="{_f(2 * u)}" opacity="0.55"/>')
    return "".join(out)


# ---------------------------------------------------------- ch04 Readiness Lab
def _ft_mark(v: str) -> str:
    vio = "#7B2FF7" if v == "full" else "#FFFFFF"
    mint = "#00F5A0" if v == "full" else "#FFFFFF"
    mag = "#FF2E88" if v == "full" else "#FFFFFF"
    lav = "#E6E6FA" if v == "full" else "#FFFFFF"
    cx, cy, r = 100, 122, 70
    out = []
    if v == "full":
        out.append('<filter id="f-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>')
        out.append(f'<path d="M{cx - r} {cy} A{r} {r} 0 0 1 {cx + r} {cy}" fill="none" stroke="{vio}" stroke-width="14" opacity="0.7" filter="url(#f-glow)"/>')
    out.append(f'<path d="M{cx - r} {cy} A{r} {r} 0 0 1 {cx + r} {cy}" fill="none" stroke="{vio}" stroke-width="10" stroke-linecap="round" opacity="{1 if v == "full" else 0.45}"/>')
    level = 0.62  # 62 % of the way: "promising, not ready"
    ang = math.pi * (1 - level)
    ex, ey = cx + r * math.cos(ang), cy - r * math.sin(ang)
    out.append(f'<path d="M{cx - r} {cy} A{r} {r} 0 0 1 {_f(ex)} {_f(ey)}" fill="none" stroke="{mint}" stroke-width="10" stroke-linecap="round"/>')
    for i in range(11):
        a = math.pi * (1 - i / 10)
        r1, r2 = r - 14, r - (24 if i % 5 == 0 else 19)
        out.append(f'<line x1="{_f(cx + r1 * math.cos(a))}" y1="{_f(cy - r1 * math.sin(a))}" x2="{_f(cx + r2 * math.cos(a))}" y2="{_f(cy - r2 * math.sin(a))}" stroke="{lav}" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>')
    nx, ny = cx + (r - 30) * math.cos(ang), cy - (r - 30) * math.sin(ang)
    out.append(f'<line x1="{cx}" y1="{cy}" x2="{_f(nx)}" y2="{_f(ny)}" stroke="{lav}" stroke-width="4" stroke-linecap="round"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="8" fill="{mint}"/>')
    out.append(f'<circle cx="{cx + r}" cy="{cy}" r="5.5" fill="{mag}"/>')
    out.append(f'<line x1="{cx - r - 6}" y1="{cy + 22}" x2="{cx + r + 6}" y2="{cy + 22}" stroke="{lav}" stroke-width="1.6" opacity="0.5"/>')
    return f'<g transform="translate(0 -6)">{"".join(out)}</g>'


def _ft_field(w: int, h: int) -> str:
    u = w / 2560
    out = [f'<rect width="{w}" height="{h}" fill="#07050F"/>',
           '<radialGradient id="ft-g" cx="0.5" cy="0.55" r="0.55"><stop offset="0" stop-color="#7B2FF7" stop-opacity="0.35"/><stop offset="1" stop-color="#07050F" stop-opacity="0"/></radialGradient>',
           f'<rect width="{w}" height="{h}" fill="url(#ft-g)"/>']
    # perspective floor grid (HUD)
    vy, base = h * 0.52, h
    for i in range(-24, 25):
        out.append(f'<line x1="{_f(w / 2)}" y1="{_f(vy)}" x2="{_f(w / 2 + i * 140 * u)}" y2="{base}" stroke="#7B2FF7" stroke-width="{_f(1.1 * u)}" opacity="0.35"/>')
    for k in range(1, 14):
        y = vy + (base - vy) * (k / 13) ** 2
        out.append(f'<line x1="0" y1="{_f(y)}" x2="{w}" y2="{_f(y)}" stroke="#7B2FF7" stroke-width="{_f(1.1 * u)}" opacity="{_f(0.12 + 0.25 * k / 13)}"/>')
    return "".join(out)


# ----------------------------------------------------------- ch05 Small Hinges
def _seal(cx: float, cy: float, r: float, fill: str, rim: str, seed: int = 5) -> str:
    rnd = random.Random(seed)
    pts = []
    for i in range(48):
        a = 2 * math.pi * i / 48
        rr = r * (1 + rnd.uniform(-0.05, 0.06))
        pts.append(f"{_f(cx + rr * math.cos(a))},{_f(cy + rr * math.sin(a))}")
    star = []
    for i in range(10):
        a = -math.pi / 2 + math.pi * i / 5
        rr = r * (0.42 if i % 2 == 0 else 0.18)
        star.append(f"{_f(cx + rr * math.cos(a))},{_f(cy + rr * math.sin(a))}")
    return (f'<polygon points="{" ".join(pts)}" fill="{fill}"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{_f(r * 0.72)}" fill="none" stroke="{rim}" stroke-width="1.4" opacity="0.7"/>'
            f'<polygon points="{" ".join(star)}" fill="{rim}" opacity="0.85"/>')


def _hist_mark(v: str) -> str:
    ink = "#2E2418" if v == "full" else "#FFFFFF"
    red = "#8C1C13" if v == "full" else "#FFFFFF"
    paper = "#E8DCC2" if v == "full" else "none"
    out = ['<pattern id="h-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
           f'<line x1="0" y1="0" x2="0" y2="5" stroke="{ink}" stroke-width="1.1"/></pattern>']
    # left leaf (flat) and right leaf (swung open, foreshortened)
    out.append(f'<rect x="34" y="44" width="56" height="112" fill="{paper}" stroke="{ink}" stroke-width="3"/>')
    out.append('<rect x="34" y="44" width="56" height="112" fill="url(#h-hatch)" opacity="0.35"/>' if v == "full" else "")
    out.append(f'<polygon points="110,44 150,56 150,144 110,156" fill="{paper}" stroke="{ink}" stroke-width="3" stroke-linejoin="round"/>')
    for (x, y) in ((54, 64), (54, 136), (70, 100)):
        out.append(f'<circle cx="{x}" cy="{y}" r="5" fill="none" stroke="{ink}" stroke-width="2.2"/><line x1="{x - 3}" y1="{y - 3}" x2="{x + 3}" y2="{y + 3}" stroke="{ink}" stroke-width="1.6"/>')
    for (x, y) in ((132, 72), (132, 128)):
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="3.6" ry="5" fill="none" stroke="{ink}" stroke-width="2"/>')
    # the knuckle: five barrels
    for i in range(5):
        y = 40 + i * 24
        out.append(f'<rect x="90" y="{y}" width="20" height="{24 if i < 4 else 24}" rx="4" fill="{paper}" stroke="{ink}" stroke-width="3"/>')
    out.append(f'<rect x="96" y="30" width="8" height="12" rx="2" fill="{ink}"/>')
    out.append(_seal(150, 152, 27, red, "#E8DCC2" if v == "full" else "#000000"))
    return "".join(out)


def _hist_field(w: int, h: int) -> str:
    u = w / 2560
    rnd = random.Random(7)
    out = [f'<rect width="{w}" height="{h}" fill="#E8DCC2"/>',
           '<filter id="h-paper"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0.18  0 0 0 0 0.14  0 0 0 0 0.09  0 0 0 0.10 0"/></filter>',
           f'<rect width="{w}" height="{h}" filter="url(#h-paper)"/>']
    # engraved contour lines, like an old plate
    for k in range(26):
        y0 = h * (0.08 + k * 0.035)
        pts = []
        for i in range(0, 65):
            x = w * i / 64
            y = y0 + math.sin(i / 6 + k * 0.4) * 14 * u + rnd.uniform(-1, 1) * u
            pts.append(f"{_f(x)},{_f(y)}")
        out.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="#5C5346" stroke-width="{_f(1.1 * u)}" opacity="0.18"/>')
    return "".join(out)


# --------------------------------------------------------- ch06 Molecule Kitchen
def _food_mark(v: str) -> str:
    if v == "full":
        g, t, m, mi, cr = "#3D2C8D", "#FF5A5F", "#FFC145", "#2EC4B6", "#FFF8E7"
    else:
        g, t, m, mi, cr = "#FFFFFF", "none", "none", "none", "#FFFFFF"
    sw = 7
    out = [
        f'<line x1="92" y1="110" x2="150" y2="62" stroke="{g}" stroke-width="{sw + 3}" stroke-linecap="round"/>',
        f'<line x1="92" y1="110" x2="150" y2="150" stroke="{g}" stroke-width="{sw + 3}" stroke-linecap="round"/>',
        f'<circle cx="150" cy="60" r="22" fill="{m}" stroke="{g}" stroke-width="{sw}"/>',
        f'<circle cx="152" cy="150" r="18" fill="{mi}" stroke="{g}" stroke-width="{sw}"/>',
        f'<circle cx="84" cy="108" r="50" fill="{t}" stroke="{g}" stroke-width="{sw}"/>',
    ]
    if v == "full":
        out += [f'<ellipse cx="64" cy="84" rx="14" ry="9" fill="{cr}" opacity="0.55" transform="rotate(-30 64 84)"/>',
                f'<ellipse cx="144" cy="52" rx="7" ry="4.5" fill="{cr}" opacity="0.6" transform="rotate(-30 144 52)"/>']
    # the face: the mascot is the molecule
    out += [f'<circle cx="68" cy="108" r="6.5" fill="{g}"/>', f'<circle cx="100" cy="108" r="6.5" fill="{g}"/>',
            f'<path d="M72 126 Q84 138 96 126" fill="none" stroke="{g}" stroke-width="5.5" stroke-linecap="round"/>']
    if v == "full":
        out += ['<ellipse cx="58" cy="124" rx="7" ry="4" fill="#FF8A8E"/>', '<ellipse cx="110" cy="124" rx="7" ry="4" fill="#FF8A8E"/>']
    return "".join(out)


def _food_field(w: int, h: int) -> str:
    u = w / 2560
    rnd = random.Random(11)
    cols = ["#FF5A5F", "#FFC145", "#2EC4B6"]
    out = [f'<rect width="{w}" height="{h}" fill="#FFF8E7"/>']
    for _ in range(70):
        x, y, r = rnd.uniform(0, w), rnd.uniform(0, h), rnd.uniform(14, 46) * u
        c = rnd.choice(cols)
        x2, y2 = x + rnd.uniform(-1, 1) * 110 * u, y + rnd.uniform(-1, 1) * 110 * u
        out.append(f'<g opacity="0.16"><line x1="{_f(x)}" y1="{_f(y)}" x2="{_f(x2)}" y2="{_f(y2)}" stroke="#3D2C8D" stroke-width="{_f(8 * u)}" stroke-linecap="round"/>'
                   f'<circle cx="{_f(x)}" cy="{_f(y)}" r="{_f(r)}" fill="{c}"/><circle cx="{_f(x2)}" cy="{_f(y2)}" r="{_f(r * 0.6)}" fill="{rnd.choice(cols)}"/></g>')
    return "".join(out)


# ------------------------------------------------------------- ch07 Reveal Atlas
def _maps_mark(v: str) -> str:
    navy = "#1D3557" if v == "full" else "#FFFFFF"
    sea = "#A8DADC" if v == "full" else "none"
    red = "#E63946" if v == "full" else "#FFFFFF"
    land = "#457B9D" if v == "full" else "none"
    cx, cy, r = 96, 106, 66
    out = [f'<clipPath id="m-clip"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath>',
           f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{sea}"/>',
           '<g clip-path="url(#m-clip)">',
           # one abstract landmass and the highlighted region inside it
           f'<path d="M40 70 C62 52 92 60 104 74 C118 90 140 84 150 104 C158 122 140 150 116 156 C96 162 86 140 70 138 C50 136 36 118 38 98 Z" fill="{land}" opacity="{0.9 if v == "full" else 1}"/>',
           f'<path d="M104 96 C114 92 126 98 128 108 C130 120 120 128 110 126 C100 124 96 104 104 96 Z" fill="{red}"/>']
    for k in (-2, -1, 0, 1, 2):
        out.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{_f(abs(k) * r / 2.6 + 0.01)}" ry="{r}" fill="none" stroke="{navy}" stroke-width="1.4" opacity="0.55"/>')
    for k in (-2, -1, 1, 2):
        y = cy + k * r / 2.8
        half = math.sqrt(max(r * r - (y - cy) ** 2, 0))
        out.append(f'<line x1="{_f(cx - half)}" y1="{_f(y)}" x2="{_f(cx + half)}" y2="{_f(y)}" stroke="{navy}" stroke-width="1.4" opacity="0.55"/>')
    out.append(f'<line x1="{cx - r}" y1="{cy}" x2="{cx + r}" y2="{cy}" stroke="{navy}" stroke-width="1.4" opacity="0.55"/>')
    out.append('</g>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{navy}" stroke-width="4"/>')
    # the pin, dropped on the highlighted region
    out.append(f'<path d="M150 30 C134 30 124 42 124 56 C124 74 150 96 150 96 C150 96 176 74 176 56 C176 42 166 30 150 30 Z" fill="{red}" stroke="{"#F4F1EA" if v == "full" else "none"}" stroke-width="3"/>')
    out.append(f'<circle cx="150" cy="56" r="8.5" fill="{"#F4F1EA" if v == "full" else "#000000"}"/>')
    return "".join(out)


def _maps_field(w: int, h: int) -> str:
    u = w / 2560
    out = [f'<rect width="{w}" height="{h}" fill="#F4F1EA"/>']
    # a graticule seen flat, with a faint contour field
    for i in range(0, 33):
        x = w * i / 32
        out.append(f'<line x1="{_f(x)}" y1="0" x2="{_f(x)}" y2="{h}" stroke="#457B9D" stroke-width="{_f(u * (1.4 if i % 4 == 0 else 0.6))}" opacity="{0.25 if i % 4 == 0 else 0.12}"/>')
    for j in range(0, 19):
        y = h * j / 18
        out.append(f'<line x1="0" y1="{_f(y)}" x2="{w}" y2="{_f(y)}" stroke="#457B9D" stroke-width="{_f(u * (1.4 if j % 3 == 0 else 0.6))}" opacity="{0.25 if j % 3 == 0 else 0.12}"/>')
    for k in range(6):
        rr = (120 + k * 70) * u
        out.append(f'<ellipse cx="{_f(w * 0.83)}" cy="{_f(h * 0.3)}" rx="{_f(rr * 1.4)}" ry="{_f(rr)}" fill="none" stroke="#1D3557" stroke-width="{_f(u)}" opacity="0.12"/>')
    return "".join(out)


# ------------------------------------------------------------ ch08 Root & Route
def _words_mark(v: str) -> str:
    from core.brand.typeset import path
    ink = "#111111" if v == "full" else "#FFFFFF"
    ver = "#D7263D" if v == "full" else "#FFFFFF"
    amp, r = path("&", "Fraunces-600i.ttf", 170, ink, 100, 150, anchor="middle")
    # the route: a dotted path leaving the glyph, ending at a vermilion stop
    dots = []
    for i in range(9):
        t = i / 8
        x = 34 + (168 - 34) * t
        y = 176 - 26 * math.sin(math.pi * t) - 4 * t
        dots.append(f'<circle cx="{_f(x)}" cy="{_f(y)}" r="{2.6 if i < 8 else 0}" fill="{ink}" opacity="0.55"/>')
    return amp + "".join(dots) + f'<circle cx="170" cy="171" r="8" fill="{ver}"/>'


def _words_field(w: int, h: int) -> str:
    from core.brand.typeset import path
    u = w / 2560
    tall = h > w
    out = [f'<rect width="{w}" height="{h}" fill="#F7F3E9"/>']
    stops = ["et", "&", "and per se and", "ampersand"]
    xs = [0.14, 0.38, 0.62, 0.86] if not tall else [0.5] * 4
    size = (150 if not tall else 190) * u
    ty = h * 0.3 if not tall else None
    ly = h * 0.82 if not tall else h * 0.93
    if not tall:
        out.append(f'<line x1="{_f(w * 0.08)}" y1="{_f(ly)}" x2="{_f(w * 0.92)}" y2="{_f(ly)}" stroke="#6B6B6B" stroke-width="{_f(1.4 * u)}" stroke-dasharray="{_f(4 * u)} {_f(10 * u)}" opacity="0.6"/>')
    for i, (word, x) in enumerate(zip(stops, xs) if not tall else []):
        y = ty if not tall else h * (0.82 + 0.03 * i)
        s = size if not tall else size * (0.55 if len(word) > 3 else 0.8)
        from core.brand.typeset import run as _run
        maxw = w * (0.21 if not tall else 0.8)
        width = _run(word, "Fraunces-300i.ttf", s).width
        if width > maxw:
            s *= maxw / width
        p, _ = path(word, "Fraunces-300i.ttf", s, "#111111", w * x, y, anchor="middle")
        out.append(f'<g opacity="0.07">{p}</g>')
        if not tall:
            out.append(f'<circle cx="{_f(w * x)}" cy="{_f(ly)}" r="{_f(7 * u)}" fill="#6B6B6B" opacity="0.5"/>')
    return "".join(out)


# -------------------------------------------------------- ch09 The 3:12 Archive
def _horror_mark(v: str) -> str:
    from core.brand.typeset import path
    bone = "#CFC8B8" if v == "full" else "#FFFFFF"
    red = "#B3001B" if v == "full" else "#FFFFFF"
    digits, _ = path("3:12", "VT323-400.ttf", 96, bone, 100, 134, anchor="middle")
    corners = []
    for (x, y, dx, dy) in ((26, 40, 1, 1), (174, 40, -1, 1), (26, 160, 1, -1), (174, 160, -1, -1)):
        corners.append(f'<path d="M{x} {y + 20 * dy} L{x} {y} L{x + 20 * dx} {y}" fill="none" stroke="{bone}" stroke-width="3"/>')
    return "".join(corners) + digits + f'<circle cx="46" cy="58" r="6" fill="{red}"/>'


def _horror_field(w: int, h: int) -> str:
    u = w / 2560
    out = [f'<rect width="{w}" height="{h}" fill="#070707"/>',
           '<radialGradient id="hz-v" cx="0.5" cy="0.5" r="0.75"><stop offset="0.45" stop-color="#1A1D1A"/><stop offset="1" stop-color="#070707"/></radialGradient>',
           f'<rect width="{w}" height="{h}" fill="url(#hz-v)"/>',
           '<filter id="hz-noise"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0.81  0 0 0 0 0.78  0 0 0 0 0.72  0 0 0 0.09 0"/></filter>',
           f'<rect width="{w}" height="{h}" filter="url(#hz-noise)"/>']
    for y in range(0, h, max(int(6 * u), 3)):
        out.append(f'<rect x="0" y="{y}" width="{w}" height="{_f(1.2 * u)}" fill="#000000" opacity="0.28"/>')
    # one tracking-error band, the only "wrong" thing in the frame
    out.append(f'<rect x="0" y="{_f(h * 0.71)}" width="{w}" height="{_f(10 * u)}" fill="#CFC8B8" opacity="0.06"/>')
    return "".join(out)


# ---------------------------------------------------------- ch10 Brain Bug Lab
def _psy_mark(v: str) -> str:
    ink = "#2D2A32" if v == "full" else "#FFFFFF"
    blush = "#FFD6E0" if v == "full" else "none"
    butter = "#FFF1B5" if v == "full" else "#FFFFFF"
    sw = 6.5
    brain = ("M60 152 C36 150 26 128 34 112 C22 100 26 76 44 70 C44 50 64 38 82 46 C92 32 116 32 126 46 "
             "C146 40 166 54 164 74 C180 84 178 108 166 116 C172 136 154 154 134 150 C124 162 100 164 92 152 "
             "C82 160 66 160 60 152 Z")
    out = [
        # antennae: the "bug"
        f'<path d="M86 46 C80 28 70 22 60 22" fill="none" stroke="{ink}" stroke-width="{sw}" stroke-linecap="round"/>',
        f'<path d="M122 44 C128 26 140 20 150 22" fill="none" stroke="{ink}" stroke-width="{sw}" stroke-linecap="round"/>',
        f'<circle cx="58" cy="22" r="9" fill="{butter}" stroke="{ink}" stroke-width="{sw - 1}"/>',
        f'<circle cx="152" cy="22" r="9" fill="{butter}" stroke="{ink}" stroke-width="{sw - 1}"/>',
        f'<path d="{brain}" fill="{blush}" stroke="{ink}" stroke-width="{sw}" stroke-linejoin="round"/>',
        # folds
        f'<path d="M100 52 C94 70 108 80 100 96" fill="none" stroke="{ink}" stroke-width="4" stroke-linecap="round" opacity="0.55"/>',
        f'<path d="M52 92 C62 88 70 94 72 102" fill="none" stroke="{ink}" stroke-width="4" stroke-linecap="round" opacity="0.55"/>',
        f'<path d="M148 92 C138 88 130 94 128 102" fill="none" stroke="{ink}" stroke-width="4" stroke-linecap="round" opacity="0.55"/>',
        # face: one eye looking the wrong way (the bias)
        f'<circle cx="82" cy="116" r="10" fill="#FFFFFF" stroke="{ink}" stroke-width="4"/><circle cx="86" cy="113" r="4.5" fill="{ink}"/>',
        f'<circle cx="118" cy="116" r="10" fill="#FFFFFF" stroke="{ink}" stroke-width="4"/><circle cx="122" cy="113" r="4.5" fill="{ink}"/>',
        f'<path d="M90 136 Q100 142 110 134" fill="none" stroke="{ink}" stroke-width="4.5" stroke-linecap="round"/>',
    ]
    if v != "full":
        out = [o.replace('fill="#FFFFFF"', 'fill="none"') for o in out]
    return "".join(out)


def _psy_field(w: int, h: int) -> str:
    u = w / 2560
    rnd = random.Random(21)
    out = [f'<rect width="{w}" height="{h}" fill="#C1E1FF"/>']
    for c in ("#FFD6E0", "#FFF1B5", "#B5EAD7", "#FFD6E0", "#B5EAD7"):
        x, y, r = rnd.uniform(0, w), rnd.uniform(0, h), rnd.uniform(280, 520) * u
        out.append(f'<circle cx="{_f(x)}" cy="{_f(y)}" r="{_f(r)}" fill="{c}" opacity="0.85"/>')
    for _ in range(40):
        x, y = rnd.uniform(0, w), rnd.uniform(0, h)
        out.append(f'<path d="M{_f(x)} {_f(y)} m-{_f(10 * u)} 0 h{_f(20 * u)} m-{_f(10 * u)} -{_f(10 * u)} v{_f(20 * u)}" stroke="#2D2A32" stroke-width="{_f(3 * u)}" stroke-linecap="round" opacity="0.14"/>')
    return "".join(out)


IDENTITIES = {
    "ch01-space": Identity("ch01-space", "#05070D", "#F2F5F7", "#3DE0FF", "#0E1A2B", "#F2F5F7", "#05070D",
                           "SpaceGrotesk-500.ttf", 0.02, "as-is", "Inter-400.ttf", 0.01, "as-is", _space_mark, _space_field),
    "ch02-engineering": Identity("ch02-engineering", "#0B2545", "#EEF4ED", "#F9A620", "#8DA9C4", "#EEF4ED", "#0B2545",
                                 "IBMPlexSansCondensed-700.ttf", 0.01, "upper", "IBMPlexMono-400.ttf", 0.04, "upper", _eng_mark, _eng_field),
    "ch03-business": Identity("ch03-business", "#0A0A0A", "#F5F1E8", "#C9A227", "#2B2B2B", "#F5F1E8", "#0A0A0A",
                              "PlayfairDisplay-400.ttf", 0.0, "as-is", "Inter-400.ttf", 0.18, "upper", _biz_mark, _biz_field),
    "ch04-futuretech": Identity("ch04-futuretech", "#07050F", "#E6E6FA", "#00F5A0", "#7B2FF7", "#E6E6FA", "#07050F",
                                "Orbitron-700.ttf", 0.06, "upper", "Sora-300.ttf", 0.02, "as-is", _ft_mark, _ft_field),
    "ch05-history": Identity("ch05-history", "#E8DCC2", "#2E2418", "#8C1C13", "#5C5346", "#2E2418", "#E8DCC2",
                             "LibreBaskerville-400.ttf", 0.0, "as-is", "SpecialElite-400.ttf", 0.02, "as-is", _hist_mark, _hist_field),
    "ch06-food": Identity("ch06-food", "#FFF8E7", "#3D2C8D", "#FF5A5F", "#2EC4B6", "#3D2C8D", "#FFF8E7",
                          "Fredoka-700.ttf", 0.0, "as-is", "Nunito-700.ttf", 0.01, "as-is", _food_mark, _food_field),
    "ch07-maps": Identity("ch07-maps", "#F4F1EA", "#1D3557", "#E63946", "#457B9D", "#1D3557", "#F4F1EA",
                          "Archivo-800.ttf", 0.0, "as-is", "InterTight-400.ttf", 0.02, "as-is", _maps_mark, _maps_field),
    "ch08-words": Identity("ch08-words", "#F7F3E9", "#111111", "#D7263D", "#6B6B6B", "#111111", "#F7F3E9",
                           "Fraunces-600.ttf", -0.01, "as-is", "DMMono-400.ttf", 0.06, "lower", _words_mark, _words_field),
    "ch09-horror": Identity("ch09-horror", "#070707", "#CFC8B8", "#B3001B", "#4A5248", "#CFC8B8", "#070707",
                            "CormorantGaramond-500.ttf", 0.04, "as-is", "VT323-400.ttf", 0.08, "upper", _horror_mark, _horror_field),
    "ch10-psychology": Identity("ch10-psychology", "#C1E1FF", "#2D2A32", "#FFD6E0", "#B5EAD7", "#2D2A32", "#FFF1B5",
                                "Baloo2-800.ttf", 0.0, "as-is", "Nunito-700.ttf", 0.01, "as-is", _psy_mark, _psy_field),
}
