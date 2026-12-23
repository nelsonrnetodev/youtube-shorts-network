"""The daily production run: one command that moves every Short as far as it can go today.

    python -m core.cli daily              # what a scheduled job runs once a day
    python -m core.cli daily --plan       # report only: no narration, no render, nothing saved

Steps (each one safe to repeat; a step that cannot run says why in the report):
 1. sync         channels, config ideas and the asset register into the database
 2. intake       new script files in channels/*/scripts/ are registered; script-level QA runs at once
 3. produce      scripts that pass script QA are narrated (AI voice) and rendered, most-needed
                 channel first, within the render limit and the narration budget; a narration
                 is never paid for if it would take the OpenRouter balance below the reserve
 4. QA           every new render goes through the full gate -> qa_passed = waiting for a human
 5. schedule     approved videos get slots (never before the channel's launch date)
 6. publish      dry run unless network.yaml production.live_publish is true (owner decision)
 7. report       state/reports/daily-YYYY-MM-DD.md: sign-offs waiting, buffer per channel,
                 how many scripts each channel still needs and the next ideas to write

Human steps stay human: writing/fact-checking scripts and `approve` after watching the render.
"""
from __future__ import annotations

import json
import os
import sqlite3
import urllib.request
from dataclasses import dataclass, field
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

from core.channels.channel_config import ROOT
from core.db import log, sync_channels
from core.pipeline import flow, qa
from core.pipeline.schedule import _taken, day_slots, launch_date, network, plan

REPORTS = ROOT / "state" / "reports"   # committed: the run history
DEFAULTS = {"daily_render_limit": 10, "daily_narration_budget_usd": 1.0, "min_balance_usd": 0.5,
            "schedule_horizon_days": 3, "publish_horizon_hours": 48, "live_publish": False,
            "fallback_price_per_char": 0.0001, "openai_narration_until": None}
OPENAI_NARRATION_PER_CHAR = 0.00003   # estimate, rounded up: speech + transcription, about 2 cents a Short
PIPELINE = ("scripted", "produced", "qa_failed", "qa_passed", "approved", "scheduled")


def settings(net: dict | None = None) -> dict:
    net = net or network()
    return {**DEFAULTS, **(net.get("production") or {})}


# --------------------------------------------------------------------------- OpenRouter money

