"""P-30: OpenAI research + writing, Claude review. No network: a fake API and fake pages."""
import json

import pytest

from core.agents import openai_drafts as od
from core.agents import developer, run as agents
from tests.test_agents import FACTS, PAGE, REVIEW_PASS, draft

PAGE4 = PAGE.replace("</body>", "<p>Greenland is the world's largest island that is not a continent.</p></body>")
FACTS4 = [{k: f[k] for k in ("claim", "source_url", "quote")} for f in FACTS[:3]] + [
    {"claim": "Greenland is the largest island that is not a continent.", "source_url": "https://example.org/a",
     "quote": "Greenland is the world's largest island that is not a continent."},
    {"claim": "Invented.", "source_url": "https://example.org/a", "quote": "This sentence is not on the page at all."}]


@pytest.fixture(autouse=True)
def no_past_films(monkeypatch):
    """The channel's real published films change every day; these tests are not about variety (test_variety.py is),
    nor about how well the fixture draft holds a viewer (test_retention.py is)."""
    monkeypatch.setattr("core.agents.variety.past", lambda *a, **k: [])
    monkeypatch.setattr("core.agents.retention.problems", lambda *a, **k: [])


def fake_api(writer_draft=None, log=None):
    def t(url, body):
        if url.endswith("/models"):
            return {"data": [{"id": "gpt-4o-mini"}, {"id": "gpt-5-mini"}]}
        log is not None and log.append(body)
        ins = body["instructions"]
        if "research lead" in ins:
            out = {"topics": [{"working_title": "Greenland is not that big", "pillar": "True Size", "format": "F1", "hook": "H1",
                               "angle": "Greenland looks as big as Africa", "sources": ["https://example.org/a", "https://youtube.com/x"]}]}
        elif "fact checker" in ins:
            out = {"facts": FACTS4}
        else:
            out = writer_draft or draft()
        return {"output": [{"type": "message", "content": [{"type": "output_text", "text": json.dumps(out)}]}],
                "usage": {"input_tokens": 4000, "output_tokens": 2000}}
    return t


def test_budget_prices_and_stops():
    b = od.Budget(0.001)
    usd = b.charge("gpt-5-mini-2025-08-07", {"input_tokens": 1_000_000, "output_tokens": 0}, 0, "x")
    assert usd == pytest.approx(0.25)
    with pytest.raises(od.BudgetExceeded):
        b.check()
    assert od.Budget(1).charge("mystery-model", {"input_tokens": 1_000_000}, 2, "x") == pytest.approx(2.52)


def test_pick_model_takes_the_first_available():
    assert od.pick_model(["gpt-5-mini", "gpt-4o-mini"], fake_api()) == "gpt-5-mini"
    assert od.pick_model(["nope", "gpt-4o-mini"], fake_api()) == "gpt-4o-mini"


def test_facts_must_be_on_the_downloaded_page():
    kept = od.check_facts(FACTS4, {"https://example.org/a": od.sources.page_text(PAGE4)})
    assert [f["id"] for f in kept] == ["f1", "f2", "f3", "f4"]
    assert all("not on the page" not in f["quote"] for f in kept)


def test_passages_keep_the_topic_parts_only():
    text = ("filler words here " * 2000) + " Greenland area 2,166,086 square kilometres. " + ("more filler " * 2000)
    out = od.passages(text, {"working_title": "Greenland area"}, limit=2000)
    assert "2,166,086" in out and len(out) <= 2100


def test_draft_channel_writes_a_review_file(tmp_path):
    log = []
    client = od.Client("gpt-5-mini", od.Budget(1.0), transport=fake_api(log=log))
    run = od.draft_channel("ch07-maps", 1, client, today="2026-12-17", fetch=lambda u: PAGE4, spare=0, out_dir=tmp_path)
    assert len(run.written) == 1, run.notes
    d = json.loads((tmp_path / "2026-12-17-1.json").read_text())
    assert d["review"] == {} and len(d["topic"]["facts"]) == 4 and d["agents"]["reviewer"] == "claude-code (opus)"
    assert "sources" not in d["topic"]
    assert [b["instructions"][:20] for b in log][-1].startswith("You are the head")
    assert client.budget.spent == pytest.approx(3 * (4000 * 0.25 + 2000 * 2.0) / 1e6)
    assert all("tools" not in b for b in log)          # no paid web search by default


