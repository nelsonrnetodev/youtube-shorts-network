"""Load and validate per-channel configuration (channels/<id>/config/channel.yaml).

The channel config is the single source of truth for each channel's strategy. Every
other part of the system (script generation, production templates, publishing, analytics)
reads it, so adding an 11th channel = adding one folder with a valid config.

The network is Shorts-only (decision D-06): long-form formats, long-form CTAs and long-form
cadence are rejected, every format must fit the 3-minute Shorts limit, and every channel
declares a story engine (each Short is a complete short story with an arc).

    python -m core.channels.channel_config          # validate all channels, exit 1 on error
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
CHANNELS_DIR = ROOT / "channels"

REQUIRED_TOP = [
    "id", "codename", "status", "wave", "role", "niche", "subniche", "audience",
    "value_proposition", "positioning", "personality", "tone", "differentiator",
    "viral_potential", "monetization_potential", "competitors", "aesthetic", "sonic",
    "pillars", "formats", "hooks", "story_engine", "ideas", "narration", "editing", "retention", "cta",
    "growth", "policy_guardrails", "cadence",
]
COUNTS = {"pillars": 5, "formats": 5, "hooks": 5, "ideas": 10}
HEX = re.compile(r"^#[0-9A-Fa-f]{6}$")
FORMAT_TYPES = {"short", "series"}   # Shorts-only network (D-06): no "long"
SHORTS_MAX_SECONDS = 180             # YouTube Shorts limit (up to 3 minutes)
STORY_KEYS = ("protagonist", "arc", "serialization", "truth")
SECONDS = re.compile(r"(\d+)\s*s\b")


def max_seconds(duration: str) -> int | None:
    """Largest number of seconds in a duration like "45-70s per episode"; None if not in seconds."""
    if re.search(r"\b(min|minutes?|h|hours?)\b", duration):
        return None
    nums = [int(n) for n in re.findall(r"\d+", duration)] if SECONDS.search(duration) else []
    return max(nums) if nums else None


def channel_dirs() -> list[Path]:
    return sorted(p for p in CHANNELS_DIR.iterdir() if (p / "config" / "channel.yaml").exists())


def load(channel_dir: Path) -> dict:
    with (channel_dir / "config" / "channel.yaml").open(encoding="utf-8") as fh:
        return yaml.safe_load(fh)


def load_all() -> list[dict]:
    return [load(d) for d in channel_dirs()]


def validate(cfg: dict, folder: str | None = None) -> list[str]:
    errs: list[str] = []
    cid = cfg.get("id", "?")
    for key in REQUIRED_TOP:
        if key not in cfg or cfg[key] in (None, "", []):
            errs.append(f"{cid}: missing '{key}'")
    if errs:
        return errs
    if folder and folder != cid:
        errs.append(f"{cid}: folder name '{folder}' != id")
    for key, n in COUNTS.items():
        if len(cfg[key]) != n:
            errs.append(f"{cid}: '{key}' must have exactly {n} items (has {len(cfg[key])})")
    if cfg["wave"] not in (1, 2):
        errs.append(f"{cid}: wave must be 1 or 2")

    pillar_names = {p["name"] for p in cfg["pillars"]}
    format_ids = {f["id"] for f in cfg["formats"]}
    for f in cfg["formats"]:
        fid = f.get("id")
        if f.get("type") == "long":
            errs.append(f"{cid}: format {fid} is long-form; the network is Shorts-only (D-06)")
        elif f.get("type") not in FORMAT_TYPES:
            errs.append(f"{cid}: format {fid} has invalid type {f.get('type')!r}")
        if not f.get("structure"):
            errs.append(f"{cid}: format {fid} needs a structure")
        secs = max_seconds(str(f.get("duration", "")))
        if secs is None or secs > SHORTS_MAX_SECONDS:
            errs.append(f"{cid}: format {fid} duration {f.get('duration')!r} must be seconds, <= {SHORTS_MAX_SECONDS}s")
    if not any(f.get("type") == "series" for f in cfg["formats"]):
        errs.append(f"{cid}: needs at least one serialized story format (type: series)")
    se = cfg["story_engine"]
    for k in STORY_KEYS:
        if not se.get(k):
            errs.append(f"{cid}: story_engine missing '{k}'")
    if len(se.get("arc") or []) < 4:
        errs.append(f"{cid}: story_engine.arc needs at least 4 beats (hook, stakes, turn, payoff)")
    if "longform" in cfg["cta"] or not cfg["cta"].get("shorts") or not cfg["cta"].get("community"):
        errs.append(f"{cid}: cta must have 'shorts' and 'community' (no 'longform', D-06)")
    lines = cfg["cta"].get("subscribe") or []
    if len(lines) < 4 or any("subscribe" not in str(x.get("say", "")).lower() or len(str(x.get("say", "")).split()) > 12 or not x.get("show") for x in lines):
        errs.append(f"{cid}: cta.subscribe needs 4+ lines with 'show' and a 'say' of at most 12 words that contains 'subscribe' (P-43)")
    for k, v in cfg["cadence"].items():
        if re.search(r"long[- ]?form", str(v), re.I):
            errs.append(f"{cid}: cadence.{k} mentions long-form (D-06: Shorts-only)")
    for i, idea in enumerate(cfg["ideas"], 1):
        if idea.get("pillar") not in pillar_names:
            errs.append(f"{cid}: idea {i} pillar {idea.get('pillar')!r} not in pillars")
        if idea.get("format") not in format_ids:
            errs.append(f"{cid}: idea {i} format {idea.get('format')!r} not in formats")
    used_pillars = {i["pillar"] for i in cfg["ideas"]}
    if len(used_pillars) < 4:
        errs.append(f"{cid}: initial ideas should cover at least 4 of 5 pillars")
    for c in cfg["aesthetic"].get("palette", []):
        if not HEX.match(str(c.get("hex", ""))):
            errs.append(f"{cid}: invalid hex {c.get('hex')!r}")
        if set(c) != {"name", "hex", "role"}:
            errs.append(f"{cid}: palette colour {c.get('name')!r} has stray keys {sorted(set(c) - {'name', 'hex', 'role'})} (quote the role)")
    if not cfg["policy_guardrails"]:
        errs.append(f"{cid}: needs policy guardrails")
    return errs


def validate_network(cfgs: list[dict]) -> list[str]:
    errs: list[str] = []
    for field in ("id", "codename"):
        seen: dict[str, int] = {}
        for c in cfgs:
            seen[c[field]] = seen.get(c[field], 0) + 1
        errs += [f"duplicate {field}: {k}" for k, v in seen.items() if v > 1]
    styles = [c["aesthetic"]["style"] for c in cfgs]
    if len(set(styles)) != len(styles):
        errs.append("each channel needs a distinct aesthetic style (rule R4)")
    primaries = [c["aesthetic"]["palette"][0]["hex"].upper() for c in cfgs]
    if len(set(primaries)) != len(primaries):
        errs.append("background colors must differ across channels")
    return errs


def main() -> int:
    errs: list[str] = []
    cfgs = []
    for d in channel_dirs():
        cfg = load(d)
        cfgs.append(cfg)
        errs += validate(cfg, d.name)
    errs += validate_network(cfgs)
    for e in errs:
        print(f"ERROR {e}")
    print(f"{len(cfgs)} channels checked, {len(errs)} errors")
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main())
