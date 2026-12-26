"""Phase 4: database, QA gate, sign-off, scheduler, publisher (dry run + mocked live), analytics, dashboard."""
from __future__ import annotations

import json
import shutil
from datetime import date, datetime, timedelta, timezone

import pytest

from core.channels.channel_config import ROOT, load
from core.db import connect, sync_channels
from core.pipeline import flow, qa, schedule, tiers
from core.pipeline.scripts import jaccard, parse, shingles

CH = "ch09-horror"
WORK = ROOT / "channels" / CH / "scripts" / ".pytest"
NARRATION = ("The motel manual had seven rules and I broke the first one at midnight. Rule one said never answer the "
             "lobby phone after twelve. It rang anyway, and the voice on the line was mine, calm and tired, telling me "
             "to check room six before the ice machine stopped humming. I laughed, then the humming stopped. "
             "[Cut to the ice machine, lights flicker.] Room six had no number on the door, only a scratch where it "
             "used to be. Inside, the bed was made with my own blanket from home. On the pillow lay rule two, written "
             "in my handwriting: do not trust the guest who knows your name. Then someone knocked, and said it.")


def front(**over):
    meta = {"channel": CH, "title": "Rule One: Never Answer the Lobby Phone", "format": "F1", "hook": "H1",
            "series": {"name": "Season 1: Marrow Lake", "episode": 1, "of": 6},
            "unique_insight": "The caller is the narrator from a later night, warning himself too late",
            "original": True, "fiction": True, "sources": [], "synthetic_media": False, "sensitive_advice": False,
            "paid_product_placement": False, "tags": ["horror", "scary story"], "assets": ["music/test-drone.wav"]}
    meta.update(over)
    return meta


def write(name, meta, body=NARRATION):
    import yaml
    WORK.mkdir(parents=True, exist_ok=True)
    p = WORK / f"{name}.md"
    p.write_text("---\n" + yaml.safe_dump(meta, sort_keys=False) + "---\n" + body + "\n", encoding="utf-8")
    return p


@pytest.fixture()
def con(tmp_path):
    c = connect(tmp_path / "t.db")
    sync_channels(c)
    flow.register_asset(c, "music/test-drone.wav", "music", "YouTube Audio Library", "YouTube Audio Library")
    yield c
    c.close()
    shutil.rmtree(WORK, ignore_errors=True)


def render_file(name="r.mp4"):
    WORK.mkdir(parents=True, exist_ok=True)
    p = WORK / name
    p.write_bytes(b"\x00fake-mp4")
    p.with_suffix(".narration.json").write_text('{"source": "test voice", "kind": "ai_voice", "provider": "test", '
                                                '"engine": "OpenMotion native (test)"}')
    return p


def produced(con, name="ep1", body=NARRATION, **over):
    vid = flow.add_script(con, write(name, front(**over), body))
    flow.set_render(con, vid, render_file(f"{name}.mp4"))
    return vid


# --- scripts -----------------------------------------------------------------------

def test_script_parse_strips_directions():
    p = write("parse", front())
    s = parse(p)
    assert "[Cut" not in s.narration and s.words > 100
    assert jaccard(shingles(s.narration), shingles(s.narration)) == 1.0
    shutil.rmtree(WORK, ignore_errors=True)


def test_sync_loads_ten_channels_and_ideas(con):
    assert con.execute("SELECT COUNT(*) FROM channels").fetchone()[0] == 10
    assert con.execute("SELECT COUNT(*) FROM ideas WHERE source='config'").fetchone()[0] >= 100
    assert con.execute("SELECT name FROM channels WHERE id=?", (CH,)).fetchone()[0] == "After Three Twelve"


# --- QA gate -------------------------------------------------------------------------

def test_qa_passes_good_script(con):
    vid = produced(con)
    passed, checks = qa.run(con, vid)
    assert passed, qa.report(checks)
    assert con.execute("SELECT status FROM videos WHERE id=?", (vid,)).fetchone()[0] == "qa_passed"


