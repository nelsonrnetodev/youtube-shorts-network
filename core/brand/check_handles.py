#!/usr/bin/env python3
"""Check whether the proposed handles are already used by a channel (YouTube Data API v3).

An empty answer means "no channel found with that handle" — a good sign, not a guarantee:
YouTube can still reserve or refuse a handle. The final check is claiming it in Studio.

    python core/brand/check_handles.py --proxy-key      # or YOUTUBE_API_KEY=...
Writes research/verified/handles_<YYYY-MM-DD>.json and prints a table.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "core" / "research"))
from verify_channels import Client, preflight  # noqa: E402


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--proxy-key", action="store_true")
    args = ap.parse_args()
    key = os.environ.get("YOUTUBE_API_KEY")
    if not key and not args.proxy_key:
        print("No API key. Set YOUTUBE_API_KEY or use --proxy-key. See docs/research-api.md.", file=sys.stderr)
        return 2
    api = Client(key)
    if not preflight(api):
        return 3
    rows = []
    for f in sorted((ROOT / "channels").glob("*/brand/brand.yaml")):
        b = yaml.safe_load(f.read_text(encoding="utf-8"))
        for h in [b["handle"]["preferred"], *b["handle"]["fallbacks"]]:
            res = api.get("channels", part="snippet,statistics", forHandle=h)
            items = res.get("items", [])
            taken = {"title": items[0]["snippet"]["title"], "subscribers": items[0]["statistics"].get("subscriberCount")} if items else None
            rows.append({"channel": b["channel"], "handle": h, "in_use": bool(items), "by": taken})
            print(f"{b['channel']:18} {h:24} {'IN USE: ' + taken['title'] if items else 'no channel found'}")
    out = ROOT / "research" / "verified"
    out.mkdir(parents=True, exist_ok=True)
    (out / f"handles_{dt.date.today().isoformat()}.json").write_text(json.dumps(rows, indent=2), encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
