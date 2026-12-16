"""Shot vocabulary of the "film" design (P-31), one per channel.

Each channel speaks its own visual language (docs/production/art-direction/<channel>.md), so
each has its own shot kinds. A script direction picks one: `[kind: arg | arg ; key=value]`.
The writer agent sees the channel's list (core/agents/roles.py) and `check()` refuses a kind
the channel does not have. The drawing code is motion/lib/film/<channel>.js.
"""
from __future__ import annotations

# kind -> (arguments, what the viewer sees). The first kind is the channel's fallback.
CATALOG: dict[str, dict[str, tuple[str, str]]] = {
    "ch01-space": {
        "body": ("World | short label ; type=earth|moon|mars|venus|jupiter|saturn|neptune|rocky|sun|pea|craft",
                 "one world turns into sunlight inside a rotating instrument ring; a leader line reads the label"),
        "scale": ("Small thing | its size | Big thing | its size ; unit=what the number counts",
                  "starts close on the small body, pulls back in log scale until the big one fits; a ruler counts the ratio"),
        "fill": ("number | what fills what ; small=earth ; big=sun",
                 "small bodies pour into the outline of a big one while a counter rolls to the number"),
        "orbit": ("Centre | Orbiter | short label",
                  "something circles a world on a tilted orbit; velocity and pull arrows appear on the label"),
        "travel": ("From | To | time or distance ; what=light|probe",
                   "a pulse crosses the gap on a curve, the camera tracks it, the number counts up"),
        "surface": ("World | short label ; temp=465°C ; pressure=90×",
                    "the camera cranes down into the world's sky onto its ground; gauges read the conditions"),
        "lineup": ("Name | size | Name | size | Name | size ; mark=Name",
                   "bodies in a row at true relative size; the camera trucks from the smallest to the largest"),
        "readout": ("number | what it measures ; body=venus ; suffix=°C",
                    "a dial sweeps to the number in front of the world it belongs to"),
        "reveal": ("Closing line ; body=earth",
                   "pull back from the world until it is one point of light; the line rises"),
    },
    "ch02-engineering": {
        "view": ("Part | short label ; state=idle|engaged ; obj=elevator",
                 "the camera travels across the one model of the film to frame a part; a numbered callout names it"),
        "cut": ("Part | short label ; state=snap ; obj=elevator",
                "the section plane opens the model to show the part; state=snap breaks the cables first (a hook)"),
        "load": ("number of cables or members | what each carries",
                 "every load member gets a capacity bar that fills against the rated-load line"),
        "steps": ("Step one | Step two | Step three",
                  "the model plays its own sequence (e.g. overspeed, clamp, stop), each step numbered as it is said"),
        "plate": ("year | what happened ; state=platform",
                  "a drafting plate slides in, the model is pen-plotted on it and the year is stamped in red"),
        "explode": ("short label",
                    "the hero part separates along its axes with a dimension line"),
        "scale": ("short label", "a person stands beside the model at the same scale"),
        "reveal": ("Closing line ; part=shoes",
                   "pull back to the whole assembly while the hero part keeps pulsing"),
    },
    "ch03-business": {
        "object": ("Name | short label ; obj=cards|shop|press|console|club|coin|plane",
                   "a paper object drops onto the lamp-lit table and the camera leans in; a receipt slip names it"),
        "ledger": ("year | what happened ; obj=cards|shop|press|console|club|coin|plane",
                   "the next stop on the ledger tape: the year is stamped in red and its object lands beside it"),
        "flow": ("From | To | short label",
                 "tokens fly across the table from one object to another while the camera tracks them"),
        "stack": ("number | what it measures ; vs=other number ; unit=$",
                  "coin stacks rise on the table to the number (two stacks with vs=)"),
        "span": ("year | first thing | year | second thing",
                 "the camera lifts off the tape to show two dates and measures the years between them"),
    },
    "ch04-futuretech": {
        "device": ("Name | short label ; obj=chamber|torus|chip|qubit|lock|battery|sphere",
                   "light particles fly in and assemble the device as a hologram over the projector pad; the camera orbits it"),
        "quote": ("the quoted words | who said it, year",
                  "the words assemble out of light in mid-air, turning slowly; a glitch casts doubt on the claim"),
        "date": ("year | what happened ; from=earlier year",
                 "a tunnel of rings, one per year, rushes past the camera and locks on the year"),
        "energy": ("Input label | number | Output label | number ; unit=MJ ; year=2024 ; obj=chamber",
                   "a stream of light flows into the device and another flows out, particle counts at true ratio; the gain is read out"),
        "bars": ("number | what it is | number | what it is ; unit=MJ",
                 "two columns of light rise at their true ratio while the camera tilts up the tall one; the ratio is read out"),
        "meter": ("Stage ; stages=Idea,Lab,Pilot,Scale,Everyday",
                  "the channel's Readiness Meter builds in 3D and its needle swings to the stage (use it to close every film)"),
    },
    "ch05-history": {
        "plate": ("Title | short label ; draw=trajectory|orbiter|mars|burn|ship|tower|crowd|gear",
                  "a copperplate engraving etches itself line by line, the hatching floods in; a cartouche names it"),
        "stamp": ("date | short label ; draw=orbiter|ship|tower|crowd|gear",
                  "the engraving etches in and a red registry stamp hits with the date (good hook)"),
        "split": ("Side A | its value | Side B | its value",
                  "two archival sheets slide in from opposite sides and disagree; a red-pencil ≠ is scribbled between"),
        "telex": ("the key line | a header line",
                  "a telex strip feeds out over a faded engraving and types the line; red pencil underlines it"),
        "measure": ("number | what it measures ; suffix= km",
                    "brass dividers measure the gap between a path and the ground on an engraved planet; the number is inked"),
        "loupe": ("question or detail",
                  "a brass loupe glides over the evidence from the film's split shot, magnifying it"),
        "reveal": ("Closing line",
                   "the broadsheet: every plate of the film on one engraved page under the closing line"),
    },
    "ch06-food": {
        "hero": ("Name | short label",
                 "the hero ingredient drops onto the riso-printed page with squash and stretch; a sticker names it"),
        "inside": ("label | value ; part=water|starch|hull",
                   "the ingredient splits open and the camera dives into the cut face; the named part is highlighted"),
        "heat": ("Step one | Step two | Step three",
                 "the opened ingredient sits on a pan over flames: it heats, its water turns to steam, pressure arrows push out"),
        "gauge": ("number | what it measures ; suffix= kPa",
                  "a pressure gauge swings to the number while the ingredient trembles, then it bursts on the word pop"),
        "puff": ("label | second label ; ruler=yes",
                 "the burst puffs into foam with escaping steam; ruler=yes shows before/after size side by side"),
        "reveal": ("Closing line",
                   "a bowl of the result; the camera finds the one that failed and circles it"),
    },
    "ch07-maps": {
        "locate": ("Place | short label ; lon=4.93 ; lat=51.44 ; focus=Country,Country",
                   "the globe spins to the place and dives into a real map of the focus countries; borders are pen-plotted and a pin drops"),
        "count": ("number | what they are ; mode=inner",
                  "schematic: pieces of one country appear inside another while a counter runs; mode=inner adds pieces inside the pieces and zooms in"),
        "swap": ("Step one | Step two | Step three",
                 "schematic parcels change hands step by step, each step a numbered legend entry"),
        "seal": ("year | treaty or event",
                 "every border on the schematic is inked over and a red wax seal with the year is pressed on"),
        "border": ("short label ; a=Country ; b=Country",
                   "top-down street-level scene: the border line runs through tables; people move across it"),
        "reveal": ("Closing line ; n=total pieces",
                   "every piece lights up with a counter, then the map pulls back"),
    },
    "ch08-words": {
        "word": ("the word | short line ; mark=hidden part ; gloss=what it means",
                 "the word is set in physical type; the hidden part lifts out in red with a pencil gloss"),
        "scene": ("short line ; draw=ship|harbor|hourglass",
                  "a single unbroken pencil line draws the situation the word came from"),
        "tally": ("year | place | number of days ; word=old word ; mark=part",
                  "pencil tallies count the days, then the old word is set in type with its counting part marked"),
        "morph": ("word | word | word ; lang=Lang,Lang,Lang ; century=when",
                  "the word travels between languages: shared letters slide, lost ones fall, new ones drop in"),
        "reveal": ("what it really means ; word=the word ; mark=hidden part",
                   "the word, its hidden part lifted, then = and the plain meaning set in type and underlined"),
    },
    "ch09-horror": {
        "rule": ("Rule one | the rule ; extra args = more rules (Rule two: ...)",
                 "camcorder insert: the rule card under a shaking flashlight, handwritten lines"),
        "cam": ("Place | short label ; view=desk|shelves|platform ; figure=yes ; cam=03",
                "a security camera feed of the place, timestamped; figure=yes lets someone appear for a moment"),
        "clock": ("3:12 | what the rule says about that time ; cam=04",
                  "a security camera on the wall clock; the hands reach the time and the tape tears"),
        "enhance": ("what is found ; view=shelves ; note=SAME HANDWRITING",
                    "digital zoom in steps into the shelf until a tag can be read"),
        "crossed": ("the crossed-out rule | short label",
                    "the rule card with one rule struck out in ink, still readable"),
        "reveal": ("Closing line ; match=TICKET MATCHES TAG",
                   "the last feed: something slides across the desk, the tape dies, SIGNAL LOST and THIS IS FICTION"),
    },
    "ch10-psychology": {
        "test": ("short label",
                 "the experiment acted out: a blob child at a table with the treat and a timer (hook)"),
        "date": ("year | what happened ; from=earlier year",
                 "the lab wall calendar flips to the year while the researcher walks in"),
        "link": ("x-axis thing | y-axis thing ; year=1990 ; note=illustration",
                 "the children walk into place and become a scatter plot; the trend line is drawn through them (illustrative)"),
        "crowd": ("Step one | Step two | Step three ; times=10",
                  "the study grows from a few blobs to a big, diverse crowd; the effect bar halves"),
        "scale": ("what explains more | what explains less ; q=question",
                  "a balance tips toward the stronger explanation"),
        "wait": ("number | what it measures ; suffix= min ; ratio=4 ; a=group ; b=group",
                 "two children wait side by side; one timer runs ratio times longer than the other"),
        "reveal": ("Verdict ; line=closing line",
                   "the verdict is stamped over the treat while the crowd looks up"),
    },
}
# Browser libraries (paths under motion/node_modules) a kit loads; DATA_VARS wraps JSON as window globals.
LIBS = {"ch07-maps": ["d3-array/dist/d3-array.min.js", "d3-geo/dist/d3-geo.min.js",
                      "topojson-client/dist/topojson-client.min.js", "world-atlas/countries-50m.json"]}
