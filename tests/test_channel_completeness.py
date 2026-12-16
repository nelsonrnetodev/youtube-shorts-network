"""Scale check: every channel folder has every piece the pipeline needs.

Adding channel 11, 12... means a new `channels/<id>/` folder plus one entry in each registry below.
This test names exactly what is still missing, so growing the network never needs a rebuild."""
from __future__ import annotations

import pytest
import yaml

from core.brand.identities import IDENTITIES
from core.channels.channel_config import ROOT, channel_dirs
from core.production.motion import film_catalog
from core.production.themes import THEMES
from core.youtube import auth
from core.youtube.publish import CATEGORY

CHANNELS = [d.name for d in channel_dirs()]
NET = yaml.safe_load((ROOT / "network" / "network.yaml").read_text(encoding="utf-8"))
WORKFLOWS = {w: (ROOT / ".github" / "workflows" / w).read_text(encoding="utf-8") for w in ("daily.yml", "auth-check.yml")}


def missing_pieces(ch: str) -> list[str]:
    out = []
    brand = yaml.safe_load((ROOT / "channels" / ch / "brand" / "brand.yaml").read_text(encoding="utf-8")) or {}
    checks = {
        "brand/brand.yaml channel_id": "channel_id" in str(brand),
        "core/production/themes.py THEMES (voice, palette)": ch in THEMES,
        "core/brand/identities.py IDENTITIES (symbol, wordmark)": ch in IDENTITIES,
        "core/youtube/publish.py CATEGORY": ch in CATEGORY,
        "core/production/motion/film_catalog.py CATALOG (shots)": ch in film_catalog.CATALOG,
        "film_catalog.LOOK (what the writer is told the picture is)": ch in film_catalog.LOOK,
        "film_catalog.SOUND (sound map)": ch in film_catalog.SOUND,
        f"motion/lib/film/{ch}.js (film kit)": (ROOT / "motion" / "lib" / "film" / f"{ch}.js").exists(),
        f"docs/production/art-direction/{ch}.md": (ROOT / "docs" / "production" / "art-direction" / f"{ch}.md").exists(),
        "network.yaml publish_slots": ch in (NET.get("publish_slots") or {}),
        "network.yaml launch wave": any(ch in (w.get("channels") or []) for w in (NET.get("launch") or {}).values()
                                        if isinstance(w, dict)),
        "research/discovery_queries.yaml": ch in (ROOT / "research" / "discovery_queries.yaml").read_text(encoding="utf-8"),
    }
    for wf, text in WORKFLOWS.items():
        checks[f".github/workflows/{wf} env {auth.env_name(ch)}"] = auth.env_name(ch) in text
    return [k for k, ok in checks.items() if not ok]


@pytest.mark.parametrize("ch", CHANNELS)
def test_channel_has_every_piece(ch):
    assert missing_pieces(ch) == [], f"{ch} is missing: {missing_pieces(ch)} (see docs/architecture/add-a-channel.md)"


def test_no_registry_keeps_a_channel_that_was_removed():
    for name, reg in {"THEMES": THEMES, "IDENTITIES": IDENTITIES, "CATEGORY": CATEGORY,
                      "CATALOG": film_catalog.CATALOG, "LOOK": film_catalog.LOOK}.items():
        assert set(reg) <= set(CHANNELS), f"{name} lists channels with no folder: {sorted(set(reg) - set(CHANNELS))}"


def test_description_explains_how_the_short_was_made():
    from types import SimpleNamespace

    from core.channels.channel_config import load
    from core.youtube.publish import FICTION_NOTE, description

    cfg = load(ROOT / "channels" / "ch05-history")
    s = SimpleNamespace(meta={"description": "A unit mix-up.", "fiction": False, "sources": ["https://science.nasa.gov/x"]})
    d = description(None, s, cfg, [])
    assert "Pivotal Minute: original script researched from the sources below" in d
    assert d.index("synthetic voice") < d.index("Sources:")            # "below" is true
    f = description(None, SimpleNamespace(meta={"description": "x", "fiction": True}), load(ROOT / "channels" / "ch09-horror"), [])
    assert FICTION_NOTE in f and "original story" in f and "Sources:" not in f
