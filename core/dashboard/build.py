"""Static operations dashboard: one self-contained HTML file built from data/network.db.

    python -m core.cli dashboard            -> data/dashboard/index.html

Shows only what the database holds. With no Analytics data yet, every chart shows an
empty state, never placeholder numbers (rule 2). Milestone pace is plain arithmetic
(threshold / 90 days), not a forecast.
"""
from __future__ import annotations

import html
import json
import sqlite3
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

from core.channels.channel_config import ROOT
from core.pipeline import tiers
from core.pipeline.schedule import network

OUT = ROOT / "data" / "dashboard" / "index.html"
STATUSES = ["scripted", "produced", "qa_failed", "qa_passed", "approved", "scheduled", "published", "rejected"]
MILESTONES = [("Expanded YPP", 3_000_000, 500), ("Shorts pool", 10_000_000, None), ("YPP 2027", 20_000_000, 1000)]

CSS = """
.viz-root{color-scheme:light;--page:#f9f9f9;--surface-1:#ffffff;--text-primary:#191919;--text-secondary:#666666;
--grid:#e7e7e7;--axis:#c2c2c2;--border:rgba(11,11,11,.10);--fill:#257de0;--track:#cce3fd;--good:#0aac23;--warning:#fbb315;
--critical:#dc3c3d;--good-text:#006c10}
@media (prefers-color-scheme:dark){:root:where(:not([data-theme="light"])) .viz-root{color-scheme:dark;--page:#0b0b0b;
--surface-1:#191919;--text-primary:#efefef;--text-secondary:#9c9c9c;--grid:#303030;--axis:#474747;--border:rgba(255,255,255,.10);
--fill:#338ced;--track:#0e3d7e;--good-text:#53c556}}
:root[data-theme="dark"] .viz-root{color-scheme:dark;--page:#0b0b0b;--surface-1:#191919;--text-primary:#efefef;
--text-secondary:#9c9c9c;--grid:#303030;--axis:#474747;--border:rgba(255,255,255,.10);--fill:#338ced;--track:#0e3d7e;--good-text:#53c556}
*{box-sizing:border-box}body{margin:0}
.viz-root{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;background:var(--page);color:var(--text-primary);
min-height:100vh;padding:28px clamp(16px,4vw,48px);font-size:14px;line-height:1.45}
h1{font-size:20px;margin:0 0 4px;font-weight:600}h2{font-size:15px;margin:0 0 12px;font-weight:600}
.sub{color:var(--text-secondary);margin:0}
header{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:20px}
.card{background:var(--surface-1);border:1px solid var(--border);border-radius:12px;padding:18px 20px;margin-bottom:16px}
.grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(420px,1fr));gap:16px}.grid2 .card{margin-bottom:0}
.hero{display:flex;gap:40px;flex-wrap:wrap;align-items:flex-end}
.hero .v{font-size:48px;font-weight:600;line-height:1}.tile .v{font-size:26px;font-weight:600}
.lbl{color:var(--text-secondary);font-size:13px}
.note{color:var(--text-secondary);font-size:12.5px;margin-top:10px}
table{width:100%;border-collapse:collapse;font-size:13px}th,td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--grid)}
th{color:var(--text-secondary);font-weight:500}td.n,th.n{text-align:right;font-variant-numeric:tabular-nums}
td.z{color:var(--text-secondary);opacity:.6}
.meters{display:grid;grid-template-columns:minmax(150px,220px) 1fr auto;gap:8px 14px;align-items:center}
.bar{height:8px;border-radius:4px;background:var(--track);overflow:hidden}.bar i{display:block;height:100%;background:var(--fill);border-radius:4px}
.fig{font-variant-numeric:tabular-nums;color:var(--text-secondary);font-size:12.5px;white-space:nowrap}
.empty{border:1px dashed var(--axis);border-radius:10px;padding:22px;text-align:center;color:var(--text-secondary)}
.chip{display:inline-flex;gap:5px;align-items:center;font-size:12px}.chip b{width:8px;height:8px;border-radius:50%;display:inline-block}
.sm{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}
.sm figure{margin:0;position:relative}.sm figcaption{font-size:12.5px;display:flex;justify-content:space-between}
.sm svg{width:100%;height:70px;display:block;overflow:visible}
.tip{position:absolute;pointer-events:none;background:var(--surface-1);border:1px solid var(--border);border-radius:6px;
padding:4px 8px;font-size:12px;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,.12);display:none;z-index:2}
button.theme{background:var(--surface-1);color:var(--text-primary);border:1px solid var(--border);border-radius:8px;padding:6px 10px;cursor:pointer}
"""

