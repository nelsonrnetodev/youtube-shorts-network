"""Daily metrics from the YouTube Analytics API (v2), Shorts only.

Two reports per channel. Neither filters by content type: every upload of these channels is a Short, and the
API refused `creatorContentType==SHORTS` on the daily report (HTTP 400, every day until 2026-12-26):
* channel totals by day  -> metrics_daily(youtube_id='')
* each video uploaded by this pipeline in the last 90 days, by day -> metrics_daily(youtube_id=...)

Comparisons use `engagedViews` (public view counts include co-views and count from the
first frame; doc 05 section 2). "Viewed vs. swiped away" is not in the API: see studio_csv.py.
Revenue (`estimatedRevenue`) needs the monetary scope and only exists after YPP; off by default.
"""
from __future__ import annotations

import json
import os
import sqlite3
import urllib.error
import urllib.parse
import urllib.request
from datetime import date, timedelta
from typing import Callable

from core.db import log

API = os.environ.get("YT_ANALYTICS_BASE", "https://youtubeanalytics.googleapis.com") + "/v2/reports"
METRICS = ["views", "engagedViews", "estimatedMinutesWatched", "averageViewPercentage",
           "subscribersGained", "subscribersLost", "likes", "comments", "shares"]
COLUMN = {"views": "views", "engagedViews": "engaged_views", "estimatedMinutesWatched": "minutes_watched",
          "averageViewPercentage": "average_view_pct", "subscribersGained": "subscribers_gained",
          "subscribersLost": "subscribers_lost", "likes": "likes", "comments": "comments", "shares": "shares",
          "estimatedRevenue": "estimated_revenue"}

Get = Callable[[str, str], dict]


class AnalyticsError(RuntimeError):
    pass


def get(url: str, token: str) -> dict:
    req = urllib.request.Request(url, headers={"Authorization": f"Bearer {token}"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        raise AnalyticsError(f"HTTP {e.code}: {e.read()[:300].decode(errors='replace')}") from None


def report_url(start: date, end: date, metrics: list[str], filters: str = "") -> str:
    q = {"ids": "channel==MINE", "startDate": start.isoformat(), "endDate": end.isoformat(),
         "metrics": ",".join(metrics), "dimensions": "day", "sort": "day", **({"filters": filters} if filters else {})}
    return API + "?" + urllib.parse.urlencode(q)


def rows(payload: dict) -> list[dict]:
    names = [h["name"] for h in payload.get("columnHeaders", [])]
    return [dict(zip(names, r)) for r in payload.get("rows", []) or []]


def store(con: sqlite3.Connection, channel_id: str, youtube_id: str, data: list[dict]) -> int:
    n = 0
    for r in data:
        cols = {COLUMN[k]: v for k, v in r.items() if k in COLUMN}
        keys = ["channel_id", "day", "youtube_id", "source", *cols]
        vals = [channel_id, r["day"], youtube_id, "analytics_api", *cols.values()]
        upd = ", ".join(f"{c}=excluded.{c}" for c in cols)
        con.execute(f"INSERT INTO metrics_daily({', '.join(keys)}) VALUES ({', '.join('?' * len(keys))})"
                    f" ON CONFLICT(channel_id, day, youtube_id, source) DO UPDATE SET {upd}", vals)
        n += 1
    return n


def ingest_channel(con: sqlite3.Connection, channel_id: str, token: str, *, end: date | None = None, days: int = 7,
                   revenue: bool = False, fetch: Get = get) -> int:
    """Re-pull the last `days` days (Analytics data is revised for ~48-72 h)."""
    end = end or date.today() - timedelta(days=1)
    start = end - timedelta(days=days - 1)
    metrics = METRICS + (["estimatedRevenue"] if revenue else [])
    n = store(con, channel_id, "", rows(fetch(report_url(start, end, metrics), token)))
    since = (end - timedelta(days=90)).isoformat()
    vids = con.execute("SELECT youtube_id FROM videos WHERE channel_id=? AND youtube_id IS NOT NULL AND publish_at>=?",
                       (channel_id, since)).fetchall()
    for v in vids:
        url = report_url(start, end, [m for m in metrics if m != "estimatedRevenue"], f"video=={v['youtube_id']}")
        n += store(con, channel_id, v["youtube_id"], rows(fetch(url, token)))
    log(con, "metrics_ingested", f"{n} rows {start}..{end}", channel_id)
    con.commit()
    return n
