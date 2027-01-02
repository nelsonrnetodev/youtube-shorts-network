import json
from datetime import datetime, timezone

import pytest

from core.agents import developer, roles, run as agents, sources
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
    "But the map cheats. The Mercator projection keeps shapes right, so sailors loved it, and it pays for that "
    "by stretching everything far from the equator.",
    "The closer a place is to the poles, the bigger it looks, and Greenland sits right up near the top of the world.",
    "So next time you look at a world map, remember that the size you see is the map talking, not the planet.",
]
DIRS = ["[hook: Greenland is lying ; icon=map]", "[number: 14 | times bigger: Africa]",
        "[compare: Africa | 30.37 | Greenland | 2.17 ; unit=million km²]", "[icon: compass | Mercator stretches the poles ; also=ship]",
        "[steps: Near the equator | Far from it | Near the poles]", "[reveal: Maps distort size ; icon=earth]"]
# the same story in ch07's own film language (P-31)
FILM_DIRS = ["[locate: Greenland | as big as Africa? ; lon=-42 ; lat=72 ; focus=Greenland]", "[count: 14 | times bigger: Africa]",
             "[locate: Africa | 30.37 million km² ; lon=20 ; lat=5 ; focus=Greenland]",
             "[swap: Keeps shapes | Stretches the poles]", "[border: Near the poles ; a=Greenland ; b=Canada]",
             "[reveal: Maps distort size]"]


@pytest.fixture(autouse=True)
def no_past_films(monkeypatch):
    """The channel's real published films change every day; these tests are not about variety (test_variety.py is),
    nor about how well the fixture draft holds a viewer (test_retention.py is)."""
    monkeypatch.setattr("core.agents.variety.past", lambda *a, **k: [])
    monkeypatch.setattr("core.agents.retention.problems", lambda *a, **k: [])


def draft(film=True, **over):
    d = {"title": "Greenland Is Not As Big As You Think", "format": "F1", "hook": "H1", "pillar": "True Size",
         "unique_insight": "Africa is about 14 times bigger than Greenland, the map just hides it.",
         "description": "Why Greenland looks huge on maps.", "tags": ["maps", "geography"], "fact_ids": ["f1", "f2", "f3"],
         "scenes": [{"direction": d, "narration": n} for d, n in zip(FILM_DIRS if film else DIRS, NARR)]}
    d.update(over)
    return d


REVIEW_PASS = {"verdict": "pass", "scores": {k: 9 for k in roles.PASS_MIN}, "issues": [], "required_changes": []}


def test_verify_keeps_only_facts_found_on_the_page():
    out = {f["id"]: f for f in sources.verify(FACTS, fetch=lambda url: PAGE)}
    assert out["f1"]["verified"] and out["f2"]["verified"] and out["f3"]["verified"]
    assert not out["f4"]["verified"] and "numbers" in out["f4"]["why"]
    assert not out["f5"]["verified"] and "not found" in out["f5"]["why"]
    blocked = sources.verify([{**FACTS[0], "source_url": "https://www.youtube.com/watch?v=x"}], fetch=lambda u: PAGE)
    assert not blocked[0]["verified"]


@pytest.mark.skipif(not roles.icon_choices(), reason="Lucide icons missing (cd motion && npm ci)")
def test_validate_flags_unverified_numbers_and_fixes_icons(monkeypatch):
    monkeypatch.setattr(roles, "film", lambda cfg: False)           # the shared explainer path (channels without a kit)
    cfg = load(ROOT / "channels" / "ch07-maps")
    topic = {"facts": [f for f in sources.verify(FACTS, fetch=lambda u: PAGE) if f["verified"]], "format": "F1", "hook": "H1"}
    bad = draft(film=False)
    bad["scenes"][1]["direction"] = "[number: 22 | times bigger]"
    bad["scenes"][3]["direction"] = "[icon: unicorn-wizard | Mercator]"
    d, problems = roles.validate(bad, cfg, topic, roles.word_target(cfg, "F1"))
    assert any("not in the verified facts" in p for p in problems)
    assert d["scenes"][3]["direction"].startswith("[icon: sparkles")
    good, problems = roles.validate(draft(film=False), cfg, topic, roles.word_target(cfg, "F1"))
    assert problems == [], problems


