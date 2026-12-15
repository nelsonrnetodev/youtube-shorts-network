"""Phase 3 brand files: present, right sizes, self-contained, unique names and handles."""
import re
import xml.etree.ElementTree as ET
from pathlib import Path

import pytest
import yaml
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CHANNELS = sorted(p for p in (ROOT / "channels").iterdir() if (p / "config" / "channel.yaml").exists())
SIZES = {
    "avatar.png": (800, 800),
    "banner.jpg": (2560, 1440),
    "watermark.png": (150, 150),
    "shorts-title-card.jpg": (1080, 1920),
    "logo-mark.png": (1024, 1024),
}
FILES = [*SIZES, "logo-mark.svg", "logo-horizontal.svg", "logo-horizontal-alt.svg",
         "logo-horizontal.png", "logo-horizontal-alt.png", "logo-on-brand.png", "guide.pdf", "brand.yaml"]


def brand(ch: Path) -> dict:
    return yaml.safe_load((ch / "brand" / "brand.yaml").read_text(encoding="utf-8"))


@pytest.mark.parametrize("ch", CHANNELS, ids=lambda p: p.name)
def test_brand_files_exist(ch):
    missing = [f for f in FILES if not (ch / "brand" / f).exists()]
    assert not missing, missing


@pytest.mark.parametrize("ch", CHANNELS, ids=lambda p: p.name)
def test_raster_sizes(ch):
    for f, size in SIZES.items():
        with Image.open(ch / "brand" / f) as im:
            assert im.size == size, (f, im.size)


@pytest.mark.parametrize("ch", CHANNELS, ids=lambda p: p.name)
def test_youtube_upload_limits(ch):
    assert (ch / "brand" / "banner.jpg").stat().st_size < 6 * 1024 * 1024   # banner limit: 6 MB
    with Image.open(ch / "brand" / "watermark.png") as im:
        assert im.mode == "RGBA"                                            # transparent watermark
    assert (ch / "brand" / "watermark.png").stat().st_size < 1024 * 1024    # watermark limit: 1 MB


@pytest.mark.parametrize("ch", CHANNELS, ids=lambda p: p.name)
def test_svgs_are_self_contained(ch):
    for f in ("logo-mark.svg", "logo-horizontal.svg", "logo-horizontal-alt.svg"):
        txt = (ch / "brand" / f).read_text(encoding="utf-8")
        ET.fromstring(txt)                      # well-formed
        assert "<text" not in txt and "href=" not in txt, f


@pytest.mark.parametrize("ch", CHANNELS, ids=lambda p: p.name)
def test_guide_has_six_pages(ch):
    data = (ch / "brand" / "guide.pdf").read_bytes()
    assert len(re.findall(rb"/Type\s*/Page[^s]", data)) == 6


def test_names_and_handles_unique_and_valid():
    bs = [brand(ch) for ch in CHANNELS]
    names = [b["name"] for b in bs]
    handles = [h for b in bs for h in [b["handle"]["preferred"], *b["handle"]["fallbacks"]]]
    assert len(set(names)) == len(names)
    assert len(set(handles)) == len(handles)
    for h in handles:
        assert re.fullmatch(r"@[a-z0-9._-]{3,30}", h), h


def test_working_name_matches_brand():
    for ch in CHANNELS:
        cfg = yaml.safe_load((ch / "config" / "channel.yaml").read_text(encoding="utf-8"))
        assert cfg["working_name"] == brand(ch)["name"], ch.name
