"""Load and validate per-channel configuration (channels/<id>/config/channel.yaml).

The channel config is the single source of truth for each channel's strategy. Every
other part of the system (script generation, production templates, publishing, analytics)
reads it, so adding an 11th channel = adding one folder with a valid config.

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
    "pillars", "formats", "hooks", "ideas", "narration", "editing", "retention", "cta",
    "growth", "policy_guardrails", "cadence",
]
COUNTS = {"pillars": 5, "formats": 5, "hooks": 5, "ideas": 10}
HEX = re.compile(r"^#[0-9A-Fa-f]{6}$")
FORMAT_TYPES = {"short", "long", "series"}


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
        if f.get("type") not in FORMAT_TYPES:
            errs.append(f"{cid}: format {f.get('id')} has invalid type {f.get('type')!r}")
        if not f.get("structure"):
            errs.append(f"{cid}: format {f.get('id')} needs a structure")
    if not any(f.get("type") == "long" for f in cfg["formats"]):
        errs.append(f"{cid}: needs at least one long-form format (Shorts-first, long-form-anchored)")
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
