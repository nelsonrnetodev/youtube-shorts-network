#!/usr/bin/env python3
"""Find the most-viewed recent Shorts per channel niche with the OFFICIAL YouTube Data API v3.

Read-only research for a Shorts-only network (decision D-06). The output is observed data
(public counts at the time of the call) for studying patterns: hook, story arc, length,
serialization. It is never a list of videos to copy (project rule 5).

Auth and host: same as verify_channels.py (YOUTUBE_API_KEY, or --proxy-key).

Usage:
    python core/research/discover_shorts.py                  # every channel in research/discovery_queries.yaml
    python core/research/discover_shorts.py --channel ch09-horror

Output:
    research/verified/shorts_discovery_<YYYY-MM-DD>.json
    research/verified/shorts_discovery_<YYYY-MM-DD>.md

Quota: search.list = 100 units per query; videos.list = 1 unit per 50 ids.
Default file: 20 queries = ~2,020 units (default daily quota is 10,000 per project).
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import statistics
import sys
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
from verify_channels import SHORTS_MAX_SECONDS, Client, iso8601_duration_to_seconds, preflight  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]


def search_ids(api: Client, query: str, after: str, n: int) -> list[str]:
    res = api.get(
        "search", part="id", q=query, type="video", videoDuration="short", order="viewCount",
        publishedAfter=after, relevanceLanguage="en", maxResults=min(n, 50),
    )
    return [i["id"]["videoId"] for i in res.get("items", []) if i.get("id", {}).get("videoId")]


def video_rows(api: Client, ids: list[str]) -> list[dict]:
    rows = []
    for i in range(0, len(ids), 50):
        res = api.get("videos", part="snippet,contentDetails,statistics", id=",".join(ids[i:i + 50]))
        for v in res.get("items", []):
            secs = iso8601_duration_to_seconds(v["contentDetails"].get("duration", ""))
            if secs > SHORTS_MAX_SECONDS:
                continue  # videoDuration=short is < 4 min; Shorts are <= 3 min
            st = v.get("statistics", {})
            rows.append({
                "video_id": v["id"],
                "url": f"https://www.youtube.com/shorts/{v['id']}",
                "title": v["snippet"]["title"],
                "channel": v["snippet"]["channelTitle"],
                "channel_id": v["snippet"]["channelId"],
                "published": v["snippet"]["publishedAt"][:10],
                "seconds": secs,
                "views": int(st.get("viewCount", 0)),
                "likes": int(st["likeCount"]) if "likeCount" in st else None,
                "comments": int(st["commentCount"]) if "commentCount" in st else None,
            })
    return rows


def summarize(rows: list[dict]) -> dict:
    if not rows:
        return {"videos": 0}
    secs = [r["seconds"] for r in rows]
    return {
        "videos": len(rows),
        "distinct_channels": len({r["channel_id"] for r in rows}),
        "median_views": int(statistics.median(r["views"] for r in rows)),
        "median_seconds": int(statistics.median(secs)),
        "share_over_60s": round(sum(s > 60 for s in secs) / len(secs), 2),
        "share_with_part_or_ep": round(
            sum(any(k in r["title"].lower() for k in ("part ", "pt.", "pt ", "episode", "ep.")) for r in rows) / len(rows), 2
        ),
    }


def to_markdown(result: dict, date: str) -> str:
    out = [
        f"# Shorts discovery — {date}",
        "",
        "Observed data (official API, public counts at call time; public views include co-views).",
        "For pattern study only: never copy titles, scripts or visuals (rule 5).",
        "",
    ]
    for cid, block in result.items():
        s = block["summary"]
        out += [f"## {cid}", f"Queries: {', '.join(block['queries'])}", ""]
        if not s["videos"]:
            out += ["No Shorts found.", ""]
            continue
        out += [
            f"- {s['videos']} Shorts from {s['distinct_channels']} channels · median views {s['median_views']:,} · "
            f"median length {s['median_seconds']} s · over 60 s: {s['share_over_60s']:.0%} · "
            f"serialized titles (part/episode): {s['share_with_part_or_ep']:.0%}",
            "",
            "| Views | Length | Published | Channel | Title |",
            "|---:|---:|---|---|---|",
        ]
        for r in block["top"][:15]:
            title = r["title"].replace("|", "/")
            out.append(f"| {r['views']:,} | {r['seconds']} s | {r['published']} | {r['channel']} | [{title}]({r['url']}) |")
        out.append("")
    return "\n".join(out)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--channel", help="only this channel id")
    ap.add_argument("--proxy-key", action="store_true", help="API key is injected by the network proxy")
    args = ap.parse_args()

    key = os.environ.get("YOUTUBE_API_KEY")
    if not key and not args.proxy_key:
        print("No API key. Set YOUTUBE_API_KEY or use --proxy-key.", file=sys.stderr)
        return 2
    api = Client(key)
    if not preflight(api):
        return 3

    cfg = yaml.safe_load((ROOT / "research" / "discovery_queries.yaml").read_text(encoding="utf-8"))
    after = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=cfg["window_days"])).strftime("%Y-%m-%dT%H:%M:%SZ")
    result = {}
    for cid, queries in cfg["channels"].items():
        if args.channel and cid != args.channel:
            continue
        ids: list[str] = []
        for q in queries:
            try:
                ids += [i for i in search_ids(api, q, after, cfg["per_query"]) if i not in ids]
            except RuntimeError as exc:
                print(f"[warn] {cid} '{q}': {exc}", file=sys.stderr)
        rows = sorted(video_rows(api, ids), key=lambda r: r["views"], reverse=True) if ids else []
        result[cid] = {"queries": queries, "summary": summarize(rows), "top": rows}
        print(f"{cid}: {len(rows)} Shorts")

    date = dt.date.today().isoformat()
    outdir = ROOT / "research" / "verified"
    outdir.mkdir(parents=True, exist_ok=True)
    (outdir / f"shorts_discovery_{date}.json").write_text(json.dumps(result, indent=2), encoding="utf-8")
    (outdir / f"shorts_discovery_{date}.md").write_text(to_markdown(result, date), encoding="utf-8")
    print(f"Wrote {outdir}/shorts_discovery_{date}.md")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
