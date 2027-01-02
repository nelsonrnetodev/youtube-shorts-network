"""Mechanical fact check: every fact the researcher proposes must be found on its source page.

The researcher returns (claim, source_url, quote). This module fetches the page and keeps the
fact only if the quote is really on it (normalised text; tolerant to whitespace, quotes,
dashes and HTML) and every number in the claim also appears in the quote. A model can
invent a citation; it cannot make a page say something it does not.
"""
from __future__ import annotations

import html as _html
import re
import time
import urllib.error
import urllib.parse
import http.client
import urllib.request
from typing import Callable

UA = "Mozilla/5.0 (compatible; ShortsNetworkFactCheck/1.0)"
MAX_BYTES = 3_000_000
BLOCKED_HOSTS = ("youtube.com", "youtu.be", "tiktok.com", "instagram.com", "facebook.com", "x.com", "twitter.com",
                 "reddit.com", "quora.com", "pinterest.")
# Sites that refuse the GitHub runner's downloads, so a fact sourced there always fails the final check
# on the runner even when it passes in the review session (merriam-webster.com, 2026-12-21).
RUNNER_UNREACHABLE = ("merriam-webster.com",)

Fetch = Callable[[str], str]
BUSY = (429, 503)            # "ask again later": Wikipedia answers 429 when ten drafts are checked in a row (2027-01-02)
WAITS = (8, 20, 45)          # seconds before each new try, unless the site names its own (at most a minute)


def _fetch(url: str) -> str:
    """Download a page. Every failure is a ValueError or OSError, which the callers treat as
    "page not read": a model-written source such as "https://x/y.pdf (FAO report)" once crashed
    the whole agents run with http.client.InvalidURL (2026-12-21)."""
    if not url or any(c.isspace() or ord(c) < 32 for c in url):
        raise ValueError(f"not a plain URL: {url[:120]!r}")
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "text/html,application/xhtml+xml,text/plain"})
    for wait in (*WAITS, None):
        try:
            with urllib.request.urlopen(req, timeout=25) as r:
                raw = r.read(MAX_BYTES)
                charset = r.headers.get_content_charset() or "utf-8"
            break
        except urllib.error.HTTPError as e:
            if e.code not in BUSY or wait is None:
                raise
            asked = str((e.headers or {}).get("Retry-After") or "")
            time.sleep(min(60, int(asked)) if asked.isdigit() and int(asked) else wait)
        except http.client.HTTPException as e:
            raise ValueError(f"bad response or URL: {e}") from e
    return raw.decode(charset, errors="replace")


def page_text(markup: str) -> str:
    markup = re.sub(r"(?is)<(script|style|noscript|svg)\b.*?</\1>", " ", markup)
    markup = re.sub(r"(?s)<[^>]+>", " ", markup)
    return _html.unescape(markup)


def norm_text(s: str) -> str:
    s = s.lower().replace(" ", " ")
    s = re.sub(r"[‘’‛`´]", "'", s)
    s = re.sub(r"[“”„]", '"', s)
    s = re.sub(r"[‐-―−]", "-", s)
    s = re.sub(r"\[\d+\]", " ", s)                   # wiki footnote markers
    s = re.sub(r"[^a-z0-9%.,'\-\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


NUM = re.compile(r"\d+(?:[.,]\d+)*")


def numbers(s: str) -> set[str]:
    return {n.replace(",", "").rstrip(".") for n in NUM.findall(s)}


def quote_on_page(quote: str, text: str) -> bool:
    q, t = norm_text(quote), norm_text(text)
    if len(q) < 20:
        return False
    if q in t:
        return True
    # tolerate small differences (punctuation, a dropped word): 90% of the quote's 4-word shingles present
    w = q.split()
    if len(w) < 6:
        return False
    grams = [" ".join(w[k:k + 4]) for k in range(len(w) - 3)]
    return sum(g in t for g in grams) / len(grams) >= 0.9


def allowed(url: str) -> bool:
    try:
        u = urllib.parse.urlparse(url)
    except ValueError:
        return False
    return u.scheme in ("http", "https") and bool(u.netloc) and not any(b in u.netloc.lower() for b in BLOCKED_HOSTS)


def verify(facts: list[dict], fetch: Fetch | None = None) -> list[dict]:
    """Each fact gets `verified` (bool) and `why`. Pages are fetched once per URL."""
    fetch = fetch or _fetch
    pages: dict[str, str | None] = {}
    out = []
    for f in facts:
        url, quote, claim = str(f.get("source_url", "")), str(f.get("quote", "")), str(f.get("claim", ""))
        r = dict(f)
        if any(h in urllib.parse.urlparse(url).netloc.lower() for h in RUNNER_UNREACHABLE):
            r.update(verified=False, why="source refuses the GitHub runner's downloads: cite another page")
        elif not allowed(url):
            r.update(verified=False, why="source not allowed (social/video site or bad URL)")
        else:
            if url not in pages:
                try:
                    pages[url] = page_text(fetch(url))
                except (urllib.error.URLError, TimeoutError, ValueError, OSError) as e:
                    pages[url] = None
                    r["fetch_error"] = str(e)[:200]
            text = pages[url]
            if text is None:
                r.update(verified=False, why="page could not be fetched")
            elif not quote_on_page(quote, text):
                r.update(verified=False, why="quote not found on the page")
            elif not numbers(claim) <= numbers(quote):
                r.update(verified=False, why=f"claim numbers {sorted(numbers(claim) - numbers(quote))} not in the quote")
            else:
                r.update(verified=True, why="quote found on the page")
        out.append(r)
    return out
