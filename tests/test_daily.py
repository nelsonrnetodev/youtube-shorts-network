"""Daily production run, launch-date guard, state snapshot, rebuild-safe sign-off. No network, no Remotion."""
from __future__ import annotations

import json
import shutil
from datetime import date, datetime, timezone

import pytest

from core.channels.channel_config import ROOT
from core.db import connect, sync_channels
from core.pipeline import daily, flow, schedule
from core.production import motion, narrate

OUT = ROOT / "renders" / ".pytest-daily"
TODAY = date(2026, 12, 16)


@pytest.fixture()
def con(tmp_path, monkeypatch):
    monkeypatch.setattr(narrate, "CACHE", tmp_path / "cache")  # nothing cached -> every narration has a cost
    monkeypatch.setattr(motion, "has_design", lambda template: True)  # the run's logic, whatever the designs
    monkeypatch.setattr(daily, "SCRIPTS_GLOB", "channels/*/scripts/*.md")  # the 5 pilots, not the daily scripts
    # The tests exercise the run's logic, not today's operating switches: an owner stop in
    # network.yaml (render limit 0, no narration budget) must not make them fail.
    live = schedule.network()
    monkeypatch.setattr(daily, "network", lambda: {**live, "production": dict(daily.DEFAULTS)})
    c = connect(tmp_path / "t.db")
    sync_channels(c)
    yield c
    shutil.rmtree(OUT, ignore_errors=True)


def fake_render(calls, inputs="same"):
    def render(path, tts=True, **_):
        calls.append(path.stem)
        OUT.mkdir(parents=True, exist_ok=True)
        out = OUT / f"{path.stem}.mp4"
        out.write_bytes(b"fake-" + str(len(calls)).encode())
        out.with_suffix(".narration.json").write_text(json.dumps(
            {"source": "OpenRouter test, stock voice 'x'", "kind": "ai_voice", "provider": "openrouter", "model": "m",
             "voice": "x", "engine": "OpenMotion native (test)", "inputs_sha": inputs if isinstance(inputs, str) else inputs(path)}))
        return out
    return render


def run(con, calls, balance=10.0, dry=False, **kw):
    return daily.run(con, dry=dry, today=TODAY, render_fn=fake_render(calls, **kw), balance_fn=lambda: balance,
                     price_fn=lambda model, fb: 0.0001, publish=False)


def test_launch_date_blocks_early_slots(con):
    vid = flow.add_script(con, ROOT / "channels/ch08-words/scripts/muscle-means-little-mouse.md")
    con.execute("UPDATE videos SET status='approved' WHERE id=?", (vid,))
    net = schedule.network()
    net["launch"]["wave_1"]["date"] = "2027-02-01"
    now = datetime(2026, 12, 16, tzinfo=timezone.utc)
    assert schedule.plan(con, "ch08-words", TODAY, 10, now=now, net=net) == []   # before launch: nothing
    got = schedule.plan(con, "ch08-words", TODAY, 60, now=now, net=net)
    assert got and got[0][2] >= "2027-02-01"
    assert schedule.plan(con, "ch08-words", TODAY, 3, now=now, net=net, before_launch=True)


def test_daily_waits_for_credit_and_spends_nothing(con):
    calls = []
    rep = run(con, calls, balance=0.10)
    assert calls == []
    produce = "\n".join(rep.lines["Produce"])
    assert produce.count("waiting for credit") == 5
    assert {r["status"] for r in con.execute("SELECT status FROM videos")} == {"scripted"}


def test_daily_renders_only_channels_with_a_motion_design(con, monkeypatch):
    monkeypatch.setattr(motion, "has_design", lambda template: template in {"words", "maps"})
    calls = []
    rep = run(con, calls, balance=10.0)
    assert sorted(calls) == ["greenland-vs-africa-the-real-size", "muscle-means-little-mouse"]
    assert "\n".join(rep.lines["Produce"]).count("no OpenMotion design yet") == 3


def test_daily_produces_qa_and_reports(con):
    calls = []
    rep = run(con, calls, balance=10.0)
    assert len(calls) == 5
    assert {r["status"] for r in con.execute("SELECT status FROM videos")} == {"qa_passed"}
    assert len(rep.lines["Waiting for you"]) == 5
    assert any(x.startswith("ch03-business: today 20:00: EMPTY") and "qa_passed 1" in x for x in rep.lines["Today"])
    assert rep.lines["Write next"] and "Report" not in rep.markdown()[:5]
    # narration provenance went into the asset register
    assert con.execute("SELECT COUNT(*) FROM video_assets va JOIN assets a ON a.id=va.asset_id WHERE a.kind='voice'").fetchone()[0] == 5


def test_daily_respects_budget_and_reserve(con):
    calls = []
    # each pilot is ~560-830 chars at $0.0001 -> ~$0.06-0.08; budget $0.15 allows two
    con.execute("SELECT 1")
    rep = daily.run(con, today=TODAY, render_fn=fake_render(calls), balance_fn=lambda: 10.0,
                    price_fn=lambda m, fb: 0.0001, publish=False,
                    net={**schedule.network(), "production": {**daily.DEFAULTS, "daily_narration_budget_usd": 0.15}})
    assert len(calls) == 2
    assert any("budget" in x for x in rep.lines["Produce"])


def test_plan_mode_changes_nothing(con):
    calls = []
    before = con.execute("SELECT COUNT(*) FROM videos").fetchone()[0]
    rep = run(con, calls, dry=True)
    assert calls == [] and con.execute("SELECT COUNT(*) FROM videos").fetchone()[0] == before
    assert any("would narrate" in x for x in rep.lines["Produce"])


