"""Upload scheduled Shorts through the official YouTube Data API v3 (dry run by default).

Safety rails (doc 05, D-06):
* only `scheduled` videos with a human sign-off and a passing latest QA run;
* the script and render must be byte-identical to what was signed off (approved_sha);
* every upload is `private` with `publishAt` (YouTube makes it public at that time);
* `containsSyntheticMedia`, `selfDeclaredMadeForKids=false` and
  `paidProductPlacementDetails.hasPaidProductPlacement` are always sent explicitly;
* a daily cap below the project's default of 100 `videos.insert` calls;
* nothing is sent unless `live=True` (CLI: --live). A dry run records the exact request.
"""
from __future__ import annotations

import json
import re
import mimetypes
import sqlite3
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from typing import Callable
from zoneinfo import ZoneInfo

from core.channels.channel_config import ROOT, load
from core.db import log
from core.pipeline import qa
from core.pipeline.flow import fingerprint
from core.pipeline.schedule import network
from core.pipeline.scripts import parse
from core.youtube import auth

API = "https://www.googleapis.com/youtube/v3"
UPLOAD = "https://www.googleapis.com/upload/youtube/v3"
PARTS = "snippet,status,paidProductPlacementDetails"

# Official YouTube category ids (videoCategories.list, region US).
CATEGORY = {"ch01-space": "28", "ch02-engineering": "28", "ch03-business": "27", "ch04-futuretech": "28",
            "ch05-history": "27", "ch06-food": "26", "ch07-maps": "27", "ch08-words": "27",
            "ch09-horror": "24", "ch10-psychology": "27"}
FICTION_NOTE = "This is an original work of fiction. Any resemblance to real people or events is coincidental."
# How the Short was made, in every description (doc 02 §1.2 action: explain the editorial process; the
# YPP review reads channels as a whole, and "the creator's original insight" is what separates a channel
# from mass-produced content). Honest: the voice is synthetic, the visuals are drawn, the research is sourced.
PROCESS_NOTE = {
    False: "{name}: original script researched from the sources below; every visual is drawn and animated for this "
           "channel. Narrated with a synthetic voice.",
    True: "{name}: an original story written and animated for this channel. Narrated with a synthetic voice.",
}


# Owner rule (2026-12-16): no links anywhere in the published metadata. Links in a Short's description
# get the upload held or restricted, so sources are cited by name only ("Wikipedia: Mars Climate Orbiter").
PUBLISHERS = {
    "wikipedia.org": "Wikipedia", "nasa.gov": "NASA", "science.nasa.gov": "NASA Science", "nist.gov": "NIST",
    "merriam-webster.com": "Merriam-Webster", "britannica.com": "Encyclopaedia Britannica", "etymonline.com": "Online Etymology Dictionary",
    "noaa.gov": "NOAA", "esa.int": "European Space Agency", "nih.gov": "US National Institutes of Health",
    "ncbi.nlm.nih.gov": "PubMed Central", "si.edu": "Smithsonian", "loc.gov": "Library of Congress", "archives.gov": "US National Archives",
    "bbc.co.uk": "BBC", "bbc.com": "BBC", "nature.com": "Nature", "science.org": "Science", "sec.gov": "US SEC",
    "usda.gov": "USDA", "fda.gov": "US FDA", "cdc.gov": "CDC", "who.int": "World Health Organization", "un.org": "United Nations",
    "nationalgeographic.com": "National Geographic", "history.com": "History.com", "oed.com": "Oxford English Dictionary",
}
URL_RE = re.compile(r"(?i)\b(?:https?://|www\.)[^\s)\]]+")
DOMAIN_RE = re.compile(r"(?i)\b(?:[a-z0-9-]+\.)+(?:com|org|net|gov|edu|int|io|co|uk|de|fr|info|ly|gl|be|me|tv|us|ca|au|app|dev|ai)\b(?:/\S*)?")
GENERIC_SEGMENTS = {"facts", "index", "overview", "about", "home", "main", "en", "wiki", "mission", "dictionary"}


def has_link(text: str) -> bool:
    return bool(URL_RE.search(text or "") or DOMAIN_RE.search(text or ""))


def strip_links(text: str) -> str:
    text = URL_RE.sub("", text or "")
    text = DOMAIN_RE.sub(lambda m: m.group(0).split(".")[0].capitalize() if "/" not in m.group(0) else "", text)
    return re.sub(r"[ \t]{2,}", " ", re.sub(r"\(\s*\)", "", text)).strip()


