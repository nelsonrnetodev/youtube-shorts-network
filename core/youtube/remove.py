"""Delete every uploaded video of the network's channels (owner order, 2026-12-16).

Used by `.github/workflows/remove.yml` (the channel tokens live in GitHub secrets). For each channel
it deletes the videos recorded in the database AND every other video in the channel's uploads
playlist, so nothing the pipeline put on YouTube is left. The database rows are kept as `rejected`
with their youtube_id cleared, and the narration takes (state/narration/) are not touched, so the
Shorts can be rebuilt later without paying for narration again.
"""
from __future__ import annotations

import json
import sqlite3
import urllib.parse

from core.db import log
from core.youtube import auth
from core.youtube.publish import http

API = "https://www.googleapis.com/youtube/v3"


def _get(token: str, path: str, q: dict, send=http) -> dict:
    status, _, body = send("GET", f"{API}/{path}?{urllib.parse.urlencode(q)}", {"Authorization": f"Bearer {token}"}, None)
    if status >= 300:
        raise RuntimeError(f"GET {path}: HTTP {status}: {body[:300].decode(errors='replace')}")
    return json.loads(body or b"{}")


def channel_uploads(token: str, send=http) -> list[str]:
    ch = _get(token, "channels", {"part": "contentDetails", "mine": "true"}, send).get("items") or []
    if not ch:
        return []
    pl = ch[0]["contentDetails"]["relatedPlaylists"]["uploads"]
    ids, page = [], None
    while True:
        q = {"part": "contentDetails", "playlistId": pl, "maxResults": 50, **({"pageToken": page} if page else {})}
        r = _get(token, "playlistItems", q, send)
        ids += [i["contentDetails"]["videoId"] for i in r.get("items", [])]
        page = r.get("nextPageToken")
        if not page:
            return ids


def delete_video(token: str, video_id: str, send=http) -> str:
    status, _, body = send("DELETE", f"{API}/videos?id={urllib.parse.quote(video_id)}", {"Authorization": f"Bearer {token}"}, None)
    if status in (200, 204):
        return "deleted"
    if status == 404:
        return "already gone"
    return f"FAILED HTTP {status}: {body[:200].decode(errors='replace')}"


def remove_all(con: sqlite3.Connection, *, live: bool, token_for=auth.access_token, send=http) -> list[str]:
    lines = []
    channels = [r["id"] for r in con.execute("SELECT id FROM channels ORDER BY id")]
    for ch in channels:
        known = {r["youtube_id"]: r["id"] for r in con.execute(
            "SELECT id, youtube_id FROM videos WHERE channel_id=? AND youtube_id IS NOT NULL", (ch,))}
        try:
            token = token_for(ch)
            on_channel = channel_uploads(token, send)
        except Exception as e:  # noqa: BLE001 - report and go on with the other channels
            lines.append(f"{ch}: could not read the channel: {str(e)[:200]}")
            continue
        targets = list(dict.fromkeys([*known, *on_channel]))
        if not targets:
            lines.append(f"{ch}: nothing on YouTube")
            continue
        for yid in targets:
            if not live:
                lines.append(f"{ch}: would delete {yid}")
                continue
            res = delete_video(token, yid, send)
            lines.append(f"{ch}: {yid} {res}")
            if res in ("deleted", "already gone") and yid in known:
                con.execute("UPDATE videos SET status='rejected', youtube_id=NULL, publish_at=NULL, approved_sha=NULL,"
                            " updated_at=datetime('now') WHERE id=?", (known[yid],))
                log(con, "youtube_deleted", f"owner order 2026-12-16: {yid} {res}", ch, known[yid])
        con.commit()
    return lines
