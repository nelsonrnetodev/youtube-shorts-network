"""Turn approved videos into publish times.

Slots come from network/network.yaml: each channel has a daily Short time (ET) and a
weekday for new Series episodes. The channel's tier sets how many Shorts per day
(1/2/3) and Series episodes per week (1/2/3). Times are stored in UTC.

Rules:
* only `approved` videos are scheduled (human sign-off already happened);
* Series episodes go out in episode order, on series days, one per series day;
* episode N is never scheduled before episode N-1 of the same series;
* a slot already taken (scheduled or published) is never reused.
"""
from __future__ import annotations

import sqlite3
from dataclasses import dataclass
from datetime import date, datetime, time, timedelta, timezone
from zoneinfo import ZoneInfo

import yaml

from core.channels.channel_config import ROOT
from core.db import log

NETWORK = ROOT / "network" / "network.yaml"
WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]


def network() -> dict:
    return yaml.safe_load(NETWORK.read_text(encoding="utf-8"))


def launch_date(channel_id: str, net: dict | None = None) -> date | None:
    """The day a channel's wave launches (network.yaml launch.wave_*); no upload is scheduled before it."""
    net = net or network()
    for key, wave in (net.get("launch") or {}).items():
        if key.startswith("wave_") and channel_id in wave.get("channels", []):
            return date.fromisoformat(str(wave["date"]))
    return None


@dataclass(frozen=True)
class Slot:
    at_utc: datetime
    series: bool          # reserved for a Series episode

    @property
    def iso(self) -> str:
        return self.at_utc.strftime("%Y-%m-%dT%H:%M:%SZ")


def series_weekdays(first: str, per_week: int) -> list[int]:
    """Spread N series days across the week starting at the channel's series day."""
    start = WEEKDAYS.index(first)
    step = 7 / max(per_week, 1)
    return sorted({(start + round(i * step)) % 7 for i in range(max(per_week, 1))})


def day_slots(channel_id: str, tier: str, day: date, net: dict | None = None) -> list[Slot]:
    net = net or network()
    if tier == "paused":
        return []
    tz = ZoneInfo(net["timezone"])
    cfg = net["publish_slots"][channel_id]
    cad = net["cadence_tiers"][tier]
    hh, mm = (int(x) for x in cfg["short"].split(":"))
    first = datetime.combine(day, time(hh, mm), tzinfo=tz)
    gap = timedelta(hours=net["publish_slots"].get("next_short_offset_hours", 6))
    is_series_day = day.weekday() in series_weekdays(cfg["series_day"], cad["series_episodes_per_week"])
    out = []
    for i in range(cad["shorts_per_day"]):
        local = first + gap * i
        if local.date() != day:          # never spill into the next day
            break
        out.append(Slot(local.astimezone(timezone.utc), series=is_series_day and i == 0))
    return out


def _taken(con: sqlite3.Connection, channel_id: str) -> set[str]:
    return {r["publish_at"] for r in con.execute(
        "SELECT publish_at FROM videos WHERE channel_id=? AND status IN ('scheduled','published') AND publish_at IS NOT NULL",
        (channel_id,))}


def _last_episode(con: sqlite3.Connection, channel_id: str, series: str) -> tuple[int, str | None]:
    r = con.execute("SELECT series_episode, publish_at FROM videos WHERE channel_id=? AND series_name=? AND status IN"
                    " ('scheduled','published') ORDER BY series_episode DESC LIMIT 1", (channel_id, series)).fetchone()
    return (r["series_episode"] or 0, r["publish_at"]) if r else (0, None)


def plan(con: sqlite3.Connection, channel_id: str, start: date, days: int = 14, *, now: datetime | None = None,
         apply: bool = False, net: dict | None = None, before_launch: bool = False) -> list[tuple[int, str, str]]:
    """Assign approved videos to free slots. Returns [(video_id, title, publish_at_utc)].

    With apply=False (default) nothing is written: it is a preview. Days before the channel's
    launch date are skipped unless before_launch=True (an explicit owner decision).
    """
    net = net or network()
    first = launch_date(channel_id, net)
    if first and not before_launch and start < first:
        days -= (first - start).days
        start = first
    now = now or datetime.now(timezone.utc)
    lead = timedelta(minutes=net.get("publishing", {}).get("min_lead_minutes", 60))
    ch = con.execute("SELECT tier FROM channels WHERE id=?", (channel_id,)).fetchone()
    if not ch:
        raise KeyError(channel_id)
    taken = _taken(con, channel_id)
    approved = con.execute("SELECT * FROM videos WHERE channel_id=? AND status='approved' ORDER BY id", (channel_id,)).fetchall()
    singles = [v for v in approved if not v["series_name"]]
    episodes = sorted((v for v in approved if v["series_name"]), key=lambda v: (v["series_name"], v["series_episode"] or 0))
    next_ep = {}
    for v in episodes:
        next_ep.setdefault(v["series_name"], _last_episode(con, channel_id, v["series_name"]))

    out: list[tuple[int, str, str]] = []
    for d in range(days):
        for slot in day_slots(channel_id, ch["tier"], start + timedelta(days=d), net):
            if slot.iso in taken or slot.at_utc < now + lead:
                continue
            pick = None
            if slot.series:
                for v in episodes:
                    last_n, last_at = next_ep[v["series_name"]]
                    if (v["series_episode"] or 0) == last_n + 1 and (last_at is None or last_at < slot.iso):
                        pick = v
                        next_ep[v["series_name"]] = (last_n + 1, slot.iso)
                        episodes.remove(v)
                        break
            if pick is None and singles:
                pick = singles.pop(0)
            if pick is None:
                continue
            taken.add(slot.iso)
            out.append((pick["id"], pick["title"], slot.iso))
    if apply:
        for vid, _title, at in out:
            con.execute("UPDATE videos SET status='scheduled', publish_at=?, updated_at=datetime('now') WHERE id=?", (at, vid))
            log(con, "scheduled", at, channel_id, vid)
        con.commit()
    return out


def unschedule(con: sqlite3.Connection, video_id: int) -> None:
    """Back to `approved` (only before upload)."""
    con.execute("UPDATE videos SET status='approved', publish_at=NULL, updated_at=datetime('now')"
                " WHERE id=? AND status='scheduled' AND youtube_id IS NULL", (video_id,))
    con.commit()
