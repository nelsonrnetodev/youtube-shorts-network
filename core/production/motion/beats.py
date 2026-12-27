"""The film's pulse (P-44): something new on screen every ~2.5 seconds.

A scene lasts as long as its sentence, often 6-10 s; one picture for that long is where viewers leave.
`beats()` cuts each scene at the breaths of the narration and gives every piece another view of the same
live picture: a hard re-framing, the word being said in giant type, the picture on a card, in bands, or
with a mark drawn on it. It is computed here, from the words' times, so the picture (show.js) and the
sound cues (film.py) agree. Films without a `look` have no beats.
"""
from __future__ import annotations

import re

from core.production.motion import film_catalog

LONGEST = 2.7       # no view stays longer than this
SHORTEST = 1.05     # and none is a flicker
SLAM = 0.95         # how long a word owns the screen
SLAM_LEAST = 0.55   # an asked phrase said last in its scene holds over the cut, at least this long
SLAM_EVERY = 5.0
OPENING = 2.0       # the opening poster has the screen until about here

# Views in the order they are used; every channel starts at another place in the list, every film too
FRAMINGS = ["close", "wide", "left", "low", "wide", "right", "roll"]
PLATES = ["bands", "card", "mark"]
LONELY = re.compile(r"\b(alone|lone|lonely|single|one|two|three|last|only)\b", re.I)      # three strips would show three of a thing the words count
SPECIAL = {"ch08-words": {"names": "figures", "framings": ["near", "roll", "near", "wide"], "plates": ["card", "invert", "card"]},   # the word is the picture
           "ch07-maps": {"plates": ["card", "mark"], "fit": True},      # strips cut the place names in half
           "ch09-horror": {"framings": ["close", "wide", "left", "low", "right"], "plates": ["blackout"], "every": 11.0, "names": False}}
# Pictures that say something only when they are seen whole (a word, a chart, a timeline, a comparison): they are
# tilted, brought nearer and put on a card, never cropped to a corner or cut in strips.
WHOLE = {"ch01-space": {"orbit", "scale", "lineup", "fill", "reveal"}, "ch02-engineering": {"scale", "load", "reveal"}, "ch03-business": {"span", "flow", "stack"},
         "ch04-futuretech": {"bars", "energy", "date", "meter"}, "ch05-history": {"split", "measure", "stamp"}, "ch06-food": {"gauge", "heat", "reveal"},
         "ch07-maps": {"swap", "seal", "area", "count"}, "ch08-words": {"word", "morph", "tally", "scene", "reveal"},
         "ch10-psychology": {"wait", "scale", "link", "reveal", "date"}}
PAGES = {"note", "crossed"}      # a page fills the frame: any nearer and its first letters are off it
WRITTEN = {"telex", "note", "crossed", "quote", "phone"}      # the words on it are the picture: turned and marked, never cropped
STOP = set("""the a an of and to in on is it its that this for with was are by as at from or be been being you your but not than into
about why how what who when where which did does do so then they them their there these those have has had can could would should will just only
over under out up down off very more most some any all one two still even also because after before while during through it's that's don't
isn't wasn't didn't doesn't here now every each other another came come went go got get goes make made makes said says like really always never something someone anything everything nothing reported called known used""".split())


def _plain(w: str) -> str:
    return re.sub(r"[^\w$%.,'’-]", "", w).strip(".,'’-")


UNIT = re.compile(r"^(million|billion|trillion|percent|years?|days?|hours?|minutes?|seconds?|miles?|feet|degrees?|times|km|kilometers?|meters?|"
                  r"tons?|tonnes|pounds|people|century|light-years?|zones?|countries|letters|words|cells|stars|structures|buildings|volts|mph)$", re.I)


