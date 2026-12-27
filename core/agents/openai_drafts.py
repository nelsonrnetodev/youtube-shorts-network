"""Research and writing on the OpenAI API, review by Claude (P-30).

Runs in GitHub Actions at 07:30 America/Sao_Paulo (`.github/workflows/agents.yml`), where the
`OPENAI_API_KEY` secret lives. Per channel:

1. scout   - one call: topics for the channel, each with 2-4 source pages the model knows
             (official pages first, reference works as fallback). No paid web search by default.
2. fetch   - the code downloads those pages itself (free) and keeps the passages that match the topic.
3. facts   - one call per topic: 4-6 facts whose quotes are copied from the downloaded text. The code
             then checks every quote against that text and drops what is not on it.
4. writer  - one call per chosen topic (plus one automatic fix call if the code checks fail).

The drafts go to channels/<id>/scripts/review/ for the 08:30 Claude session, which reviews and edits
them once (docs/production/agents-runbook.md). Spend is counted from the API's own usage numbers and
stops at the run budget (network.yaml agents.openai.budget_usd).
"""
from __future__ import annotations

import json
import os
import re
import sqlite3
import urllib.error
import urllib.request
from dataclasses import dataclass, field
from datetime import date
from pathlib import Path
from typing import Callable

import yaml

from core.agents import retention, roles, sources
from core.agents import run as agents
from core.channels.channel_config import ROOT, load

API = "https://api.openai.com/v1"
# USD per 1M tokens (input, output), from OpenAI's pricing page. Unknown models are priced high on
# purpose, so the budget stops early rather than late.
PRICES = {"gpt-5-nano": (0.05, 0.40), "gpt-5-mini": (0.25, 2.00), "gpt-5": (1.25, 10.00),
          "gpt-4.1-nano": (0.10, 0.40), "gpt-4.1-mini": (0.40, 1.60), "gpt-4o-mini": (0.15, 0.60)}
UNKNOWN_PRICE = (2.50, 10.00)
WEB_SEARCH_CALL_USD = 0.01
PREFERENCE = ["gpt-5-mini", "gpt-4.1-mini", "gpt-4o-mini"]
MIN_WRITE_FACTS = 4
PAGE_CHARS = 9000

Transport = Callable[[str, dict | None], dict]


class BudgetExceeded(RuntimeError):
    pass


@dataclass
class Budget:
    limit: float
    spent: float = 0.0
    calls: list[dict] = field(default_factory=list)

    def charge(self, model: str, usage: dict, searches: int, step: str) -> float:
        pin, pout = next((v for k, v in sorted(PRICES.items(), key=lambda kv: -len(kv[0])) if model.startswith(k)), UNKNOWN_PRICE)
        usd = (usage.get("input_tokens", 0) * pin + usage.get("output_tokens", 0) * pout) / 1e6 + searches * WEB_SEARCH_CALL_USD
        self.spent += usd
        self.calls.append({"step": step, "model": model, "input_tokens": usage.get("input_tokens", 0),
                           "output_tokens": usage.get("output_tokens", 0), "searches": searches, "usd": round(usd, 5)})
        return usd

    def check(self) -> None:
        if self.spent >= self.limit:
            raise BudgetExceeded(f"budget reached: ${self.spent:.3f} of ${self.limit:.2f}")


def settings() -> dict:
    net = yaml.safe_load((ROOT / "network" / "network.yaml").read_text(encoding="utf-8"))
    o = (net.get("agents") or {}).get("openai") or {}
    return {"budget_usd": float(o.get("budget_usd", 0.60)), "models": o.get("models") or PREFERENCE,
            "web_search": bool(o.get("web_search", False)), "spare": int(o.get("spare_drafts", 1)),
            "reasoning": o.get("reasoning", "low")}


def _http(url: str, body: dict | None) -> dict:
    key = os.environ.get("OPENAI_API_KEY", "")
    if not key:
        raise RuntimeError("OPENAI_API_KEY is not set")
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method="POST" if body is not None else "GET",
                                 headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=240) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"OpenAI HTTP {e.code}: {e.read()[:400].decode(errors='replace')}") from None