def test_validate_film_shots_of_the_channel():
    cfg = load(ROOT / "channels" / "ch07-maps")
    topic = {"facts": [f for f in sources.verify(FACTS, fetch=lambda u: PAGE) if f["verified"]], "format": "F1", "hook": "H1"}
    good, problems = roles.validate(draft(), cfg, topic, roles.word_target(cfg, "F1"))
    assert problems == [], problems
    bad = draft()
    bad["scenes"][1]["direction"] = "[orbit: Earth | Moon | short]"                  # a ch01 shot: not in this channel's language
    bad["scenes"][2]["direction"] = "[seal: 1843 | Treaty ; gain=22 times]"          # numbers in key=value text are checked too
    bad["scenes"][5]["direction"] = "[border: The end ; a=Greenland ; b=Canada]"     # the film must close on its payoff shot
    _, problems = roles.validate(bad, cfg, topic, roles.word_target(cfg, "F1"))
    assert any("not a ch07-maps shot" in p for p in problems)
    assert any("not in the verified facts" in p and "22" in p for p in problems)
    assert any("last scene must be a reveal shot" in p for p in problems)
    _, user = roles.writer_prompt(cfg, {}, topic, (100, 140), None, None)
    assert "[locate:" in user and "pen-plotted" in user and "[icon:" not in user


def _draft_file(tmp_path, *, facts=FACTS, review=REVIEW_PASS, d=None, name="2026-12-16-1.json"):
    f = tmp_path / "drafts" / name
    f.parent.mkdir(parents=True, exist_ok=True)
    rec = {"channel": "ch07-maps", "date": "2026-12-16",
           "topic": {"working_title": "True size of Greenland", "format": "F1", "hook": "H1", "facts": facts},
           "draft": d or draft(), "review": review, "revisions": 1}
    rec["dev"] = {"ok": True, "problems": [], "props": [], "directions": developer.directions_sha(rec)}   # the developer built it
    f.write_text(json.dumps(rec), encoding="utf-8")
    return f


def test_finalize_verifies_sources_and_writes_a_script_that_passes_script_qa(tmp_path):
    f = _draft_file(tmp_path)
    res = agents.finalize(f, fetch=lambda u: PAGE, today="2026-12-16", out_dir=tmp_path / "auto", log_dir=tmp_path / "logs")
    assert res.script and not agents.blocking(res.problems), res
    assert not f.exists()                                            # consumed; the record is in the log
    s = parse(next((tmp_path / "auto").glob("*.md")))
    assert s.meta["auto"] is True and s.meta["design"] == "film" and s.meta["sources"] == ["https://example.org/a"]
    assert s.meta["agents"]["review"]["verdict"] == "pass"
    assert s.meta["agents"]["models"]["writer"].startswith("openai")
    assert [x["claim"] for x in s.meta["agents"]["facts"]] == [FACTS[0]["claim"], FACTS[1]["claim"], FACTS[2]["claim"]]
    cfg = load(ROOT / "channels" / "ch07-maps")
    import yaml
    reg = {a["path"]: {"license": a["license"], "kind": a["kind"], "attribution": a.get("attribution", "")} for a in yaml.safe_load((ROOT / "production" / "assets.yaml").read_text())}
    checks = qa.check_script(s, cfg, recent_scripts=[], assets=reg)
    assert all(c.ok for c in checks if c.blocking and c.id in {"1", "2", "3", "4", "5", "6", "7", "8", "S2", "S3", "S4", "S5", "S6"}), \
        [(c.id, c.detail) for c in checks if not c.ok]
    log = json.loads((tmp_path / "logs" / "2026-12-16" / "ch07-maps-2026-12-16-1.json").read_text())
    assert log["result"]["script"] and len(log["facts_checked"]) == 5


def test_finalize_rejects_unverifiable_facts_and_failed_reviews(tmp_path):
    a = agents.finalize(_draft_file(tmp_path, facts=FACTS[3:], d=draft(fact_ids=["f4", "f5"])), fetch=lambda u: PAGE,
                        out_dir=tmp_path / "auto", log_dir=tmp_path / "logs")
    assert not a.script and any("no verified fact" in p for p in agents.blocking(a.problems))
    weak = {"verdict": "pass", "scores": {**REVIEW_PASS["scores"], "accuracy": 7}}
    b = agents.finalize(_draft_file(tmp_path, review=weak, name="2026-12-16-2.json"), fetch=lambda u: PAGE,
                        out_dir=tmp_path / "auto", log_dir=tmp_path / "logs")
    assert not b.script and any("reviewer did not pass" in p for p in b.problems)
    assert not list((tmp_path / "auto").glob("*.md"))


