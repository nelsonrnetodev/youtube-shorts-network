"""30-day scoreboard: which of the 10 channels are winning, from real Analytics rows only.

    python -m core.cli scoreboard          -> state/reports/scoreboard.md (and a section of the dashboard)

Per channel, over the last `days` days (default 30):
  shorts        Shorts published in the window (the pipeline's own count)
  ev            engaged views (Analytics API, Shorts filter, channel rows)
  ev_per_short  engaged views per Short published: reach that does not depend on volume
  avp           average view percentage (per-video rows weighted by views; else the channel's daily mean)
  vvs           viewed vs. swiped away % (Studio CSV import only; blank when none was imported)
  subs_1k       net subscribers per 1,000 engaged views: conversion into an audience
  shares_1k     shares per 1,000 engaged views: the strongest Shorts distribution signal we can read
  pace_3m       engaged views projected to 90 days (ev x 90 / days) as % of the 3M expanded-YPP bar

Score = mean percentile rank of ev_per_short, avp, subs_1k and shares_1k (vvs added when every
channel has it). A verdict is only given when the window is complete (>= `days` days of rows) and
the channel published at least `min_shorts` Shorts; otherwise "too early". Nothing is estimated.
"""
from __future__ import annotations

import sqlite3
from datetime import date, timedelta

from core.channels.channel_config import ROOT

OUT = ROOT / "state" / "reports" / "scoreboard.md"
KEYS = ("ev_per_short", "avp", "subs_1k", "shares_1k")


def rows(con: sqlite3.Connection, today: date, days: int = 30) -> list[dict]:
    start = (today - timedelta(days=days)).isoformat()
    out = []
    for c in con.execute("SELECT id, name FROM channels ORDER BY id").fetchall():
        ch = c["id"]
        s = con.execute("SELECT COUNT(DISTINCT day) n, SUM(engaged_views) ev, SUM(subscribers_gained) sg,"
                        " SUM(COALESCE(subscribers_lost,0)) sl, SUM(shares) sh, AVG(average_view_pct) avp"
                        " FROM metrics_daily WHERE channel_id=? AND youtube_id='' AND source='analytics_api' AND day>=?",
                        (ch, start)).fetchone()
        w = con.execute("SELECT SUM(average_view_pct*views)/NULLIF(SUM(views),0) avp FROM metrics_daily WHERE channel_id=?"
                        " AND youtube_id<>'' AND source='analytics_api' AND day>=?", (ch, start)).fetchone()
        vvs = con.execute("SELECT AVG(viewed_vs_swiped_pct) v FROM metrics_daily WHERE channel_id=? AND source='studio_csv'"
                          " AND viewed_vs_swiped_pct IS NOT NULL AND day>=?", (ch, start)).fetchone()["v"]
        shorts = con.execute("SELECT COUNT(*) n FROM videos WHERE channel_id=? AND status='published' AND publish_at>=?",
                             (ch, start)).fetchone()["n"]
        ev = s["ev"]
        k = (ev / 1000) if ev else None
        out.append({"id": ch, "name": c["name"], "days": s["n"] or 0, "shorts": shorts, "ev": ev,
                    "ev_per_short": (ev / shorts) if ev is not None and shorts else None,
                    "avp": w["avp"] if w["avp"] is not None else s["avp"], "vvs": vvs,
                    "subs_1k": ((s["sg"] or 0) - (s["sl"] or 0)) / k if k else None,
                    "shares_1k": (s["sh"] or 0) / k if k else None,
                    "pace_3m": (ev * 90 / max(s["n"], 1)) / 3_000_000 * 100 if ev is not None else None})
    return out


def score(table: list[dict], *, days: int = 30, min_shorts: int = 20) -> list[dict]:
    keys = list(KEYS) + (["vvs"] if table and all(r["vvs"] is not None for r in table) else [])
    for key in keys:
        vals = sorted(r[key] for r in table if r[key] is not None)
        for r in table:
            if r[key] is not None and len(vals) > 1:
                r.setdefault("_ranks", []).append(sum(v < r[key] for v in vals) / (len(vals) - 1))
    for r in table:
        ranks = r.pop("_ranks", [])
        r["score"] = round(100 * sum(ranks) / len(ranks)) if len(ranks) == len(keys) else None
    ready = [r for r in table if r["score"] is not None and r["days"] >= days and r["shorts"] >= min_shorts]
    ready.sort(key=lambda r: -r["score"])
    n = len(ready)
    for i, r in enumerate(ready):
        r["verdict"] = "winner: double down" if i < 3 else ("rework the format" if i >= n - 3 and n > 6 else "keep")
    for r in table:
        r.setdefault("verdict", "too early" if r["days"] < days or r["shorts"] < min_shorts else "no data")
    return sorted(table, key=lambda r: (r["score"] is None, -(r["score"] or 0), r["id"]))


def _f(x, fmt="{:,.0f}"):
    return "—" if x is None else fmt.format(x)


def markdown(table: list[dict], today: date, days: int = 30) -> str:
    out = [f"# Scoreboard — last {days} days to {today.isoformat()}", "",
           "Real YouTube Analytics rows only (Shorts filter). Score = mean percentile of engaged views per Short, "
           "average view %, net subs per 1k and shares per 1k (plus viewed-vs-swiped when imported for every channel). "
           "Verdicts need a full window and at least 20 Shorts.", "",
           "| # | Channel | Shorts | Engaged views | Per Short | Avg view % | Viewed vs swiped % | Subs /1k | Shares /1k | 90-day pace to 3M | Score | Verdict |",
           "|---|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|---|"]
    for i, r in enumerate(table, 1):
        out.append(f"| {i} | {r['name']} | {r['shorts']} | {_f(r['ev'])} | {_f(r['ev_per_short'])} | {_f(r['avp'], '{:.1f}')} | "
                   f"{_f(r['vvs'], '{:.1f}')} | {_f(r['subs_1k'], '{:.2f}')} | {_f(r['shares_1k'], '{:.2f}')} | "
                   f"{_f(r['pace_3m'], '{:.1f}%')} | {_f(r['score'])} | {r['verdict']} |")
    if all(r["ev"] is None for r in table):
        out += ["", "No Analytics rows yet: the daily workflow runs `python -m core.cli metrics` after the uploads."]
    return "\n".join(out) + "\n"


def write(con: sqlite3.Connection, today: date | None = None, days: int = 30) -> str:
    today = today or date.today()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(markdown(score(rows(con, today, days), days=days), today, days), encoding="utf-8")
    return OUT.relative_to(ROOT).as_posix()
