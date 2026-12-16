import json

from core.db import connect, sync_channels
from core.youtube import remove


def test_remove_all_deletes_db_and_channel_uploads(tmp_path):
    con = connect(tmp_path / "t.db")
    sync_channels(con)
    con.execute("INSERT INTO videos(channel_id, script_path, title, status, youtube_id, publish_at) VALUES"
                " ('ch08-words','x.md','T','published','AAA','2026-12-16T23:00:00Z')")
    calls = []

    def send(method, url, headers, data):
        calls.append((method, url))
        if "channels?" in url:
            return 200, {}, json.dumps({"items": [{"contentDetails": {"relatedPlaylists": {"uploads": "UU1"}}}]}).encode()
        if "playlistItems" in url:
            return 200, {}, json.dumps({"items": [{"contentDetails": {"videoId": "AAA"}}, {"contentDetails": {"videoId": "BBB"}}]}).encode()
        return 204, {}, b""

    lines = remove.remove_all(con, live=True, token_for=lambda ch: "tok", send=send)
    dels = [u for m, u in calls if m == "DELETE"]
    assert sum("id=AAA" in u for u in dels) == 10 and sum("id=BBB" in u for u in dels) == 10   # every channel's uploads
    row = con.execute("SELECT status, youtube_id, publish_at FROM videos").fetchone()
    assert tuple(row) == ("rejected", None, None)
    assert any("ch08-words: AAA deleted" in l for l in lines)


def test_dry_run_deletes_nothing(tmp_path):
    con = connect(tmp_path / "t.db")
    sync_channels(con)
    calls = []

    def send(method, url, headers, data):
        calls.append(method)
        if "channels?" in url:
            return 200, {}, json.dumps({"items": [{"contentDetails": {"relatedPlaylists": {"uploads": "UU1"}}}]}).encode()
        return 200, {}, json.dumps({"items": [{"contentDetails": {"videoId": "CCC"}}]}).encode()

    lines = remove.remove_all(con, live=False, token_for=lambda ch: "tok", send=send)
    assert "DELETE" not in calls and all("would delete" in l for l in lines)
