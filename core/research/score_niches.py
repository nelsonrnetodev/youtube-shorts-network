#!/usr/bin/env python3
"""Rank niche candidates from research/niche_candidates.yaml.

Usage:
    python core/research/score_niches.py            # print markdown table
    python core/research/score_niches.py --top 10   # only the top N

Scores in the YAML are analyst estimates. This script only makes the weighting
explicit and reproducible, so the ranking can be re-run after real data arrives.
"""
from __future__ import annotations

import argparse
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "research" / "niche_candidates.yaml"


def load(path: Path = DATA) -> dict:
    with path.open(encoding="utf-8") as fh:
        return yaml.safe_load(fh)


def weighted_score(scores: dict, weights: dict) -> float:
    missing = set(weights) - set(scores)
    if missing:
        raise ValueError(f"missing score dimensions: {sorted(missing)}")
    return sum(scores[k] * w for k, w in weights.items())


def rank(data: dict) -> list[dict]:
    weights = data["weights"]
    total = sum(weights.values())
    if abs(total - 1.0) > 1e-6:
        raise ValueError(f"weights must sum to 1.0 (got {total})")
    rows = []
    for c in data["candidates"]:
        rows.append({**c, "total": round(weighted_score(c["scores"], weights), 2)})
    return sorted(rows, key=lambda r: r["total"], reverse=True)


def to_markdown(rows: list[dict], weights: dict) -> str:
    dims = list(weights)
    head = "| # | Niche | " + " | ".join(dims) + " | **Score** |"
    sep = "|---|---|" + "---|" * len(dims) + "---|"
    lines = [head, sep]
    for i, r in enumerate(rows, 1):
        vals = " | ".join(str(r["scores"][d]) for d in dims)
        lines.append(f"| {i} | {r['name']} (`{r['id']}`) | {vals} | **{r['total']:.2f}** |")
    return "\n".join(lines)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--top", type=int, default=0)
    args = ap.parse_args()
    data = load()
    rows = rank(data)
    if args.top:
        rows = rows[: args.top]
    print(to_markdown(rows, data["weights"]))


if __name__ == "__main__":
    main()
