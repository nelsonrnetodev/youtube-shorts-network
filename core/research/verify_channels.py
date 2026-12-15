#!/usr/bin/env python3
"""Verify reference-channel numbers with the OFFICIAL YouTube Data API v3.

Third-party trackers disagree with each other; this script replaces their numbers
with observed data, as required by project rule #2 ("do not invent statistics").

Auth: a read-only API key (YouTube Data API v3 only), either
  * env var YOUTUBE_API_KEY, or
  * injected by a network proxy as the `X-goog-api-key` header (then run with --proxy-key).

Requests go to youtube.googleapis.com (the API's own host), not www.googleapis.com, so a
proxy-injected research key never touches the OAuth upload/analytics calls other projects
make on www.googleapis.com. Override with env YOUTUBE_API_BASE if needed.

Usage:
    python core/research/verify_channels.py                # all channels in research/reference_channels.yaml
    python core/research/verify_channels.py --recent 50    # analyse the 50 most recent uploads per channel

Output:
    research/verified/reference_channels_<YYYY-MM-DD>.json
    research/verified/reference_channels_<YYYY-MM-DD>.md

Quota (approx.): channels.list 1 unit + playlistItems.list 1 unit/page + videos.list 1 unit/50 ids
per channel => ~3-5 units per channel. Well below the 10,000/day default.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import statistics
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
API = os.environ.get("YOUTUBE_API_BASE", "https://youtube.googleapis.com/youtube/v3")
SHORTS_MAX_SECONDS = 180  # Shorts can be up to 3 minutes; duration alone is a proxy, not proof.


def iso8601_duration_to_seconds(value: str) -> int:
    m = re.fullmatch(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", value or "")
    if not m:
        return 0
    d, h, mi, s = (int(x) if x else 0 for x in m.groups())
    return d * 86400 + h * 3600 + mi * 60 + s


class Client:
    def __init__(self, key: str | None):
        self.key = key

    def get(self, endpoint: str, **params) -> dict:
        if self.key:
            params["key"] = self.key
        url = f"{API}/{endpoint}?{urllib.parse.urlencode(params)}"
        req = urllib.request.Request(url, headers={"Accept": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                return json.load(resp)
        except urllib.error.HTTPError as exc:
            body = exc.read().decode("utf-8", "replace")[:300]
            raise RuntimeError(f"{endpoint} HTTP {exc.code}: {body}") from exc


def analyse_channel(api: Client, handle: str, recent: int) -> dict:
    data = api.get("channels", part="snippet,statistics,contentDetails", forHandle=handle)
    items = data.get("items") or []
    if not items:
        return {"handle": handle, "resolved": False}
    ch = items[0]
    stats = ch.get("statistics", {})
    uploads = ch["contentDetails"]["relatedPlaylists"]["uploads"]

    video_ids: list[str] = []
    page = None
    while len(video_ids) < recent:
        kwargs = {"part": "contentDetails", "playlistId": uploads, "maxResults": 50}
        if page:
            kwargs["pageToken"] = page
        pl = api.get("playlistItems", **kwargs)
        video_ids += [it["contentDetails"]["videoId"] for it in pl.get("items", [])]
        page = pl.get("nextPageToken")
        if not page:
            break
    video_ids = video_ids[:recent]

    videos = []
    for i in range(0, len(video_ids), 50):
        vl = api.get("videos", part="contentDetails,statistics,snippet", id=",".join(video_ids[i : i + 50]))
        for v in vl.get("items", []):
            videos.append(
                {
                    "id": v["id"],
                    "title": v["snippet"]["title"],
                    "published": v["snippet"]["publishedAt"],
                    "seconds": iso8601_duration_to_seconds(v["contentDetails"].get("duration", "")),
                    "views": int(v.get("statistics", {}).get("viewCount", 0)),
                }
            )

    short_like = [v for v in videos if 0 < v["seconds"] <= SHORTS_MAX_SECONDS]
    long_form = [v for v in videos if v["seconds"] > SHORTS_MAX_SECONDS]
    dates = sorted(dt.datetime.fromisoformat(v["published"].replace("Z", "+00:00")) for v in videos)
    span_days = max((dates[-1] - dates[0]).days, 1) if len(dates) > 1 else None

    def med(xs):
        return int(statistics.median(xs)) if xs else None

    return {
        "handle": handle,
        "resolved": True,
        "channel_id": ch["id"],
        "title": ch["snippet"]["title"],
        "created": ch["snippet"].get("publishedAt"),
        "country": ch["snippet"].get("country"),
        "subscribers": int(stats["subscriberCount"]) if not stats.get("hiddenSubscriberCount") else None,
        "total_views_public": int(stats.get("viewCount", 0)),
        "video_count": int(stats.get("videoCount", 0)),
        "sample_size": len(videos),
        "sample_uploads_per_week": round(len(videos) / span_days * 7, 2) if span_days else None,
        "sample_share_short_like": round(len(short_like) / len(videos), 2) if videos else None,
        "median_views_short_like": med([v["views"] for v in short_like]),
        "median_views_long_form": med([v["views"] for v in long_form]),
        "median_seconds_short_like": med([v["seconds"] for v in short_like]),
        "top_recent": sorted(videos, key=lambda v: v["views"], reverse=True)[:5],
        "note": "Public view counts include co-views since 2026-11-16; duration<=180s is a Shorts proxy.",
    }


def to_markdown(rows: list[dict], date: str) -> str:
    out = [
        f"# Reference channels — verified via YouTube Data API ({date})",
        "",
        "Observed data (official API). Public view counts; duration <= 180 s used as a Shorts proxy.",
        "",
        "| Channel | Subs | Videos | Uploads/wk (sample) | % short-like | Median views short-like | Median views long-form |",
        "|---|---|---|---|---|---|---|",
    ]
    for r in rows:
        if not r.get("resolved"):
            out.append(f"| {r['handle']} | handle not found | | | | | |")
            continue
        out.append(
            f"| [{r['title']}](https://www.youtube.com/{r['handle']}) | {r['subscribers']:,} | {r['video_count']:,} | "
            f"{r['sample_uploads_per_week']} | {r['sample_share_short_like']} | {r['median_views_short_like']} | "
            f"{r['median_views_long_form']} |"
        )
    return "\n".join(out) + "\n"


def preflight(api: Client) -> bool:
    """One 1-unit call before the batch, so a missing or wrong key fails once, clearly."""
    try:
        api.get("channels", part="id", forHandle="@YouTube")
        return True
    except RuntimeError as exc:
        print(f"API check failed: {exc}\nThe key is missing, wrong, or not enabled for YouTube Data API v3.", file=sys.stderr)
        return False


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--recent", type=int, default=50)
    ap.add_argument("--proxy-key", action="store_true", help="API key is injected by the network proxy")
    args = ap.parse_args()

    key = os.environ.get("YOUTUBE_API_KEY")
    if not key and not args.proxy_key:
        print("No API key. Set YOUTUBE_API_KEY or use --proxy-key. See docs/opportunity-report.md.", file=sys.stderr)
        return 2

    cfg = yaml.safe_load((ROOT / "research" / "reference_channels.yaml").read_text(encoding="utf-8"))
    api = Client(key)
    if not preflight(api):
        return 3
    rows = []
    for c in cfg["channels"]:
        try:
            rows.append({**analyse_channel(api, c["handle"], args.recent), "niche": c["niche"]})
        except RuntimeError as exc:
            rows.append({"handle": c["handle"], "resolved": False, "error": str(exc), "niche": c["niche"]})
            print(f"[warn] {c['handle']}: {exc}", file=sys.stderr)

    date = dt.date.today().isoformat()
    outdir = ROOT / "research" / "verified"
    outdir.mkdir(parents=True, exist_ok=True)
    (outdir / f"reference_channels_{date}.json").write_text(json.dumps(rows, indent=2), encoding="utf-8")
    (outdir / f"reference_channels_{date}.md").write_text(to_markdown(rows, date), encoding="utf-8")
    print(f"Wrote {len(rows)} channels to {outdir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