DATA_VARS = {"world-atlas/countries-50m.json": "WORLD"}
# Models a ch02 film can be built on (kv obj= on any shot). One model per film.
MODELS = {"ch02-engineering": ["elevator"]}

# Sound cues per channel: "cut" plays on every scene change, a kind name plays on its first word.
SOUND: dict[str, dict] = {
    "ch01-space": {"cut": "swell", "cut_gain": 0.9, "scale": "whoosh", "fill": "tick", "travel": "whoosh", "readout": "tick"},
    "ch03-business": {"cut": "whoosh", "cut_gain": 0.9, "ledger": "thud", "object": "paper", "stack": "tick", "span": "swell"},
    "ch04-futuretech": {"cut": "whoosh", "cut_gain": 0.8, "date": "swell", "meter": "tick", "energy": "swell", "bars": "tick", "device": "pop"},
    "ch05-history": {"cut": "paper", "cut_gain": 1.0, "stamp": "thud", "split": "paper", "telex": "tick", "measure": "tick", "reveal": "swell"},
    "ch06-food": {"cut": "pop", "cut_gain": 0.9, "hero": "thud", "heat": "tick", "gauge": "tick", "puff": "swell", "reveal": "pop"},
    "ch07-maps": {"cut": "paper", "cut_gain": 1.0, "locate": "whoosh", "count": "tick", "seal": "thud", "swap": "tick", "reveal": "swell"},
    "ch08-words": {"cut": "tick", "cut_gain": 0.9, "word": "thud", "morph": "paper", "tally": "tick", "reveal": "thud"},
    "ch09-horror": {"cut": "tick", "cut_gain": 0.6, "clock": "tick", "enhance": "tick", "reveal": "thud"},
    "ch10-psychology": {"cut": "pop", "cut_gain": 0.8, "date": "paper", "link": "tick", "crowd": "pop", "scale": "thud", "wait": "tick", "reveal": "thud"},
    "ch02-engineering": {"cut": "paper", "cut_gain": 1.0, "cut_kind": "thud", "plate": "thud", "steps": "tick", "load": "tick"},
}

