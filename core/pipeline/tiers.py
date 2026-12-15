"""Monthly tier review (network.yaml: tier_gates). Produces a RECOMMENDATION, never applies it.

Gates are relative to the network median because there is no reliable public benchmark
per niche. A channel with fewer than `min_days` of data, or missing a metric, gets
"insufficient data" for that gate instead of a guess (rule 2: never invent numbers).
"""
from __future__ import annotations

import sqlite3
import statistics
from dataclasses import dataclass, field
from datetime import date, timedelta

MIN_DAYS = 28


@dataclass
class ChannelStats:
    channel_id: str
    tier: str
    days_with_data: int
    engaged_views_30d: int | None
    engaged_views_90d: int | None
    subs_net_30d: int | None
    viewed_vs_swiped_pct: float | None       # Studio CSV only
    series_carryover_pct: float | None
    policy_incidents_30d: int

    @property
    def subs_per_1k(self) -> float | None:
        if not self.engaged_views_30d or self.subs_net_30d is None:
            return None
        return self.subs_net_30d / self.engaged_views_30d * 1000


@dataclass
class Recommendation:
    channel_id: str
    tier: str
    action: str                 # hold | promote_to_grow | promote_to_scale | reformulate | insufficient_data
    reasons: list[str] = field(default_factory=list)


def _sum(con, ch, since, col):
    r = con.execute(f"SELECT SUM({col}) AS s, COUNT(DISTINCT day) AS n FROM metrics_daily WHERE channel_id=? AND"
                    " youtube_id='' AND source='analytics_api' AND day>=?", (ch, since)).fetchone()
    return r["s"], r["n"]


def carryover(con: sqlite3.Connection, ch: str) -> float | None:
    """Median of views(ep N+1)/views(ep N) across series, using lifetime engaged views per video."""
    rows = con.execute(
        """SELECT v.series_name, v.series_episode, SUM(m.engaged_views) AS ev FROM videos v
           JOIN metrics_daily m ON m.youtube_id=v.youtube_id AND m.source='analytics_api'
           WHERE v.channel_id=? AND v.series_name IS NOT NULL GROUP BY v.id ORDER BY v.series_name, v.series_episode""",
        (ch,)).fetchall()
    ratios, prev = [], {}
    for r in rows:
        p = prev.get(r["series_name"])
        if p and p[0] == r["series_episode"] - 1 and p[1]:
            ratios.append((r["ev"] or 0) / p[1] * 100)
        prev[r["series_name"]] = (r["series_episode"], r["ev"])
    return round(statistics.median(ratios), 1) if ratios else None


def stats(con: sqlite3.Connection, today: date) -> list[ChannelStats]:
    d30, d90 = (today - timedelta(days=30)).isoformat(), (today - timedelta(days=90)).isoformat()
    out = []
    for c in con.execute("SELECT id, tier FROM channels ORDER BY id"):
        ev30, n30 = _sum(con, c["id"], d30, "engaged_views")
        ev90, _ = _sum(con, c["id"], d90, "engaged_views")
        gained, _ = _sum(con, c["id"], d30, "subscribers_gained")
        lost, _ = _sum(con, c["id"], d30, "subscribers_lost")
        vvs = con.execute("SELECT AVG(viewed_vs_swiped_pct) AS a FROM metrics_daily WHERE channel_id=? AND"
                          " source='studio_csv' AND day>=? AND viewed_vs_swiped_pct IS NOT NULL", (c["id"], d30)).fetchone()["a"]
        incidents = con.execute("SELECT COUNT(*) AS n FROM events WHERE channel_id=? AND kind='policy_incident' AND at>=?",
                                (c["id"], d30)).fetchone()["n"]
        out.append(ChannelStats(c["id"], c["tier"], n30 or 0, ev30, ev90,
                                None if gained is None else gained - (lost or 0), vvs, carryover(con, c["id"]), incidents))
    return out


def _median(values):
    vals = [v for v in values if v is not None]
    return statistics.median(vals) if len(vals) >= 3 else None


def review(con: sqlite3.Connection, today: date | None = None, history: dict[str, list[str]] | None = None) -> list[Recommendation]:
    """history: channel -> list of past review actions (for the "2 consecutive reviews" rule)."""
    today = today or date.today()
    st = stats(con, today)
    med_subs = _median(s.subs_per_1k for s in st)
    med_vvs = _median(s.viewed_vs_swiped_pct for s in st)
    med_carry = _median(s.series_carryover_pct for s in st)
    subs_sorted = sorted((s.subs_per_1k for s in st if s.subs_per_1k is not None), reverse=True)
    q1_subs = statistics.quantiles([v for v in subs_sorted], n=4)[0] if len(subs_sorted) >= 4 else None
    out = []
    for s in st:
        rec = Recommendation(s.channel_id, s.tier, "hold")
        if s.tier == "paused":
            rec.reasons.append("paused")
            out.append(rec)
            continue
        if s.days_with_data < MIN_DAYS or med_subs is None:
            rec.action = "insufficient_data"
            rec.reasons.append(f"{s.days_with_data} days of Analytics data (need {MIN_DAYS}) or fewer than 3 channels with data")
            out.append(rec)
            continue
        if s.tier == "test":
            ok = [s.subs_per_1k is not None and s.subs_per_1k >= med_subs,
                  s.viewed_vs_swiped_pct is not None and med_vvs is not None and s.viewed_vs_swiped_pct >= med_vvs,
                  s.policy_incidents_30d == 0]
            rec.reasons.append(f"subs/1k engaged {s.subs_per_1k:.2f} vs median {med_subs:.2f}" if s.subs_per_1k is not None else "subs/1k: no data")
            rec.reasons.append(f"viewed vs swiped {s.viewed_vs_swiped_pct}% vs median {med_vvs}" if s.viewed_vs_swiped_pct is not None else "viewed vs swiped: import the Studio CSV")
            rec.reasons.append(f"policy incidents (30d): {s.policy_incidents_30d}")
            if all(ok):
                rec.action = "promote_to_grow"
        elif s.tier == "grow":
            top3 = s.subs_per_1k is not None and s.subs_per_1k in subs_sorted[:3]
            carry = s.series_carryover_pct is not None and med_carry is not None and s.series_carryover_pct >= med_carry
            views = (s.engaged_views_90d or 0) >= 1_500_000
            rec.reasons += [f"top-3 subs/1k: {top3}", f"series carryover {s.series_carryover_pct} vs median {med_carry}",
                            f"engaged views 90d: {s.engaged_views_90d or 0:,} (gate 1,500,000)"]
            if top3 and carry and views:
                rec.action = "promote_to_scale"
        bottom = q1_subs is not None and s.subs_per_1k is not None and s.subs_per_1k <= q1_subs
        if bottom:
            rec.reasons.append("subs/1k in the bottom quartile")
            if (history or {}).get(s.channel_id, [])[-1:] == ["bottom_quartile"]:
                rec.action = "reformulate"
        out.append(rec)
    return out


def set_tier(con: sqlite3.Connection, channel_id: str, tier: str, reviewer: str) -> None:
    """Apply a tier change. A person decides; this only records it."""
    if tier not in ("test", "grow", "scale", "paused"):
        raise ValueError(tier)
    con.execute("UPDATE channels SET tier=?, updated_at=datetime('now') WHERE id=?", (tier, channel_id))
    con.execute("INSERT INTO events(channel_id, kind, detail) VALUES (?,?,?)", (channel_id, "tier_changed", f"{tier} by {reviewer}"))
    con.commit()
