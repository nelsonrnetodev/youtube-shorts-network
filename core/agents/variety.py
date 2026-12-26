"""Keeps the Shorts of one channel different from each other (P-43).

A channel keeps its voice, fonts and way of drawing (rule 7), but no two films in a row may look or
run the same. The history is the channel's own published scripts (channels/<id>/scripts/auto), so the
daily session, the runner and a re-render all see the same past and make the same choice:

- `look()`      the film's palette, captions, cuts, framing, twist card, ending, subscribe card and opening
                poster; every one of them rotates, so consecutive films share almost nothing
- `shapes()`    the way the story is told (myth, quiz, countdown...), least used first
- `problems()`  what makes a draft too close to the last films (same first shot, same shot sequence,
                same way of starting the title) and what would lose viewers (long scenes, no twist)
- `repair()`    guarantees the opening line and the spoken subscribe call
- `prompt()`    the same rules, told to the writer and the reviewer with the last films listed
"""
from __future__ import annotations

import re
from difflib import SequenceMatcher
from pathlib import Path

import yaml

from core.channels.channel_config import ROOT
from core.production.motion import film_catalog

KEEP = 8                    # films of the channel's past that count
SAME = 0.85                 # shot sequences this alike read as the same film
SCENE_WORDS = 30            # a longer scene leaves one picture on screen for more than ~11 s
OPENING_WORDS = (2, 10)
SIMILAR = "too similar:"    # prefix of the problems the writer and reviewer must fix, but that never empty a slot on the runner

CAPTIONS = ["own", "loud", "tag"]
CUTS = ["own", "whip", "print", "lens", "fold"]
FRAMES = {"": ["straight", "tilt", "close", "lean"], "ch01-space": ["straight", "tilt", "lean"], "ch02-engineering": ["straight", "tilt"],
          "ch03-business": ["straight", "tilt", "lean"], "ch05-history": ["straight", "tilt", "lean"], "ch06-food": ["straight", "tilt", "lean"],
          "ch08-words": ["straight", "tilt", "lean"], "ch09-horror": ["straight", "close"], "ch10-psychology": ["straight", "tilt", "lean"]}
PAYOFFS = {"": [None, "tape", "window", "slam", "echo"], "ch09-horror": [None, "dread", None, "tape"]}
FOLLOWS = {"": ["card", "takeover", "mini", "rows"], "ch09-horror": ["card", "rows", "takeover"]}
# opening posters (motion/lib/film/show.js): the ones any line can use, and the ones made for one kind of line
OPENINGS = {"": ["slam", "window", "split", "tape", "echo"], "ch09-horror": ["dread", "split", "window", "tape"]}
SPECIAL = {"myth": "myth", "number": "number", "versus": "versus", "question": "quiz"}
OPENING_KINDS = ["statement", "question", "myth", "number", "versus"]

SHAPES = {
    "myth": "Myth vs truth: state what everybody believes as if it were true, then break it and prove it.",
    "quiz": "Quiz: ask one question the viewer can answer in their head, make them commit, then show who was right and why.",
    "countdown": "Countdown: three clues or reasons counted down 3, 2, 1, the strongest one last.",
    "versus": "Versus: two things go head to head on one point; the viewer picks a side before the verdict.",
    "you-are-there": "You are there: second person, present tense, the viewer is inside the scene and must decide or react.",
    "mystery": "Mystery: open on a detail that makes no sense, rule out the obvious answer, then reveal the real one.",
    "backwards": "Backwards: open on the final result, then rewind step by step to the small cause.",
    "one-object": "One object: a single thing tells the whole story; keep going back to it as its meaning changes.",
    "mistake": "The mistake: somebody (or everybody) gets it wrong on screen; show the exact moment it goes wrong and the fix.",
}
FICTION_SHAPES = {
    "rules": "The rules: a short list of house rules; the last one is broken.",
    "log": "The log: timed entries of one night, each a little more wrong.",
    "object": "The object: one found thing that changes every time he looks at it.",
    "message": "The message: somebody writes or calls; the replies stop making sense.",
    "wrong-room": "The wrong room: a place he knows well has one thing that was not there before.",
    "instructions": "The instructions: the man before him left a warning that he understands too late.",
    "countdown": "The countdown: something gets closer at each stop, floor or minute.",
}
TWIST = re.compile(r"^(but|except|until|yet|then|instead|wrong|plot)$", re.I)