# What the writer is told the picture is, per channel (docs/production/art-direction/<channel>.md),
# and the shot that must close the film (the payoff). The first scene is the hook: any shot may open.
LOOK: dict[str, str] = {
    "ch01-space": "a planetarium instrument: lit 3D worlds, orbits and rulers in deep space, a camera that travels in log scale",
    "ch02-engineering": "a live cutaway: one axonometric paper model of the machine that the camera explores, opens and runs",
    "ch03-business": "a ledger table seen from above: real objects, paper ledgers, coins and stacks moved by hand on walnut",
    "ch04-futuretech": "a holo bench: devices assembled from glowing particles in a dark lab, energy streams and live readouts",
    "ch05-history": "an engraved chronicle: hatched copperplate drawings on parchment, typed dispatches, stamps and a loupe",
    "ch06-food": "riso kitchen macro: giant two-ink printed food, cut open to show inside, heat, steam and squash",
    "ch07-maps": "a folded plotter atlas: real borders pen-plotted on paper, a globe that zooms in, pieces counted on the map",
    "ch08-words": "living letterpress: lead type that lifts, swaps and morphs letter by letter, with one-line ink drawings",
    "ch09-horror": "night desk tapes: low-resolution grey-green security camera footage with timecode, flashlight and static",
    "ch10-psychology": "a blob lab: round pastel characters in a soft lab who take the test, form crowds and become data",
}
# key=value parameters that position the camera and never appear on screen (the number check skips them)
UNSHOWN = {"lon", "lat"}
CLOSE: dict[str, str] = {"ch03-business": "span", "ch04-futuretech": "meter"}