def _get(path: str) -> dict:
    key = os.environ.get("OPENROUTER_API_KEY") or "proxy-injected"
    req = urllib.request.Request("https://openrouter.ai/api/v1" + path, headers={"Authorization": f"Bearer {key}"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read())


def balance_usd() -> float | None:
    """Remaining OpenRouter credit, or None when it cannot be read (then nothing is narrated)."""
    try:
        d = _get("/credits")["data"]
        return float(d["total_credits"]) - float(d["total_usage"])
    except Exception:  # noqa: BLE001 - offline, no key, API change: all mean "do not spend"
        return None


def price_per_char(model: str, fallback: float) -> float:
    try:
        for m in _get("/models?output_modalities=speech")["data"]:
            if m["id"] == model:
                return float(m["pricing"]["prompt"])
    except Exception:  # noqa: BLE001
        pass
    return fallback


# --------------------------------------------------------------------------- run

@dataclass
class Report:
    day: str
    lines: dict[str, list[str]] = field(default_factory=dict)
    rendered: int = 0

    def add(self, section: str, line: str) -> None:
        self.lines.setdefault(section, []).append(line)

    def markdown(self) -> str:
        out = [f"# Daily production run — {self.day}", ""]
        for sec in ("Intake", "Agents", "Produce", "QA", "Schedule", "Publish", "Waiting for you", "Today", "Write next"):
            if sec in self.lines:
                out += [f"## {sec}", "", *[f"- {x}" for x in self.lines[sec]], ""]
        return "\n".join(out)


SCRIPTS_GLOB = "channels/*/scripts/**/*.md"   # tests narrow it to the fixed pilot scripts


def intake(con: sqlite3.Connection, rep: Report) -> list[int]:
    known = {r["script_path"] for r in con.execute("SELECT script_path FROM videos")}
    new = []
    for p in sorted(ROOT.glob(SCRIPTS_GLOB)):
        rel = p.relative_to(ROOT).as_posix()
        if rel in known:
            continue
        try:
            vid = flow.add_script(con, p)
        except Exception as e:  # noqa: BLE001 - a broken script must not stop the run
            rep.add("Intake", f"{rel}: not registered: {e}")
            continue
        ok, checks = qa.run(con, vid, require_render=False)
        failed = [c.id for c in checks if c.blocking and not c.ok]
        rep.add("Intake", f"video {vid} {rel}: script QA {'passed' if ok else 'FAILED ' + ', '.join(failed)}")
        new.append(vid)
    if not new:
        rep.add("Intake", "no new script files")
    return new


def _need(con: sqlite3.Connection, channel: str) -> int:
    """How many finished Shorts a channel has banked (lower = produce first)."""
    return con.execute("SELECT COUNT(*) FROM videos WHERE channel_id=? AND status IN ('qa_passed','approved','scheduled')",
                       (channel,)).fetchone()[0]


def openai_narration(cfg: dict, today: date) -> bool:
    """P-41: until production.openai_narration_until (a local date, inclusive) a Short that OpenRouter
    has no credit for is narrated with OpenAI. It ends by itself."""
    until = cfg.get("openai_narration_until")
    return bool(until) and today <= date.fromisoformat(str(until)) and bool(os.environ.get("OPENAI_API_KEY"))


def produce(con: sqlite3.Connection, rep: Report, cfg: dict, *, dry: bool, render_fn=None, balance_fn=balance_usd,
            price_fn=price_per_char, preflight_fn=None, today: date | None = None) -> list[int]:
    from core.production import narrate
    from core.production.themes import THEMES, openai_voice
    if render_fn is None:
        from core.production.render import render as render_fn
        if preflight_fn is None:
            preflight_fn = _preflight
    todo = []
    for v in con.execute("SELECT * FROM videos WHERE status='scripted' ORDER BY id").fetchall():
        if v["channel_id"] not in THEMES:
            rep.add("Produce", f"video {v['id']}: {v['channel_id']} has no editing template yet (wave 2)")
            continue
        from core.production import motion
        from core.pipeline.scripts import parse as _p
        _design = (_p(ROOT / v["script_path"]).meta.get("design") if (ROOT / v["script_path"]).exists() else None)
        if not motion.has_design(_design or THEMES[v["channel_id"]]["template"]):
            rep.add("Produce", f"video {v['id']}: {v['channel_id']} has no OpenMotion design yet (P-24) — not rendered")
            continue
        from core.pipeline.scripts import parse as _parse
        if _parse(ROOT / v["script_path"]).meta.get("draft") is True:
            rep.add("Produce", f"video {v['id']}: draft — waiting for a fact-check (remove `draft: true` when done)")
            continue
        ok, checks = qa.run(con, v["id"], require_render=False)
        if not ok:
            rep.add("Produce", f"video {v['id']}: script QA fails ({', '.join(c.id for c in checks if c.blocking and not c.ok)})")
            continue
        todo.append(v)
    todo.sort(key=lambda v: (_need(con, v["channel_id"]), v["id"]))
    if not todo:
        rep.add("Produce", "nothing to produce")
        return []
    balance = balance_fn()
    budget, reserve, done = cfg["daily_narration_budget_usd"], cfg["min_balance_usd"], []
    spent = spent_openai = 0.0
    stand_in = openai_narration(cfg, today or datetime.now(timezone.utc).date())
    for v in todo:
        if len(done) >= cfg["daily_render_limit"]:
            rep.add("Produce", f"render limit ({cfg['daily_render_limit']}) reached; {len(todo) - len(done)} left for tomorrow")
            break
        from core.pipeline.scripts import parse
        s = parse(ROOT / v["script_path"])
        voice = THEMES[v["channel_id"]]["voice"]
        cached = narrate.cached_voice(s, [voice, openai_voice(v["channel_id"])])
        voice, openai = cached or voice, False
        cost = 0.0 if cached else len(narrate.narration_text(s)) * price_fn(voice["model"], cfg["fallback_price_per_char"])
        if cost and stand_in and (balance is None or balance - spent - cost < reserve):
            voice, openai = openai_voice(v["channel_id"]), True
            cost = len(narrate.narration_text(s)) * OPENAI_NARRATION_PER_CHAR
            if spent + spent_openai + cost > budget:
                rep.add("Produce", f"video {v['id']}: daily narration budget ${budget:.2f} reached")
                continue
        elif cost:
            if balance is None:
                rep.add("Produce", f"video {v['id']}: OpenRouter balance unreadable; not narrating")
                continue
            if balance - spent - cost < reserve:
                rep.add("Produce", f"video {v['id']} ({v['channel_id']}): waiting for credit — needs ${cost:.3f}, "
                                   f"balance ${balance - spent:.2f}, reserve ${reserve:.2f}")
                continue
            if spent + spent_openai + cost > budget:
                rep.add("Produce", f"video {v['id']}: daily narration budget ${budget:.2f} reached")
                continue
        if dry:
            rep.add("Produce", f"video {v['id']} ({v['channel_id']}): would narrate (${cost:.3f}) and render")
            continue
        if preflight_fn is not None:
            # every shot drawn from estimated timings before any narration is bought (P-31)
            bad = preflight_fn(ROOT / v["script_path"], v["channel_id"])
            if bad:
                rep.add("Produce", f"video {v['id']} ({v['channel_id']}): preflight fails, not narrated: {'; '.join(bad)[:300]}")
                log(con, "preflight_failed", "; ".join(bad)[:500], v["channel_id"], v["id"])
                continue
        try:
            out = render_fn(ROOT / v["script_path"], tts=True, voice=voice)
            flow.set_render(con, v["id"], out)
            flow.link_narration(con, v["id"], out)
        except Exception as e:  # noqa: BLE001
            rep.add("Produce", f"video {v['id']}: render failed: {str(e)[-300:]}")
            log(con, "render_failed", str(e)[-500:], v["channel_id"], v["id"])
            continue
        if openai:
            spent_openai += cost
        else:
            spent += cost
        done.append(v["id"])
        rep.add("Produce", f"video {v['id']} ({v['channel_id']}): rendered {Path(out).relative_to(ROOT)} (${cost:.3f}"
                           + (f", OpenAI voice {voice['voice']}: no OpenRouter credit)" if openai else ")"))
    return done


def _preflight(script: Path, channel: str) -> list[str]:
    """Problems the film would show on screen (blank frames, crashed shots, text cut by the frame);
    empty when it is clean or the channel has no film kit. A preflight that cannot run is a problem too."""
    from core.production.motion import film_catalog, preflight
    if not film_catalog.has_kit(channel):
        return []
    try:
        return preflight.check_script(script).problems()
    except Exception as e:  # noqa: BLE001
        return [f"preflight could not run: {str(e)[-200:]}"]


def rebuild_renders(con: sqlite3.Connection, rep: Report, *, dry: bool, render_fn=None, limit: int | None = None) -> int:
    """A new machine has no renders (they are not stored). Rebuild every render a video in
    qa_passed/approved/scheduled needs, from its cached narration take (free). A rebuilt render
    keeps its sign-off only if its inputs are unchanged (flow.fingerprint)."""
    from core.production import narrate
    from core.production.themes import THEMES, openai_voice
    from core.pipeline.scripts import parse
    rows = [v for v in con.execute("SELECT * FROM videos WHERE status IN ('qa_passed','approved','scheduled') "
                                   "AND render_path IS NOT NULL ORDER BY id")
            if not (ROOT / v["render_path"]).exists()]
    if not rows:
        return 0
    if render_fn is None:
        from core.production.render import render as render_fn
    done = 0
    for v in rows:
        if limit is not None and done >= limit:
            break
        s = parse(ROOT / v["script_path"])
        voice = narrate.cached_voice(s, [THEMES[v["channel_id"]]["voice"], openai_voice(v["channel_id"])]
                                     if v["channel_id"] in THEMES else [])
        if not voice:
            rep.add("Produce", f"video {v['id']}: render missing and its narration take is not in state/ — not rebuilt")
            continue
        if dry:
            rep.add("Produce", f"video {v['id']}: would rebuild its render from the cached take (free)")
            continue
        done += 1
        try:
            render_fn(ROOT / v["script_path"], tts=True, voice=voice)
        except Exception as e:  # noqa: BLE001
            rep.add("Produce", f"video {v['id']}: rebuild failed: {str(e)[-300:]}")
            continue
        if v["status"] in ("approved", "scheduled") and flow.fingerprint(v) != v["approved_sha"]:
            con.execute("UPDATE videos SET status='qa_passed', publish_at=NULL, qa_signed_by=NULL, approved_sha=NULL,"
                        " updated_at=datetime('now') WHERE id=?", (v["id"],))
            log(con, "signoff_voided", "rebuilt render differs from the signed-off inputs", v["channel_id"], v["id"])
            rep.add("Produce", f"video {v['id']}: rebuilt, but its inputs changed since sign-off — needs a new sign-off")
        else:
            rep.add("Produce", f"video {v['id']}: render rebuilt from the cached take (sign-off kept)")
    con.commit()
    return done


def run_qa(con: sqlite3.Connection, rep: Report, ids: list[int]) -> None:
    for vid in ids + [r["id"] for r in con.execute("SELECT id FROM videos WHERE status='produced'") if r["id"] not in ids]:
        ok, checks = qa.run(con, vid)
        rep.add("QA", f"video {vid}: {'passed — waiting for your sign-off' if ok else 'FAILED ' + ', '.join(c.id for c in checks if c.blocking and not c.ok)}")


def auto_approve(con: sqlite3.Connection, rep: Report, cfg: dict) -> list[int]:
    """P-26: no human review. A video that passed the full QA gate is approved automatically,
    and an agent-written one only if its reviewer agent passed it. The sign-off is recorded as
    automated, never as a person's."""
    if not cfg.get("auto_approve"):
        return []
    from core.agents.roles import passes
    from core.pipeline.scripts import parse
    done = []
    for v in con.execute("SELECT * FROM videos WHERE status='qa_passed' ORDER BY id").fetchall():
        path = ROOT / v["script_path"]
        if not path.exists():
            continue
        m = parse(path).meta
        if m.get("draft") is True:
            continue
        if m.get("auto"):
            review = (m.get("agents") or {}).get("review") or {}
            if not passes(review):
                rep.add("QA", f"video {v['id']}: reviewer agent did not pass it — not approved")
                continue
            who = f"automated (P-26): reviewer agent {(m.get('agents') or {}).get('models', {}).get('reviewer', '?')} + QA gate"
        else:
            who = "automated (P-26): QA gate (script written and fact-checked before P-26)"
        flow.approve(con, v["id"], reviewer=who)
        rep.add("QA", f"video {v['id']}: approved automatically — {who}")
        done.append(v["id"])
    con.commit()
    return done


def schedule_all(con: sqlite3.Connection, rep: Report, cfg: dict, today: date, *, apply: bool) -> None:
    any_ = False
    for (ch,) in con.execute("SELECT DISTINCT channel_id FROM videos WHERE status='approved'").fetchall():
        for vid, title, at in plan(con, ch, today, cfg["schedule_horizon_days"], apply=apply):
            rep.add("Schedule", f"{ch} video {vid} -> {at} {title}{'' if apply else ' (plan only)'}")
            any_ = True
    if not any_:
        rep.add("Schedule", "no approved videos to schedule")


def publish_now(cfg: dict, today: date) -> bool:
    """Owner switch production.publish_now_until (a local date): until then every approved Short is
    uploaded public at once instead of taking an 11:00 / 20:00 slot. It ends by itself."""
    until = cfg.get("publish_now_until")
    return bool(until) and today <= date.fromisoformat(str(until))


def schedule_now(con: sqlite3.Connection, rep: Report, now: datetime, *, apply: bool) -> None:
    """publish_now mode: approved Shorts are scheduled for this minute and go public at upload."""
    at = now.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    rows = con.execute("SELECT id, channel_id, title FROM videos WHERE status='approved' ORDER BY id").fetchall()
    for v in rows:
        if apply:
            con.execute("UPDATE videos SET status='scheduled', publish_at=?, updated_at=datetime('now') WHERE id=?", (at, v["id"]))
            log(con, "scheduled", f"{at} (publish now)", v["channel_id"], v["id"])
        rep.add("Schedule", f"{v['channel_id']} video {v['id']} -> public now {v['title']}{'' if apply else ' (plan only)'}")
    if not rows:
        rep.add("Schedule", "no approved videos to schedule")
    con.commit()


def publish_step(con: sqlite3.Connection, rep: Report, cfg: dict, *, dry: bool, immediate: bool = False) -> None:
    from core.youtube.publish import publish
    live = bool(cfg["live_publish"]) and not dry
    try:
        res = publish(con, live=live, horizon_hours=cfg["publish_horizon_hours"], immediate=immediate)
    except Exception as e:  # noqa: BLE001
        rep.add("Publish", f"not run: {e}")
        return
    for r in res:
        rep.add("Publish", f"{'OK' if r['ok'] else 'BLOCKED'} {r['mode']} video {r['video_id']} {r['channel']} {r['publish_at']}"
                           + (f" {r['youtube_id']}" if r.get("youtube_id") else "")
                           + (f" — {'; '.join(r.get('problems', []))}" if r.get("problems") else "")
                           + (f" — {'; '.join(r['warnings'])}" if r.get("warnings") else ""))
    if not res:
        rep.add("Publish", f"nothing due in the next {cfg['publish_horizon_hours']} h"
                           + ("" if live else " (dry-run mode; live_publish is off)"))


def buffer_report(con: sqlite3.Connection, rep: Report, net: dict, today: date) -> None:
    """Per channel: is today's slot filled? (P-39/P-40: exactly 1 Short a day per channel, no buffer.)"""
    from core.production.themes import THEMES
    for r in con.execute("SELECT id, tier FROM channels ORDER BY id").fetchall():
        ch = r["id"]
        counts = {s: n for s, n in con.execute("SELECT status, COUNT(*) FROM videos WHERE channel_id=? GROUP BY status", (ch,))}
        first = launch_date(ch, net)
        slots = day_slots(ch, r["tier"], today, net)
        if first and today < first:
            slot = f"launch {first}"
        elif not slots:
            slot = f"no slot today (tier {r['tier']})"
        else:
            taken = _taken(con, ch)
            at = net["publish_slots"][ch]["short"]
            slot = f"today {at}: " + ("filled" if all(s.iso in taken for s in slots) else "EMPTY")
        state = ", ".join(f"{k} {v}" for k, v in sorted(counts.items())) or "nothing yet"
        tmpl = "" if ch in THEMES else " · no template yet"
        rep.add("Today", f"{ch}: {slot} · {state}{tmpl}")
        in_work = sum(counts.get(s, 0) for s in PIPELINE)
        if slot.endswith("EMPTY") and not in_work and ch in THEMES:
            ideas = [i["title"] for i in con.execute(
                "SELECT title FROM ideas WHERE channel_id=? AND status='open' ORDER BY id LIMIT 3", (ch,))]
            rep.add("Write next", f"{ch}: today's slot is empty and nothing is in work; next ideas: " + "; ".join(ideas))


def waiting(con: sqlite3.Connection, rep: Report) -> None:
    rows = con.execute("SELECT id, channel_id, title, render_path FROM videos WHERE status='qa_passed' ORDER BY id").fetchall()
    for v in rows:
        rep.add("Waiting for you", f"video {v['id']} {v['channel_id']} “{v['title']}” — watch {v['render_path']}, then "
                                   f"`python -m core.cli approve {v['id']} --reviewer \"Your Name\"` or `reject {v['id']} --reason ...`")
    from core.pipeline.scripts import parse
    drafts = [v for v in con.execute("SELECT id, channel_id, script_path FROM videos WHERE status='scripted' ORDER BY id")
              if (ROOT / v["script_path"]).exists() and parse(ROOT / v["script_path"]).meta.get("draft") is True]
    for v in drafts:
        rep.add("Waiting for you", f"fact-check video {v['id']} {v['channel_id']} {v['script_path']} against its sources, "
                                   f"then remove `draft: true`")
    if not rows and not drafts:
        rep.add("Waiting for you", "nothing pending")


def run(con: sqlite3.Connection, *, dry: bool = False, today: date | None = None, net: dict | None = None,
        render_fn=None, balance_fn=balance_usd, price_fn=price_per_char, publish: bool = True) -> Report:
    net = net or network()
    cfg = settings(net)
    today = today or datetime.now(timezone.utc).date()
    rep = Report(today.isoformat() + (" (plan only)" if dry else ""))
    if dry:  # work on an in-memory copy: a plan never changes the real database
        mem = sqlite3.connect(":memory:")
        con.backup(mem)
        mem.row_factory = sqlite3.Row
        con = mem
    sync_channels(con)
    rebuild_renders(con, rep, dry=dry, render_fn=render_fn)
    intake(con, rep)
    produced = produce(con, rep, cfg, dry=dry, render_fn=render_fn, balance_fn=balance_fn, price_fn=price_fn, today=today)
    if not dry:
        run_qa(con, rep, produced)
    schedule_all(con, rep, cfg, today, apply=not dry)
    if publish:
        publish_step(con, rep, cfg, dry=dry)
    waiting(con, rep)
    buffer_report(con, rep, net, today)
    if not dry:
        log(con, "daily_run", json.dumps({k: len(v) for k, v in rep.lines.items()}))
        con.commit()
    return rep


def write(rep: Report) -> Path:
    REPORTS.mkdir(parents=True, exist_ok=True)
    p = REPORTS / f"daily-{rep.day.split()[0]}.md"
    p.write_text(rep.markdown(), encoding="utf-8")
    return p
