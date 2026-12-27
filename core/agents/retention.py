"""What keeps a viewer past the first 25 seconds, as rules the code can check (P-44).

Read as a viewer, the films lost attention in the script before the picture: the title and the first line gave the
answer away, the rest was a list of facts and dates told to nobody, and one picture stayed for 10 seconds or more.
So every draft names the one `question` it holds open and the `answer` the viewer waits for, and:

- the answer is in neither title nor opening, and is not spoken before ANSWER_AT of the story;
- the film is short (words()), its scenes and sentences are short;
- it talks to the viewer or asks them something; dates and figures are few;
- it ends on `talk`, one line the viewer answers in the comments or passes on to somebody (P-46);
- at least HITS scenes carry `hit=`, the words slammed on screen as they are said (beats.py).

`example()` is one script per channel written this way (channels/<id>/config/example.yaml), shown to the writer and the reviewer.
"""
from __future__ import annotations

import json
import re

import yaml

from core.channels.channel_config import ROOT
from core.production.motion import film_catalog

LOSES = "loses viewers:"    # like "too similar:": the writer and the reviewer must fix it, it never empties a slot on the runner
SECONDS = (30, 42)          # the story, without the subscribe call (the real voice says ~145 words a minute)
SECONDS_FICTION = (44, 58)
SCENE_WORDS = 21
SENTENCE_WORDS = 17
ANSWER_AT = 0.55
HITS = 3
FIGURES = 6
YEARS = 2
TALK_WORDS = 13
STEPS = ("hook", "guess", "turn", "payoff")


def fiction(channel: str) -> bool:
    return channel == "ch09-horror"


def seconds(channel: str) -> tuple[int, int]:
    return SECONDS_FICTION if fiction(channel) else SECONDS


def _norm(s: str) -> list[str]:
    return re.findall(r"[a-z0-9']+", str(s).lower().replace("’", "'").replace(",", ""))


def find(phrase: str, words: list[str]) -> int:
    """Index of the phrase in the words, or -1."""
    p = _norm(phrase)
    return next((k for k in range(len(words) - len(p) + 1) if words[k:k + len(p)] == p), -1) if p else -1


def _story(draft: dict) -> list[dict]:
    return [s for s in draft.get("scenes") or [] if not str(s.get("direction", "")).strip().startswith(f"[{film_catalog.FOLLOW}:")]


SEND = re.compile(r"\b(tell|send|show|ask|warn)\b", re.I)
STALE = re.compile(r"\b(comments?|like (this|and)|let (me|us) know|what do you think|did you know|share this|thoughts)\b", re.I)


def talk_at(talk: str, words: list[str]) -> int:
    """Index in the story's words where the line handed to the viewer begins: it must be the very last thing said (-1: it is not)."""
    n = len(_norm(talk))
    return len(words) - n if n and words[-n:] == _norm(talk) else -1


HIT = re.compile(r"\s*;\s*hit=([^;\]]*)")


def repair(draft: dict) -> dict:
    """A `hit=` whose words are not said in its scene, or are too many for the screen, is dropped: the film could not time it."""
    out = []
    for s in draft.get("scenes") or []:
        d = str(s.get("direction", ""))
        m = HIT.search(d)
        if m and not (1 <= len(_norm(m.group(1))) <= 5 and find(m.group(1), _norm(s.get("narration", ""))) >= 0):
            s = {**s, "direction": HIT.sub("", d)}
        out.append(s)
    return {**draft, "scenes": out}