def test_brief_gives_each_role_its_instructions(tmp_path):
    r = agents.brief("ch07-maps", "researcher", count=3, today="2026-12-16")
    assert "# ROLE" in r and "VERBATIM quote" in r and "5 strong topics" in r
    topic = {"format": "F1", "hook": "H1", "facts": FACTS[:3]}
    w = agents.brief("ch07-maps", "writer", topic=topic)
    assert "motion graphics" in w and "Reply with JSON only" in w
    v = agents.brief("ch07-maps", "reviewer", topic=topic, draft=draft())
    assert '"verdict": "pass|reject"' in v
    h = agents.brief("ch09-horror", "researcher", count=2)
    assert "ORIGINAL one-minute horror stories" in h


def test_needs_counts_free_slots_minus_videos_in_hand(tmp_path, monkeypatch):
    monkeypatch.setattr(autopilot, "ROOT", tmp_path)                 # no real draft files in hand
    con = connect(tmp_path / "n.db")
    sync_channels(con)
    live = network()
    assert live["agents"]["days_ahead"] == 0                          # owner 2026-12-21: exactly 10 a day, no work ahead
    net = {**live, "agents": {**live["agents"], "max_new_per_channel": 99, "days_ahead": 1}}
    at_0830 = datetime(2026, 12, 17, 11, 30, tzinfo=timezone.utc)     # 08:30 in Brasília
    assert set(autopilot.needs(con, live, at_0830).values()) == {1}    # one per channel: today's 20:00 slot (P-38)
    assert sum(autopilot.needs(con, live, at_0830).values()) == 10
    want = autopilot.needs(con, net, at_0830)
    assert set(want) == {d for d in agents.all_channels()} and set(want.values()) == {2}   # today 20:00 + tomorrow 20:00
    late = datetime(2026, 12, 17, 21, 30, tzinfo=timezone.utc)        # 18:30: the 20:00 slot is too close to write for
    assert set(autopilot.needs(con, net, late).values()) == {1}
    same_day = {**net, "agents": {**net["agents"], "days_ahead": 0}}
    assert set(autopilot.needs(con, same_day, at_0830).values()) == {1}
    assert set(autopilot.needs(con, same_day, late).values()) == {0}


def test_autopilot_plan_only_finalizes_nothing(tmp_path, monkeypatch):
    con = connect(tmp_path / "p.db")
    called = []
    monkeypatch.setattr(agents, "pending_drafts", lambda: [tmp_path / "x.json"])
    monkeypatch.setattr(agents, "finalize_all", lambda **k: called.append(1) or [])
    rep = autopilot.run(con, live=False, now=datetime(2026, 12, 17, 11, 30, tzinfo=timezone.utc))
    assert called == [] and any("plan only: 1 draft" in x for x in rep.lines["Agents"])


def test_no_openrouter_model_calls_left_in_the_agents():
    """Owner (2026-12-16): OpenRouter is for narration only. The agents run in Claude Code."""
    for f in (ROOT / "core" / "agents").glob("*.py"):
        text = f.read_text(encoding="utf-8")
        assert "openrouter.ai" not in text and "chat/completions" not in text, f.name


def test_scheduled_run_waits_for_the_start_date(tmp_path):
    con = connect(tmp_path / "s.db")
    rep = autopilot.run(con, live=True, scheduled=True, now=datetime(2026, 12, 16, 11, 30, tzinfo=timezone.utc))
    assert "skipped" in rep.lines["Intake"][0]


def test_validate_refuses_imagery_and_computed_figures(monkeypatch):
    monkeypatch.setattr(roles, "film", lambda cfg: False)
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