def test_rebuilt_render_keeps_signoff_only_with_same_inputs(con):
    calls = []
    run(con, calls)
    vid = con.execute("SELECT id FROM videos WHERE channel_id='ch08-words'").fetchone()["id"]
    flow.approve(con, vid, "Test Reviewer")
    sha = con.execute("SELECT approved_sha FROM videos WHERE id=?", (vid,)).fetchone()["approved_sha"]
    v = con.execute("SELECT * FROM videos WHERE id=?", (vid,)).fetchone()
    # new machine: render gone, narration take present in the cache
    (ROOT / v["render_path"]).unlink()
    voice = __import__("core.production.themes", fromlist=["THEMES"]).THEMES["ch08-words"]["voice"]
    s = __import__("core.pipeline.scripts", fromlist=["parse"]).parse(ROOT / v["script_path"])
    narrate.CACHE.mkdir(parents=True, exist_ok=True)
    (narrate.CACHE / f"{narrate.cache_key(narrate.narration_text(s), voice)}.raw.mp3").write_bytes(b"take")
    rep = daily.Report("t")
    daily.rebuild_renders(con, rep, dry=False, render_fn=fake_render(calls))  # different bytes, same inputs
    v2 = con.execute("SELECT * FROM videos WHERE id=?", (vid,)).fetchone()
    assert v2["status"] == "approved" and flow.fingerprint(v2) == sha
    (ROOT / v2["render_path"]).unlink()
    daily.rebuild_renders(con, rep, dry=False, render_fn=fake_render(calls, inputs="changed-template"))
    assert con.execute("SELECT status FROM videos WHERE id=?", (vid,)).fetchone()["status"] == "qa_passed"


def test_state_roundtrip(tmp_path, monkeypatch):
    from core import storage
    root = tmp_path / "repo"
    (root / "data" / "narration").mkdir(parents=True)
    (root / "data" / "narration" / "k.raw.mp3").write_bytes(b"take")
    (root / "data" / "narration" / "k.json").write_text("{}")
    (root / "renders" / "ch08-words").mkdir(parents=True)
    (root / "renders" / "ch08-words" / "a.narration.json").write_text("{}")
    (root / "renders" / "ch08-words" / "a.mp4").write_bytes(b"not stored")
    monkeypatch.setattr(storage, "ROOT", root)
    monkeypatch.setattr(storage, "STATE", root / "state")
    monkeypatch.setattr(storage, "SQL", root / "state" / "network.sql")
    db = root / "data" / "network.db"
    monkeypatch.setenv("NETWORK_DB", str(db))
    c = connect(db)
    c.execute("INSERT INTO meta(key, value) VALUES ('probe', 'x')")
    c.commit()
    c.close()
    assert storage.save()["files_copied"] == 3
    assert not (root / "state" / "renders" / "ch08-words" / "a.mp4").exists()
    shutil.rmtree(root / "data")
    shutil.rmtree(root / "renders")
    got = storage.load()
    assert got == {"db_restored": True, "files_restored": 3}
    assert connect(db).execute("SELECT value FROM meta WHERE key='probe'").fetchone()[0] == "x"
    assert (root / "data" / "narration" / "k.raw.mp3").read_bytes() == b"take"


def test_draft_scripts_are_not_produced(con):
    p = ROOT / "channels/ch08-words/scripts/zz-pytest-draft.md"
    src = (ROOT / "channels/ch08-words/scripts/muscle-means-little-mouse.md").read_text()
    head = src.split("---")[1].replace("title: \"Muscle Means 'Little Mouse'\"", "title: \"Draft Probe\"\ndraft: true")
    body = ("---" + head + "---\n[word: salary]\nRoman soldiers, the story goes, were paid in salt, and that is where salary "
            "comes from. Historians argue about it, which is exactly why this probe must wait for a careful human check "
            "before any voice is paid for. Ledgers, rations and allowances all appear in the record, yet the neat salt "
            "story keeps travelling from book to book without a solid ancient source behind it.\n")
    p.write_text(body)
    try:
        calls = []
        rep = run(con, calls)
        assert "zz-pytest-draft" not in calls
        assert any("draft" in x and "zz-pytest-draft" not in x for x in rep.lines["Produce"])
        assert any("zz-pytest-draft.md" in x and "fact-check" in x for x in rep.lines["Waiting for you"])
    finally:
        p.unlink()


# --------------------------------------------------------------------------- P-41: OpenAI stand-in narration

def _stand_in(con, monkeypatch, until, balance, key="k"):
    if key:
        monkeypatch.setenv("OPENAI_API_KEY", key)
    else:
        monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    live = daily.network()
    live["production"] = {**live["production"], "openai_narration_until": until}
    voices = []

    def render(path, tts=True, voice=None, **_):
        voices.append(voice["provider"])
        return fake_render([])(path)
    rep = daily.run(con, today=TODAY, net=live, render_fn=render, balance_fn=lambda: balance,
                    price_fn=lambda model, fb: 0.0001, publish=False)
    return voices, "\n".join(rep.lines["Produce"])


def test_openai_narrates_only_what_openrouter_cannot_pay(con, monkeypatch):
    voices, text = _stand_in(con, monkeypatch, "2026-12-16", 0.10)
    assert voices == ["openai"] * 5 and "waiting for credit" not in text and "OpenAI voice" in text


def test_openrouter_is_preferred_when_it_has_credit(con, monkeypatch):
    voices, _ = _stand_in(con, monkeypatch, "2026-12-16", 10.0)
    assert voices == ["openrouter"] * 5


@pytest.mark.parametrize("until,key", [("2026-12-15", "k"), (None, "k"), ("2026-12-16", None)])
def test_openai_stand_in_ends_by_itself(con, monkeypatch, until, key):
    voices, text = _stand_in(con, monkeypatch, until, 0.10, key)
    assert voices == [] and text.count("waiting for credit") == 5
