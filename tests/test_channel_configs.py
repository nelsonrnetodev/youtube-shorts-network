import copy

import pytest

from core.channels.channel_config import channel_dirs, load, load_all, validate, validate_network
from core.channels.render_strategy import render


@pytest.fixture(scope="module")
def configs():
    return load_all()


def test_ten_channels(configs):
    assert len(configs) == len(channel_dirs()) >= 10   # the network grows by adding folders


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


def test_validator_rejects_long_form_format(configs):
    bad = copy.deepcopy(configs[0])
    bad["formats"][-1].update(type="long", duration="10-14 min")
    errs = validate(bad)
    assert any("Shorts-only" in e for e in errs)
    assert any("<= 180s" in e for e in errs)


def test_validator_rejects_format_over_shorts_limit(configs):
    bad = copy.deepcopy(configs[0])
    bad["formats"][0]["duration"] = "90-200s"
    assert any("<= 180s" in e for e in validate(bad))


def test_validator_requires_series_format(configs):
    bad = copy.deepcopy(configs[0])
    for f in bad["formats"]:
        f["type"] = "short"
    assert any("type: series" in e for e in validate(bad))


def test_validator_rejects_longform_cta_and_cadence(configs):
    bad = copy.deepcopy(configs[0])
    bad["cta"]["longform"] = "end screen"
    bad["cadence"]["grow"] = "2 Shorts/day; 1 long-form/week"
    errs = validate(bad)
    assert any("no 'longform'" in e for e in errs)
    assert any("cadence.grow" in e for e in errs)


def test_validator_requires_story_engine_arc(configs):
    bad = copy.deepcopy(configs[0])
    bad["story_engine"]["arc"] = ["hook", "payoff"]
    assert any("at least 4 beats" in e for e in validate(bad))


def test_every_channel_is_shorts_only(configs):
    for c in configs:
        assert all(f["type"] in ("short", "series") for f in c["formats"]), c["id"]
        assert "longform" not in c["cta"], c["id"]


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
