"""Import a YouTube Studio "Advanced mode" CSV export (for metrics the API does not expose).

Main use: "Viewed vs. swiped away" for Shorts (Studio only; doc 05 section 2).

Export in Studio: Analytics > Advanced mode > Content: Shorts > table by Content, add the
"Viewed (vs. swiped away)" metric, pick the period, Export > CSV ("Table data.csv").

HYPOTHESIS: Studio column titles are matched loosely (case-insensitive) because their
exact wording is not documented and may change. Check the mapping printed by the CLI on
the first real export and adjust PATTERNS if needed.
"""
from __future__ import annotations

import csv
import re
import sqlite3
from pathlib import Path

PATTERNS = {
    "youtube_id": re.compile(r"^(content|video)$", re.I),
    "viewed_vs_swiped_pct": re.compile(r"viewed.*swiped|stayed to watch", re.I),
    "engaged_views": re.compile(r"^engaged views$", re.I),
    "average_view_pct": re.compile(r"average percentage viewed", re.I),
}
VIDEO_ID = re.compile(r"^[A-Za-z0-9_-]{11}$")


def mapping(header: list[str]) -> dict[str, int]:
    out = {}
    for key, rx in PATTERNS.items():
        for i, h in enumerate(header):
            if rx.search(h.strip()):
                out[key] = i
                break
    return out


def _num(x: str) -> float | None:
    x = (x or "").strip().replace(",", "").rstrip("%")
    try:
        return float(x)
    except ValueError:
        return None


def import_csv(con: sqlite3.Connection, path: Path | str, channel_id: str, period_end: str) -> tuple[int, dict[str, int]]:
    """Store one row per video, dated at the end of the exported period (YYYY-MM-DD)."""
    with open(path, newline="", encoding="utf-8-sig") as f:
        reader = csv.reader(f)
        header = next(reader)
        m = mapping(header)
        if "youtube_id" not in m or "viewed_vs_swiped_pct" not in m:
            raise ValueError(f"could not find the Content and Viewed-vs-swiped columns in {header}")
        n = 0
        for r in reader:
            vid = r[m["youtube_id"]].strip()
            if not VIDEO_ID.match(vid):      # skips the "Total" row
                continue
            vals = {k: _num(r[i]) for k, i in m.items() if k != "youtube_id"}
            cols = list(vals)
            con.execute(
                f"INSERT INTO metrics_daily(channel_id, day, youtube_id, source, {', '.join(cols)})"
                f" VALUES (?,?,?,'studio_csv',{', '.join('?' * len(cols))})"
                f" ON CONFLICT(channel_id, day, youtube_id, source) DO UPDATE SET "
                + ", ".join(f"{c}=excluded.{c}" for c in cols),
                [channel_id, period_end, vid, *vals.values()])
            n += 1
    con.commit()
    return n, {k: header[i] for k, i in m.items()}
