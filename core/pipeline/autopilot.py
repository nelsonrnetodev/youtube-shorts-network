"""The network's unattended day (P-26, P-27): agents write, the engine renders, the gate checks,
the official API schedules. Run by the daily workflow when the agents push their drafts.

    python -m core.cli autopilot              # plan only: nothing is spent, nothing is sent
    python -m core.cli autopilot --live       # what the daily workflow runs

Order:
 1. drafts     the agents' drafts (Claude Code session, 08:30) are verified against their sources
                and become scripts (core/agents/run.py: finalize)
 2. catch up   sync, rebuild missing renders, intake, narrate (OpenRouter: narration only),
                render, QA, automatic approval
 3. needs      reported: free slots today and tomorrow minus Shorts in hand (what the agents write)
 5. schedule   approved Shorts take the next free 20:00 slot (P-38; private + publishAt)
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


def needs(con: sqlite3.Connection, net: dict, now: datetime, *, count_review: bool = True) -> dict[str, int]:
    """Per channel: free slots from now to the end of day +`agents.days_ahead` (still ahead of the
    upload lead time) minus Shorts in hand. Since P-39 `days_ahead` is 0: only today's empty 20:00
    slot counts, and a channel already scheduled for today gets nothing new."""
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
        in_hand += len(list((ROOT / "channels" / ch["id"] / "scripts" / "drafts").glob("*.json")))   # written, not yet verified
        if count_review:   # written by the OpenAI agents, waiting for Claude's review (P-30)
            in_hand += len(list((ROOT / "channels" / ch["id"] / "scripts" / "review").glob("*.json")))
        # never more than a day's cadence at once (P-38: 1 a day), so a catch-up day cannot blow the budget
        out[ch["id"]] = min(max(0, len(free) - in_hand), int(ag.get("max_new_per_channel", 2)))
    return out


def _drafts(rep, *, dry: bool, fetch=None, today: str | None = None) -> None:
    """Drafts pushed by the agents' Claude Code session become scripts once their facts are verified."""
    from core.agents import run as agents
    pending = agents.pending_drafts()
    if not pending:
        rep.add("Agents", "no new drafts from the agents")
        return
    if dry:
        rep.add("Agents", f"plan only: {len(pending)} draft(s) waiting to be verified")
        return
    for r in agents.finalize_all(fetch=fetch, today=today):
        hard = agents.blocking(r.problems)
        rep.add("Agents", f"{r.channel} {r.draft}: " + (f"script {r.script}" if r.script else "REJECTED: " + "; ".join(hard)[:300]))


def _catch_up(con, rep, cfg, *, dry: bool, limit: int | None = None, today: date | None = None) -> int:
    """Rebuild, take in, narrate + render, QA and approve. With `limit`, at most that many renders,
    so a run can go one Short at a time and upload each as soon as it is ready."""
    rebuilt = daily.rebuild_renders(con, rep, dry=dry, limit=limit) or 0
    daily.intake(con, rep)
    produced = []
    if limit is None or rebuilt < limit:
        produced = daily.produce(con, rep, cfg if limit is None else {**cfg, "daily_render_limit": limit - rebuilt}, dry=dry,
                                 today=today)
    if not dry:
        daily.run_qa(con, rep, produced)
        daily.auto_approve(con, rep, cfg)
    return rebuilt + len(produced)


def run(con: sqlite3.Connection, *, live: bool = False, now: datetime | None = None, net: dict | None = None,
        fetch=None, scheduled: bool = False, max_renders: int | None = None) -> daily.Report:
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
    _drafts(rep, dry=dry, fetch=fetch, today=today.isoformat())
    rep.rendered = _catch_up(con, rep, cfg, dry=dry, limit=max_renders, today=today)

    want = needs(con, net, now)
    ahead = int((net.get("agents") or {}).get("days_ahead", 1))
    span = "today" if ahead == 0 else f"today + {ahead} day(s)"
    rep.add("Agents", f"Shorts still to write (free slots {span}, minus those in hand): "
            + ", ".join(f"{k} {v}" for k, v in want.items()))
    now_mode = daily.publish_now(cfg, today)
    if now_mode:
        daily.schedule_now(con, rep, now, apply=not dry)
    else:
        daily.schedule_all(con, rep, cfg, today, apply=not dry)
    daily.publish_step(con, rep, cfg, dry=dry, immediate=now_mode)
    daily.buffer_report(con, rep, net, today)
    if not dry:
        log(con, "autopilot_run", json.dumps({k: len(v) for k, v in rep.lines.items()}))
        con.commit()
    return rep


def write(rep: daily.Report) -> str:
    daily.REPORTS.mkdir(parents=True, exist_ok=True)
    p = daily.REPORTS / f"autopilot-{rep.day.split()[0]}.md"
    text = rep.markdown().replace("# Daily production run", "# Autopilot run")
    if p.exists():   # one-Short-at-a-time runs add a section per step, so the day's report keeps every result
        text = p.read_text(encoding="utf-8").rstrip() + f"\n\n---\n\n## Step at {datetime.now(timezone.utc):%H:%M} UTC\n\n" + text
    p.write_text(text, encoding="utf-8")
    return p.relative_to(ROOT).as_posix()
