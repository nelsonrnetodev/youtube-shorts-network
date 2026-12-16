import json
from datetime import datetime, timezone

import pytest

from core.agents import roles, run as agents, sources
from core.agents.llm import Ledger, LLMError, ask, extract_json
from core.channels.channel_config import ROOT, load
from core.db import connect, sync_channels
from core.pipeline import autopilot, qa
from core.pipeline.schedule import network
from core.pipeline.scripts import parse

PAGE = ("<html><body><p>Greenland covers about 2,166,086 square kilometres.</p>"
        "<p>Africa has an area of about 30.37 million square kilometres, roughly 14 times the size of Greenland.</p>"
        "<p>On the Mercator projection, areas far from the equator appear much larger than they really are.</p>"
        "<script>var x='not text';</script></body></html>")

FACTS = [
    {"id": "f1", "claim": "Greenland covers about 2,166,086 square kilometres.", "source_url": "https://example.org/a",
     "quote": "Greenland covers about 2,166,086 square kilometres."},
    {"id": "f2", "claim": "Africa is about 14 times the size of Greenland.", "source_url": "https://example.org/a",
     "quote": "Africa has an area of about 30.37 million square kilometres, roughly 14 times the size of Greenland."},
    {"id": "f3", "claim": "Mercator inflates areas far from the equator.", "source_url": "https://example.org/a",
     "quote": "On the Mercator projection, areas far from the equator appear much larger than they really are."},
    {"id": "f4", "claim": "Greenland is 99 million square kilometres.", "source_url": "https://example.org/a",
     "quote": "Greenland covers about 2,166,086 square kilometres."},                       # numbers not in quote
    {"id": "f5", "claim": "A made-up fact.", "source_url": "https://example.org/a", "quote": "This sentence is not on the page at all."},
]

NARR = [
    "On most maps, Greenland looks as big as Africa. It is not even close.",
    "Africa is about 14 times bigger than Greenland.",
    "Greenland covers about 2,166,086 square kilometres, Africa about 30.37 million square kilometres of land.",
    "The reason is the Mercator projection. It keeps shapes and directions right, so sailors loved it, but it pays for that "
    "by stretching everything far from the equator.",
    "The closer a place is to the poles, the bigger it looks, and Greenland sits right up near the top of the world.",
    "So next time you look at a world map, remember that the size you see is the map talking, not the planet.",
]
DIRS = ["[hook: Greenland is lying ; icon=map]", "[number: 14 | times bigger: Africa]",
        "[compare: Africa | 30.37 | Greenland | 2.17 ; unit=million km²]", "[icon: compass | Mercator stretches the poles ; also=ship]",
        "[steps: Near the equator | Far from it | Near the poles]", "[reveal: Maps distort size ; icon=earth]"]


def draft(**over):
    d = {"title": "Greenland Is Not As Big As You Think", "format": "F1", "hook": "H1", "pillar": "True Size",
         "unique_insight": "Africa is about 14 times bigger than Greenland, the map just hides it.",
         "description": "Why Greenland looks huge on maps.", "tags": ["maps", "geography"], "fact_ids": ["f1", "f2", "f3"],
         "scenes": [{"direction": d, "narration": n} for d, n in zip(DIRS, NARR)]}
    d.update(over)
    return d


REVIEW_PASS = {"verdict": "pass", "scores": {k: 9 for k in roles.PASS_MIN}, "issues": [], "required_changes": []}


def fake_transport(script):
    """script: list of JSON replies in call order."""
    replies = list(script)
    calls = []

    def send(body):
        calls.append(body)
        reply = replies.pop(0)
        return {"model": body["model"], "choices": [{"message": {"content": json.dumps(reply)}}],
                "usage": {"prompt_tokens": 100, "completion_tokens": 50, "cost": 0.01}}
    send.calls = calls
    return send


def test_verify_keeps_only_facts_found_on_the_page():
    out = {f["id"]: f for f in sources.verify(FACTS, fetch=lambda url: PAGE)}
    assert out["f1"]["verified"] and out["f2"]["verified"] and out["f3"]["verified"]
    assert not out["f4"]["verified"] and "numbers" in out["f4"]["why"]
    assert not out["f5"]["verified"] and "not found" in out["f5"]["why"]
    blocked = sources.verify([{**FACTS[0], "source_url": "https://www.youtube.com/watch?v=x"}], fetch=lambda u: PAGE)
    assert not blocked[0]["verified"]


def test_extract_json_tolerates_prose_and_fences():
    assert extract_json('Sure!\n```json\n{"a": {"b": "}"}}\n```') == {"a": {"b": "}"}}
    with pytest.raises(LLMError):
        extract_json("no json here")


def test_ledger_stops_at_budget():
    led = Ledger(0.015)
    send = fake_transport([{"x": 1}, {"x": 2}, {"x": 3}])
    ask("m", "s", "u", ledger=led, role="r", transport=send)
    ask("m", "s", "u", ledger=led, role="r", transport=send)
    with pytest.raises(LLMError):
        ask("m", "s", "u", ledger=led, role="r", transport=send)


@pytest.mark.skipif(not roles.icon_choices(), reason="Lucide icons missing (cd motion && npm ci)")
def test_validate_flags_unverified_numbers_and_fixes_icons():
    cfg = load(ROOT / "channels" / "ch07-maps")
    topic = {"facts": [f for f in sources.verify(FACTS, fetch=lambda u: PAGE) if f["verified"]], "format": "F1", "hook": "H1"}
    bad = draft()
    bad["scenes"][1]["direction"] = "[number: 22 | times bigger]"
    bad["scenes"][3]["direction"] = "[icon: unicorn-wizard | Mercator]"
    d, problems = roles.validate(bad, cfg, topic, roles.word_target(cfg, "F1"))
    assert any("not in the verified facts" in p for p in problems)
    assert d["scenes"][3]["direction"].startswith("[icon: sparkles")
    good, problems = roles.validate(draft(), cfg, topic, roles.word_target(cfg, "F1"))
    assert problems == [], problems


