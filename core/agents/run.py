"""A channel's daily agent run (P-26): research -> write -> review, then a script file.

    python -m core.cli agents                    # every channel, as many Shorts as today's free slots need
    python -m core.cli agents --channel ch07-maps --count 2

For each channel:
 1. researcher   proposes topics with facts (web search through OpenRouter); every fact is then
                 checked against its page by code (sources.py). Fiction: original story premises.
 2. writer       turns one topic into a script: narration + scene directions for the explainer design.
 3. checks       code checks what code can check (numbers on screen are verified, icons, length...).
 4. reviewer     a second model scores the draft; one revision round; only a pass becomes a script.
 5. output       channels/<id>/scripts/auto/<date>-<n>-<slug>.md (picked up by the daily run's
                 intake) and the full record of the run in state/agents/<date>/<channel>.json.

A topic that cannot be verified, or a draft that does not pass review, is dropped: an empty slot
is better than a weak or wrong Short (rule 6).
"""
from __future__ import annotations

import json
import os
import re
import sqlite3
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

import yaml

from core.agents import roles, sources
from core.agents.llm import BudgetExceeded, Ledger, LLMError, ask
from core.channels.channel_config import ROOT, channel_dirs, load

LOGS = ROOT / "state" / "agents"
DEFAULT_MODELS = {"researcher": "anthropic/claude-sonnet-5.5", "writer": "anthropic/claude-opus-5.5",
                  "reviewer": "anthropic/claude-sonnet-5.5"}
MIN_FACTS = 3


@dataclass
class ChannelResult:
    channel: str
    scripts: list[str] = field(default_factory=list)
    dropped: list[str] = field(default_factory=list)
    cost: float = 0.0
    error: str = ""


def settings() -> dict:
    net = yaml.safe_load((ROOT / "network" / "network.yaml").read_text(encoding="utf-8"))
    a = net.get("agents") or {}
    return {"models": {**DEFAULT_MODELS, **(a.get("models") or {})}, "budget_per_channel_usd": a.get("budget_per_channel_usd", 1.0),
            "max_topics": a.get("max_topics", 4), "parallel": a.get("parallel", 5), "signals": a.get("signals", True)}


def slugify(s: str) -> str:
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", s.lower())).strip("-")[:60] or "short"


def recent_titles(con: sqlite3.Connection | None, channel: str) -> list[str]:
    titles = []
    if con is not None:
        titles += [r[0] for r in con.execute("SELECT title FROM videos WHERE channel_id=? ORDER BY id DESC LIMIT 80", (channel,))]
    for p in sorted((ROOT / "channels" / channel / "scripts").rglob("*.md"), reverse=True)[:80]:
        m = re.search(r'^title:\s*"?(.*?)"?\s*$', p.read_text(encoding="utf-8"), re.M)
        if m and m.group(1) not in titles:
            titles.append(m.group(1))
    return titles


def market_signals(cfg: dict, days: int = 14) -> list[str]:
    """Titles of the most-viewed recent Shorts in the niche (YouTube Data API, public data).
    Used for patterns only (rule 5). Empty when no API key is configured."""
    key = os.environ.get("YOUTUBE_API_KEY")
    if not key:
        return []
    after = (datetime.now(timezone.utc) - timedelta(days=days)).strftime("%Y-%m-%dT%H:%M:%SZ")
    q = f"{cfg.get('niche', '')} shorts"
    url = "https://www.googleapis.com/youtube/v3/search?" + urllib.parse.urlencode({
        "part": "snippet", "q": q, "type": "video", "videoDuration": "short", "order": "viewCount", "publishedAfter": after,
        "relevanceLanguage": "en", "maxResults": 15, "key": key})
    try:
        with urllib.request.urlopen(url, timeout=30) as r:
            return [i["snippet"]["title"] for i in json.loads(r.read()).get("items", [])]
    except Exception:  # noqa: BLE001 - signals are optional
        return []


def script_text(cfg: dict, draft: dict, topic: dict, review: dict, models: dict, today: str) -> str:
    fic = roles.fiction(cfg)
    used = [f for f in topic.get("facts", []) if f["id"] in (draft.get("fact_ids") or [])]
    meta = {
        "channel": cfg["id"], "title": draft["title"].strip(), "design": "explainer", "format": draft["format"],
        "hook": draft["hook"], "unique_insight": draft.get("unique_insight", ""), "original": True, "fiction": fic,
        "sources": sorted({f["source_url"] for f in used}) if not fic else [],
        "synthetic_media": False, "sensitive_advice": False, "paid_product_placement": False,
        "description": draft.get("description", "").strip(), "tags": [str(t) for t in (draft.get("tags") or [])][:10],
        "auto": True,
        "agents": {"date": today, "models": models, "review": {"verdict": review.get("verdict"), "scores": review.get("scores")},
                   "facts": [{"claim": f["claim"], "source_url": f["source_url"], "quote": f["quote"]} for f in used]},
    }
    body = "\n".join(f"{s['direction']}\n{s['narration']}" for s in draft["scenes"])
    return "---\n" + yaml.safe_dump(meta, sort_keys=False, allow_unicode=True, width=1000) + "---\n" + body + "\n"