def problems(draft: dict, cfg: dict) -> list[str]:
    ch, out, story = cfg["id"], [], _story(draft)
    text = " ".join(str(s.get("narration", "")) for s in story)
    words = _norm(text)
    if not words:
        return out
    say = lambda x: out.append(f"{LOSES} {x}")  # noqa: E731
    talk = str(draft.get("talk") or "").strip()
    told = max(1, len(words) - len(_norm(talk)))      # the story itself, without the line handed to the viewer
    question, answer = str(draft.get("question") or "").strip(), str(draft.get("answer") or "").strip()
    if not question or not answer:
        say('name the one "question" the film holds open and the "answer" (1-5 words, spoken near the end)')
    else:
        at = find(answer, words)
        if at < 0:
            say(f"the answer {answer!r} is never spoken")
        elif at < ANSWER_AT * told:
            say(f"the answer {answer!r} is given away at {at / told:.0%} of the story: not before {ANSWER_AT:.0%}")
        for where, line in (("title", draft.get("title")), ("opening", (draft.get("opening") or {}).get("text"))):
            if find(answer, _norm(line or "")) >= 0:
                say(f"the {where} already tells the answer {answer!r}")
    if not talk:
        say('name the "talk" line: the last thing said before the subscribe call, that the viewer answers or passes on')
    else:
        if talk_at(talk, words) < 0:
            say(f"the talk line {talk!r} must be the last sentence of the last story scene, word for word")
        if len(talk.split()) > TALK_WORDS:
            say(f"the talk line has {len(talk.split())} words (max {TALK_WORDS})")
        if STALE.search(talk) or not (talk.endswith("?") or SEND.search(talk)):
            say(f"nobody answers {talk!r}: ask for a side, a choice or a confession, or say who to tell it to")
    film = bool(draft.get("film"))     # a story film (P-48): one take that moves with every sentence, so no cut or hit= rule
    for k, s in enumerate([] if film else story):
        n = len(str(s.get("narration", "")).split()) - (len(talk.split()) if talk and k == len(story) - 1 else 0)
        if n > SCENE_WORDS:
            say(f"scene {k + 1} has {n} words on one picture (max {SCENE_WORDS}): split it")
    long = [x for x in re.split(r"(?<=[.?!:])\s+", text) if len(x.split()) > SENTENCE_WORDS]
    if long:
        say(f"sentence of {len(long[0].split())} words (max {SENTENCE_WORDS}): {long[0][:70]!r}")
    if not fiction(ch):
        if not re.search(r"\byou(r|'re|'ll|'d)?\b", text, re.I) and text.count("?") < 2:
            say("it talks to nobody: say \"you\", or ask the viewer something they can answer in their head")
        figures = re.findall(r"\d[\d,.]*", text)
        years = {x for x in re.findall(r"\b1[0-9]{3}\b|\b20[0-9]{2}\b", text)}
        if len(figures) > FIGURES:
            say(f"{len(figures)} figures: nobody remembers more than {FIGURES}; keep the ones that shock")
        if len(years) > YEARS:
            say(f"{len(years)} dates: it sounds like an encyclopedia; keep at most {YEARS}")
    hits = sum(bool(HIT.search(str(s.get("direction", "")))) for s in story)
    if hits < HITS and not film:
        say(f"{hits} scenes with hit= (at least {HITS}): choose the spoken words that must be slammed on screen")
    return out


def example(channel: str) -> dict:
    f = ROOT / "channels" / channel / "config" / "example.yaml"
    return yaml.safe_load(f.read_text(encoding="utf-8")) if f.exists() else {}


def prompt(cfg: dict) -> str:
    ch, ex = cfg["id"], example(cfg["id"])
    fic = fiction(ch)
    shown = {k: ex[k] for k in ("title", "question", "answer", "talk", "opening", "scenes") if k in ex}
    return f"""Hold the viewer (the owner's rule: whoever is still there at 25 seconds must want the last line):
- One open question. Write it in "question", and in "answer" the 1-5 words that settle it. The title, the opening and the first
  half of the story make the viewer NEED the answer and never tell it; those exact words are spoken only near the end.
- The ladder. 0-3 s: {'the thing that is wrong tonight' if fic else 'the strangest true thing, or a situation with "you" in it'}. By 8 s: {'the routine, and the first detail that does not fit' if fic else 'the guess everybody makes, and it is wrong'}. By 15 s:
  it gets stranger or costs more. 18-25 s: the turn. Last: the answer, then a closing line that makes the first line mean something new.
- "talk": the very last sentence before the subscribe call, at most {TALK_WORDS} words, spoken in the last story scene right after the closing line.
  It makes the viewer write a comment or send the film on. Either a question with two honest sides, a choice or a confession, about THIS story
  ("Clean cheese or holes: which one do you keep?", "Be honest: would you have pressed it?"), or who to pass it to and why ("Send this to
  someone who always says nice."). It must be answerable in one word or one name. Never "what do you think?", never "comment below", never a
  quiz about a fact, never a question whose answer is obvious to everybody.
- Every scene must raise "and then?" or "so why?". A scene that only adds a fact is cut, even a good fact. Join scenes with but, so,
  except, not with "also" or "and in 1934".
- Talk like a person telling a friend: sentences of 3 to 12 words (never over {SENTENCE_WORDS}), scenes of 6 to {SCENE_WORDS} words.{'' if fic else f' Say "you".'}
  {'' if fic else f'At most {YEARS} dates and {FIGURES} figures in the whole film.'} No names of authors, places or companies the story does not need.
- `; hit=words` on a direction (at least {HITS} scenes, not all): 1-4 words of THAT scene's narration, copied exactly, slammed on the whole screen
  as they are said. Choose the words that hurt or surprise ("the lake freezes", "$250,000"), never a plain word ("times", "called").
Example of the standard for this channel (copy its rhythm and structure, NEVER its topic, facts or lines):
{json.dumps(shown, ensure_ascii=False)}"""
