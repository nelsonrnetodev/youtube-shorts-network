"""Script -> timed edit plan (the JSON props the Remotion templates render).

A script body is a sequence of visual directions and narration:

    [word: musculus | Latin: little mouse]       <- starts a scene of type "word"
    In Latin, mus meant mouse, and musculus...    <- narration spoken during that scene

Direction grammar: `[type: positional | positional; key=value; key=value]`.
Scene types: title, word, route, number, date, card, tape, map. Any other bracket is a
note for the editor and does not start a scene.

Timing comes from (in order of preference):
1. word timepoints returned by text-to-speech (core/production/tts.py);
2. a recorded narration file: words spread across its length in proportion to their characters;
3. an estimate at the channel's narration pace (for silent previews).
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field

import yaml

from core.channels.channel_config import ROOT
from core.pipeline.scripts import Script, wpm_for
from core.production.motion import film_catalog

SCENE_TYPES = {"title", "word", "route", "number", "date", "card", "tape", "map",
               "hook", "icon", "compare", "steps", "quote", "reveal"}   # last row: explainer design (P-27)
SCENE_TYPES |= film_catalog.kinds() | {film_catalog.FOLLOW, "story"}   # film design (P-31): each channel's own shot kinds
DIRECTION_LINE = re.compile(r"^\s*\[([a-z]+):\s*(.*?)\]\s*$")
INLINE_NOTE = re.compile(r"\[[^\]]*\]")
WORD = re.compile(r"\S+")

FPS = 30
LEAD_IN_S = 0.35        # silence before the first word
SCENE_GAP_S = 0.30      # breath between scenes (estimate mode)
SENTENCE_GAP_S = 0.18   # breath after . ! ? (estimate mode)
TAIL_S = 1.4            # hold at the end, so the loop does not cut the last word
TAIL_FOLLOW_S = 0.7     # after the subscribe call: a still card makes people swipe before the loop (P-44)


@dataclass
class Scene:
    type: str
    args: list[str]
    kv: dict[str, str]
    text: str
    words: list[int] = field(default_factory=list)   # indexes into the timeline's words
    start: float = 0.0
    end: float = 0.0


def parse_direction(body: str) -> tuple[list[str], dict[str, str]]:
    args, kv = [], {}
    for part in body.split(";"):
        part = part.strip()
        if not part:
            continue
        if "=" in part and "|" not in part.split("=", 1)[0]:
            k, v = part.split("=", 1)
            kv[k.strip()] = v.strip()
        else:
            args += [a.strip() for a in part.split("|")]
    return args, kv


def scenes_of(s: Script) -> list[Scene]:
    scenes: list[Scene] = []
    for line in s.body.splitlines():
        m = DIRECTION_LINE.match(line)
        if m and m.group(1) in SCENE_TYPES:
            args, kv = parse_direction(m.group(2))
            scenes.append(Scene(m.group(1), args, kv, ""))
            continue
        if m:   # a direction no kit draws: dropping it would silently merge its lines into the shot before
            raise ValueError(f"unknown shot kind [{m.group(1)}: ...]; known kinds: {', '.join(sorted(SCENE_TYPES))}")
        text = " ".join(INLINE_NOTE.sub(" ", line).split())
        if not text:
            continue
        if not scenes:
            scenes.append(Scene("title", [s.meta.get("title", "")], {}, ""))
        scenes[-1].text = (scenes[-1].text + " " + text).strip()
    if not scenes:
        raise ValueError(f"{s.path}: no narration")
    return scenes


def _estimate(tokens: list[tuple[str, int]], wpm: float) -> list[tuple[float, float]]:
    per_word = 60.0 / wpm
    avg_len = sum(len(t) for t, _ in tokens) / max(len(tokens), 1)
    out, t, last_scene = [], LEAD_IN_S, 0
    for tok, sc in tokens:
        if sc != last_scene:
            t += SCENE_GAP_S
            last_scene = sc
        d = per_word * (0.6 + 0.4 * len(tok) / avg_len)
        out.append((t, t + d))
        t += d
        if tok[-1:] in ".!?":
            t += SENTENCE_GAP_S
    return out


def _proportional(tokens: list[tuple[str, int]], duration: float) -> list[tuple[float, float]]:
    weights = [len(t) + 1 for t, _ in tokens]
    total = sum(weights)
    out, t = [], LEAD_IN_S
    span = max(duration - LEAD_IN_S - 0.2, 0.5)
    for w in weights:
        d = span * w / total
        out.append((t, t + d))
        t += d
    return out


def brand_name(channel: str) -> str:
    """The channel's public name, shown on the subscribe call."""
    try:
        text = (ROOT / "channels" / channel / "brand" / "brand.yaml").read_text(encoding="utf-8")
    except OSError:
        return ""
    return str(yaml.safe_load(text).get("name") or "")


def build(s: Script, cfg: dict, theme: dict, *, timings: list[tuple[float, float]] | None = None,
          audio: str | None = None, audio_duration: float | None = None, preview: bool = False) -> dict:
    scenes = scenes_of(s)
    tokens = [(w, i) for i, sc in enumerate(scenes) for w in WORD.findall(sc.text)]
    if timings is not None:
        if len(timings) != len(tokens):
            raise ValueError(f"{len(timings)} timepoints for {len(tokens)} words")
        times = timings
    elif audio_duration:
        times = _proportional(tokens, audio_duration)
    else:
        times = _estimate(tokens, wpm_for(cfg))
    words = [{"text": w, "start": round(a, 3), "end": round(b, 3), "scene": i} for (w, i), (a, b) in zip(tokens, times)]
    for i, sc in enumerate(scenes):
        idx = [k for k, w in enumerate(words) if w["scene"] == i]
        sc.words = idx
        sc.start = words[idx[0]]["start"] - (LEAD_IN_S if i == 0 else SCENE_GAP_S * 0.5) if idx else 0.0
    for i, sc in enumerate(scenes):
        nxt = scenes[i + 1].start if i + 1 < len(scenes) else None
        last = words[sc.words[-1]]["end"] if sc.words else sc.start + 1.0
        hold = 0.0 if sc.type == film_catalog.FOLLOW else film_catalog.END_HOLD.get(s.channel, 0.0)
        sc.end = nxt if nxt is not None else last + (TAIL_FOLLOW_S if sc.type == film_catalog.FOLLOW else TAIL_S) + hold
    scenes[0].start = 0.0
    total = max(scenes[-1].end, (audio_duration or 0) + 0.3)
    series = s.meta.get("series") or None
    return {
        "channel": s.channel,
        "title": s.meta.get("title", ""),
        "fps": FPS,
        "durationInFrames": int(round(total * FPS)),
        "theme": theme,
        "series": series,
        "fiction": s.meta.get("fiction") is True,
        "film": s.meta.get("film") or None,      # story design (P-48): which film file draws it
        "look": s.meta.get("look") or None,      # this film's own look (P-43); None draws the kit as it was
        "name": brand_name(s.channel),
        "preview": preview,
        "audio": audio,
        "scenes": [{"type": sc.type, "args": sc.args, "kv": sc.kv, "text": sc.text,
                    "start": round(sc.start, 3), "end": round(sc.end, 3), "firstWord": sc.words[0] if sc.words else 0,
                    "lastWord": sc.words[-1] if sc.words else 0} for sc in scenes],
        "words": words,
    }
