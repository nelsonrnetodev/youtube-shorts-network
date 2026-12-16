"""OpenRouter chat client for the daily agents (P-26): JSON answers, cost accounting, retries.

The key is never printed: in the cloud session the network proxy injects it; in GitHub Actions
it comes from the OPENROUTER_API_KEY secret. Every call records its model, tokens and the cost
that OpenRouter reports (usage.cost), so a run can stop at its budget.
"""
from __future__ import annotations

import json
import os
import re
import time
import urllib.error
import urllib.request
from dataclasses import dataclass, field
from typing import Callable

API = "https://openrouter.ai/api/v1/chat/completions"

Transport = Callable[[dict], dict]


class LLMError(RuntimeError):
    pass


class BudgetExceeded(LLMError):
    pass


def _http(body: dict) -> dict:
    key = os.environ.get("OPENROUTER_API_KEY") or "proxy-injected"
    req = urllib.request.Request(API, data=json.dumps(body).encode(), method="POST", headers={
        "Authorization": f"Bearer {key}", "Content-Type": "application/json",
        "X-Title": "Shorts Network agents"})
    last = None
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                return json.loads(r.read())
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")[:400]
            last = LLMError(f"OpenRouter {e.code}: {msg}")
            if e.code in (402,):
                raise LLMError(f"OpenRouter 402 (no credit): {msg}") from None
            if e.code not in (408, 429, 500, 502, 503, 504):
                raise last from None
        except (urllib.error.URLError, TimeoutError) as e:
            last = LLMError(f"OpenRouter unreachable: {e}")
        time.sleep(2 ** attempt * 3)
    raise last or LLMError("OpenRouter failed")


def extract_json(text: str) -> dict:
    """The first JSON object in a reply (models sometimes wrap it in prose or a code fence)."""
    text = text.strip()
    fence = re.search(r"```(?:json)?\s*(\{.*\})\s*```", text, re.S)
    if fence:
        text = fence.group(1)
    start = text.find("{")
    if start < 0:
        raise LLMError("no JSON object in the reply")
    depth, in_str, esc = 0, False, False
    for k in range(start, len(text)):
        ch = text[k]
        if in_str:
            if esc:
                esc = False
            elif ch == "\\":
                esc = True
            elif ch == '"':
                in_str = False
            continue
        if ch == '"':
            in_str = True
        elif ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                return json.loads(text[start:k + 1])
    raise LLMError("unterminated JSON object in the reply")


@dataclass
class Ledger:
    """Spend of one run; raises BudgetExceeded before a call that would pass the cap."""
    budget_usd: float
    calls: list[dict] = field(default_factory=list)

    @property
    def spent(self) -> float:
        return round(sum(c["cost"] for c in self.calls), 6)

    def check(self) -> None:
        if self.spent >= self.budget_usd:
            raise BudgetExceeded(f"agent budget ${self.budget_usd:.2f} reached (spent ${self.spent:.4f})")


def ask(model: str, system: str, user: str, *, ledger: Ledger, role: str, web: bool = False, max_tokens: int = 6000,
        temperature: float = 0.6, transport: Transport | None = None) -> tuple[dict, dict]:
    """One JSON-answering call. Returns (parsed JSON, call record)."""
    ledger.check()
    body = {"model": model, "max_tokens": max_tokens, "temperature": temperature, "usage": {"include": True},
            "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}]}
    if web:
        body["plugins"] = [{"id": "web", "max_results": 6}]
    send = transport or _http
    out, rec = None, None
    for attempt in range(2):
        res = send(body)
        msg = (res.get("choices") or [{}])[0].get("message") or {}
        usage = res.get("usage") or {}
        rec = {"role": role, "model": res.get("model", model), "prompt_tokens": usage.get("prompt_tokens", 0),
               "completion_tokens": usage.get("completion_tokens", 0), "cost": float(usage.get("cost") or 0.0),
               "citations": [a.get("url_citation", {}).get("url") for a in msg.get("annotations") or []
                             if a.get("type") == "url_citation"]}
        ledger.calls.append(rec)
        try:
            out = extract_json(msg.get("content") or "")
            break
        except (LLMError, json.JSONDecodeError) as e:
            if attempt:
                raise LLMError(f"{role}: reply was not valid JSON ({e})") from None
            body["messages"].append({"role": "assistant", "content": msg.get("content") or ""})
            body["messages"].append({"role": "user", "content": "Reply again with ONLY the JSON object, valid JSON, nothing else."})
    return out, rec
