"""The developer agent's checks (P-35): what it must draw, the lint of its code, the preview gate."""
import json
from pathlib import Path
from types import SimpleNamespace

import pytest

from core.agents import developer
from core.production.motion import film_catalog as fc

ROOT = Path(__file__).resolve().parents[1]


def rec(directions, props=()):
    return {"channel": "ch05-history", "topic": {"format": "F1", "props": list(props)},
            "draft": {"title": "A test title for the film", "format": "F1", "hook": "H1", "scenes": [{"direction": d, "narration": "words"} for d in directions]}}


@pytest.mark.parametrize("channel", sorted(fc.PROP_API))
def test_every_prop_contract_matches_its_kit(channel):
    src = (ROOT / "motion" / "lib" / "film" / f"{channel}.js").read_text(encoding="utf-8")
    assert "adopt" in src.split(f'F.kits["{channel}"] = ')[1].split("\n  };")[0], "the kit must take props"
    for name in fc.PROP_API[channel]["native"]:
        assert name in src, f"{name} is listed as native but the kit never names it"


def test_needed_lists_new_props_and_the_library_grows(tmp_path, monkeypatch):
    monkeypatch.setattr(fc, "PROPS_DIR", tmp_path)
    d = rec(["[plate: Light | x ; draw=lighthouse]", "[split: a | 1 | b | 2 ; a=gear ; b=windmill]"],
            [{"id": "lighthouse", "look": "a stone tower"}, {"id": "windmill"}])
    todo, described = developer.needed(d)
    assert todo == ["lighthouse", "windmill"] and described["lighthouse"]["look"] == "a stone tower"
    (tmp_path / "ch05-history").mkdir()
    (tmp_path / "ch05-history" / "lighthouse.js").write_text("x")
    assert "lighthouse" in fc.library("ch05-history")
    assert fc.missing_props("ch05-history", [s["direction"] for s in d["draft"]["scenes"]]) == ["windmill"]
    assert developer.needed(d)[0] == ["lighthouse", "windmill"]   # still this draft's work to check


def test_lint_refuses_anything_but_drawing(tmp_path, monkeypatch):
    monkeypatch.setattr(fc, "PROPS_DIR", tmp_path)
    (tmp_path / "ch05-history").mkdir()
    f = tmp_path / "ch05-history" / "lighthouse.js"
    assert "was not written" in developer.lint("ch05-history", "lighthouse")[0]
    f.write_text('/* fetch is fine in a comment */\nF.prop("ch05-history", "lighthouse", (g, p, t, api) => { g.fillStyle = "#window"; g.fillRect(0, 0, 10, 10); });\n')
    assert developer.lint("ch05-history", "lighthouse") == []
    f.write_text('F.prop("ch05-history", "lighthouse", (g) => { fetch("x"); const r = Math.random(); setTimeout(() => 0, 1); });')
    bad = " ".join(developer.lint("ch05-history", "lighthouse"))
    assert "fetch" in bad and "Math.random" in bad and "setTimeout" in bad
    f.write_text('F.prop("ch05-history", "other", (g) => { g.fill(); });')
    assert any("must register" in p for p in developer.lint("ch05-history", "lighthouse"))
    f.write_text('F.prop("ch05-history", "lighthouse", (g) => { g.fill( });')
    if developer.shutil.which("node"):
        assert any("does not parse" in p for p in developer.lint("ch05-history", "lighthouse"))


def test_apply_stores_the_preview_and_status_gates_the_review(tmp_path, monkeypatch):
    monkeypatch.setattr(developer, "PREVIEWS", tmp_path / "previews")
    d = rec(["[plate: Gear | x ; draw=gear]", "[reveal: The end]"])
    d["review"] = {}
    path = tmp_path / "draft.json"
    path.write_text(json.dumps(d))
    assert "has not built" in developer.status(d)[0]
    seen = {}

    def fake_preflight(script, keep):
        seen["text"] = Path(script).read_text()
        return SimpleNamespace(problems=lambda: [])
    dev = developer.apply(path, today="2026-12-17", preflight_fn=fake_preflight)
    assert dev["ok"] and dev["props"] == [] and "[plate: Gear" in seen["text"]
    d2 = json.loads(path.read_text())
    assert developer.status(d2) == []
    d2["draft"]["scenes"][0]["direction"] = "[plate: Gear | y ; draw=gear]"     # the reviewer changed a shot
    assert "changed after the preview" in developer.status(d2)[0]
    bad = developer.apply(path, today="2026-12-17", preflight_fn=lambda s, keep: SimpleNamespace(problems=lambda: ["blank frame: scene 1"]))
    assert not bad["ok"] and "blank frame" in developer.status(json.loads(path.read_text()))[0]


def test_developer_brief_names_the_work_and_the_contract(tmp_path):
    d = rec(["[plate: Light | x ; draw=lighthouse]", "[reveal: The end]"],
            [{"id": "lighthouse", "what": "a lighthouse", "look": "a white stone tower with a lamp room", "moves": "the beam sweeps"}])
    path = tmp_path / "d.json"
    path.write_text(json.dumps(d))
    b = developer.brief(path)
    assert "motion/lib/film/props/ch05-history/lighthouse.js" in b and "white stone tower" in b
    assert 'F.prop("ch05-history"' in b and "apply-dev" in b and "Math.random" in b
