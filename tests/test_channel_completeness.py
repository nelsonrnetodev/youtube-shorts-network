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


def test_no_links_anywhere_in_published_metadata():
    from types import SimpleNamespace

    from core.channels.channel_config import load
    from core.youtube.publish import description, has_link, reference, strip_links

    assert reference("https://en.wikipedia.org/wiki/Mars_Climate_Orbiter") == "Wikipedia: Mars Climate Orbiter"
    assert reference("https://www.merriam-webster.com/dictionary/quarantine") == "Merriam-Webster: Quarantine"
    assert not has_link(reference("https://somesite.example.com/a/b.html"))
    for s in ("see https://x.org/a", "www.nasa.gov", "nasa.gov/sun", "visit example.com today"):
        assert has_link(s) and not has_link(strip_links(s))
    assert not has_link("e.g. 3.14 metres, 1.5 km and Node")
    s = SimpleNamespace(meta={"description": "More at science.nasa.gov/mission (https://science.nasa.gov/x).", "fiction": False,
                              "sources": ["https://science.nasa.gov/mission/mars-climate-orbiter/", "https://en.wikipedia.org/wiki/Mars_Climate_Orbiter"]})
    d = description(None, s, load(ROOT / "channels" / "ch05-history"), [])
    assert not has_link(d) and "NASA Science: Mars climate orbiter" in d and "Wikipedia: Mars Climate Orbiter" in d


def test_qa_blocks_links_in_metadata():
    from core.pipeline import qa
    from core.pipeline.scripts import parse
    from core.channels.channel_config import load

    path = ROOT / "channels" / "ch05-history" / "scripts" / "the-man-who-didnt-start-a-nuclear-war.md"
    s = parse(path)
    cfg = load(ROOT / "channels" / "ch05-history")
    ok = {c.id: c.ok for c in qa.check_script(s, cfg, require_render=False)}
    assert ok["S10"]
    s.meta["description"] = "Full story at https://en.wikipedia.org/wiki/Stanislav_Petrov"
    assert not {c.id: c.ok for c in qa.check_script(s, cfg, require_render=False)}["S10"]


def test_thin_kits_have_a_developer_path_and_a_wider_library():
    """ch02 could only draw the elevator and had no developer path; ch08 had 3 drawings, ch10 one treat."""
    from core.agents import developer
    assert "ch02-engineering" in film_catalog.PROP_API
    lib = {ch: film_catalog.library(ch) for ch in ("ch02-engineering", "ch08-words", "ch10-psychology")}
    assert {"pin-tumbler-lock", "zipper"} <= set(lib["ch02-engineering"])
    assert {"mouse", "crown", "key", "book", "jester-cap", "salt-sack"} <= set(lib["ch08-words"])
    assert {"line-cards", "smoke-vent", "cookie", "bell", "phone"} <= set(lib["ch10-psychology"])
    for ch, ids in lib.items():
        for pid in ids:
            if (film_catalog.PROPS_DIR / ch / f"{pid}.js").exists():
                assert developer.lint(ch, pid) == [], (ch, pid)