def fiction_channel(channel: str) -> bool:
    return channel == "ch09-horror"


def all_shapes(channel: str) -> dict[str, str]:
    return FICTION_SHAPES if fiction_channel(channel) else SHAPES


def _pick(table: dict, channel: str) -> list:
    return table.get(channel, table[""])


# ---------------------------------------------------------------- the past

def past(channel: str, *, skip_title: str = "", keep: int = KEEP, folder: Path | None = None) -> list[dict]:
    """The channel's last films, newest first: title, shot kinds, look, shape and subscribe line."""
    out = []
    folder = folder or ROOT / "channels" / channel / "scripts" / "auto"
    for p in sorted(folder.glob("*.md"), reverse=True):
        try:
            _, front, body = p.read_text(encoding="utf-8").split("---\n", 2)
            meta = yaml.safe_load(front) or {}
        except (ValueError, OSError, yaml.YAMLError):
            continue
        title = str(meta.get("title", "")).strip()
        if skip_title and title == skip_title.strip():   # the same film, written before (a re-run)
            continue
        shots = re.findall(r"^\s*\[([a-z]+):\s*(.*?)\]\s*$", body, re.M)
        out.append({"title": title, "kinds": [k for k, _ in shots if k != film_catalog.FOLLOW],
                    "look": meta.get("look") or {}, "shape": str(meta.get("shape") or ""),
                    "follow": next((b.split(";")[0].strip() for k, b in shots if k == film_catalog.FOLLOW), "")})
        if len(out) >= keep:
            break
    return out


def _turned(options: list, channel: str) -> list:
    """The options starting at this channel's own place, so ten channels do not all begin with the first one."""
    k = int(re.sub(r"\D", "", channel) or 0) % len(options)
    return options[k:] + options[:k]


def _least_used(options: list, used: list) -> list:
    """Options ordered by how long ago they were used (never used first); `used` is newest first."""
    return sorted(options, key=lambda o: (-(used.index(o) if o in used else 10**6), options.index(o)))


def shapes(channel: str, history: list[dict]) -> list[str]:
    return _least_used(_turned(list(all_shapes(channel)), channel), [h["shape"] for h in history])


# ---------------------------------------------------------------- the look

def opening_style(channel: str, opening: dict, history: list[dict]) -> str:
    """The poster of the opening: the one made for this kind of line when it is fresh, else the least used."""
    used = [str((h["look"].get("open") or {}).get("style", "")) for h in history]
    kind, text = str(opening.get("kind", "")), str(opening.get("text", ""))
    special = None if fiction_channel(channel) else SPECIAL.get(kind)
    fits = {"number": re.search(r"\d", text), "versus": re.search(r"\s(vs\.?|versus|or)\s", text, re.I)}.get(special, True)
    if special and fits and special not in used[:2]:
        return special
    return _least_used(_turned(_pick(OPENINGS, channel), channel), used)[0]


