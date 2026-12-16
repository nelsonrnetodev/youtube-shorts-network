"""The network's unattended day (P-26, P-27): agents write, the engine renders, the gate checks,
the official API schedules. One command, run once a day at 08:30 America/Sao_Paulo.

    python -m core.cli autopilot              # plan only: nothing is spent, nothing is sent
    python -m core.cli autopilot --live       # what the daily workflow runs

Order:
 1. catch up   sync, rebuild missing renders, intake, produce, QA, automatic approval
 2. needs      free publish slots today and tomorrow per channel minus the Shorts already in hand
 3. agents     researcher -> writer -> reviewer per channel, in parallel (core/agents/run.py)
 4. produce    the new scripts are narrated, rendered, gated and approved automatically
 5. schedule   approved Shorts take the next free 11:00 / 20:00 slots (private + publishAt)
 6. publish    uploads through the YouTube Data API (only with --live and production.live_publish)
 7. report     state/reports/autopilot-YYYY-MM-DD.md
"""
from __future__ import annotations

import json
import sqlite3
from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from core.channels.channel_config import ROOT
from core.db import log, sync_channels
from core.pipeline import daily
from core.pipeline.schedule import _taken, day_slots, network

SUPPLY = ("scripted", "produced", "qa_passed", "approved")


def local_today(net: dict, now: datetime) -> date:
    return now.astimezone(ZoneInfo(net["timezone"])).date()


def needs(con: sqlite3.Connection, net: dict, now: datetime) -> dict[str, int]:
    """Per channel: free slots from now to the end of day +`agents.days_ahead` (still ahead of the
    upload lead time) minus Shorts in hand. Writing a day ahead means a slow render or a failed run
    never empties the next slot: tomorrow's Shorts are uploaded (private + publishAt) today."""
    ag = net.get("agents") or {}
    lead = timedelta(minutes=net.get("publishing", {}).get("min_lead_minutes", 20))
    # producing, gating and uploading take time: a slot must be this far ahead to be worth writing for
    work = timedelta(minutes=ag.get("min_minutes_before_slot", 75))
    today = local_today(net, now)
    days = [today + timedelta(days=k) for k in range(int(ag.get("days_ahead", 1)) + 1)]
    out = {}
    for ch in con.execute("SELECT id, tier FROM channels ORDER BY id").fetchall():
        taken = _taken(con, ch["id"])
        free = [s for d in days for s in day_slots(ch["id"], ch["tier"], d, net)
                if s.iso not in taken and s.at_utc >= now + lead + work]
        in_hand = con.execute(f"SELECT COUNT(*) FROM videos WHERE channel_id=? AND status IN ({','.join('?' * len(SUPPLY))})",
                              (ch["id"], *SUPPLY)).fetchone()[0]
        out[ch["id"]] = max(0, len(free) - in_hand)
    return out


def _catch_up(con, rep, cfg, *, dry: bool) -> None:
    daily.rebuild_renders(con, rep, dry=dry)
    daily.intake(con, rep)
    produced = daily.produce(con, rep, cfg, dry=dry)
    if not dry:
        daily.run_qa(con, rep, produced)
        daily.auto_approve(con, rep, cfg)


def run(con: sqlite3.Connection, *, live: bool = False, now: datetime | None = None, net: dict | None = None,
        transport=None, fetch=None, scheduled: bool = False) -> daily.Report:
    from core.agents import run as agents
    net = net or network()
    cfg = daily.settings(net)
    now = now or datetime.now(timezone.utc)
    today = local_today(net, now)
    dry = not live
    rep = daily.Report(f"{today.isoformat()}{'' if live else ' (plan only)'}")
    start = cfg.get("scheduled_runs_from")
    if scheduled and start and today < date.fromisoformat(str(start)):
        rep.add("Intake", f"scheduled run skipped: scheduled runs start on {start} (owner decision)")
        return rep
    if dry:
        mem = sqlite3.connect(":memory:")
        con.backup(mem)
        mem.row_factory = sqlite3.Row
        con = mem
    sync_channels(con)
    _catch_up(con, rep, cfg, dry=dry)

    want = needs(con, net, now)
    rep.add("Agents", "Shorts to write (free slots today + tomorrow, minus those in hand): " + ", ".join(f"{k} {v}" for k, v in want.items()))
    if dry:
        rep.add("Agents", "plan only: agents not called (no spend)")
    elif any(want.values()):
        balance = daily.balance_usd()
        floor = cfg["min_balance_usd"] + (net.get("agents") or {}).get("budget_per_channel_usd", 1.0) * sum(1 for v in want.values() if v)
        if balance is None or balance < floor:
            rep.add("Agents", f"not run: OpenRouter balance {balance if balance is None else round(balance, 2)} "
                              f"is below what today's run may need (${floor:.2f})")
        else:
            results = agents.run_all({k: v for k, v in want.items() if v}, con=con, today=today.isoformat(),
                                     transport=transport, fetch=fetch)
            for r in results:
                rep.add("Agents", f"{r.channel}: {len(r.scripts)} script(s) ${r.cost:.3f}"
                                  + (f" · dropped: {'; '.join(r.dropped)}" if r.dropped else "")
                                  + (f" · ERROR {r.error}" if r.error else ""))
            log(con, "agents_run", json.dumps({r.channel: {"scripts": len(r.scripts), "cost": r.cost} for r in results}))
            _catch_up(con, rep, cfg, dry=dry)

    daily.schedule_all(con, rep, {**cfg, "schedule_horizon_days": cfg.get("schedule_days_ahead", 3)}, today, apply=not dry)
    daily.publish_step(con, rep, cfg, dry=dry)
    daily.buffer_report(con, rep, net, today)
    if not dry:
        log(con, "autopilot_run", json.dumps({k: len(v) for k, v in rep.lines.items()}))
        con.commit()
    return rep


def write(rep: daily.Report) -> str:
    daily.REPORTS.mkdir(parents=True, exist_ok=True)
    p = daily.REPORTS / f"autopilot-{rep.day.split()[0]}.md"
    p.write_text(rep.markdown().replace("# Daily production run", "# Autopilot run"), encoding="utf-8")
    return p.relative_to(ROOT).as_posix()