@pytest.mark.parametrize("over,check", [
    ({"original": False}, "2"),
    ({"unique_insight": "short"}, "1"),
    ({"assets": ["music/unregistered.wav"]}, "3"),
    ({"synthetic_media": None}, "5"),
    ({"sensitive_advice": True}, "6"),
    ({"paid_product_placement": None}, "S5"),
    ({"fiction": False}, "S6"),
    ({"description": "A true story from my motel shift"}, "S6"),
    ({"format": "F99"}, "S2"),
    ({"title": "x" * 101}, "S3"),
])
def test_qa_blocks(con, over, check):
    vid = produced(con, **over)
    passed, checks = qa.run(con, vid)
    assert not passed
    assert [c.id for c in checks if not c.ok and c.blocking] == [check]


def test_qa_blocks_gore_and_long_and_similar(con):
    long_body = " ".join([NARRATION] * 4)
    vid = produced(con, "long", title="Long one")
    con.execute("UPDATE videos SET script_path=? WHERE id=?", (str(write("long", front(title="Long one"), long_body).relative_to(ROOT)), vid))
    passed, checks = qa.run(con, vid)
    assert {c.id for c in checks if not c.ok} >= {"S1"}
    gore = produced(con, "gore", title="Gore", unique_insight="A different reveal about the guest book and the ink")
    write("gore", front(title="Gore", unique_insight="A different reveal about the guest book and the ink"),
          "He was dismembered in room six. " + NARRATION.replace("motel", "hotel"))
    passed, checks = qa.run(con, gore)
    failed = {c.id for c in checks if not c.ok}
    assert "7" in failed and "4" in failed        # gore word, and near-duplicate of the first script


def test_nonfiction_needs_sources(con):
    cfg = load(ROOT / "channels" / "ch05-history")
    s = parse(write("hist", front(channel="ch05-history", fiction=False, format=cfg["formats"][0]["id"],
                                   hook=cfg["hooks"][0]["id"], series=None)))
    checks = qa.check_script(s, cfg, assets={}, require_render=False)
    assert not next(c for c in checks if c.id == "8").ok


def test_claimed_music_blocks_shorts_over_60s(con):
    flow.register_asset(con, "music/claimed.mp3", "music", "label", "commercial licence", content_id_claim=True)
    vid = produced(con, assets=["music/claimed.mp3"], duration_s=90)
    passed, checks = qa.run(con, vid)
    assert [c.id for c in checks if not c.ok and c.blocking] == ["9"]


def test_asset_requires_licence(con):
    with pytest.raises(flow.FlowError):
        flow.register_asset(con, "x.png", "image", "me", " ")


# --- sign-off ------------------------------------------------------------------------

def test_approve_requires_pass_and_reviewer(con):
    vid = produced(con, original=False)
    qa.run(con, vid)
    with pytest.raises(flow.FlowError):
        flow.approve(con, vid, "Owner")
    ok = produced(con, "ok", distinct_body(3), title="Another title")
    qa.run(con, ok)
    with pytest.raises(flow.FlowError):
        flow.approve(con, ok, "")
    flow.approve(con, ok, "Owner")
    row = con.execute("SELECT status, qa_signed_by, approved_sha FROM videos WHERE id=?", (ok,)).fetchone()
    assert row["status"] == "approved" and row["qa_signed_by"] == "Owner" and len(row["approved_sha"]) == 64


def test_editing_script_resets_signoff(con):
    vid = produced(con)
    qa.run(con, vid)
    flow.approve(con, vid, "Owner")
    flow.add_script(con, write("ep1", front(title="Edited title")))
    row = con.execute("SELECT status, qa_signed_by FROM videos WHERE id=?", (vid,)).fetchone()
    assert row["status"] == "produced" and row["qa_signed_by"] is None


# --- scheduler -----------------------------------------------------------------------