def look(channel: str, draft: dict, history: list[dict]) -> dict:
    """Everything that makes this film look unlike the channel's last ones. The steps are of different
    lengths, so the combination does not come back for months."""
    n = next((int(h["look"]["n"]) for h in history if str(h["look"].get("n", "")).isdigit()),
             int(re.sub(r"\D", "", channel) or 0)) + 1   # each channel starts at its own step, so the ten differ on the same day too
    pal, fr, pay, fol = film_catalog.LOOKS[channel], _pick(FRAMES, channel), _pick(PAYOFFS, channel), _pick(FOLLOWS, channel)
    opening = draft.get("opening") or {}
    out = {"n": n, "palette": pal[n % len(pal)], "captions": CAPTIONS[n % 3], "cuts": CUTS[(n * 2 + n // 5) % 5],
           "frame": fr[(n + n // len(fr)) % len(fr)], "turn": (n + n // 3) % 3, "payoff": pay[(n * 2 + n // len(pay)) % len(pay)],
           "follow": fol[n % len(fol)], "open": {"style": opening_style(channel, opening, history), "text": str(opening.get("text", ""))}}
    if out["follow"] == "mini":   # the film keeps playing in the small window: a poster in it would say the line twice
        out["payoff"] = None
    return out


# ---------------------------------------------------------------- the draft

def opening_from_title(title: str) -> str:
    """The first clause of the title when it can stand alone, else the whole title."""
    first = re.split(r"(?<=[.?!])\s|:\s", title.strip(), maxsplit=1)[0].strip()
    return (first if 3 <= len(first.split()) <= OPENING_WORDS[1] else title.strip()).rstrip(".")


def subscribe_line(cfg: dict, history: list[dict]) -> dict:
    lines = (cfg.get("cta") or {}).get("subscribe") or [{"show": "A new Short every day", "say": "Subscribe for a new one every day."}]
    order = _least_used([x["show"] for x in lines], [h["follow"] for h in history])
    return next(x for x in lines if x["show"] == order[0])


def repair(draft: dict, cfg: dict, history: list[dict]) -> dict:
    """The parts every film must have: an opening line, a story shape and the subscribe call as its last scene."""
    draft = dict(draft)
    op = draft.get("opening") if isinstance(draft.get("opening"), dict) else {}
    text = " ".join(str(op.get("text") or "").split()).rstrip(".")
    if not OPENING_WORDS[0] <= len(text.split()) <= OPENING_WORDS[1]:
        text = opening_from_title(str(draft.get("title", "")))
    kind = op.get("kind") if op.get("kind") in OPENING_KINDS else ("question" if text.endswith("?") else "statement")
    draft["opening"] = {"kind": kind, "text": text}
    if draft.get("shape") not in all_shapes(cfg["id"]):
        draft["shape"] = ""
    is_follow = lambda s: str(s.get("direction", "")).strip().startswith(f"[{film_catalog.FOLLOW}:")  # noqa: E731
    scenes = list(draft.get("scenes") or [])
    mine = scenes[-1] if scenes and is_follow(scenes[-1]) else None
    scenes = [s for s in scenes if not is_follow(s)]
    said = str((mine or {}).get("narration", ""))
    if not mine or not re.search(r"\bsubscribe\b", said, re.I) or len(said.split()) > 16:
        x = subscribe_line(cfg, history)
        mine = {"direction": f"[{film_catalog.FOLLOW}: {x['show']}]", "narration": x["say"]}
    draft["scenes"] = scenes + [mine] if scenes else scenes
    return draft


def problems(draft: dict, cfg: dict, history: list[dict]) -> list[str]:
    ch, out = cfg["id"], []
    scenes = [s for s in draft.get("scenes") or []]
    kinds = [m.group(1) for s in scenes if (m := re.match(r"\[([a-z]+):", str(s.get("direction", "")))) and m.group(1) != film_catalog.FOLLOW]
    if kinds and history:
        last = [h["kinds"][0] for h in history[:2] if h["kinds"]]
        if kinds[0] in last:
            out.append(f"{SIMILAR} it opens on a [{kinds[0]}] shot like one of the last two films; open on another kind")
        for h in history[:4]:
            r = SequenceMatcher(None, kinds, h["kinds"]).ratio()
            if len(kinds) > 3 and r >= SAME:
                out.append(f"{SIMILAR} its shots run like {h['title']!r} ({' '.join(h['kinds'])}); change the order and kinds")
                break
        first = re.sub(r"[^a-z]", "", str(draft.get("title", "")).lower().split(" ")[0]) if draft.get("title") else ""
        firsts = [re.sub(r"[^a-z]", "", h["title"].lower().split(" ")[0]) for h in history[:3] if h["title"]]
        if first and first not in ("the", "a", "an", "your") and firsts.count(first) >= 2:
            out.append(f"{SIMILAR} the title starts with {first!r} like the last ones; start it another way")
        if draft.get("shape") and draft["shape"] in [h["shape"] for h in history[:2]]:
            out.append(f"{SIMILAR} the story is told as {draft['shape']!r} again; use another shape")
    for k, s in enumerate(scenes):
        n = len(str(s.get("narration", "")).split())
        if n > SCENE_WORDS:
            out.append(f"scene {k + 1}: {n} words on one picture (max {SCENE_WORDS}): split it, a still picture loses viewers")
    if twist([w for s in scenes for w in str(s.get("narration", "")).split()], None) is None:
        out.append("no twist: add a sentence of 2-5 words in the middle that turns the story (\"But there's a catch.\"); it is slammed on screen")
    return out


def twist(words: list[str], times: list[tuple[float, float]] | None, window: tuple[float, float] = (0.28, 0.86)) -> tuple[int, int, bool] | None:
    """(first word, last word, whole) of the line that turns the story: the first sentence of the middle that
    opens with But, Then, Until... A sentence of 2-5 words is shown whole; of a longer one, only its first word."""
    n, long = len(words), None
    total = times[-1][1] if times else n
    for k in range(1, n):
        at = (times[k][0] if times else k) / max(total, 1e-6)
        if not window[0] <= at <= window[1] or not re.search(r"[.?!:]$", words[k - 1]) or not TWIST.match(re.sub(r"[^A-Za-z]", "", words[k])):
            continue
        for j in range(k + 1, min(k + 5, n)):
            if re.search(r"[.?!:,;—]$", words[j]):
                return k, j, True
        long = long or (k, k, False)
    return long if times else None


# ---------------------------------------------------------------- the prompts

def prompt(cfg: dict, history: list[dict]) -> str:
    ch = cfg["id"]
    past_ = "\n".join(f"  - {h['title']} :: shots {' '.join(h['kinds'])}" + (f" :: told as {h['shape']}" if h["shape"] else "") for h in history[:5]) or "  (none yet)"
    opts = shapes(ch, history)[:4]
    x = subscribe_line(cfg, history)
    ban = sorted({h["kinds"][0] for h in history[:2] if h["kinds"]})
    kinds_ = "statement" if fiction_channel(ch) else '"statement", "question", "myth" (a false belief, stamped MYTH?), "number" (a verified figure fills the screen) or "versus" ("A vs B")'
    return f"""Different from the last films, and impossible to swipe away (the owner's top complaint is that this channel's videos look alike):
- The channel's last films:
{past_}
- Do not open on these shot kinds: {', '.join(ban) or 'none'}. Do not repeat a shot sequence above. Do not start the title like them.
- Tell this story in one of these shapes (put its id in "shape"), whichever fits the material best:
{chr(10).join(f'  - {k}: {all_shapes(ch)[k]}' for k in opts)}
- "opening": the hook in giant letters over the picture for the first 2 seconds; its first frame is what people see in the feed.
  2-7 words, a line that opens a question the viewer needs answered, true to the video, not a copy of the title or of the
  first sentence. "kind" is {kinds_}. A figure in it must be a verified one.
- First sentence: at most 12 words, straight into the strangest part. No greeting, no "did you know", no "in this video".
- Every scene is one short beat: 8 to 22 words, then the picture changes. Never more than {SCENE_WORDS}.
- In the middle of the video, one sentence of 2-5 words turns the story ("But there's a catch." "Then it stopped."). It starts
  with But, Then, Until, Yet or Except and is slammed on screen. Before it, the viewer thinks they know the answer.
- Hold the answer back: the payoff comes in the last story scene, not before.
- After the payoff, the last scene is the subscribe call: [{film_catalog.FOLLOW}: 2-5 words on screen] with one spoken sentence of
  at most 12 words that contains the word "subscribe" and says what the viewer gets tomorrow{", in the narrator's own voice" if fiction_channel(ch) else ""}.
  Example: [{film_catalog.FOLLOW}: {x['show']}] "{x['say']}" It is short: no "like", no "hit the bell", no thanks for watching."""