def reference(url: str) -> str:
    """A source as a written reference, never a link: 'Publisher: Page title'."""
    u = urllib.parse.urlparse(str(url).strip())
    host = (u.hostname or "").lower().removeprefix("www.").removeprefix("en.").removeprefix("m.")
    pub = PUBLISHERS.get(host) or next((v for k, v in PUBLISHERS.items() if host.endswith("." + k)), None)
    if not pub:
        parts = [x for x in host.split(".") if x]
        core = parts[-3] if len(parts) >= 3 and parts[-2] in {"co", "com", "org", "gov", "ac"} else (parts[-2] if len(parts) >= 2 else host)
        pub = core.replace("-", " ").title()
    segs = [urllib.parse.unquote(x) for x in u.path.split("/") if x]
    segs = [x for x in segs if x.lower() not in GENERIC_SEGMENTS and not re.fullmatch(r"\d{1,4}", x)]
    title = segs[-1] if segs else ""
    title = re.sub(r"\.(html?|php|aspx?)$", "", title)
    title = re.sub(r"[_-]+", " ", title).strip()
    if title and title.islower():
        title = title[:1].upper() + title[1:]
    out = f"{pub}: {title}" if title else pub
    return strip_links(out)


class PublishError(RuntimeError):
    pass


# --- request building (pure; tested) -------------------------------------------------

def description(v: sqlite3.Row, s, cfg: dict, assets: list[sqlite3.Row]) -> str:
    parts = [strip_links(str(s.meta.get("description") or "").strip() or s.meta.get("unique_insight", ""))]
    series = s.meta.get("series") or {}
    if series:
        of = f" of {series['of']}" if series.get("of") else ""
        parts.append(f"{series['name']}, Part {series['episode']}{of}.")
    if s.meta.get("fiction") is True:
        parts.append(FICTION_NOTE)
    name = cfg.get("working_name") or cfg.get("id", "")
    parts.append(PROCESS_NOTE[s.meta.get("fiction") is True].format(name=name))
    if s.meta.get("sources"):
        refs = list(dict.fromkeys(reference(u) for u in s.meta["sources"]))
        parts.append("Sources:\n" + "\n".join(f"- {r}" for r in refs if r))
    credits = [a["attribution"] for a in assets if (a["attribution"] or "").strip()]
    if credits:
        parts.append("Credits:\n" + "\n".join(f"- {strip_links(c)}" for c in credits))
    text = "\n\n".join(p for p in parts if p)
    if has_link(text):
        raise PublishError("the description still holds a link (owner rule: no links in descriptions)")
    return text[:5000]


def request_body(v: sqlite3.Row, s, cfg: dict, assets: list[sqlite3.Row], *, immediate: bool = False) -> dict:
    """With `immediate` (owner instruction, production.publish_now_until) the Short goes public at upload;
    otherwise it is private with a publishAt time."""
    m = s.meta
    if not isinstance(m.get("synthetic_media"), bool) or not isinstance(m.get("paid_product_placement"), bool):
        raise PublishError("synthetic_media and paid_product_placement must be declared true/false")
    if not v["publish_at"]:
        raise PublishError("no publish_at")
    status = ({"privacyStatus": "public"} if immediate else
              {"privacyStatus": "private",            # required for publishAt; never left blank (blank = public)
               "publishAt": v["publish_at"]})
    return {
        "snippet": {
            "title": v["title"][:100],
            "description": description(v, s, cfg, assets),
            "tags": [str(t) for t in (m.get("tags") or [])],
            "categoryId": CATEGORY.get(v["channel_id"], "27"),
            "defaultLanguage": "en",
            "defaultAudioLanguage": "en",
        },
        "status": {
            **status,
            "selfDeclaredMadeForKids": False,
            "containsSyntheticMedia": m["synthetic_media"],
            "embeddable": True,
            "license": "youtube",
        },
        "paidProductPlacementDetails": {"hasPaidProductPlacement": m["paid_product_placement"]},
    }


# --- HTTP (injectable for tests) -------------------------------------------------------

Http = Callable[[str, str, dict, bytes | None], tuple[int, dict, bytes]]