JS = """
const root=document.documentElement;
document.querySelector('button.theme').onclick=()=>{const d=root.dataset.theme==='dark'||(!root.dataset.theme&&matchMedia('(prefers-color-scheme: dark)').matches);root.dataset.theme=d?'light':'dark'};
document.querySelectorAll('.sm figure').forEach(fig=>{
  const pts=JSON.parse(fig.dataset.points);if(!pts.length)return;
  const svg=fig.querySelector('svg'),tip=fig.querySelector('.tip'),cross=svg.querySelector('.cross'),dot=svg.querySelector('.dot');
  const move=e=>{const r=svg.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*300;
    let best=pts[0];for(const p of pts){if(Math.abs(p[0]-x)<Math.abs(best[0]-x))best=p}
    cross.setAttribute('x1',best[0]);cross.setAttribute('x2',best[0]);cross.style.display='';
    dot.setAttribute('cx',best[0]);dot.setAttribute('cy',best[1]);dot.style.display='';
    tip.textContent=best[2]+': '+best[3].toLocaleString('en-US')+' engaged views';tip.style.display='block';
    tip.style.left=Math.max(0,Math.min(best[0]/300*r.width-tip.offsetWidth/2,r.width-tip.offsetWidth))+'px';tip.style.top='-8px'};
  svg.addEventListener('pointermove',move);svg.addEventListener('pointerleave',()=>{tip.style.display='none';cross.style.display='none';dot.style.display='none'});
});
"""


def compact(n: float | None) -> str:
    if n is None:
        return "—"
    for div, suf in ((1e9, "B"), (1e6, "M"), (1e3, "K")):
        if abs(n) >= div:
            return f"{n / div:.1f}".rstrip("0").rstrip(".") + suf
    return f"{n:,.0f}"


def esc(x) -> str:
    return html.escape("" if x is None else str(x))


def collect(con: sqlite3.Connection, today: date) -> dict:
    d90 = (today - timedelta(days=90)).isoformat()
    chans = [dict(r) for r in con.execute("SELECT id, name, handle, wave, tier FROM channels ORDER BY id")]
    for c in chans:
        s = con.execute("SELECT SUM(engaged_views) ev, SUM(subscribers_gained)-SUM(COALESCE(subscribers_lost,0)) subs,"
                        " COUNT(DISTINCT day) n FROM metrics_daily WHERE channel_id=? AND youtube_id='' AND"
                        " source='analytics_api' AND day>=?", (c["id"], d90)).fetchone()
        c["ev90"], c["subs90"], c["days"] = s["ev"], s["subs"], s["n"]
        c["series"] = [(r["day"], r["ev"] or 0) for r in con.execute(
            "SELECT day, engaged_views ev FROM metrics_daily WHERE channel_id=? AND youtube_id='' AND source='analytics_api'"
            " AND day>=? ORDER BY day", (c["id"], d90))]
        c["pipeline"] = {st: 0 for st in STATUSES}
        for r in con.execute("SELECT status, COUNT(*) n FROM videos WHERE channel_id=? GROUP BY status", (c["id"],)):
            c["pipeline"][r["status"]] = r["n"]
        c["shorts_90d"] = con.execute("SELECT COUNT(*) n FROM videos WHERE channel_id=? AND status='published' AND publish_at>=?",
                                      (c["id"], d90)).fetchone()["n"]
    now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    upcoming = [dict(r) for r in con.execute(
        "SELECT v.id, v.channel_id, c.name, v.title, v.series_name, v.series_episode, v.publish_at, v.status, v.youtube_id"
        " FROM videos v JOIN channels c ON c.id=v.channel_id WHERE v.status IN ('scheduled','published') AND v.publish_at>=?"
        " ORDER BY v.publish_at LIMIT 40", (now,))]
    blocked = [dict(r) for r in con.execute(
        "SELECT v.id, v.channel_id, v.title, q.results, q.ran_at FROM videos v JOIN qa_runs q ON q.id=(SELECT MAX(id) FROM"
        " qa_runs WHERE video_id=v.id) WHERE v.status='qa_failed' ORDER BY q.ran_at DESC LIMIT 30")]
    for b in blocked:
        b["failed"] = [c["id"] + " " + c["label"] for c in json.loads(b["results"]) if c["blocking"] and not c["ok"]]
    events = [dict(r) for r in con.execute(
        "SELECT at, channel_id, video_id, kind, detail FROM events WHERE kind IN ('upload_blocked','upload_failed',"
        "'policy_incident','tier_changed','uploaded') ORDER BY id DESC LIMIT 20")]
    from core.dashboard import scoreboard
    return {"channels": chans, "upcoming": upcoming, "blocked": blocked, "events": events,
            "recs": tiers.review(con, today), "score": scoreboard.score(scoreboard.rows(con, today))}


