"""Command line for the whole pipeline.  python -m core.cli <command> --help

Every day (or on a schedule):
    daily                                  the whole run below in one command; report in data/reports/

Step by step:
    sync                                   load channels and config ideas into the database
    new-script ch09-horror --idea "..."    write a script skeleton from an idea
    add-script channels/ch09-horror/scripts/<slug>.md
    add-asset music/drone-01.wav --kind music --source "YouTube Audio Library" --license "YouTube Audio Library"
    set-render 12 renders/ch09/012.mp4 --thumbnail renders/ch09/012.jpg
    qa 12                                  automated policy gate
    approve 12 --reviewer "Name"           human sign-off (after watching the render)
    schedule ch09-horror --apply           assign publish times
    publish                                dry run: shows the exact API requests
    publish --live                         uploads through the official API (private + publishAt)
    metrics                                pull Analytics (needs OAuth tokens)
    dashboard                              build data/dashboard/index.html
    scoreboard [--days 30]                 30-day winners table -> state/reports/scoreboard.md
    produce <script> --preview             silent preview with the channel's editing template (Phase 5)
    produce <script> --tts                 narrated render with the channel's AI voice (P-22)
    narrate voices | audition <script> | synth <script>   AI narration tools (docs/production/narration.md)
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

from core.channels.channel_config import ROOT, load
from core.db import connect, sync_channels


def _con():
    return connect()


def cmd_sync(a):
    con = _con()
    n = sync_channels(con)
    ideas = con.execute("SELECT COUNT(*) n FROM ideas").fetchone()["n"]
    print(f"{n} channels, {ideas} ideas in {con.execute('PRAGMA database_list').fetchone()['file']}")


def slugify(t: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")[:60]


def cmd_new_script(a):
    cfg = load(ROOT / "channels" / a.channel)
    idea = next((i for i in cfg["ideas"] if i["title"] == a.idea), None) if a.idea else None
    title = a.title or (idea["title"] if idea else None)
    if not title:
        sys.exit("give --idea (a title from the channel config) or --title")
    fmt = a.format or (idea["format"] if idea else cfg["formats"][0]["id"])
    fiction = "fiction" in cfg["story_engine"]["truth"].lower() and "nonfiction" not in cfg["story_engine"]["truth"].lower()
    path = ROOT / "channels" / a.channel / "scripts" / f"{slugify(title)}.md"
    if path.exists():
        sys.exit(f"{path.relative_to(ROOT)} already exists")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(f"""---