def http(method: str, url: str, headers: dict, data: bytes | None) -> tuple[int, dict, bytes]:
    req = urllib.request.Request(url, data=data, method=method, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            return r.status, dict(r.headers), r.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read()


def _json(status: int, body: bytes, what: str) -> dict:
    if status >= 300:
        raise PublishError(f"{what}: HTTP {status}: {body[:400].decode(errors='replace')}")
    return json.loads(body or b"{}")


def upload_video(token: str, body: dict, path, send: Http = http) -> dict:
    data = path.read_bytes()
    ctype = mimetypes.guess_type(path.name)[0] or "video/mp4"
    url = f"{UPLOAD}/videos?" + urllib.parse.urlencode({"uploadType": "resumable", "part": PARTS})
    st, hdrs, raw = send("POST", url, {"Authorization": f"Bearer {token}", "Content-Type": "application/json; charset=UTF-8",
                                       "X-Upload-Content-Length": str(len(data)), "X-Upload-Content-Type": ctype},
                         json.dumps(body).encode())
    if st >= 300:
        _json(st, raw, "start resumable upload")
    location = {k.lower(): v for k, v in hdrs.items()}.get("location")
    if not location:
        raise PublishError("no upload session URL returned")
    st, _, raw = send("PUT", location, {"Authorization": f"Bearer {token}", "Content-Type": ctype}, data)
    return _json(st, raw, "upload")


def set_thumbnail(token: str, video_id: str, path, send: Http = http) -> dict:
    ctype = mimetypes.guess_type(path.name)[0] or "image/jpeg"
    url = f"{UPLOAD}/thumbnails/set?" + urllib.parse.urlencode({"videoId": video_id})
    st, _, raw = send("POST", url, {"Authorization": f"Bearer {token}", "Content-Type": ctype}, path.read_bytes())
    return _json(st, raw, "thumbnails.set")


def ensure_playlist(con, token: str, channel_id: str, series: str, send: Http = http) -> str:
    row = con.execute("SELECT playlist_id FROM playlists WHERE channel_id=? AND series_name=?", (channel_id, series)).fetchone()
    if row:
        return row["playlist_id"]
    body = {"snippet": {"title": series[:150], "defaultLanguage": "en"}, "status": {"privacyStatus": "public"}}
    st, _, raw = send("POST", f"{API}/playlists?part=snippet,status",
                      {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}, json.dumps(body).encode())
    pid = _json(st, raw, "playlists.insert")["id"]
    con.execute("INSERT INTO playlists(channel_id, series_name, playlist_id) VALUES (?,?,?)", (channel_id, series, pid))
    return pid


def add_to_playlist(token: str, playlist_id: str, video_id: str, position: int | None, send: Http = http) -> None:
    snip = {"playlistId": playlist_id, "resourceId": {"kind": "youtube#video", "videoId": video_id}}
    if position is not None:
        snip["position"] = position
    st, _, raw = send("POST", f"{API}/playlistItems?part=snippet",
                      {"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
                      json.dumps({"snippet": snip}).encode())
    _json(st, raw, "playlistItems.insert")


# --- orchestration ---------------------------------------------------------------------

def uploads_today(con: sqlite3.Connection, now: datetime) -> int:
    """Live uploads since midnight Pacific (when the API quota resets)."""
    pt = ZoneInfo("America/Los_Angeles")
    start = now.astimezone(pt).replace(hour=0, minute=0, second=0, microsecond=0).astimezone(timezone.utc)
    return con.execute("SELECT COUNT(*) AS n FROM uploads WHERE mode='live' AND ok=1 AND created_at>=?",
                       (start.strftime("%Y-%m-%d %H:%M:%S"),)).fetchone()["n"]


def preflight(con: sqlite3.Connection, v: sqlite3.Row, now: datetime, lead_min: int, *, immediate: bool = False) -> list[str]:
    problems = []
    if v["status"] != "scheduled":
        problems.append(f"status is {v['status']}")
    if not v["qa_signed_by"]:
        problems.append("no human sign-off")
    last = qa.latest(con, v["id"])
    if not last or not last["passed"]:
        problems.append("latest QA run did not pass")
    if not v["render_path"] or not (ROOT / v["render_path"]).exists():
        problems.append("render file missing")
    elif v["approved_sha"] != fingerprint(v):
        problems.append("script or render changed after sign-off: re-run QA and approve again")
    if v["publish_at"]:
        at = datetime.strptime(v["publish_at"], "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)
        if not immediate and at < now + timedelta(minutes=lead_min):
            problems.append(f"publish_at {v['publish_at']} is less than {lead_min} min away: reschedule")
    else:
        problems.append("no publish_at")
    return problems


def due(con: sqlite3.Connection, now: datetime, horizon_hours: int = 48, channel: str | None = None) -> list[sqlite3.Row]:
    until = (now + timedelta(hours=horizon_hours)).strftime("%Y-%m-%dT%H:%M:%SZ")
    q = "SELECT * FROM videos WHERE status='scheduled' AND youtube_id IS NULL AND publish_at<=?"
    args: list = [until]
    if channel:
        q += " AND channel_id=?"
        args.append(channel)
    return con.execute(q + " ORDER BY publish_at", args).fetchall()


def publish(con: sqlite3.Connection, *, live: bool = False, now: datetime | None = None, horizon_hours: int = 48,
            channel: str | None = None, send: Http = http, token_for: Callable[[str], str] = auth.access_token,
            immediate: bool = False) -> list[dict]:
    now = now or datetime.now(timezone.utc)
    cfg_pub = network().get("publishing", {})
    cap, lead = cfg_pub.get("max_uploads_per_day", 40), cfg_pub.get("min_lead_minutes", 60)
    results = []
    for v in due(con, now, horizon_hours, channel):
        res = {"video_id": v["id"], "channel": v["channel_id"], "title": v["title"], "publish_at": v["publish_at"],
               "mode": "live" if live else "dry_run"}
        problems = preflight(con, v, now, lead, immediate=immediate)
        if live and uploads_today(con, now) >= cap:
            problems.append(f"daily cap of {cap} uploads reached")
        s = parse(ROOT / v["script_path"])
        cfg = load(ROOT / "channels" / v["channel_id"])
        assets = [a for a in con.execute("SELECT * FROM assets") if a["path"] in (s.meta.get("assets") or [])]
        try:
            body = request_body(v, s, cfg, assets, immediate=immediate)
        except PublishError as e:
            problems.append(str(e))
            body = {}
        if problems:
            res.update(ok=False, problems=problems)
            log(con, "upload_blocked", "; ".join(problems), v["channel_id"], v["id"])
            results.append(res)
            continue
        if not live:
            con.execute("INSERT INTO uploads(video_id, mode, request, ok) VALUES (?,?,?,1)",
                        (v["id"], "dry_run", json.dumps(body)))
            res.update(ok=True, request=body)
            results.append(res)
            continue
        try:
            token = token_for(v["channel_id"])
            out = upload_video(token, body, ROOT / v["render_path"], send)
            yid = out["id"]
            con.execute("UPDATE videos SET status='published', youtube_id=?, updated_at=datetime('now') WHERE id=?", (yid, v["id"]))
            con.execute("INSERT INTO uploads(video_id, mode, request, response, ok) VALUES (?,?,?,?,1)",
                        (v["id"], "live", json.dumps(body), json.dumps(out)))
            log(con, "uploaded", f"{yid} public {'now' if immediate else 'at ' + v['publish_at']}", v["channel_id"], v["id"])
            extras = []
            if v["thumbnail_path"] and (ROOT / v["thumbnail_path"]).exists():
                try:
                    set_thumbnail(token, yid, ROOT / v["thumbnail_path"], send)
                except PublishError as e:
                    extras.append(f"thumbnail: {e}")
            if v["series_name"]:
                try:
                    pid = ensure_playlist(con, token, v["channel_id"], v["series_name"], send)
                    add_to_playlist(token, pid, yid, (v["series_episode"] or 1) - 1, send)
                except PublishError as e:
                    extras.append(f"playlist: {e}")
            got = (out.get("status") or {}).get("privacyStatus")
            if immediate and got and got != "public":
                # YouTube locks API uploads private when the Cloud project has not passed its audit
                extras.append(f"YouTube kept it {got}: check Studio (API project audit?)")
                log(con, "upload_not_public", got, v["channel_id"], v["id"])
            res.update(ok=True, youtube_id=yid, warnings=extras)
        except (PublishError, auth.AuthError, OSError) as e:
            con.execute("INSERT INTO uploads(video_id, mode, request, response, ok) VALUES (?,?,?,?,0)",
                        (v["id"], "live", json.dumps(body), str(e)[:2000]))
            log(con, "upload_failed", str(e)[:500], v["channel_id"], v["id"])
            res.update(ok=False, problems=[str(e)])
        con.commit()
        results.append(res)
    con.commit()
    return results
