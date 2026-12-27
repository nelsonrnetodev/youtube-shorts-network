"""Replace chosen uploads before they go public (P-41): python -m core.cli redo-uploads 75 76 [--live]

For each video id of our database, in this order:
 1. refuse unless YouTube says it is still private with a publish time in the future
 2. draw the new film from estimated timings (free); if a frame is broken, the upload stays as it is
 3. buy and check the new narration; if it is not complete, the upload stays as it is
 4. delete that one upload and put the video back to `scripted`, so the same daily run renders and schedules it again
Nothing else on the channel is touched (`remove-uploads` is the one that deletes everything).
"""
from __future__ import annotations

import json
import re
import sqlite3
import tempfile
import urllib.parse
from datetime import datetime, timedelta, timezone
from pathlib import Path

from core.channels.channel_config import ROOT
from core.db import log
from core.pipeline import flow
from core.youtube import auth
from core.youtube.remove import API, delete_video, http


def _still_private(token: str, yid: str, now: datetime, send) -> str | None:
    """None when it is safe to replace, else the reason."""
    status, _, body = send("GET", f"{API}/videos?part=status&id={urllib.parse.quote(yid)}", {"Authorization": f"Bearer {token}"}, None)
    if status != 200:
        return f"YouTube HTTP {status}"
    items = json.loads(body).get("items") or []
    if not items:
        return "not found on YouTube"
    st = items[0]["status"]
    if st.get("privacyStatus") != "private" or not st.get("publishAt"):
        return f"not a private scheduled upload ({st.get('privacyStatus')})"
    if datetime.fromisoformat(st["publishAt"].replace("Z", "+00:00")) < now + timedelta(minutes=90):
        return "goes public in less than 90 minutes"
    return None


def _narrate(script: Path, channel: str) -> None:
    from core.pipeline.scripts import parse
    from core.production import narrate
    from core.production.themes import openai_voice
    with tempfile.TemporaryDirectory() as tmp:
        narrate.synthesize(parse(script), openai_voice(channel), Path(tmp) / "take.mp3")


def _preflight(script: Path, channel: str) -> list[str]:
    from core.pipeline.daily import _preflight as check
    return check(script, channel)


def _unreviewed(script: Path) -> bool:
    """An agent-written script whose review did not pass would be rendered and then never approved: do not take its upload down."""
    from core.agents.roles import passes
    from core.pipeline.scripts import parse
    m = parse(script).meta
    return bool(m.get("auto")) and not passes((m.get("agents") or {}).get("review") or {})


def requested(text: str) -> list[int]:
    """The ids of a run request's `redo: 114 115` lines (ops/run-requests/), in order, without repeats."""
    return list(dict.fromkeys(int(n) for m in re.finditer(r"^redo:((?: +\d+)+) *$", text, re.M) for n in m.group(1).split()))


def redo(con: sqlite3.Connection, ids: list[int], *, live: bool, now: datetime | None = None, token_for=auth.access_token,
         send=http, narrate_fn=_narrate, preflight_fn=None) -> list[str]:
    preflight_fn = preflight_fn or (_preflight if narrate_fn is _narrate else lambda *a: [])
    now, lines = now or datetime.now(timezone.utc), []
    for vid in ids:
        v = con.execute("SELECT * FROM videos WHERE id=?", (vid,)).fetchone()
        if not v or not v["youtube_id"]:
            lines.append(f"video {vid}: kept, it has no upload")
            continue
        ch, yid = v["channel_id"], v["youtube_id"]
        try:
            token = token_for(ch)
            why = _still_private(token, yid, now, send)
            if why:
                lines.append(f"video {vid} {ch}: kept, {why}")
                continue
            if not live:
                lines.append(f"video {vid} {ch}: would replace {yid}")
                continue
            if _unreviewed(ROOT / v["script_path"]):
                lines.append(f"video {vid} {ch}: kept, the new script has not passed its review")
                continue
            bad = preflight_fn(ROOT / v["script_path"], ch)
            if bad:
                lines.append(f"video {vid} {ch}: kept, the new film fails its preflight: {'; '.join(bad)[:250]}")
                continue
            narrate_fn(ROOT / v["script_path"], ch)
            res = delete_video(token, yid, send)
        except Exception as e:  # noqa: BLE001 - the upload stays; go on with the others
            lines.append(f"video {vid} {ch}: kept, {str(e)[:250]}")
            continue
        if res not in ("deleted", "already gone"):
            lines.append(f"video {vid} {ch}: kept, {res}")
            continue
        con.execute("UPDATE videos SET status='scripted', youtube_id=NULL, publish_at=NULL, render_path=NULL, qa_signed_by=NULL,"
                    " qa_signed_at=NULL, approved_sha=NULL, updated_at=datetime('now') WHERE id=?", (vid,))
        flow.add_script(con, ROOT / v["script_path"])     # the script may have a new title, format or length
        log(con, "upload_replaced", f"{yid} {res}: replaced by redo-uploads", ch, vid)
        con.commit()
        lines.append(f"video {vid} {ch}: {yid} {res}, back to scripted")
    return lines
