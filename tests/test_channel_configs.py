import copy

import pytest

from core.channels.channel_config import channel_dirs, load, load_all, validate, validate_network
from core.channels.render_strategy import render


@pytest.fixture(scope="module")
def configs():
    return load_all()


def test_ten_channels(configs):
    assert len(configs) == 10


@pytest.mark.parametrize("channel_dir", channel_dirs(), ids=lambda p: p.name)
def test_each_channel_valid(channel_dir):
    assert validate(load(channel_dir), channel_dir.name) == []


def test_network_rules(configs):
    assert validate_network(configs) == []


def test_waves_are_balanced(configs):
    waves = [c["wave"] for c in configs]
    assert waves.count(1) == 5 and waves.count(2) == 5


def test_validator_catches_missing_idea_pillar(configs):
    bad = copy.deepcopy(configs[0])
    bad["ideas"][0]["pillar"] = "Nonexistent"
    assert any("not in pillars" in e for e in validate(bad))


def test_validator_requires_long_form(configs):
    bad = copy.deepcopy(configs[0])
    for f in bad["formats"]:
        f["type"] = "short"
    assert any("long-form" in e for e in validate(bad))


def test_render_contains_all_sections(configs):
    md = render(configs[0])
    for heading in ("## 3. Pilares", "## 5. Modelos de gancho", "## 6. 10 ideias", "## 13. Guardrails"):
        assert heading in md


def test_network_config_covers_all_channels(configs):
    import yaml
    from core.channels.channel_config import ROOT

    net = yaml.safe_load((ROOT / "network" / "network.yaml").read_text(encoding="utf-8"))
    ids = {c["id"] for c in configs}
    waves = set(net["launch"]["wave_1"]["channels"]) | set(net["launch"]["wave_2"]["channels"])
    assert waves == ids
    for c in configs:
        key = "wave_1" if c["wave"] == 1 else "wave_2"
        assert c["id"] in net["launch"][key]["channels"]
    assert ids <= set(net["publish_slots"])