def test_run_channel_writes_a_script_that_passes_script_qa(tmp_path):
    send = fake_transport([
        {"topics": [{"working_title": "True size of Greenland", "pillar": "True Size", "format": "F1", "hook": "H1",
                     "angle": "...", "facts": FACTS}]},
        draft(),                                        # writer
        {"verdict": "revise", "scores": {k: 6 for k in roles.PASS_MIN}, "issues": ["hook weak"], "required_changes": ["stronger hook"]},
        draft(),                                        # writer, second attempt
        REVIEW_PASS,
    ])
    res = agents.run_channel("ch07-maps", 1, recent=[], today="2026-12-16", transport=send, fetch=lambda u: PAGE,
                             out_dir=tmp_path / "auto", log_dir=tmp_path / "logs")
    assert res.error == "" and len(res.scripts) == 1, res
    files = list((tmp_path / "auto").glob("*.md"))
    assert len(files) == 1, (res, files)
    s = parse(files[0])
    assert s.meta["auto"] is True and s.meta["design"] == "explainer" and s.meta["sources"] == ["https://example.org/a"]
    assert s.meta["agents"]["review"]["verdict"] == "pass"
    cfg = load(ROOT / "channels" / "ch07-maps")
    checks = qa.check_script(s, cfg, recent_scripts=[])
    assert all(c.ok for c in checks if c.blocking and c.id in {"1", "2", "4", "5", "6", "7", "8", "S2", "S3", "S4", "S5", "S6"}), \
        [(c.id, c.detail) for c in checks if not c.ok]
    log = json.loads((tmp_path / "logs" / "2026-12-16" / "ch07-maps.json").read_text())
    assert log["cost_usd"] == pytest.approx(0.05) and len(log["drafts"]) == 2
    # the researcher used web search; writer and reviewer did not
    assert "tools" in send.calls[0] and all("tools" not in c for c in send.calls[1:])


def test_run_channel_drops_unverifiable_topics(tmp_path):
    send = fake_transport([{"topics": [{"working_title": "x", "format": "F1", "hook": "H1", "facts": FACTS[3:]}]}])
    res = agents.run_channel("ch07-maps", 1, recent=[], today="2026-12-16", transport=send, fetch=lambda u: PAGE,
                             out_dir=tmp_path / "auto", log_dir=tmp_path / "logs")
    assert res.scripts == [] and "verified facts" in res.dropped[0] and len(send.calls) == 1


def test_needs_counts_free_slots_minus_videos_in_hand(tmp_path):
    con = connect(tmp_path / "n.db")
    sync_channels(con)
    net = network()
    at_0830 = datetime(2026, 12, 17, 11, 30, tzinfo=timezone.utc)     # 08:30 in Brasília
    want = autopilot.needs(con, net, at_0830)
    assert set(want) == {d for d in agents.all_channels()} and set(want.values()) == {4}   # today 2 + tomorrow 2
    at_1000 = datetime(2026, 12, 17, 13, 0, tzinfo=timezone.utc)      # 10:00: the 11:00 slot is too close to write for
    assert set(autopilot.needs(con, net, at_1000).values()) == {3}
    same_day = {**net, "agents": {**net["agents"], "days_ahead": 0}}
    assert set(autopilot.needs(con, same_day, at_0830).values()) == {2}
    assert set(autopilot.needs(con, same_day, at_1000).values()) == {1}


def test_autopilot_plan_only_spends_nothing(tmp_path, monkeypatch):
    con = connect(tmp_path / "p.db")
    called = []
    monkeypatch.setattr(agents, "run_all", lambda *a, **k: called.append(1) or [])
    rep = autopilot.run(con, live=False, now=datetime(2026, 12, 17, 11, 30, tzinfo=timezone.utc))
    assert called == [] and any("plan only" in x for x in rep.lines["Agents"])


def test_scheduled_run_waits_for_the_start_date(tmp_path):
    con = connect(tmp_path / "s.db")
    rep = autopilot.run(con, live=True, scheduled=True, now=datetime(2026, 12, 16, 11, 30, tzinfo=timezone.utc))
    assert "skipped" in rep.lines["Intake"][0]


def test_validate_refuses_imagery_and_computed_figures():
    cfg = load(ROOT / "channels" / "ch01-space")
    topic = {"facts": [{"id": "f1", "claim": "The orbit got 32 minutes shorter.", "quote": "by 32 minutes", "verified": True}]}
    draft = {"title": "An orbit 32 minutes shorter", "fact_ids": ["f1"], "description": "Imagery: NASA.",
             "scenes": [{"direction": "[hook: A moon was hit ; icon=orbit]", "narration": "Look at this image of a moon."},
                        {"direction": "[icon: ruler | 26 times the goal]", "narration": "That is 26 times the goal, in 3 steps."},
                        {"direction": "[reveal: 32 minutes ; icon=orbit]", "narration": "32 minutes shorter."}]}
    _, problems = roles.validate(draft, cfg, topic, (5, 60))
    assert any("motion graphics only" in p for p in problems)
    assert any("['26']" in p for p in problems)
    assert not any("'32'" in p or "'3'" in p for p in problems)
