#!/usr/bin/env python3
"""Count the hashtags that the most-viewed recent Shorts in each niche actually use.

Read-only research with the OFFICIAL YouTube Data API v3 (same auth as verify_channels.py).
For every channel it runs the niche queries in research/discovery_queries.yaml, keeps the
Shorts (<= 3 min) and counts the #hashtags found in their title and description.

What the numbers mean (observed, at the time of the call):
- videos:   how many of the sampled Shorts carry the hashtag
- channels: how many DIFFERENT channels use it (one channel tagging all its videos counts once,
            so this is the better signal of a niche convention)
- views:    summed public view count of those Shorts (popularity of the sample, not of the tag)

It is a sample of search results, not a census of YouTube: it shows conventions, never the
reach of a hashtag. YouTube publishes no hashtag volume through the API.

Usage:
    python core/research/hashtag_usage.py [--channel ch08-words] [--days 90] [--per-query 50]
Output:
    research/verified/hashtags_<YYYY-MM-DD>.json and .md
Quota: 100 units per query + 1 per 50 videos (default file: 20 queries = ~2,020 units).
"""
from __future__ import annotations

import argparse
import collections
import datetime as dt
import json
import os
import re
import sys
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
from discover_shorts import search_ids  # noqa: E402
from verify_channels import SHORTS_MAX_SECONDS, Client, iso8601_duration_to_seconds, preflight  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
TAG = re.compile(r"#([A-Za-z][A-Za-z0-9_]{1,49})")
GENERIC = {"shorts", "short", "youtubeshorts", "ytshorts", "viral", "fyp", "trending", "foryou",
           "foryoupage", "shortsfeed", "shortvideo", "subscribe", "explore", "viralshorts"}


def hashtags(text: str) -> set[str]:
    return {m.lower() for m in TAG.findall(text or "")}


def sample(api: Client, queries: list[str], after: str, n: int) -> list[dict]:
    ids: list[str] = []
    for q in queries:
        for i in search_ids(api, q, after, n):
            if i not in ids:
                ids.append(i)
    rows = []
    for i in range(0, len(ids), 50):
        res = api.get("videos", part="snippet,contentDetails,statistics", id=",".join(ids[i:i + 50]))
        for v in res.get("items", []):
            if iso8601_duration_to_seconds(v["contentDetails"].get("duration", "")) > SHORTS_MAX_SECONDS:
                continue
            sn = v["snippet"]
            rows.append({"id": v["id"], "channel_id": sn["channelId"],
                         "views": int(v.get("statistics", {}).get("viewCount", 0)),
                         "tags": sorted(hashtags(sn.get("title", "")) | hashtags(sn.get("description", "")))})
    return rows


def tally(rows: list[dict]) -> list[dict]:
    vids, chans, views = collections.Counter(), collections.defaultdict(set), collections.Counter()
    for r in rows:
        for t in r["tags"]:
            vids[t] += 1
            chans[t].add(r["channel_id"])
            views[t] += r["views"]
    out = [{"tag": t, "videos": vids[t], "channels": len(chans[t]), "views": views[t],
            "generic": t in GENERIC} for t in vids]
    return sorted(out, key=lambda x: (-x["channels"], -x["videos"], -x["views"]))


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--channel")
    ap.add_argument("--days", type=int, default=90)
    ap.add_argument("--per-query", type=int, default=50)
    ap.add_argument("--proxy-key", action="store_true")
    a = ap.parse_args()
    key = os.environ.get("YOUTUBE_API_KEY")
    if not key and not a.proxy_key:
        print("No API key. Set YOUTUBE_API_KEY or use --proxy-key.", file=sys.stderr)
        return 2
    api = Client(None if a.proxy_key else key)
    if not preflight(api):
        return 1
    cfg = yaml.safe_load((ROOT / "research/discovery_queries.yaml").read_text())
    today = dt.date.today().isoformat()
    after = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=a.days)).strftime("%Y-%m-%dT%H:%M:%SZ")
    result = {"date": today, "window_days": a.days, "source": "YouTube Data API v3 search.list + videos.list",
              "label": "observed (sample of top search results; not hashtag reach)", "channels": {}}
    for ch, queries in cfg["channels"].items():
        if a.channel and ch != a.channel:
            continue
        rows = sample(api, queries, after, a.per_query)
        tagged = sum(bool(r["tags"]) for r in rows)
        result["channels"][ch] = {"queries": queries, "shorts": len(rows),
                                  "distinct_channels": len({r["channel_id"] for r in rows}),
                                  "shorts_with_hashtags": tagged, "hashtags": tally(rows)[:40]}
        print(f"{ch}: {len(rows)} Shorts, {tagged} with hashtags", file=sys.stderr)
    dest = ROOT / "research/verified"
    dest.mkdir(parents=True, exist_ok=True)
    (dest / f"hashtags_{today}.json").write_text(json.dumps(result, indent=2))
    md = [f"# Hashtags used by top recent Shorts per niche ({today})\n",
          f"Observed: {result['source']}, last {a.days} days, ordered by views. "
          "Sample of search results, not hashtag reach. `channels` = distinct channels using the tag.\n"]
    for ch, d in result["channels"].items():
        md += [f"## {ch}\n", f"{d['shorts']} Shorts from {d['distinct_channels']} channels; "
               f"{d['shorts_with_hashtags']} carry at least one hashtag. Queries: {', '.join(d['queries'])}\n",
               "| hashtag | channels | videos | summed views | generic |", "|---|---|---|---|---|"]
        md += [f"| #{h['tag']} | {h['channels']} | {h['videos']} | {h['views']:,} | {'yes' if h['generic'] else ''} |"
               for h in d["hashtags"][:20]]
        md.append("")
    (dest / f"hashtags_{today}.md").write_text("\n".join(md))
    return 0


if __name__ == "__main__":
    sys.exit(main())
