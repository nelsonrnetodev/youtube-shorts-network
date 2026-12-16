"""Pipeline state transitions. Each function is one step a person or a job takes.

    scripted -> produced -> qa_passed -> approved -> scheduled -> published
                     \\-> qa_failed (fix and re-run QA)        \\-> rejected (any time)

`approve` is the human sign-off: it refuses unless the latest QA run passed and names
the person who reviewed the final script AND the render (doc 05, section 4, item 1).
"""
from __future__ import annotations

import hashlib
import sqlite3
from pathlib import Path

from core.channels.channel_config import ROOT, load
from core.db import log
from core.pipeline import qa
from core.pipeline.scripts import parse, wpm_for


class FlowError(RuntimeError):
    pass


def _rel(path: Path | str) -> str:
    p = Path(path).resolve()
    try:
        return str(p.relative_to(ROOT))
    except ValueError as e:
        raise FlowError(f"{p} is outside the repository") from e


def _video(con: sqlite3.Connection, video_id: int) -> sqlite3.Row:
    v = con.execute("SELECT * FROM videos WHERE id=?", (video_id,)).fetchone()
    if not v:
        raise FlowError(f"video {video_id} not found")
    return v


def add_script(con: sqlite3.Connection, path: Path | str) -> int:
    """Register (or refresh) a script file as a video row. Returns the video id."""
    s = parse(path)
    rel = _rel(path)
    ch = s.channel
    if not con.execute("SELECT 1 FROM channels WHERE id=?", (ch,)).fetchone():
        raise FlowError(f"{rel}: unknown channel {ch!r} (run `sync` first?)")
    if not rel.startswith(f"channels/{ch}/"):
        raise FlowError(f"{rel}: a {ch} script must live under channels/{ch}/")
    cfg = load(ROOT / "channels" / ch)
    series = s.meta.get("series") or {}
    idea_id = None
    if s.meta.get("idea"):
        row = con.execute("SELECT id FROM ideas WHERE channel_id=? AND title=?", (ch, s.meta["idea"])).fetchone()
        if row:
            idea_id = row["id"]
            con.execute("UPDATE ideas SET status='in_production' WHERE id=? AND status='open'", (idea_id,))
    values = dict(channel_id=ch, idea_id=idea_id, script_path=rel, title=str(s.meta.get("title", "")).strip(),
                  format=s.meta.get("format"), hook=s.meta.get("hook"), series_name=series.get("name"),
                  series_episode=series.get("episode"), duration_s=s.duration(wpm_for(cfg)))
    existing = con.execute("SELECT id, status FROM videos WHERE script_path=?", (rel,)).fetchone()
    if existing:
        if existing["status"] in ("scheduled", "published"):
            raise FlowError(f"{rel} is already {existing['status']}; changes after upload are made in Studio")
        sets = ", ".join(f"{k}=:{k}" for k in values)
        # Any edit invalidates an earlier QA pass and sign-off.
        con.execute(f"UPDATE videos SET {sets}, status=CASE WHEN render_path IS NULL THEN 'scripted' ELSE 'produced' END,"
                    " qa_signed_by=NULL, qa_signed_at=NULL, approved_sha=NULL, updated_at=datetime('now') WHERE id=:id",
                    {**values, "id": existing["id"]})
        vid = existing["id"]
        log(con, "script_updated", rel, ch, vid)
    else:
        cols = ", ".join(values)
        cur = con.execute(f"INSERT INTO videos({cols}) VALUES ({', '.join(':' + k for k in values)})", values)
        vid = cur.lastrowid
        log(con, "script_added", rel, ch, vid)
    con.commit()
    return vid


def set_render(con: sqlite3.Connection, video_id: int, render: Path | str, thumbnail: Path | str | None = None) -> None:
    v = _video(con, video_id)
    if v["status"] in ("scheduled", "published", "rejected"):
        raise FlowError(f"video {video_id} is {v['status']}")
    r = _rel(render)
    if "/previews/" in f"/{r}" or ".preview." in r:
        raise FlowError(f"{r} is a silent preview; attach a render with the final narration")
    if not (ROOT / r).exists():
        raise FlowError(f"{r} does not exist")
    t = _rel(thumbnail) if thumbnail else None
    from core.pipeline.qa import media_seconds
    secs = media_seconds(ROOT / r)  # the render's real length replaces the script estimate
    con.execute("UPDATE videos SET render_path=?, thumbnail_path=?, status='produced', qa_signed_by=NULL,"
                " qa_signed_at=NULL, approved_sha=NULL, duration_s=COALESCE(?, duration_s), updated_at=datetime('now')"
                " WHERE id=?", (r, t, round(secs, 1) if secs else None, video_id))
    log(con, "render_set", r, v["channel_id"], video_id)
    con.commit()


