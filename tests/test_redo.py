"""redo-uploads (P-41): replaces only the ids given, only while private, only with a complete narration. No network."""
from __future__ import annotations

import json
from datetime import datetime, timezone

import pytest

from core.db import connect, sync_channels
from core.pipeline import flow
from core.channels.channel_config import ROOT
from core.youtube import redo

NOW = datetime(2026, 12, 23, 13, 0, tzinfo=timezone.utc)
PRIVATE = {"privacyStatus": "private", "publishAt": "2026-12-23T23:00:00Z"}


@pytest.fixture()
def con(tmp_path):
    c = connect(tmp_path / "t.db")
    sync_channels(c)
    for s, y in (("ch08-words/scripts/muscle-means-little-mouse.md", "AAA"), ("ch09-horror/scripts/marrow-lake-01-rule-one.md", "BBB")):
        vid = flow.add_script(c, ROOT / "channels" / s)
        c.execute("UPDATE videos SET status='published', youtube_id=?, publish_at='2026-12-23T23:00:00Z' WHERE id=?", (y, vid))
    return c


def _run(con, status, narrate_fn=lambda *a: None, live=True, ids=(1,)):
    sent = []

    def send(method, url, headers, body):
        sent.append((method, url.rsplit("id=", 1)[1]))
        return (204, {}, b"") if method == "DELETE" else (200, {}, json.dumps({"items": [{"status": status}]}).encode())
    lines = redo.redo(con, list(ids), live=live, now=NOW, token_for=lambda ch: "t", send=send, narrate_fn=narrate_fn)
    return lines, [y for m, y in sent if m == "DELETE"]


def _status(con, vid):
    return tuple(con.execute("SELECT status, youtube_id FROM videos WHERE id=?", (vid,)).fetchone())


def test_only_the_given_private_upload_is_replaced(con):
    lines, deleted = _run(con, PRIVATE)
    assert deleted == ["AAA"] and _status(con, 1) == ("scripted", None) and _status(con, 2) == ("published", "BBB")


@pytest.mark.parametrize("status", [{"privacyStatus": "public"}, {"privacyStatus": "private"},
                                    {"privacyStatus": "private", "publishAt": "2026-12-23T14:00:00Z"}])
def test_public_or_nearly_public_uploads_are_kept(con, status):
    lines, deleted = _run(con, status)
    assert deleted == [] and _status(con, 1) == ("published", "AAA") and "kept" in lines[0]


def test_nothing_is_deleted_without_a_complete_narration_or_in_plan_mode(con):
    def broken(*a):
        raise RuntimeError("the voice skipped part of the script")
    assert _run(con, PRIVATE, broken)[1] == [] and _run(con, PRIVATE, live=False)[1] == []
    assert _status(con, 1) == ("published", "AAA")


def test_an_unreviewed_or_broken_new_film_never_costs_the_upload(con, monkeypatch):
    monkeypatch.setattr(redo, "_unreviewed", lambda p: True)
    assert _run(con, PRIVATE)[1] == []
    monkeypatch.setattr(redo, "_unreviewed", lambda p: False)
    sent = []
    lines = redo.redo(con, [1], live=True, now=NOW, token_for=lambda ch: "t", narrate_fn=lambda *a: sent.append("paid"), preflight_fn=lambda *a: ["blank frame"],
                      send=lambda *a: (200, {}, json.dumps({"items": [{"status": PRIVATE}]}).encode()))
    assert "preflight" in lines[0] and sent == [] and _status(con, 1) == ("published", "AAA")