def test_slots_are_brasilia_converted_to_utc():
    slots = schedule.day_slots(CH, "test", date(2027, 2, 5))     # Friday; Brasília is UTC-3 all year
    assert [s.iso for s in slots] == ["2027-02-05T23:00:00Z"] and slots[0].series      # P-38: one Short a day at 20:00
    jul = schedule.day_slots(CH, "test", date(2027, 7, 2))
    assert jul[0].iso == "2027-07-02T23:00:00Z"
    grow = schedule.day_slots("ch03-business", "scale", date(2027, 2, 2))
    assert len(grow) == 1                                         # 20:00; a second (05:00) would spill into the next day
    assert schedule.series_weekdays("Fri", 3) == [2, 4, 6]          # Wed, Fri, Sun
    assert schedule.day_slots(CH, "paused", date(2027, 2, 5)) == []


def approved(con, name, body=NARRATION, **over):
    vid = produced(con, name, body, **over)
    passed, checks = qa.run(con, vid)
    assert passed, qa.report(checks)
    flow.approve(con, vid, "Owner")
    return vid


def distinct_body(i):
    words = ("crow lantern static hallway mirror ledger tide orchard cellar rail glass ember quilt wire "
             "fog chapel radio meter pond attic").split()
    return " ".join(f"{words[(i * 7 + k) % len(words)]}{k}" for k in range(130))


def test_schedule_keeps_episode_order_on_series_days(con):
    ids = {}
    for ep in (2, 1):   # approved out of order
        ids[ep] = flow.add_script(con, write(f"s{ep}", front(title=f"Episode {ep}", series={"name": "S1", "episode": ep, "of": 2}),
                                             distinct_body(ep)))
        flow.set_render(con, ids[ep], render_file(f"s{ep}.mp4"))
        assert qa.run(con, ids[ep])[0]
        flow.approve(con, ids[ep], "Owner")
    single = flow.add_script(con, write("single", front(title="Standalone", series=None, format="F2", hook="H2"), distinct_body(5)))
    flow.set_render(con, single, render_file("single.mp4"))
    assert qa.run(con, single)[0]
    flow.approve(con, single, "Owner")
    now = datetime(2027, 2, 1, 12, tzinfo=timezone.utc)
    out = schedule.plan(con, CH, date(2027, 2, 1), 14, now=now, apply=True)
    when = {vid: at for vid, _t, at in out}
    assert when[single] == "2027-02-01T23:00:00Z"                 # Mon 20:00 BRT, first free slot
    assert when[ids[1]] == "2027-02-05T23:00:00Z"                 # Fri 20:00 BRT (series slot)
    assert when[ids[2]] == "2027-02-12T23:00:00Z"                 # next Friday
    assert con.execute("SELECT COUNT(*) FROM videos WHERE status='scheduled'").fetchone()[0] == 3


# --- publisher -----------------------------------------------------------------------

def scheduled_video(con, at="2027-02-02T02:00:00Z"):
    vid = approved(con, "pub", series=None, format="F2", hook="H2")
    con.execute("UPDATE videos SET status='scheduled', publish_at=? WHERE id=?", (at, vid))
    con.commit()
    return vid


NOW = datetime(2027, 2, 1, 12, tzinfo=timezone.utc)


def test_dry_run_builds_compliant_request(con):
    from core.youtube.publish import publish
    vid = scheduled_video(con)
    [r] = publish(con, now=NOW)
    assert r["ok"] and r["mode"] == "dry_run"
    st = r["request"]["status"]
    assert st == {"privacyStatus": "private", "publishAt": "2027-02-02T02:00:00Z", "selfDeclaredMadeForKids": False,
                  "containsSyntheticMedia": False, "embeddable": True, "license": "youtube"}
    assert r["request"]["paidProductPlacementDetails"] == {"hasPaidProductPlacement": False}
    assert r["request"]["snippet"]["defaultLanguage"] == "en"
    assert "original work of fiction" in r["request"]["snippet"]["description"]
    assert con.execute("SELECT status FROM videos WHERE id=?", (vid,)).fetchone()[0] == "scheduled"