def fingerprint(v: sqlite3.Row) -> str:
    """sha256 of what the reviewer saw: the script plus the render.

    Renders made by `produce` carry `inputs_sha` in <render>.narration.json (edit plan, narration
    bytes, fonts, template code), so a render rebuilt from the same inputs on another machine keeps
    its sign-off. Other renders (no sidecar or no inputs_sha) are fingerprinted by their bytes."""
    import json
    h = hashlib.sha256()
    script, render = v["script_path"], v["render_path"]
    h.update((ROOT / script).read_bytes() if script and (ROOT / script).exists() else b"")
    h.update(b"\0")
    side = (ROOT / render).with_suffix(".narration.json") if render else None
    inputs = None
    if side and side.exists():
        try:
            inputs = json.loads(side.read_text(encoding="utf-8")).get("inputs_sha")
        except ValueError:
            inputs = None
    if inputs:
        h.update(b"inputs:" + inputs.encode())
    else:
        h.update((ROOT / render).read_bytes() if render and (ROOT / render).exists() else b"")
    h.update(b"\0")
    return h.hexdigest()


def approve(con: sqlite3.Connection, video_id: int, reviewer: str) -> None:
    v = _video(con, video_id)
    reviewer = (reviewer or "").strip()
    if len(reviewer) < 2:
        raise FlowError("a reviewer name is required for sign-off")
    if v["status"] != "qa_passed":
        raise FlowError(f"video {video_id} is {v['status']}; only qa_passed videos can be approved")
    last = qa.latest(con, video_id)
    if not last or not last["passed"]:
        raise FlowError(f"latest QA run for video {video_id} did not pass")
    if not v["render_path"]:
        raise FlowError("no render attached")
    con.execute("UPDATE videos SET status='approved', qa_signed_by=?, qa_signed_at=datetime('now'), approved_sha=?,"
                " updated_at=datetime('now') WHERE id=?", (reviewer, fingerprint(v), video_id))
    log(con, "approved", f"signed by {reviewer}", v["channel_id"], video_id)
    con.commit()


def reject(con: sqlite3.Connection, video_id: int, reason: str) -> None:
    v = _video(con, video_id)
    if v["status"] == "published":
        raise FlowError("already uploaded; remove or edit it in Studio")
    con.execute("UPDATE videos SET status='rejected', publish_at=NULL, updated_at=datetime('now') WHERE id=?", (video_id,))
    log(con, "rejected", reason, v["channel_id"], video_id)
    con.commit()


def link_narration(con: sqlite3.Connection, video_id: int, render: Path | str) -> bool:
    """Record the narration of a render (sidecar <render>.narration.json) as an asset of the video."""
    import json
    side = (ROOT / _rel(render)).with_suffix(".narration.json")
    if not side.exists():
        return False
    p = json.loads(side.read_text(encoding="utf-8"))
    v = _video(con, video_id)
    if p.get("kind") == "ai_voice":
        lic = (f"AI-generated narration ({p.get('model') or p['provider']}); stock voice, no cloned person; "
               "commercial use per the provider's terms")
        path = p.get("cache") or f"ai-voice:{video_id}"
    else:
        lic, path = "Original recording made for this network", f"recordings/{p.get('file')}"
    aid = register_asset(con, path, "voice", p["source"], lic, channel_id=v["channel_id"],
                         notes=f"timing: {p.get('timing_source', 'n/a')}; {p.get('characters', '?')} characters")
    con.execute("INSERT OR IGNORE INTO video_assets(video_id, asset_id) VALUES (?, ?)", (video_id, aid))
    con.commit()
    return True


def register_asset(con: sqlite3.Connection, path: str, kind: str, source: str, license: str, *,
                   channel_id: str | None = None, url: str | None = None, attribution: str | None = None,
                   content_id_claim: bool = False, notes: str | None = None) -> int:
    if not license.strip():
        raise FlowError("license is required (rule: never use assets without a recorded licence)")
    con.execute(
        """INSERT INTO assets(channel_id, kind, path, source, url, license, attribution, content_id_claim, notes)
           VALUES (?,?,?,?,?,?,?,?,?)
           ON CONFLICT(path) DO UPDATE SET channel_id=excluded.channel_id, kind=excluded.kind, source=excluded.source,
           url=excluded.url, license=excluded.license, attribution=excluded.attribution,
           content_id_claim=excluded.content_id_claim, notes=excluded.notes""",
        (channel_id, kind, path, source, url, license, attribution, int(content_id_claim), notes))
    con.commit()
    return con.execute("SELECT id FROM assets WHERE path=?", (path,)).fetchone()["id"]