channel: {a.channel}
title: {json.dumps(title)}
format: {fmt}
hook: {a.hook or cfg['hooks'][0]['id']}
idea: {json.dumps(idea['title']) if idea else 'null'}
# series: {{name: "Season 1: ...", episode: 1, of: 6}}
unique_insight: ""          # the thesis or reveal only this video has (6+ words)
original: false             # set true once the script is written by us
fiction: {'true' if fiction else 'false'}
sources: []                 # URLs; required on factual channels
synthetic_media: null       # true/false: realistic AI depiction of a real person, place or event?
sensitive_advice: false
paid_product_placement: false
description: ""
tags: []
assets: []
---
[Visual direction lines go in brackets and are not counted as narration.]
""", encoding="utf-8")
    print(path.relative_to(ROOT))


def cmd_add_script(a):
    from core.pipeline.flow import add_script
    con = _con()
    for p in a.paths:
        print(f"video {add_script(con, p)}: {p}")


def cmd_add_asset(a):
    from core.pipeline.flow import register_asset
    con = _con()
    aid = register_asset(con, a.path, a.kind, a.source, a.license, channel_id=a.channel, url=a.url,
                         attribution=a.attribution, content_id_claim=a.content_id_claim, notes=a.notes)
    print(f"asset {aid}: {a.path}")


def cmd_set_render(a):
    from core.pipeline.flow import set_render
    set_render(_con(), a.video, a.render, a.thumbnail)
    print("ok")


def cmd_qa(a):
    from core.pipeline import qa
    passed, checks = qa.run(_con(), a.video, require_render=not a.no_render)
    print(qa.report(checks))
    if passed and a.no_render:
        print("\nSCRIPT OK: attach a final render (not a preview) and run qa again before sign-off")
    else:
        print("\nPASSED: ready for human sign-off" if passed else "\nBLOCKED: fix the FAIL lines and run qa again")
    sys.exit(0 if passed else 1)


def cmd_approve(a):
    from core.pipeline.flow import approve
    approve(_con(), a.video, a.reviewer)
    print(f"video {a.video} approved by {a.reviewer}")


def cmd_reject(a):
    from core.pipeline.flow import reject
    reject(_con(), a.video, a.reason)
    print("rejected")


def cmd_schedule(a):
    from core.pipeline.schedule import plan
    start = date.fromisoformat(a.start) if a.start else date.today()
    con = _con()
    chans = [a.channel] if a.channel != "all" else [r["id"] for r in con.execute("SELECT id FROM channels ORDER BY id")]
    for ch in chans:
        for vid, title, at in plan(con, ch, start, a.days, apply=a.apply, before_launch=a.before_launch):
            print(f"{ch}  video {vid}  {at}  {title}")
    if not a.apply:
        print("(preview; add --apply to save)")


def cmd_publish(a):
    from core.youtube.publish import publish
    res = publish(_con(), live=a.live, horizon_hours=a.horizon, channel=a.channel)
    for r in res:
        state = "OK " if r["ok"] else "BLOCKED"
        print(f"[{state}] {r['mode']} video {r['video_id']} {r['channel']} {r['publish_at']} {r['title']}")
        for p in r.get("problems", []):
            print(f"         - {p}")
        if a.show and r.get("request"):
            print(json.dumps(r["request"], indent=2))
    if not res:
        print("nothing due")
    if not a.live:
        print("(dry run: nothing was sent; use --live to upload)")
    sys.exit(0 if all(r["ok"] for r in res) else 1)


def cmd_auth(a):
    from core.youtube import auth
    url, state = auth.consent_url()
    print("1. Sign in with the Google account that owns", a.channel, "and open:\n\n" + url + "\n")
    print("2. After consent the browser goes to 127.0.0.1:8765 (the page may fail to load; that is fine).")
    print("   Copy the `code` value from the address bar.")
    code = input("code: ").strip()
    token = auth.exchange_code(code)
    out = Path(a.write_to) if a.write_to else None
    name = auth.env_name(a.channel)
    if out:
        out.write_text(token, encoding="utf-8")
        out.chmod(0o600)
        print(f"Refresh token written to {out}. Store it as the secret {name}, e.g.\n  gh secret set {name} < {out}\nthen delete the file.")
    else:
        print(f"Store this as the secret {name} (do not commit it):\n{token}")


def cmd_auth_check(a):
    import yaml
    from core.youtube import auth
    bad = 0
    for d in sorted((ROOT / "channels").glob("ch*")):
        if a.channel and d.name != a.channel:
            continue
        brand = yaml.safe_load((d / "brand" / "brand.yaml").read_text(encoding="utf-8"))
        expected = (brand.get("youtube") or {}).get("channel_id")
        status, detail = auth.check(d.name, expected)
        bad += status != "ok"
        print(f"{d.name:18} {brand.get('name', ''):20} {status.upper():9} {detail}")
    sys.exit(1 if bad else 0)


def cmd_metrics(a):
    from core.analytics.ingest import ingest_channel
    from core.youtube import auth
    con = _con()
    chans = [a.channel] if a.channel else [r["id"] for r in con.execute("SELECT id FROM channels ORDER BY id")]
    failed = 0
    for ch in chans:
        if not auth.has_token(ch):
            print(f"{ch}: skipped ({auth.env_name(ch)} not set)")
            continue
        try:
            n = ingest_channel(con, ch, auth.access_token(ch), days=a.days, revenue=a.revenue)
            print(f"{ch}: {n} rows")
        except Exception as e:  # report and continue with the other channels
            failed += 1
            print(f"{ch}: FAILED {e}")
    sys.exit(1 if failed else 0)


def cmd_import_studio(a):
    from core.analytics.studio_csv import import_csv
    n, mapping = import_csv(_con(), a.csv, a.channel, a.period_end)
    print(f"{n} video rows imported; columns used: {mapping}")


def cmd_tiers(a):
    from core.pipeline import tiers
    con = _con()
    if a.set:
        if not a.reviewer:
            sys.exit("--reviewer is required to change a tier")
        tiers.set_tier(con, a.set[0], a.set[1], a.reviewer)
        print(f"{a.set[0]} -> {a.set[1]}")
        return
    for r in tiers.review(con):
        print(f"{r.channel_id:18} {r.tier:6} {r.action:18} {'; '.join(r.reasons)}")


def cmd_dashboard(a):
    from core.dashboard.build import build
    con = _con()
    sync_channels(con)
    print(build(con).relative_to(ROOT))


def cmd_scoreboard(a):
    from core.dashboard.scoreboard import write
    con = _con()
    sync_channels(con)
    print(write(con, days=a.days))


def _voice_override(a) -> dict | None:
    v = {k: val for k, val in (("model", a.model), ("voice", a.voice), ("speed", a.speed)) if val is not None}
    return v or None


def cmd_produce(a):
    from core.production.render import render
    for p in a.scripts:
        out = render(Path(p), tts=a.tts, audio=Path(a.audio) if a.audio else None, preview=a.preview, frames=a.frames,
                     voice=_voice_override(a), engine=a.engine)
        print(out.relative_to(ROOT))
        if a.register and not out.parent.name == "previews":
            from core.pipeline.flow import add_script, link_narration, set_render
            con = _con()
            vid = add_script(con, p)
            set_render(con, vid, out)
            print(f"  registered as the render of video {vid}")
            if link_narration(con, vid, out):
                print("  narration source recorded in the asset register")


def cmd_narrate(a):
    from core.pipeline.scripts import parse
    from core.production import narrate
    from core.production.themes import THEMES
    if a.action == "voices":
        for m in narrate.speech_models():
            sp = (m.get("output_modalities") or [{}])[0].get("supported_parameters", {})
            ts = "word-timestamps" if "timestamp_granularities" in sp else "via-transcription"
            print(f"{m['id']:42} {ts:18} voices: {', '.join((sp.get('voice') or {}).get('values', [])[:12])}")
        return
    for p in a.scripts:
        s = parse(Path(p))
        base = THEMES[s.channel]["voice"]
        if a.action == "audition":
            models = a.models.split(",") if a.models else [base["model"]]
            voices = a.voices.split(",") if a.voices else [base["voice"]]
            vs = [{**base, "model": m, "voice": v} for m in models for v in voices]
            for out in narrate.audition(s, vs, ROOT / "renders" / "auditions"):
                print(out.relative_to(ROOT))
        else:  # synth: narration + word timings only (no video)
            v = {**base, **(_voice_override(a) or {})}
            out = ROOT / "renders" / "narration" / f"{Path(p).stem}.mp3"
            t = narrate.synthesize(s, v, out, refresh=a.refresh)
            print(f"{out.relative_to(ROOT)}  {len(t)} words, {narrate.audio_seconds(out):.1f}s")


def cmd_daily(a):
    from core import storage
    from core.pipeline import daily
    if not a.local:
        print("state load:", storage.load())
    rep = daily.run(_con(), dry=a.plan, publish=not a.no_publish)
    print(rep.markdown())
    if not a.plan:
        print(f"report: {daily.write(rep).relative_to(ROOT)}")
        if not a.local:
            print("state save:", storage.save())


def cmd_autopilot(a):
    from core import storage
    from core.pipeline import autopilot
    if not a.local:
        print("state load:", storage.load())
    rep = autopilot.run(_con(), live=a.live, scheduled=a.scheduled, max_renders=a.max_renders)
    print(rep.markdown())
    print(f"rendered: {getattr(rep, 'rendered', 0)}")
    if a.live:
        print(f"report: {autopilot.write(rep)}")
        if not a.local:
            print("state save:", storage.save())


def cmd_agents(a):
    """The hand-off for the agents' Claude Code session (P-28). No model is called from here."""
    import json as _json
    from core.agents import run as agents
    if a.action == "needs":
        from core import storage
        from core.pipeline import autopilot
        from core.pipeline.schedule import network
        storage.load(force=True)   # the committed state is the truth: a session's local DB goes stale
        con = _con()
        sync_channels(con)
        print(_json.dumps(autopilot.needs(con, network(), datetime.now(timezone.utc)), indent=1))
    elif a.action == "brief" and a.role == "developer":
        from core.agents import developer
        if not a.draft:
            raise SystemExit("the developer needs --draft")
        print(developer.brief(Path(a.draft)))
    elif a.action == "apply-dev":   # P-35: lint the developer's props, preflight the film, save the contact sheet
        from core.agents import developer
        dev = developer.apply(Path(a.target))
        print(_json.dumps({"draft": a.target, **dev}, indent=1))
        if not dev["ok"]:
            raise SystemExit(1)
    elif a.action == "dev-all":   # P-35: free pass over today's drafts; lists the ones the developer must draw for
        from core.agents import developer, openai_drafts
        for line in developer.apply_all(openai_drafts.pending_reviews()):
            print(line)
    elif a.action == "brief":
        topic = _json.loads(Path(a.topic).read_text(encoding="utf-8")) if a.topic else None
        draft = None
        if a.draft:
            d = _json.loads(Path(a.draft).read_text(encoding="utf-8"))
            topic, draft = d.get("topic", topic), d.get("draft", d)
            if a.role == "writer":   # a revision: the reviewer's notes and the code's findings, plus the previous draft
                _, problems, _, _ = agents.check(Path(a.draft))
                rv = d.get("review") or {}
                notes = [*(rv.get("required_changes") or []), *(rv.get("issues") or []),
                         *[p for p in problems if not p.startswith("reviewer did not pass")]]
                draft = {"feedback": notes, "previous": d.get("draft")}
        print(agents.brief(a.target or (d.get("channel") if a.draft else None), a.role, count=a.count, topic=topic,
                           draft=draft, con=_con(), preview=((d.get("dev") or {}).get("preview") if a.draft else None)))
    elif a.action == "check":
        d, problems, _, _ = agents.check(Path(a.target), verify=a.verify)
        hard = agents.blocking(problems)
        print(_json.dumps({"draft": a.target, "ok": not hard, "blocking": hard,
                           "notes": [p for p in problems if p not in hard]}, indent=1))
        if hard:
            raise SystemExit(1)
    elif a.action == "finalize":
        for r in agents.finalize_all():
            print(f"{r.channel} {r.draft}: {r.script or 'REJECTED ' + '; '.join(agents.blocking(r.problems))}")
    elif a.action in ("draft", "accept"):   # P-30: OpenAI research + writing; Claude review; accept
        from core import storage
        from core.agents import openai_drafts
        from core.pipeline import autopilot
        from core.pipeline.schedule import network
        storage.load(force=True)   # the committed state is the truth: a session's local DB goes stale
        con = _con()
        sync_channels(con)
        need = autopilot.needs(con, network(), datetime.now(timezone.utc), count_review=a.action == "draft")
        if a.action == "accept":
            for line in openai_drafts.accept(need):
                print(line)
            return
        if a.target:
            need = {k: v for k, v in need.items() if k == a.target}
        if not a.live:
            print(_json.dumps({"plan": need, "budget_usd": a.budget or openai_drafts.settings()["budget_usd"]}, indent=1))
            return
        rep = openai_drafts.draft_all(need, budget=a.budget, con=con)
        print(_json.dumps({k: rep[k] for k in ("date", "model", "budget_usd", "spent_usd", "channels")}, indent=1))
    elif a.action == "apply-review":   # the reviewer's JSON into the draft file (edits included), then the checks
        path = Path(a.target)
        d = _json.loads(path.read_text(encoding="utf-8"))
        rv = _json.loads(Path(a.review).read_text(encoding="utf-8"))
        if isinstance(rv.get("draft"), dict) and rv["draft"].get("scenes"):
            d["previous_draft"] = d["draft"]
            d["draft"] = rv["draft"]
        d["review"] = {k: v for k, v in rv.items() if k != "draft"}
        path.write_text(_json.dumps(d, indent=1, ensure_ascii=False), encoding="utf-8")
        from core.agents import developer
        if d.get("dev") and d["dev"].get("directions") != developer.directions_sha(d):
            developer.apply(path)   # the reviewer changed a shot: rebuild the preview (free, no narration)
        _, problems, _, _ = agents.check(path)
        hard = agents.blocking(problems)
        print(_json.dumps({"draft": a.target, "ok": not hard, "blocking": hard}, indent=1))