def pick_model(preference: list[str], transport: Transport = _http) -> str:
    """The first model of the preference list that this key can use."""
    try:
        have = {m["id"] for m in transport(f"{API}/models", None).get("data", [])}
    except RuntimeError:
        return preference[0]
    return next((m for m in preference if m in have), preference[0])


def parse_json(text: str) -> dict:
    text = text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?|```$", "", text, flags=re.M).strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        a, b = text.find("{"), text.rfind("}")
        if a >= 0 and b > a:
            return json.loads(text[a:b + 1])
        raise


class Client:
    def __init__(self, model: str, budget: Budget, *, reasoning: str = "low", transport: Transport = _http):
        self.model, self.budget, self.reasoning, self.transport = model, budget, reasoning, transport

    def ask(self, system: str, user: str, *, step: str, search: bool = False, max_output: int = 6000) -> dict:
        self.budget.check()
        body: dict = {"model": self.model, "instructions": system, "input": user, "max_output_tokens": max_output}
        if self.model.startswith(("gpt-5", "o")):
            body["reasoning"] = {"effort": self.reasoning}
        if search:
            body["tools"] = [{"type": "web_search", "search_context_size": "low"}]
            body["max_tool_calls"] = 4
        else:
            body["text"] = {"format": {"type": "json_object"}}
        r = self.transport(f"{API}/responses", body)
        searches = sum(1 for o in r.get("output", []) if o.get("type") == "web_search_call")
        self.budget.charge(self.model, r.get("usage") or {}, searches, step)
        text = "".join(c.get("text", "") for o in r.get("output", []) if o.get("type") == "message"
                       for c in o.get("content", []) if c.get("type") == "output_text")
        return parse_json(text)


# ---------------------------------------------------------------- pages

def passages(text: str, topic: dict, limit: int = PAGE_CHARS) -> str:
    """The parts of a page that are about the topic, in page order, up to `limit` characters."""
    text = re.sub(r"\s+", " ", text).strip()
    if len(text) <= limit:
        return text
    words = {w for w in re.findall(r"[a-z]{4,}", " ".join(str(topic.get(k, "")) for k in ("working_title", "angle")).lower())}
    chunks = [text[i:i + 700] for i in range(0, len(text), 700)]
    score = [(sum(w in c.lower() for w in words) + (1 if re.search(r"\d", c) else 0), i) for i, c in enumerate(chunks)]
    keep, total = set(), 0
    for s, i in sorted(score, key=lambda t: (-t[0], t[1])):
        if total + len(chunks[i]) > limit:
            break
        keep.add(i)
        total += len(chunks[i])
    return " … ".join(chunks[i] for i in sorted(keep))


def fetch_pages(urls: list[str], fetch=None, max_pages: int = 3) -> dict[str, str]:
    fetch = fetch or sources._fetch
    out = {}
    for u in urls:
        if len(out) >= max_pages:
            break
        if not sources.allowed(u):
            continue
        try:
            out[u] = sources.page_text(fetch(u))
        except (urllib.error.URLError, TimeoutError, ValueError, OSError):
            continue
    return out


def check_facts(facts: list[dict], pages: dict[str, str]) -> list[dict]:
    """Keep the facts whose quote is on the downloaded page and whose numbers are in the quote."""
    kept, n = [], 0
    for f in facts:
        url, quote, claim = str(f.get("source_url", "")), str(f.get("quote", "")), str(f.get("claim", ""))
        text = pages.get(url)
        if text and sources.quote_on_page(quote, text) and sources.numbers(claim) <= sources.numbers(quote):
            n += 1
            kept.append({"id": f"f{n}", "claim": claim, "source_url": url, "quote": quote})
    return kept


# ---------------------------------------------------------------- one channel

@dataclass
class ChannelRun:
    channel: str
    wanted: int
    written: list[str] = field(default_factory=list)
    notes: list[str] = field(default_factory=list)


def review_dir(channel: str) -> Path:
    return ROOT / "channels" / channel / "scripts" / "review"


def draft_channel(channel: str, wanted: int, client: Client, *, con: sqlite3.Connection | None = None,
                  today: str | None = None, fetch=None, web_search: bool = False, spare: int = 1,
                  out_dir: Path | None = None) -> ChannelRun:
    cfg = load(ROOT / "channels" / channel)
    brand = yaml.safe_load((ROOT / "channels" / channel / "brand" / "brand.yaml").read_text(encoding="utf-8"))
    today = today or date.today().isoformat()
    run = ChannelRun(channel, wanted)
    st = agents.settings()
    n_topics = max(st["max_topics"], wanted + 2)
    recent = agents.recent_titles(con, channel)
    fic = roles.fiction(cfg)
    if fic:
        system, user = roles.researcher_prompt(cfg, brand, recent, [], n_topics, today)
        topics = client.ask(system, user, step=f"{channel} scout").get("topics") or []
        ranked = [(0, t) for t in topics]
    else:
        signals = agents.market_signals(cfg) if st["signals"] else []
        system, user = roles.scout_prompt(cfg, brand, recent, signals, n_topics, today, web_search)
        topics = client.ask(system, user, step=f"{channel} scout", search=web_search).get("topics") or []
        ranked = []
        for t in topics:
            pages = fetch_pages([str(u) for u in (t.get("sources") or [])], fetch)
            if not pages:
                run.notes.append(f"{t.get('working_title')}: no source page could be downloaded")
                continue
            system, user = roles.facts_prompt(cfg, t, {u: passages(x, t) for u, x in pages.items()})
            facts = check_facts(client.ask(system, user, step=f"{channel} facts").get("facts") or [], pages)
            if len(facts) < MIN_WRITE_FACTS:
                run.notes.append(f"{t.get('working_title')}: {len(facts)} facts on the pages, {MIN_WRITE_FACTS} needed")
                continue
            ranked.append((len(facts), {**{k: v for k, v in t.items() if k != "sources"}, "facts": facts}))
        ranked.sort(key=lambda r: -r[0])
    out = out_dir or review_dir(channel)
    out.mkdir(parents=True, exist_ok=True)
    k = len(list(out.glob(f"{today}-*.json")))
    for _, topic in ranked[: wanted + spare]:
        words = roles.word_target(cfg, topic.get("format", "F1"))
        system, user = roles.writer_prompt(cfg, brand, topic, words, None, None)
        draft = client.ask(system, user, step=f"{channel} writer", max_output=8000)
        fixed, problems = roles.validate(draft, cfg, topic, words)
        # a draft that only loses viewers is not paid for twice: the Claude editor rewrites it for free (P-44)
        hard = [p for p in agents.blocking(problems) if not p.startswith(retention.LOSES)]
        if hard:
            system, user = roles.writer_prompt(cfg, brand, topic, words, hard, draft)
            draft = client.ask(system, user, step=f"{channel} writer fix", max_output=8000)
            fixed, problems = roles.validate(draft, cfg, topic, words)
            hard = agents.blocking(problems, similar=False)   # still too similar: the reviewer reorders it
        if hard:
            run.notes.append(f"{draft.get('title') or topic.get('working_title')}: dropped, {'; '.join(hard)[:200]}")
            continue
        k += 1
        path = out / f"{today}-{k}.json"
        path.write_text(json.dumps({
            "channel": channel, "date": today, "topic": topic, "draft": fixed, "review": {}, "revisions": 0,
            "agents": {"researcher": f"openai {client.model}", "writer": f"openai {client.model}",
                       "reviewer": "claude-code (opus)"}}, indent=1, ensure_ascii=False), encoding="utf-8")
        run.written.append(path.relative_to(ROOT).as_posix() if path.is_relative_to(ROOT) else str(path))
    return run


def channel_order(need: dict[str, int], today: str, only: str | None = None) -> list[str]:
    """Channels to draft for, in the order the budget is spent. The start rotates every day, so when
    the budget runs out it is never the same channels (ch09, ch10...) that are left without a draft."""
    chans = sorted(ch for ch, n in need.items() if n > 0 and (not only or ch == only))
    if not chans:
        return []
    k = date.fromisoformat(today).toordinal() % len(chans)
    return chans[k:] + chans[:k]


def draft_all(need: dict[str, int], *, budget: float | None = None, con=None, today: str | None = None,
              transport: Transport = _http, fetch=None, only: str | None = None) -> dict:
    st = settings()
    today = today or date.today().isoformat()
    b = Budget(budget if budget is not None else st["budget_usd"])
    model = pick_model(st["models"], transport)
    client = Client(model, b, reasoning=st["reasoning"], transport=transport)
    report = {"date": today, "model": model, "budget_usd": b.limit, "channels": {}}
    order = channel_order(need, today, only)
    for i, ch in enumerate(order):
        n = need[ch]
        try:
            r = draft_channel(ch, n, client, con=con, today=today, fetch=fetch, web_search=st["web_search"], spare=st["spare"])
            report["channels"][ch] = {"wanted": n, "written": r.written, "notes": r.notes}
        except BudgetExceeded as e:
            for rest in order[i:]:
                report["channels"][rest] = {"wanted": need[rest], "written": [], "notes": [str(e)]}
            break
        except (RuntimeError, ValueError, KeyError, json.JSONDecodeError) as e:
            report["channels"][ch] = {"wanted": n, "written": [], "notes": [f"error: {str(e)[:300]}"]}
    report["spent_usd"] = round(b.spent, 4)
    report["calls"] = b.calls
    logd = agents.LOGS / today
    logd.mkdir(parents=True, exist_ok=True)
    (logd / "openai-run.json").write_text(json.dumps(report, indent=1, ensure_ascii=False), encoding="utf-8")
    return report


# ---------------------------------------------------------------- after Claude's review

def pending_reviews() -> list[Path]:
    return sorted(ROOT.glob("channels/*/scripts/review/*.json"))


def accept(need: dict[str, int], *, today: str | None = None) -> list[str]:
    """Reviewed drafts that pass the code checks move to scripts/drafts/ (best first, up to each
    channel's need); the rest are logged and removed."""
    lines = []
    by_ch: dict[str, list[tuple[float, Path, dict]]] = {}
    for p in pending_reviews():
        try:
            d, problems, _, _ = agents.check(p)
        except (ValueError, KeyError, OSError) as e:
            lines.append(f"{p.name}: unreadable ({e})")
            continue
        hard = agents.blocking(problems, similar=False)
        sc = sum(float(v) for v in ((d.get("review") or {}).get("scores") or {}).values())
        sc -= 5 * (len(agents.blocking(problems)) - len(hard))   # between two good drafts, the one unlike the last films
        if hard:
            _drop(p, d, hard, today)
            lines.append(f"{d['channel']} {p.name}: dropped, {'; '.join(hard)[:200]}")
        else:
            by_ch.setdefault(d["channel"], []).append((sc, p, d))
    for ch, items in sorted(by_ch.items()):
        items.sort(key=lambda t: -t[0])
        dd = agents.drafts_dir(ch)
        dd.mkdir(parents=True, exist_ok=True)
        for i, (sc, p, d) in enumerate(items):
            if i < need.get(ch, 0):
                n = 1
                day = d.get("date") or today or date.today().isoformat()
                while (dd / f"{day}-{n}.json").exists():
                    n += 1
                target = dd / f"{day}-{n}.json"
                target.write_text(p.read_text(encoding="utf-8"), encoding="utf-8")
                p.unlink()
                lines.append(f"{ch} {p.name}: accepted -> {target.relative_to(ROOT).as_posix()}")
            else:
                _drop(p, d, ["spare: the channel's slots are already filled"], today)
                lines.append(f"{ch} {p.name}: spare, not needed")
    return lines


def _drop(p: Path, d: dict, why: list[str], today: str | None) -> None:
    logd = agents.LOGS / (d.get("date") or today or date.today().isoformat())
    logd.mkdir(parents=True, exist_ok=True)
    (logd / f"{d.get('channel', 'unknown')}-review-{p.stem}.json").write_text(
        json.dumps({**d, "result": {"script": "", "problems": why}}, indent=1, ensure_ascii=False), encoding="utf-8")
    p.unlink(missing_ok=True)