def test_publish_refuses_changed_render(con):
    from core.youtube.publish import publish
    vid = scheduled_video(con)
    (WORK / "pub.mp4").write_bytes(b"changed")
    [r] = publish(con, now=NOW)
    assert not r["ok"] and any("changed after sign-off" in p for p in r["problems"])


def test_publish_refuses_past_slot(con):
    from core.youtube.publish import publish
    scheduled_video(con, at="2027-02-01T12:10:00Z")             # 10 min ahead: under the 20 min lead
    [r] = publish(con, now=NOW)
    assert not r["ok"] and any("reschedule" in p for p in r["problems"])


def test_live_upload_with_mock_http(con):
    from core.youtube.publish import publish
    vid = scheduled_video(con)
    calls = []

    def send(method, url, headers, data):
        calls.append((method, url.split("?")[0]))
        if "uploadType=resumable" in url:
            body = json.loads(data)
            assert body["status"]["privacyStatus"] == "private"
            return 200, {"Location": "https://upload.example/session"}, b""
        if url == "https://upload.example/session":
            return 200, {}, json.dumps({"id": "abcDEF12345"}).encode()
        raise AssertionError(url)

    [r] = publish(con, live=True, now=NOW, send=send, token_for=lambda ch: "tok")
    assert r["ok"] and r["youtube_id"] == "abcDEF12345"
    row = con.execute("SELECT status, youtube_id FROM videos WHERE id=?", (vid,)).fetchone()
    assert tuple(row) == ("published", "abcDEF12345")
    assert [c[0] for c in calls] == ["POST", "PUT"]


def test_publish_now_uploads_public_without_publish_at(con):
    from datetime import date
    from core.pipeline import daily
    from core.youtube.publish import publish
    scheduled_video(con, at="2027-02-01T12:00:00Z")               # "now": no lead time needed
    sent = []

    def send(method, url, headers, data):
        if "uploadType=resumable" in url:
            sent.append(json.loads(data)["status"])
            return 200, {"Location": "https://upload.example/session"}, b""
        return 200, {}, json.dumps({"id": "nowNOW12345", "status": {"privacyStatus": "private"}}).encode()

    [r] = publish(con, live=True, now=NOW, send=send, token_for=lambda ch: "tok", immediate=True)
    assert r["ok"] and sent[0]["privacyStatus"] == "public" and "publishAt" not in sent[0]
    assert any("kept it private" in w for w in r["warnings"])     # a locked-private upload is reported
    assert daily.publish_now({"publish_now_until": "2026-12-18"}, date(2026, 12, 18))
    assert not daily.publish_now({"publish_now_until": "2026-12-18"}, date(2026, 12, 19))
    assert not daily.publish_now({}, date(2026, 12, 18))


# --- analytics, tiers, dashboard -----------------------------------------------------

def test_analytics_store_and_tiers_need_data(con):
    from core.analytics.ingest import ingest_channel
    payload = {"columnHeaders": [{"name": "day"}, {"name": "views"}, {"name": "engagedViews"}, {"name": "subscribersGained"},
                                 {"name": "subscribersLost"}],
               "rows": [["2027-03-01", 1200, 900, 12, 1], ["2027-03-02", 1500, 1100, 15, 2]]}
    urls = []
    n = ingest_channel(con, CH, "tok", end=date(2027, 3, 2), days=2, fetch=lambda u, t: (urls.append(u), payload)[1])
    assert n == 2 and "filters" not in urls[0]   # the API refuses creatorContentType here
    assert con.execute("SELECT SUM(engaged_views) FROM metrics_daily").fetchone()[0] == 2000
    recs = {r.channel_id: r.action for r in tiers.review(con, date(2027, 3, 3))}
    assert set(recs.values()) == {"insufficient_data"}