def run_channel(channel: str, count: int, *, con: sqlite3.Connection | None = None, recent: list[str] | None = None,
                today: str | None = None, transport=None, fetch=None, out_dir: Path | None = None,
                log_dir: Path | None = None) -> ChannelResult:
    st = settings()
    models = st["models"]
    today = today or date.today().isoformat()
    cfg = load(ROOT / "channels" / channel)
    brand = yaml.safe_load((ROOT / "channels" / channel / "brand" / "brand.yaml").read_text(encoding="utf-8"))
    ledger = Ledger(st["budget_per_channel_usd"])
    res = ChannelResult(channel)
    record: dict = {"channel": channel, "date": today, "models": models, "count": count, "topics": [], "drafts": []}
    out_dir = out_dir or ROOT / "channels" / channel / "scripts" / "auto"
    if count <= 0:
        res.dropped.append("no free slot today")
        return res
    try:
        recent = recent if recent is not None else recent_titles(con, channel)
        signals = market_signals(cfg) if st["signals"] and not roles.fiction(cfg) else []
        record["signals"] = signals
        sys_, user = roles.researcher_prompt(cfg, brand, recent, signals, max(st["max_topics"], count + 2), today)
        found, _ = ask(models["researcher"], sys_, user, ledger=ledger, role="researcher", web=not roles.fiction(cfg),
                       transport=transport, temperature=0.7)
        topics = [t for t in found.get("topics") or [] if isinstance(t, dict)]
        for t in topics:
            if not roles.fiction(cfg):
                t["facts"] = sources.verify(t.get("facts") or [], fetch)
                t["verified"] = [f for f in t["facts"] if f["verified"]]
            record["topics"].append(t)
        usable = topics if roles.fiction(cfg) else [dict(t, facts=t["verified"]) for t in topics if len(t["verified"]) >= MIN_FACTS]
        if not usable:
            res.dropped.append(f"no topic with {MIN_FACTS}+ verified facts ({len(topics)} proposed)")
        for k, topic in enumerate(usable):
            if len(res.scripts) >= count:
                break
            words = roles.word_target(cfg, topic.get("format", "F1"))
            draft, review, feedback, prev = None, {}, None, None
            for attempt in range(2):
                sys_, user = roles.writer_prompt(cfg, brand, topic, words, feedback, prev)
                raw, _ = ask(models["writer"], sys_, user, ledger=ledger, role="writer", transport=transport, temperature=0.8)
                draft, problems = roles.validate(raw, cfg, topic, words)
                sys_, user = roles.reviewer_prompt(cfg, brand, topic, draft, problems)
                review, _ = ask(models["reviewer"], sys_, user, ledger=ledger, role="reviewer", transport=transport,
                                temperature=0.2, max_tokens=2500)
                hard = [p for p in problems if "not in the verified facts" in p or "bad direction" in p or "non-English" in p
                        or "no verified fact" in p]
                record["drafts"].append({"topic": topic.get("working_title"), "attempt": attempt + 1, "draft": draft,
                                         "problems": problems, "review": review})
                if roles.passes(review) and not hard:
                    break
                if review.get("verdict") == "reject":
                    break
                feedback = [*(review.get("required_changes") or []), *(review.get("issues") or []), *problems]
                prev = draft
            if roles.passes(review) and not hard:
                n = len(res.scripts) + 1
                path = out_dir / f"{today}-{n}-{slugify(draft['title'])}.md"
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(script_text(cfg, draft, topic, review, models, today), encoding="utf-8")
                res.scripts.append(path.relative_to(ROOT).as_posix() if path.is_relative_to(ROOT) else str(path))
            else:
                res.dropped.append(f"{topic.get('working_title')}: review {review.get('verdict')} {review.get('scores')}")
    except BudgetExceeded as e:
        res.error = str(e)
    except (LLMError, OSError, ValueError, KeyError) as e:
        res.error = f"{type(e).__name__}: {str(e)[:400]}"
    res.cost = ledger.spent
    record.update(scripts=res.scripts, dropped=res.dropped, error=res.error, calls=ledger.calls, cost_usd=res.cost)
    d = (log_dir or LOGS) / today
    d.mkdir(parents=True, exist_ok=True)
    (d / f"{channel}.json").write_text(json.dumps(record, indent=1, ensure_ascii=False), encoding="utf-8")
    return res


def run_all(needs: dict[str, int], *, con: sqlite3.Connection | None = None, today: str | None = None, transport=None,
            fetch=None) -> list[ChannelResult]:
    """needs: channel -> how many Shorts to write. Channels run in parallel (network calls)."""
    st = settings()
    recents = {ch: recent_titles(con, ch) for ch in needs}      # sqlite stays on this thread
    with ThreadPoolExecutor(max_workers=st["parallel"]) as pool:
        futs = [pool.submit(run_channel, ch, n, recent=recents[ch], today=today, transport=transport, fetch=fetch)
                for ch, n in needs.items()]
        out = [f.result() for f in futs]
    return out


def all_channels() -> list[str]:
    return [d.name for d in channel_dirs()]