def sparkline(series: list[tuple[str, int]]) -> tuple[str, list]:
    if not series:
        return "", []
    w, h = 300, 70
    mx = max(v for _, v in series) or 1
    n = len(series)
    pts = [(round(i / max(n - 1, 1) * w, 1), round(h - 4 - v / mx * (h - 8), 1), d, v) for i, (d, v) in enumerate(series)]
    path = " ".join(("M" if i == 0 else "L") + f"{x},{y}" for i, (x, y, _, _) in enumerate(pts))
    svg = (f'<svg viewBox="0 0 {w} {h}" preserveAspectRatio="none" role="img" aria-label="daily engaged views">'
           f'<line x1="0" y1="{h - 4}" x2="{w}" y2="{h - 4}" stroke="var(--axis)" stroke-width="1"/>'
           f'<path d="{path}" fill="none" stroke="var(--fill)" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>'
           f'<line class="cross" y1="0" y2="{h - 4}" stroke="var(--axis)" stroke-width="1" style="display:none" vector-effect="non-scaling-stroke"/>'
           f'<circle class="dot" r="4" fill="var(--fill)" stroke="var(--surface-1)" stroke-width="2" style="display:none"/></svg>')
    return svg, pts


def render(data: dict, today: date, tz: str) -> str:
    ch = data["channels"]
    has_metrics = any(c["days"] for c in ch)
    total = sum(c["ev90"] or 0 for c in ch) if has_metrics else None
    pipe_total = {st: sum(c["pipeline"][st] for c in ch) for st in STATUSES}
    built = datetime.now(ZoneInfo(tz)).strftime("%Y-%m-%d %H:%M %Z")
    o = [f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
         f'<title>Shorts network — operations</title><style>{CSS}</style></head><body><div class="viz-root">'
         f'<header><div><h1>Shorts network — operations</h1><p class="sub">Built {esc(built)} from data/network.db · '
         f'10 channels · Shorts only (D-06)</p></div><button class="theme" type="button">Toggle theme</button></header>']

    o.append('<section class="card"><div class="hero">')
    o.append(f'<div><div class="lbl">Network engaged views, last 90 days</div><div class="v">{compact(total) if total is not None else '<span class="lbl" style="font-size:20px">no data yet</span>'}</div></div>')
    for label, st in (("Approved, waiting for a slot", "approved"), ("Scheduled", "scheduled"), ("QA failed", "qa_failed"),
                      ("Uploaded", "published")):
        o.append(f'<div class="tile"><div class="lbl">{label}</div><div class="v">{pipe_total[st]:,}</div></div>')
    o.append("</div>")
    if not has_metrics:
        o.append('<p class="note">No Analytics data yet: metrics appear after the first channel is connected and '
                 '<code>python -m core.cli metrics</code> runs. Nothing on this page is estimated.</p>')
    o.append("</section>")

    # 30-day scoreboard: who is winning
    o.append('<section class="card"><h2>Scoreboard, last 30 days: who is winning</h2>'
             '<p class="note" style="margin:0 0 12px">Score = mean percentile of engaged views per Short, average view %, '
             'net subscribers per 1k and shares per 1k. A verdict needs 30 days of rows and 20 Shorts.</p>')
    if all(r["ev"] is None for r in data.get("score", [])):
        o.append('<div class="empty">No Analytics rows yet.</div>')
    else:
        f = lambda x, fm="{:,.0f}": "—" if x is None else fm.format(x)
        o.append('<table><thead><tr><th>Channel</th><th class="n">Shorts</th><th class="n">Per Short</th><th class="n">Avg view %</th>'
                 '<th class="n">Subs /1k</th><th class="n">Shares /1k</th><th class="n">Pace to 3M</th><th class="n">Score</th><th>Verdict</th></tr></thead><tbody>')
        for r in data["score"]:
            o.append(f'<tr><td>{esc(r["name"])}</td><td class="n">{r["shorts"]}</td><td class="n">{f(r["ev_per_short"])}</td>'
                     f'<td class="n">{f(r["avp"], "{:.1f}")}</td><td class="n">{f(r["subs_1k"], "{:.2f}")}</td>'
                     f'<td class="n">{f(r["shares_1k"], "{:.2f}")}</td><td class="n">{f(r["pace_3m"], "{:.1f}%")}</td>'
                     f'<td class="n">{f(r["score"])}</td><td>{esc(r["verdict"])}</td></tr>')
        o.append("</tbody></table>")
    o.append("</section>")

    # Milestone meters
    o.append('<section class="card"><h2>Pace to monetization milestones (qualified Shorts views, 90 days)</h2>')
    o.append('<p class="note" style="margin:0 0 12px">Bars use engagedViews as the proxy for qualified views. Threshold: '
             '3M (expanded YPP, with 500 subscribers). The figure also shows the 10M pool and 20M YPP-2027 bars. '
             'Pace needed: 33,334 / 111,112 / 222,223 views a day.</p>')
    if not has_metrics:
        o.append('<div class="empty">No engaged-view data yet for any channel.</div>')
    else:
        o.append('<div class="meters">')
        for c in ch:
            ev = c["ev90"] or 0
            pct = min(ev / 3_000_000 * 100, 100)
            o.append(f'<div>{esc(c["name"])}</div><div class="bar" role="meter" aria-valuemin="0" aria-valuemax="3000000" '
                     f'aria-valuenow="{ev}" aria-label="{esc(c["name"])} engaged views 90 days"><i style="width:{pct:.1f}%"></i></div>'
                     f'<div class="fig">{compact(ev)} / 3M · {ev / 10_000_000 * 100:.1f}% of 10M · {ev / 20_000_000 * 100:.1f}% of 20M'
                     f' · subs {compact(c["subs90"])} · Shorts 90d {c["shorts_90d"]}</div>')
        o.append("</div>")
    o.append("</section>")

    # Small multiples
    o.append('<section class="card"><h2>Daily engaged views, Shorts, last 90 days</h2>')
    if not has_metrics:
        o.append('<div class="empty">No daily Analytics rows yet.</div>')
    else:
        o.append('<p class="note" style="margin:0 0 12px">Each panel has its own scale (peak shown at right); compare shapes, not heights.</p><div class="sm">')
        for c in ch:
            svg, pts = sparkline(c["series"])
            peak = max((v for _, v in c["series"]), default=None)
            o.append(f'<figure data-points="{esc(json.dumps(pts))}"><figcaption><span>{esc(c["name"])}</span>'
                     f'<span class="fig">peak {compact(peak)}</span></figcaption>'
                     + (svg or '<div class="empty" style="padding:20px">no data</div>') + '<div class="tip"></div></figure>')
        o.append("</div>")
    o.append("</section>")

    # Pipeline + tiers
    o.append('<section class="card"><h2>Pipeline by channel</h2><table><thead><tr><th>Channel</th><th>Wave</th><th>Tier</th>'
             + "".join(f'<th class="n">{s.replace("_", " ")}</th>' for s in STATUSES if s != "rejected") + "</tr></thead><tbody>")
    for c in ch:
        o.append(f'<tr><td>{esc(c["name"])}</td><td>{c["wave"]}</td><td>{esc(c["tier"])}</td>'
                 + "".join(f'<td class="n{"" if c["pipeline"][s] else " z"}">{c["pipeline"][s]}</td>' for s in STATUSES if s != "rejected") + "</tr>")
    o.append("</tbody></table></section>")
    o.append('<section class="card"><h2>Monthly tier review (recommendation only)</h2><table><thead><tr><th>Channel</th>'
             '<th>Tier</th><th>Recommendation</th><th>Why</th></tr></thead><tbody>')
    names = {c["id"]: c["name"] for c in ch}
    for r in data["recs"]:
        o.append(f'<tr><td>{esc(names.get(r.channel_id, r.channel_id))}</td><td>{esc(r.tier)}</td>'
                 f'<td>{esc(r.action.replace("_", " "))}</td><td class="lbl">{esc("; ".join(r.reasons))}</td></tr>')
    o.append("</tbody></table></section>")

    # Schedule + blocks
    o.append('<div class="grid2" style="margin-bottom:16px"><section class="card"><h2>Upcoming publish times</h2>')
    if not data["upcoming"]:
        o.append('<div class="empty">Nothing scheduled.</div>')
    else:
        o.append('<table><thead><tr><th>When (ET)</th><th>Channel</th><th>Title</th><th>State</th></tr></thead><tbody>')
        for u in data["upcoming"]:
            at = datetime.strptime(u["publish_at"], "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc).astimezone(ZoneInfo(tz))
            ep = f' · {esc(u["series_name"])} #{u["series_episode"]}' if u["series_name"] else ""
            state = "uploaded" if u["youtube_id"] else "waiting for upload"
            o.append(f'<tr><td class="n">{at:%a %m-%d %H:%M}</td><td>{esc(u["name"])}</td><td>{esc(u["title"])}{ep}</td><td>{state}</td></tr>')
        o.append("</tbody></table>")
    o.append('</section><section class="card"><h2>Blocked by QA</h2>')
    if not data["blocked"]:
        o.append('<div class="empty">No video is blocked.</div>')
    else:
        o.append("<table><thead><tr><th>Video</th><th>Failed checks</th></tr></thead><tbody>")
        for b in data["blocked"]:
            o.append(f'<tr><td><span class="chip"><b style="background:var(--critical)"></b>✕ #{b["id"]}</span> {esc(b["title"])}'
                     f'<div class="lbl">{esc(names.get(b["channel_id"], b["channel_id"]))}</div></td><td>{esc("; ".join(b["failed"]))}</td></tr>')
        o.append("</tbody></table>")
    o.append("</section></div>")

    o.append('<section class="card"><h2>Recent operational events</h2>')
    if not data["events"]:
        o.append('<div class="empty">No uploads or incidents yet.</div>')
    else:
        o.append("<table><thead><tr><th>At (UTC)</th><th>Channel</th><th>Event</th><th>Detail</th></tr></thead><tbody>")
        for e in data["events"]:
            o.append(f'<tr><td class="n">{esc(e["at"])}</td><td>{esc(names.get(e["channel_id"], e["channel_id"] or ""))}</td>'
                     f'<td>{esc(e["kind"].replace("_", " "))}</td><td>{esc(e["detail"])}</td></tr>')
        o.append("</tbody></table>")
    o.append("</section>")
    o.append(f'<p class="note">As of {today.isoformat()}. Sources: YouTube Analytics API (engagedViews, Shorts filter) and '
             'Studio CSV imports. Milestone rules: docs/monetization-policies/01-ypp-requirements.md.</p>')
    o.append(f"</div><script>{JS}</script></body></html>")
    return "\n".join(o)


def build(con: sqlite3.Connection, out: Path = OUT, today: date | None = None) -> Path:
    today = today or date.today()
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(render(collect(con, today), today, network()["timezone"]), encoding="utf-8")
    return out