def cmd_remove(a):
    """Delete every uploaded video of the network's channels (owner order). Narration takes are kept."""
    from core import storage
    from core.youtube import remove
    storage.load()
    con = _con()
    sync_channels(con)
    for line in remove.remove_all(con, live=a.live):
        print(line)
    if a.live:
        print("state save:", storage.save())


def cmd_redo(a):
    """Replace chosen private uploads whose narration is incomplete (P-41). Only the ids given."""
    from core import storage
    from core.youtube import redo
    storage.load()
    con = _con()
    sync_channels(con)
    for line in redo.redo(con, a.videos, live=a.live):
        print(line)
    if a.live:
        print("state save:", storage.save())


def cmd_state(a):
    from core import storage
    print(storage.save() if a.action == "save" else storage.load())


def cmd_status(a):
    con = _con()
    rows = con.execute("SELECT channel_id, status, COUNT(*) n FROM videos GROUP BY 1, 2 ORDER BY 1, 2").fetchall()
    if not rows:
        print("no videos yet")
    for r in rows:
        print(f"{r['channel_id']:18} {r['status']:10} {r['n']}")


def main(argv=None):
    p = argparse.ArgumentParser(prog="python -m core.cli", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("sync").set_defaults(f=cmd_sync)
    s = sub.add_parser("new-script"); s.add_argument("channel"); s.add_argument("--idea"); s.add_argument("--title")
    s.add_argument("--format"); s.add_argument("--hook"); s.set_defaults(f=cmd_new_script)
    s = sub.add_parser("add-script"); s.add_argument("paths", nargs="+"); s.set_defaults(f=cmd_add_script)
    s = sub.add_parser("add-asset"); s.add_argument("path"); s.add_argument("--kind", required=True)
    s.add_argument("--source", required=True); s.add_argument("--license", required=True); s.add_argument("--channel")
    s.add_argument("--url"); s.add_argument("--attribution"); s.add_argument("--content-id-claim", action="store_true")
    s.add_argument("--notes"); s.set_defaults(f=cmd_add_asset)
    s = sub.add_parser("set-render"); s.add_argument("video", type=int); s.add_argument("render"); s.add_argument("--thumbnail")
    s.set_defaults(f=cmd_set_render)
    s = sub.add_parser("qa"); s.add_argument("video", type=int)
    s.add_argument("--no-render", action="store_true", help="check the script only (does not mark qa_passed)"); s.set_defaults(f=cmd_qa)
    s = sub.add_parser("redo-uploads"); s.add_argument("videos", type=int, nargs="+"); s.add_argument("--live", action="store_true")
    s.set_defaults(f=cmd_redo)
    s = sub.add_parser("approve"); s.add_argument("video", type=int); s.add_argument("--reviewer", required=True); s.set_defaults(f=cmd_approve)
    s = sub.add_parser("reject"); s.add_argument("video", type=int); s.add_argument("--reason", required=True); s.set_defaults(f=cmd_reject)
    s = sub.add_parser("schedule"); s.add_argument("channel", help="channel id or 'all'"); s.add_argument("--days", type=int, default=14)
    s.add_argument("--start"); s.add_argument("--apply", action="store_true")
    s.add_argument("--before-launch", action="store_true", help="allow slots before the channel's launch date (owner decision)")
    s.set_defaults(f=cmd_schedule)
    s = sub.add_parser("publish"); s.add_argument("--live", action="store_true"); s.add_argument("--channel")
    s.add_argument("--horizon", type=int, default=48, help="upload videos due within N hours"); s.add_argument("--show", action="store_true")
    s.set_defaults(f=cmd_publish)
    s = sub.add_parser("auth"); s.add_argument("channel"); s.add_argument("--write-to"); s.set_defaults(f=cmd_auth)
    s = sub.add_parser("auth-check", help="prove each refresh token belongs to its channel")
    s.add_argument("--channel"); s.set_defaults(f=cmd_auth_check)
    s = sub.add_parser("metrics"); s.add_argument("--channel"); s.add_argument("--days", type=int, default=7)
    s.add_argument("--revenue", action="store_true"); s.set_defaults(f=cmd_metrics)
    s = sub.add_parser("import-studio"); s.add_argument("csv"); s.add_argument("--channel", required=True)
    s.add_argument("--period-end", required=True); s.set_defaults(f=cmd_import_studio)
    s = sub.add_parser("tiers"); s.add_argument("--set", nargs=2, metavar=("CHANNEL", "TIER")); s.add_argument("--reviewer")
    s.set_defaults(f=cmd_tiers)
    s = sub.add_parser("produce", help="render scripts with the channel's editing template")
    s.add_argument("scripts", nargs="+"); s.add_argument("--preview", action="store_true", help="silent, estimated timing, stamped PREVIEW")
    s.add_argument("--tts", action="store_true", help="AI narration with the channel's voice (OpenRouter; see narrate)")
    s.add_argument("--model"); s.add_argument("--voice"); s.add_argument("--speed", type=float)
    s.add_argument("--audio", help="recorded narration file"); s.add_argument("--frames", help="e.g. 0-90 for a quick test")
    s.add_argument("--register", action="store_true", help="attach the render to the video in the database")
    s.add_argument("--engine", choices=["motion", "remotion"], default="motion",
                   help="motion = OpenMotion/HyperFrames (P-24, default); remotion = legacy templates, for comparison only")
    s.set_defaults(f=cmd_produce)
    s = sub.add_parser("narrate", help="AI narration: list voices, audition a hook, or synthesise a script")
    s.add_argument("action", choices=["voices", "audition", "synth"]); s.add_argument("scripts", nargs="*")
    s.add_argument("--models", help="audition: comma-separated OpenRouter model ids")
    s.add_argument("--voices", help="audition: comma-separated voice ids")
    s.add_argument("--model"); s.add_argument("--voice"); s.add_argument("--speed", type=float)
    s.add_argument("--refresh", action="store_true", help="synth: ignore the cache (pays again)")
    s.set_defaults(f=cmd_narrate)
    s = sub.add_parser("autopilot", help="the unattended day: agents write, render, QA, auto-approve, schedule, publish")
    s.add_argument("--live", action="store_true", help="spend and upload (default: plan only)")
    s.add_argument("--scheduled", action="store_true", help="started by the schedule (respects production.scheduled_runs_from)")
    s.add_argument("--local", action="store_true", help="do not load/save state/")
    s.add_argument("--max-renders", type=int, help="render at most this many Shorts in this step (one-at-a-time runs)")
    s.set_defaults(f=cmd_autopilot)
    s = sub.add_parser("remove-uploads", help="delete every uploaded video of all channels from YouTube (keeps narration)")
    s.add_argument("--live", action="store_true", help="really delete (default: list what would be deleted)")
    s.set_defaults(f=cmd_remove)
    s = sub.add_parser("agents", help="daily agents: needs, draft (OpenAI), brief, apply-dev, apply-review, accept, check, finalize")
    s.add_argument("action", choices=["needs", "brief", "check", "finalize", "draft", "accept", "apply-review", "apply-dev", "dev-all"])
    s.add_argument("target", nargs="?", help="brief/draft: channel id; check/apply-review: draft json")
    s.add_argument("--live", action="store_true", help="draft: call the OpenAI API (default: plan only)")
    s.add_argument("--budget", type=float, help="draft: USD cap for this run (default: agents.openai.budget_usd)")
    s.add_argument("--review", help="apply-review: the reviewer's JSON answer")
    s.add_argument("--role", choices=["researcher", "writer", "developer", "reviewer"])
    s.add_argument("--count", type=int, default=1, help="brief researcher: Shorts to find topics for")
    s.add_argument("--topic", help="brief writer: a json file with one topic")
    s.add_argument("--draft", help="brief writer/reviewer: a draft json file")
    s.add_argument("--verify", action="store_true", help="check: fetch every source (needs open network)")
    s.set_defaults(f=cmd_agents)
    s = sub.add_parser("daily", help="the daily production run (intake, narrate+render, QA, schedule, publish, report)")
    s.add_argument("--plan", action="store_true", help="report what would happen; change nothing, spend nothing")
    s.add_argument("--no-publish", action="store_true")
    s.add_argument("--local", action="store_true", help="do not load/save state (state/ + GitHub Release store)")
    s.set_defaults(f=cmd_daily)
    s = sub.add_parser("state", help="save/load the DB snapshot and binary store (renders, narration takes)")
    s.add_argument("action", choices=["save", "load"]); s.set_defaults(f=cmd_state)
    sub.add_parser("dashboard").set_defaults(f=cmd_dashboard)
    sb = sub.add_parser("scoreboard")
    sb.add_argument("--days", type=int, default=30)
    sb.set_defaults(f=cmd_scoreboard)
    sub.add_parser("status").set_defaults(f=cmd_status)
    a = p.parse_args(argv)
    try:
        a.f(a)
    except (RuntimeError, KeyError, ValueError) as e:
        sys.exit(f"error: {e}")


if __name__ == "__main__":
    main()