def strong(words: list[dict], hit: str = "") -> tuple[int, str] | None:
    """(index, text) of what is worth filling the screen with while these words are said: the writer's own `hit=`
    phrase, else a figure with its unit, else a name. A plain word is never blown up: it would mean nothing."""
    ws = [_plain(w["text"]) for w in words]
    want = [_plain(x).lower() for x in hit.split() if _plain(x)]
    if want:
        for k in range(len(ws) - len(want) + 1):
            if [w.lower() for w in ws[k:k + len(want)]] == want:
                return k, " ".join(ws[k:k + len(want)])
        return None
    for k, w in enumerate(ws):
        if re.search(r"\d", w):
            j = k
            while j + 1 < len(ws) and j - k < 2 and not re.search(r"[.?!,;:]$", words[j]["text"]) and not re.fullmatch(r"1[0-9]{3}|20[0-9]{2}", w) \
                    and (UNIT.match(ws[j + 1]) or (j + 2 < len(ws) and j == k and UNIT.match(ws[j + 2]) and len(ws[j + 1]) <= 8)):
                j += 1
            text = " ".join(ws[k:j + 1])
            if j > k or len(re.sub(r"\D", "", w)) >= 3 or re.search(r"[$%]", w):   # a bare "2" or "66" says nothing
                return k, text
    names, k = [], 1
    while k < len(ws):   # a whole name: "United States", never "United"
        j = k
        while j < len(ws) and ws[j][:1].isupper() and ws[j] != "I" and not re.search(r"[.?!:]$", words[j - 1]["text"]) and (j == k or not re.search(r"[,;]$", words[j - 1]["text"])):
            j += 1
        text = " ".join(ws[k:j])
        if j > k and 4 <= len(text) <= 18 and ws[k].lower() not in STOP:
            names.append((k, text))
        k = max(j, k + 1)
    return max(names, key=lambda x: len(x[1])) if names else None


def dull(channel: str) -> set[str]:
    """Shots of the kit that are mostly empty ground (its own `dull` list): never put on a card or in bands."""
    f = film_catalog.PROPS_DIR.parent / f"{channel}.js"
    m = re.search(r"dull: \[([^\]]*)\]", f.read_text(encoding="utf-8")) if f.exists() else None
    return set(re.findall(r'"([a-z]+)"', m.group(1))) if m else set()


def pieces(words: list[dict], hit: str = "") -> list[list[dict]]:
    """The words of one scene, cut at breaths into views of SHORTEST-LONGEST seconds, never inside the phrase `hit`."""
    out, cur = [], []
    got = strong(words, hit) if hit else None
    inside = range(got[0] + 1, got[0] + len(got[1].split())) if got else ()
    for k, w in enumerate(words):
        if cur and k not in inside:
            length, pause = w["start"] - cur[0]["start"], re.search(r"[.?!:;,—]$", cur[-1]["text"])
            if (pause and length >= SHORTEST) or (w["end"] - cur[0]["start"] > LONGEST and not (re.search(r"\d$", _plain(cur[-1]["text"])) and w["end"] - cur[0]["start"] < LONGEST + 0.7)):
                out.append(cur)
                cur = []
        cur.append(w)
    if cur:
        if out and cur[-1]["end"] - cur[0]["start"] < SHORTEST * 0.7 and cur[-1]["end"] - out[-1][0]["start"] <= LONGEST + 0.6:
            out[-1] += cur
        else:
            out.append(cur)
    return out