def closing(channel: str) -> str:
    return CLOSE.get(channel, "reveal")


def assets(channel: str) -> list[str]:
    """What every film render of this channel uses, as registered in production/assets.yaml (QA check 3)."""
    from core.production.themes import FILM
    fams = list(dict.fromkeys(f[0] for f in FILM.get(channel, [])))
    libs = [f"code/{rel.split('/')[0]}" for rel in LIBS.get(channel, []) if not rel.endswith(".json")]
    data = ["data/natural-earth-countries-50m"] if any(r.startswith("world-atlas/") for r in LIBS.get(channel, [])) else []
    return ["template/film", *libs, *data, *[f"font/{f}" for f in fams]]


def kinds() -> set[str]:
    return {k for c in CATALOG.values() for k in c}


def has_kit(channel: str) -> bool:
    return channel in CATALOG


def check(channel: str, kind: str) -> str | None:
    """An error message when `kind` is not a shot this channel can draw."""
    if channel not in CATALOG:
        return f"{channel} has no film kit"
    if kind not in CATALOG[channel]:
        return f"'{kind}' is not a {channel} shot; use one of: {', '.join(CATALOG[channel])}"
    return None


def help_text(channel: str) -> str:
    """The channel's shot list, for the writer prompt."""
    return "\n".join(f"[{k}: {a}]\n    {d}" for k, (a, d) in CATALOG.get(channel, {}).items())