def test_horror_story_is_told_by_its_recurring_narrator():
    cfg = load(ROOT / "channels" / "ch09-horror")
    words = " ".join(["word"] * 16)
    scenes = [{"direction": "[note: Rule one | Never answer the desk phone]", "narration": f"Rule one. {words}"},
              {"direction": "[scene: The desk | After midnight ; view=desk]", "narration": f"I work nights. {words}"},
              {"direction": "[clock: 3:12 | Rule two]", "narration": f"Rule two. {words}"},
              {"direction": "[closer: The shelf ; obj=tag ; note=my name]", "narration": f"A tag. {words}"},
              {"direction": "[crossed: Leave at dawn | crossed out]", "narration": f"Crossed out. {words}"},
              {"direction": "[reveal: I never left.]", "narration": f"I never left. This is fiction. {words}"}]
    d = {"title": "Rules for the Night Desk at the Station", "scenes": scenes, "format": "F3", "hook": "H1"}
    _, problems = roles.validate(d, cfg, {"format": "F3"}, roles.word_target(cfg, "F3"))
    assert any(roles.PROTAGONIST in p and "never says" in p for p in problems)
    assert any("'my name'" in p for p in problems)
    assert any("labels the story" in p for p in problems)
    _, user = roles.writer_prompt(cfg, {}, {"format": "F3"}, (100, 140), None, None)
    assert roles.PROTAGONIST in user and "this is fiction" in user.lower()


def test_recent_titles_include_sister_channels_after_own():
    from core.agents.run import _own_titles, recent_titles
    own = _own_titles(None, "ch05-history")
    got = recent_titles(None, "ch05-history")
    assert got[:len(own[:45])] == own[:45]                         # own titles come first
    assert any(t in _own_titles(None, "ch02-engineering") for t in got[len(own[:45]):])   # then the sisters'


def test_fetch_rejects_a_source_with_words_after_the_url():
    """2026-12-21: a model-written source "…pdf (FAO report)" raised http.client.InvalidURL and
    stopped the whole agents run; it must count as a page that could not be read."""
    import pytest
    from core.agents import openai_drafts, sources
    with pytest.raises(ValueError):
        sources._fetch("https://www.fao.org/3/i7763e/i7763e.pdf (FAO - State of the World's Land)")
    assert openai_drafts.fetch_pages(["https://www.fao.org/x.pdf (FAO report)"]) == {}


def test_a_site_that_refuses_the_runner_never_verifies():
    """merriam-webster.com refuses the GitHub runner, so its facts passed the review and failed the upload run."""
    from core.agents import sources
    page = "<p>Posh is first recorded in 1914 as a word.</p>"
    r = sources.verify([{"id": "f1", "claim": "Posh dates from 1914", "quote": "Posh is first recorded in 1914 as a word.",
                         "source_url": "https://www.merriam-webster.com/wordplay/posh"}], fetch=lambda u: page)
    assert not r[0]["verified"] and "runner" in r[0]["why"]


def test_a_busy_page_is_asked_again_and_a_refusal_is_not(monkeypatch):
    """2027-01-02: Wikipedia answered 429 while ten drafts were checked in a row; on the runner that
    would have rejected good drafts."""
    import io
    import urllib.error
    from email.message import Message

    calls, slept = [], []

    class Page(io.BytesIO):
        headers = Message()

    def answer(codes, retry_after=None):
        def urlopen(req, timeout):
            calls.append(req.full_url)
            code = codes.pop(0)
            if code == 200:
                return Page(b"<p>Forty metres tall.</p>")
            h = Message()
            if retry_after:
                h["Retry-After"] = retry_after
            raise urllib.error.HTTPError(req.full_url, code, "no", h, None)
        return urlopen

    monkeypatch.setattr(sources.time, "sleep", slept.append)
    monkeypatch.setattr(sources.urllib.request, "urlopen", answer([429, 503, 200]))
    assert "Forty metres" in sources._fetch("https://example.org/a")
    assert len(calls) == 3 and slept == list(sources.WAITS[:2])

    slept.clear()
    monkeypatch.setattr(sources.urllib.request, "urlopen", answer([429, 200], retry_after="3600"))
    sources._fetch("https://example.org/b")
    assert slept == [60]          # never longer than a minute

    for codes, tries in (([404], 1), ([429] * 4, 4)):
        calls.clear()
        monkeypatch.setattr(sources.urllib.request, "urlopen", answer(list(codes)))
        with pytest.raises(urllib.error.HTTPError):
            sources._fetch("https://example.org/c")
        assert len(calls) == tries