def beats(plan: dict, turn: dict | None = None, talk: dict | None = None) -> list[dict]:
    look = plan.get("look")
    if not look or not plan["words"]:
        return []
    ch, n = plan["channel"], int(look.get("n") or 0)
    sp = SPECIAL.get(ch, {})
    framings, plates = sp.get("framings", FRAMINGS), sp.get("plates", PLATES)
    empty = dull(ch)
    quiet = [(-1.0, OPENING)]
    if turn:
        quiet.append((turn["at"] - 0.4, plan["words"][turn["b"]]["end"] + 0.35 if turn["whole"] else turn["at"] + 0.95))
    if talk:
        quiet.append((talk["t0"] - 0.5, 1e9))      # the line for the viewer is alone on screen
    out: list[dict] = []
    f, p, last_slam, last_plate, used = n, n, -9.0, "", set()
    story = [s for s in plan["scenes"] if s["type"] != film_catalog.FOLLOW]
    for si, sc in enumerate(story):
        if not sc["text"]:
            continue
        kv = sc["kv"]
        whole = sc["type"] in WHOLE.get(ch, ()) or str(kv.get("who", "")) == "two" or "," in str(kv.get("land", ""))      # two people, two pieces of land: both stay in sight
        asked = str(sc["kv"].get("hit", ""))
        ps = pieces(plan["words"][sc["firstWord"]: sc["lastWord"] + 1], asked)
        for k, ws in enumerate(ps):
            t0 = sc["start"] if k == 0 else ws[0]["start"] - 0.05
            t1 = ps[k + 1][0]["start"] - 0.05 if k + 1 < len(ps) else sc["end"]
            free = not any(a < t1 - 0.3 and b > t0 for a, b in quiet)
            view = "wide"
            if k:   # the scene's first view is the picture itself, cut in by the film's own transition
                if k % 3 == 2 and free and not (sc["type"] in empty and not whole and plates[p % len(plates)] in ("bands", "card")) and last_plate != sc["type"] + str(si):
                    view, last_plate, p = plates[p % len(plates)], sc["type"] + str(si), p + 1
                    if view == "bands" and (whole or LONELY.search(sc["text"])):
                        view = "card"
                else:
                    view, f = framings[f % len(framings)], f + 1
                    if sc["type"] in WRITTEN or whole:
                        turns = ["near", "roll", "wide"] if whole else ["tilt", "wide"] if sc["type"] in PAGES else ["roll", "wide"]
                        view = view if view in turns else turns[f % len(turns)]
                        if out and view == out[-1]["view"]:
                            view = turns[(turns.index(view) + 1) % len(turns)]
                    elif out and view == out[-1]["view"]:
                        view, f = framings[f % len(framings)], f + 1
            b = {"t0": round(t0, 3), "t1": round(t1, 3), "view": view, "v": len(out)} | ({"whole": True} if view == "card" and (whole or sp.get("fit")) else {})
            hit = (strong(ws, asked) if asked or (si < len(story) - 1 and sp.get("names", True)) else None) if free or asked else None
            if hit and not asked and sp.get("names") == "figures" and not re.search(r"\d", hit[1]):
                hit = None      # "English" in giant letters says nothing on a channel about words
            if view == "card" and hit and free:
                b["word"], b["wordAt"] = hit[1], round(ws[hit[0]]["start"] - 0.04, 3)      # above the card, when it is said
            elif hit and asked and hit[1].lower() not in used:
                # the writer's own phrase is never lost: said last in its scene (where the punch line is), it holds over the cut
                at = ws[hit[0]]["start"] - 0.04
                said = ws[min(len(ws), hit[0] + len(hit[1].split())) - 1]["end"]
                end = min([max(at + SLAM, min(said, at + 1.6)), sc["end"] + 0.3] + [a for a, _ in quiet if a > at])
                if end - at >= SLAM_LEAST and at - last_slam >= 1.8 and not any(a <= at < e for a, e in quiet):
                    b["slam"] = {"at": round(at, 3), "end": round(end, 3), "text": hit[1], "v": (n + len(used)) % 3}
                    last_slam = at
                    used.add(hit[1].lower())
            elif hit and view not in PLATES and view not in ("invert", "blackout") and hit[1].lower() not in used:
                at = ws[hit[0]]["start"] - 0.04
                if at - last_slam >= sp.get("every", SLAM_EVERY) and not any(a < at + SLAM and e > at for a, e in quiet) and at + SLAM < sc["end"] - 0.35:
                    b["slam"] = {"at": round(at, 3), "end": round(at + SLAM, 3), "text": hit[1], "v": (n + len(used)) % 3}
                    last_slam = at
                    used.add(hit[1].lower())
            out.append(b)
    return out
