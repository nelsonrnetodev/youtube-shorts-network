#!/usr/bin/env python3
"""Download the brand fonts (all SIL OFL 1.1, except Special Elite: Apache 2.0) from the
official Google Fonts API into brand/fonts/ and write brand/fonts/fonts.css for the renderer.

Font files are NOT committed (brand/fonts/ is gitignored): rendered PNG/PDF assets embed
what they need, and anyone can re-fetch with:

    python core/brand/fetch_fonts.py
"""
from __future__ import annotations

import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "brand" / "fonts"

# family -> Google Fonts axis spec. Licence per family is listed in brand/FONTS.md.
FAMILIES = {
    "Space Grotesk": "wght@300;500;700",
    "Inter": "wght@400;500;600;700",
    "IBM Plex Sans Condensed": "wght@400;600;700",
    "IBM Plex Mono": "wght@400;500;600",
    "Playfair Display": "ital,wght@0,400;0,700;0,900;1,400",
    "Orbitron": "wght@500;700;900",
    "Sora": "wght@300;400;600;700",
    "Libre Baskerville": "ital,wght@0,400;0,700;1,400",
    "Special Elite": "",
    "Source Serif 4": "wght@400;600",
    "Fredoka": "wght@500;600;700",
    "Nunito": "wght@400;700;800",
    "Archivo": "wght@400;600;800;900",
    "Inter Tight": "wght@400;600",
    "Fraunces": "ital,wght@0,300;0,600;0,900;1,300;1,600",
    "DM Mono": "wght@400;500",
    "Cormorant Garamond": "ital,wght@0,300;0,500;0,700;1,400",
    "VT323": "",
    "Baloo 2": "wght@500;700;800",
}

FACE = re.compile(
    r"@font-face\s*{\s*font-family:\s*'([^']+)';\s*font-style:\s*(\w+);\s*font-weight:\s*(\d+);\s*(?:font-stretch:\s*[\w%]+;\s*)?src:\s*url\((\S+?\.ttf)\)",
)


def css_for(family: str, axes: str) -> str:
    q = family.replace(" ", "+") + (f":{axes}" if axes else "")
    # No browser User-Agent: the API then answers with plain TrueType URLs.
    req = urllib.request.Request(f"https://fonts.googleapis.com/css2?family={q}", headers={"User-Agent": "brand-fetch"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode()


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    css_out = []
    for family, axes in FAMILIES.items():
        faces = FACE.findall(css_for(family, axes))
        if not faces:
            raise SystemExit(f"no TTF faces returned for {family}")
        for fam, style, weight, url in faces:
            name = f"{fam.replace(' ', '')}-{weight}{'i' if style == 'italic' else ''}.ttf"
            dest = OUT / name
            if not dest.exists():
                with urllib.request.urlopen(url, timeout=120) as r:
                    dest.write_bytes(r.read())
            css_out.append(
                f"@font-face {{ font-family: '{fam}'; font-style: {style}; font-weight: {weight}; "
                f"src: url('{name}') format('truetype'); }}"
            )
        print(f"{family}: {len(faces)} faces")
    (OUT / "fonts.css").write_text("\n".join(css_out) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
