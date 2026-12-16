"""Script files: Markdown with a YAML front matter, one file per Short.

Location: channels/<id>/scripts/<slug>.md  (template: docs/architecture/script-template.md)

    ---
    channel: ch09-horror
    title: "Missed Call From My Own Number"
    format: F2                  # id from the channel config
    hook: H2                    # hook template used (for hook testing)
    idea: "Missed Call From My Own Number"   # optional: idea title it comes from
    series: {name: "Season 1: Marrow Lake", episode: 1, of: 6}   # optional
    unique_insight: "..."       # the thesis/reveal only this video has (QA check 1)
    original: true              # written by us, not read from a site, Reddit or the news (QA 2)
    fiction: true               # true only for the horror channel (stories labelled fiction)
    sources: ["https://..."]    # required for factual channels (QA 8)
    draft: true                 # scripts written by the scheduled run; nothing is narrated until a person fact-checks and removes it
    synthetic_media: false      # realistic AI depiction of a real person, place or event? (QA 5)
    sensitive_advice: false     # gives health/finance/legal/political advice? (QA 6, blocks)
    paid_product_placement: false
    duration_s: 62              # planned length; estimated from word count if missing
    description: "..."          # YouTube description (optional; generated if missing)
    tags: [horror, scary story]
    assets: [music/dark-drone-01.wav, art/ep1-motel.png]   # paths registered in the assets table
    ---
    Narration text (what the narrator says). [Bracketed lines are visual directions and are not counted.]
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path

import yaml

FRONT = re.compile(r"\A---\s*\n(.*?)\n---\s*\n?(.*)\Z", re.S)
DIRECTION = re.compile(r"\[[^\]]*\]")


@dataclass
class Script:
    path: Path
    meta: dict
    body: str
    narration: str = field(init=False)

    def __post_init__(self) -> None:
        self.narration = " ".join(DIRECTION.sub(" ", self.body).split())

    @property
    def channel(self) -> str:
        return self.meta.get("channel", "")

    @property
    def words(self) -> int:
        return len(re.findall(r"[A-Za-z0-9']+", self.narration))

    def estimated_seconds(self, wpm: float) -> float:
        return round(self.words / wpm * 60, 1) if wpm else 0.0

    def duration(self, wpm: float) -> float:
        d = self.meta.get("duration_s")
        return float(d) if d else self.estimated_seconds(wpm)


def parse(path: Path | str) -> Script:
    p = Path(path)
    text = p.read_text(encoding="utf-8")
    m = FRONT.match(text)
    if not m:
        raise ValueError(f"{p}: missing YAML front matter (--- ... ---)")
    meta = yaml.safe_load(m.group(1)) or {}
    if not isinstance(meta, dict):
        raise ValueError(f"{p}: front matter must be a mapping")
    return Script(p, meta, m.group(2).strip())


def wpm_for(cfg: dict) -> float:
    """Middle of the channel's narration pace, e.g. '125-140' -> 132.5."""
    nums = [float(x) for x in re.findall(r"\d+(?:\.\d+)?", str(cfg.get("narration", {}).get("pace_wpm", "")))]
    return sum(nums) / len(nums) if nums else 150.0


def shingles(text: str, n: int = 5) -> set[str]:
    w = re.findall(r"[a-z0-9']+", text.lower())
    return {" ".join(w[i:i + n]) for i in range(max(len(w) - n + 1, 0))}


def jaccard(a: set[str], b: set[str]) -> float:
    return len(a & b) / len(a | b) if a and b else 0.0
