import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "core" / "research"))

from discover_shorts import summarize  # noqa: E402
from verify_channels import API, iso8601_duration_to_seconds  # noqa: E402


def test_duration_parser():
    assert iso8601_duration_to_seconds("PT59S") == 59
    assert iso8601_duration_to_seconds("PT2M30S") == 150
    assert iso8601_duration_to_seconds("PT1H") == 3600


def test_research_uses_youtube_host():
    # keeps a proxy-injected research key away from OAuth calls on www.googleapis.com
    assert API.startswith("https://youtube.googleapis.com/")


def test_summarize_counts_series_titles():
    rows = [
        {"channel_id": "a", "views": 100, "seconds": 45, "title": "The Motel, Part 1"},
        {"channel_id": "b", "views": 300, "seconds": 75, "title": "A scary story"},
    ]
    s = summarize(rows)
    assert s["videos"] == 2 and s["distinct_channels"] == 2
    assert s["median_views"] == 200 and s["share_over_60s"] == 0.5
    assert s["share_with_part_or_ep"] == 0.5


def test_discovery_queries_cover_every_channel():
    q = yaml.safe_load((ROOT / "research" / "discovery_queries.yaml").read_text(encoding="utf-8"))
    ids = {p.name for p in (ROOT / "channels").iterdir() if (p / "config" / "channel.yaml").exists()}
    assert set(q["channels"]) == ids
    assert all(len(v) >= 1 for v in q["channels"].values())