def test_studio_csv_import(con, tmp_path):
    from core.analytics.studio_csv import import_csv
    f = tmp_path / "Table data.csv"
    f.write_text("Content,Video title,Viewed (vs. swiped away) (%),Engaged views\nTotal,,,5000\n"
                 "abcDEF12345,Rule One,71.5,4000\n", encoding="utf-8")
    n, m = import_csv(con, f, CH, "2027-03-07")
    assert n == 1 and "viewed_vs_swiped_pct" in m
    assert con.execute("SELECT viewed_vs_swiped_pct FROM metrics_daily WHERE source='studio_csv'").fetchone()[0] == 71.5


def test_dashboard_empty_state_has_no_numbers(con, tmp_path):
    from core.dashboard.build import build
    html = build(con, tmp_path / "d.html", today=date(2027, 1, 10)).read_text()
    assert "No Analytics data yet" in html and "No engaged-view data yet" in html
    assert "After Three Twelve" in html and "<script>" in html


def test_qa_requires_narration_source_and_links_it(con):
    vid = produced(con, "nar")
    v = con.execute("SELECT render_path FROM videos WHERE id=?", (vid,)).fetchone()
    side = (ROOT / v["render_path"]).with_suffix(".narration.json")
    side.unlink()
    passed, checks = qa.run(con, vid)
    assert not passed and any(c.id == "S8" and not c.ok for c in checks)
    side.write_text('{"source": "OpenRouter m, stock voice v", "kind": "ai_voice", "provider": "openrouter", "model": "m", '
                    '"voice": "v", "cache": "data/narration/x.raw.mp3", "engine": "Remotion 4 (legacy)"}')
    passed, checks = qa.run(con, vid)
    assert not passed and any(c.id == "S9" and not c.ok for c in checks)  # legacy engine refused (P-24)
    side.write_text(side.read_text().replace("Remotion 4 (legacy)", "OpenMotion native (HyperFrames 0.9.7)"))
    assert flow.link_narration(con, vid, v["render_path"])
    row = con.execute("SELECT a.kind, a.license FROM assets a JOIN video_assets va ON va.asset_id=a.id WHERE va.video_id=?",
                      (vid,)).fetchone()
    assert row["kind"] == "voice" and "stock voice" in row["license"]
    assert qa.run(con, vid)[0]


def test_scoreboard_ranks_channels_only_with_a_full_window(tmp_path):
    from datetime import date, timedelta
    from core.dashboard import scoreboard
    from core.db import connect, sync_channels
    con = connect(tmp_path / "s.db")
    sync_channels(con)
    today = date(2027, 1, 31)
    chans = [r["id"] for r in con.execute("SELECT id FROM channels ORDER BY id")]
    for k, ch in enumerate(chans):
        for d in range(30):
            con.execute("INSERT INTO metrics_daily(channel_id, day, youtube_id, source, views, engaged_views, average_view_pct,"
                        " subscribers_gained, subscribers_lost, shares) VALUES (?,?,?,?,?,?,?,?,?,?)",
                        (ch, (today - timedelta(days=d)).isoformat(), "", "analytics_api", 1000 * (k + 1), 900 * (k + 1),
                         40 + k, 2 * (k + 1), 0, k + 1))
        for n in range(20 if k else 5):                      # the first channel published too little
            con.execute("INSERT INTO videos(channel_id, script_path, title, status, publish_at) VALUES (?,?,?,?,?)",
                        (ch, f"x/{ch}/{n}.md", "t", "published", f"{today - timedelta(days=n)}T14:00:00Z"))
    con.commit()
    table = scoreboard.score(scoreboard.rows(con, today))
    by = {r["id"]: r for r in table}
    assert by[chans[0]]["verdict"] == "too early"             # 5 Shorts: no verdict, whatever its numbers
    assert by[chans[-1]]["verdict"] == "winner: double down" and table[0]["id"] == chans[-1]
    assert sum(r["verdict"].startswith("winner") for r in table) == 3
    assert abs(by[chans[1]]["shares_1k"] - 2 / 1.8) < 1e-9     # shares per 1,000 engaged views
    md = scoreboard.markdown(table, today)
    assert md.count("\n| ") == 11 and "winner" in md