def test_writer_gets_one_fix_then_the_draft_is_dropped(tmp_path):
    bad = draft(scenes=[{"direction": "[hook: x ; icon=map]", "narration": "Greenland is 99 billion km wide."}])
    client = od.Client("gpt-5-mini", od.Budget(1.0), transport=fake_api(writer_draft=bad))
    run = od.draft_channel("ch07-maps", 1, client, today="2026-12-17", fetch=lambda u: PAGE4, spare=0, out_dir=tmp_path)
    assert run.written == [] and "dropped" in run.notes[-1]
    assert sum(c["step"].endswith("writer fix") for c in client.budget.calls) == 1


def test_apply_review_and_accept(tmp_path, monkeypatch):
    rdir = tmp_path / "channels" / "ch07-maps" / "scripts" / "review"
    rdir.mkdir(parents=True)
    rec = {"channel": "ch07-maps", "date": "2026-12-17", "topic": {"format": "F1", "facts": FACTS[:3]}, "draft": draft(),
           "review": {}, "revisions": 0}
    rec["dev"] = {"ok": True, "problems": [], "props": [], "directions": developer.directions_sha(rec)}   # the developer built it
    for k in (1, 2, 3):
        r = dict(rec, review=dict(REVIEW_PASS, scores={**REVIEW_PASS["scores"], "hook": 7 + k}))
        (rdir / f"2026-12-17-{k}.json").write_text(json.dumps(r))
    (rdir / "2026-12-17-4.json").write_text(json.dumps(dict(rec, review={"verdict": "reject", "scores": {}})))
    monkeypatch.setattr(od, "pending_reviews", lambda: sorted(rdir.glob("*.json")))
    monkeypatch.setattr(agents, "drafts_dir", lambda ch: tmp_path / "drafts" / ch)
    monkeypatch.setattr(agents, "LOGS", tmp_path / "logs")
    monkeypatch.setattr(od, "ROOT", tmp_path)
    lines = od.accept({"ch07-maps": 2})
    assert sum("accepted" in l for l in lines) == 2 and sum("spare" in l for l in lines) == 1
    assert sum("dropped" in l for l in lines) == 1 and not list(rdir.glob("*.json"))
    best = json.loads((tmp_path / "drafts" / "ch07-maps" / "2026-12-17-1.json").read_text())
    assert best["review"]["scores"]["hook"] == 10        # best first


def test_reviewer_prompt_is_an_editor_without_a_second_round():
    from core.agents import roles
    from core.channels.channel_config import ROOT, load
    import yaml
    cfg = load(ROOT / "channels" / "ch07-maps")
    brand = yaml.safe_load((ROOT / "channels" / "ch07-maps" / "brand" / "brand.yaml").read_text())
    _, user = roles.reviewer_prompt(cfg, brand, {"facts": FACTS[:3]}, draft(), [])
    assert "pass|reject" in user and "fix it yourself" in user and "revise" not in user.split("Reply with")[1]


def test_budget_order_rotates_daily_so_no_channel_always_starves():
    from core.agents.openai_drafts import channel_order
    need = {f"ch{i:02d}-x": 2 for i in range(1, 11)} | {"ch11-x": 0}
    firsts = {channel_order(need, f"2027-01-{d:02d}")[0] for d in range(1, 11)}
    assert len(firsts) == 10                                   # every channel leads one day in ten
    day = channel_order(need, "2027-01-05")
    assert sorted(day) == sorted(c for c, n in need.items() if n > 0)   # all with a need, once each
    assert channel_order(need, "2027-01-05", only="ch03-x") == ["ch03-x"]
    assert channel_order({"a": 0}, "2027-01-05") == []
