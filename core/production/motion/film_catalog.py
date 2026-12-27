"""Shot vocabulary of the "film" design (P-31), one per channel.

Each channel speaks its own visual language (docs/production/art-direction/<channel>.md), so
each has its own shot kinds. A script direction picks one: `[kind: arg | arg ; key=value]`.
The writer agent sees the channel's list (core/agents/roles.py) and `check()` refuses a kind
the channel does not have. The drawing code is motion/lib/film/<channel>.js.
"""
from __future__ import annotations
import math
import re
from pathlib import Path

# kind -> (arguments, what the viewer sees). The first kind is the channel's fallback.
FOLLOW = "follow"   # the subscribe call: every channel's last scene, drawn by the show layer (motion/lib/film/show.js, P-43)

CATALOG: dict[str, dict[str, tuple[str, str]]] = {
    "ch01-space": {
        "body": ("World | short label ; type=earth|moon|mars|venus|jupiter|saturn|neptune|rocky|sun|pea|craft|comet|blackhole|reddwarf|redgiant|bluegiant|astronaut",
                 "one world turns into sunlight inside a rotating instrument ring; a leader line reads the label"),
        "scale": ("Small thing | its size | Big thing | its size ; unit=what the number counts",
                  "starts close on the small body, pulls back in log scale until the big one fits; a ruler counts the ratio"),
        "fill": ("number | what fills what ; small=earth ; big=sun",
                 "small bodies pour into the outline of a big one while a counter rolls to the number"),
        "orbit": ("Centre | Orbiter | short label",
                  "something circles a world on a tilted orbit; velocity and pull arrows appear on the label"),
        "travel": ("From | To | time or distance ; what=light|probe",
                   "a pulse crosses the gap on a curve, the camera tracks it, the number counts up"),
        "surface": ("World | short label ; temp=465°C ; pressure=90× ; sun=set|down (only when the voice speaks of a sunset: blue on Mars, red on Earth; down = the sun is gone, a glow is left)",
                    "the camera cranes down into the world's sky onto its ground; gauges read the conditions"),
        "lineup": ("Name | size | Name | size | Name | size ; mark=Name",
                   "bodies in a row at true relative size; the camera trucks from the smallest to the largest"),
        "readout": ("number | what it measures ; body=venus ; suffix=°C",
                    "a dial sweeps to the number in front of the world it belongs to"),
        "reveal": ("Closing line ; body=earth ; sun=set (Mars or Earth: close on the sunset itself, when the story is about its sky)",
                   "pull back from the world until it is one point of light; the line rises"),
    },
    "ch02-engineering": {
        "view": ("Part | short label ; state=idle|engaged ; obj=any machine ; parts=rotor,motor,gear,wheel,rod,tank,coil,panel,valve,block",
                 "the camera travels across the one model of the film to frame a part; a numbered callout names it"),
        "cut": ("Part | short label ; state=snap ; obj=elevator or a machine id from the library",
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
        "object": ("Name | short label ; obj=cards|shop|press|console|club|coin|plane|box|phone|bottle|factory|car|tower|bag",
                   "a paper object drops onto the lamp-lit table and the camera leans in; a receipt slip names it"),
        "ledger": ("year | what happened ; obj=cards|shop|press|console|club|coin|plane|box|phone|bottle|factory|car|tower|bag",
                   "the next stop on the ledger tape: the year is stamped in red and its object lands beside it"),
        "flow": ("From | To | short label ; to=cards|shop|press|console|club|coin|plane|box|phone|bottle|factory|car|tower|bag",
                 "tokens fly across the table from one object to another while the camera tracks them"),
        "stack": ("number | what it measures ; vs=other number ; unit=$ ; obj=the thing counted (when it is not money)",
                  "coin stacks rise on the table to the number (two stacks with vs=); with obj= the things themselves pile up"),
        "span": ("year | first thing | year | second thing ; a=obj ; b=obj ; gap=short label",
                 "the camera lifts off the tape to show two dates and measures the years between them"),
    },
    "ch04-futuretech": {
        "device": ("Name | short label ; obj=torus|chip|qubit|sphere|chamber|lock|battery|rocket|panel|dna|brain|screen|phone|car|drone|robot",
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
        "plate": ("Title | short label ; draw=orbiter|mars|trajectory|burn|ship|warship (one ship alone)|fleet (three ships)|submarine|torpedo|tower|crowd|gear|document|city|portrait|crown|train|coin|map|bridge|plane",
                  "a copperplate engraving etches itself line by line, the hatching floods in; a cartouche names it"),
        "stamp": ("date | short label ; draw=orbiter|mars|trajectory|burn|ship|warship (one ship alone)|fleet (three ships)|submarine|torpedo|tower|crowd|gear|document|city|portrait|crown|train|coin|map|bridge|plane",
                  "the engraving etches in and a red registry stamp hits with the date (good hook)"),
        "split": ("Side A | its value | Side B | its value ; a=plate ; b=plate",
                  "two archival sheets slide in from opposite sides and disagree; a red-pencil ≠ is scribbled between"),
        "telex": ("the key line | a header line ; draw=plate ; head=HEADER",
                  "a telex strip feeds out over a faded engraving and types the line; red pencil underlines it"),
        "measure": ("number | what it measures ; suffix= km ; ground=planet|flat ; obj=plate",
                    "brass dividers measure the gap between a path and the ground on an engraved planet; the number is inked"),
        "loupe": ("question or detail",
                  "a brass loupe glides over the evidence from the film's split shot, magnifying it"),
        "reveal": ("Closing line ; mark=plate to highlight",
                   "the broadsheet: every plate of the film on one engraved page under the closing line"),
    },
    "ch06-food": {
        "hero": ("Name | short label",
                 "the hero ingredient drops onto the riso-printed page with squash and stretch; a sticker names it"),
        "inside": ("label | value ; part=water|starch|hull ; food=kernel|egg|bean|drop|milk|loaf|fruit|cheese|leaf|cube",
                   "the ingredient splits open and the camera dives into the cut face; the named part is highlighted"),
        "heat": ("Step one | Step two | Step three",
                 "the opened ingredient sits on a pan over flames: it heats, its water turns to steam, pressure arrows push out"),
        "gauge": ("number | what it measures ; suffix= kPa ; at=cue word",
                  "a pressure gauge swings to the number while the ingredient trembles, then it bursts on the word pop"),
        "puff": ("label | second label ; ruler=yes",
                 "the burst puffs into foam with escaping steam; ruler=yes shows before/after size side by side"),
        "reveal": ("Closing line",
                   "a bowl of the result; the camera finds the one that failed and circles it"),
    },
    "ch07-maps": {
        "locate": ("Place | short label ; lon=4.93 ; lat=51.44 ; focus=Country,Country ; land=bir-tawil,halaib (only for these two disputed pieces) ; lines=yes (with land=: their two rival borders, 1899 and 1902) ; pick=yes (one piece at a time) ; lost=halaib (the piece given up) ; line=Country,Country (the border the two share, drawn thick while it is named; use it whenever the words are about one border)",
                   "the globe spins to the place and dives into a real map of the focus countries; borders are pen-plotted and a pin drops"),
        "count": ("number | what they are ; mode=inner ; a=Country ; b=Country",
                  "schematic: pieces of one country appear inside another while a counter runs; mode=inner adds pieces inside the pieces and zooms in"),
        "swap": ("Step one | Step two | Step three",
                 "schematic parcels change hands step by step, each step a numbered legend entry"),
        "seal": ("year | treaty or event",
                 "every border on the schematic is inked over and a red wax seal with the year is pressed on"),
        "border": ("short label ; a=Country ; b=Country ; scene=town|road|ice",
                   "top-down street-level scene: the border line runs through tables and people move across it (town), or a road crosses it with cars and a gate (road; over a river when the words say bridge or river), or a ploughed road runs over a frozen lake (ice)"),
        "highlight": ("Title | short label ; focus=Country,Country (up to 8) ; line=Country,Country (the border the two share, drawn thick while it is named)",
                      "a real map fitted to the countries; each is pen-plotted and hatched among its neighbours as its name is spoken"),
        "route": ("Title | distance or time as the script says it ; from=lon,lat ; to=lon,lat ; a=start name ; b=end name ; focus=Country,Country",
                  "a dashed great-circle path is plotted between two places on a real map, an arrow travels it and a pin drops at the end"),
        "area": ("Title | true size ; a=Country ; b=Country",
                 "true size: country a starts at the size most wall maps give it, then shrinks or grows to its real (equal-area) size on top of b"),
        "reveal": ("Closing line ; n=total pieces (schematic films only) ; focus=Country ; home=Country ; lon= ; lat= (the exact place, when the story is not about the whole country: the pin falls there)",
                   "with n= every schematic piece lights up with a counter; without n= the globe pulls back from the film's place with its countries filled"),
    },
    "ch08-words": {
        "word": ("the word | short line ; mark=hidden part ; gloss=what it means ; draw=contract|oath|tombstone|house|hourglass|ship|harbor (a small drawing under the word)",
                 "the word is set in physical type; the hidden part lifts out in red with a pencil gloss; draw= shows what it is about. Never two word scenes in a row without draw="),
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
        "scene": ("Place | short label ; view=hallway|stairs|room|door|forest|road|house|window|desk|shelves|platform ; figure=far|near|none ; at=cue word ; light=torch",
                  "a night set in 3D, lit by its own lamp or the moon, the camera creeping forward through fog; "
                  "with figure= a tall silhouette is there only while the light fails, at the cue word"),
        "note": ("Heading | first line | second line ...",
                 "a handwritten note on a table under a flashlight; each line is written as it is spoken (rules, a diary, a letter)"),
        "crossed": ("the line that is struck out | short note in red",
                    "one handwritten line struck out in ink, still readable, with a red note beneath"),
        "clock": ("3:12 | short label",
                  "an old pendulum clock in the moonlight; the hands reach the time and the pendulum stops"),
        "closer": ("what is found ; obj=tag|bag|photo|key|letter|box|mirror|candle|phone ; note=two or three red words",
                   "the flashlight searches the dark and finds one object; the note is written on it in red"),
        "phone": ("Sender | the message ; time=3:12 AM",
                  "a phone lights up in a dark room with one message, typed as it is read"),
        "reveal": ("Closing line ; view=place ; match=short red line ; series=Ezra Vale · episode name",
                   "the last place: the lights fail three times, the figure is closer each time, then the closing line and the end title AFTER THREE TWELVE, as a film closes"),
    },
    "ch10-psychology": {
        "test": ("short label ; item=the object of this scene (a prop id) ; who=two|alone|crowd ; mood=happy|sad|neutral ; timer=no (only if the test is not timed)",
                 "the experiment acted out: a blob subject at a table with its object and, unless timer=no, a timer (hook)"),
        "date": ("year | what happened ; from=earlier year",
                 "the lab wall calendar flips to the year while the researcher walks in"),
        "link": ("x-axis thing | y-axis thing ; year=1990 ; note=illustration",
                 "the children walk into place and become a scatter plot; the trend line is drawn through them (illustrative)"),
        "crowd": ("Step one | Step two | Step three ; times=10",
                  "the study grows from a few blobs to a big, diverse crowd; the effect bar halves"),
        "scale": ("what explains more | what explains less ; q=question ; item=the thing on the first pan ; mood=sad (the other pan)",
                  "a balance tips toward the stronger explanation"),
        "wait": ("number | what it measures ; suffix= min ; ratio=4 (only if the script says it) or share=5/8 (a's part of a whole) ; a=group ; b=group",
                 "two children wait side by side; one timer runs ratio times longer than the other"),
        "reveal": ("Verdict ; line=closing line",
                   "the verdict is stamped over the treat while the crowd looks up"),
    },
}
# Browser libraries (paths under motion/node_modules) a kit loads; DATA_VARS wraps JSON as window globals.
LIBS = {"ch01-space": ["world-atlas/countries-50m.json"],      # the real coastlines on the turning Earth
        "ch07-maps": ["d3-array/dist/d3-array.min.js", "d3-geo/dist/d3-geo.min.js",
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
    "ch07-maps": {"cut": "paper", "cut_gain": 1.0, "locate": "whoosh", "count": "tick", "seal": "thud", "swap": "tick", "route": "whoosh", "area": "whoosh", "highlight": "paper", "reveal": "swell"},
    "ch08-words": {"cut": "tick", "cut_gain": 0.9, "word": "thud", "morph": "paper", "tally": "tick", "reveal": "thud"},
    "ch09-horror": {"cut": "swell", "cut_gain": 0.5, "clock": "tick", "closer": "tick", "phone": "tick", "reveal": "thud"},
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
    "ch09-horror": "lantern noir: cinematic night sets in 3D lit by one lamp, the moon or a flashlight, fog between layers, a tall silhouette seen only when the light fails",
    "ch10-psychology": "a blob lab: round pastel characters in a soft lab who take the test, form crowds and become data",
}
# key=value parameters that position the camera and never appear on screen (the number check skips them)
# seconds of silent hold after the last word, for a channel whose film closes on an end title (P-34)
END_HOLD = {"ch09-horror": 3.2}

UNSHOWN = {"lon", "lat", "from", "to", "span"}
HIT = "hit"   # `; hit=words from this narration` on any shot: slammed on screen as they are said (P-44)
# The colour looks of each kit (its F.palette table), rotated per film (P-43); "base" is the channel's first palette
LOOKS: dict[str, list[str]] = {
    "ch01-space": ["base", "ember", "aurora", "nebula", "dusk"],
    "ch02-engineering": ["base", "blueprint", "signal", "graphite", "mint"],
    "ch03-business": ["base", "baize", "navy", "oxblood", "slate"],
    "ch04-futuretech": ["base", "amber", "ice", "acid", "crimson"],
    "ch05-history": ["base", "cyanotype", "sanguine", "scraper", "sage"],
    "ch06-food": ["base", "mint", "bubblegum", "lemon", "sky"],
    "ch07-maps": ["base", "night", "terra", "mint", "plum"],
    "ch08-words": ["base", "ink", "poster", "cobalt", "butter"],
    "ch09-horror": ["base", "moonlit", "sodium", "sickly", "darkroom"],
    "ch10-psychology": ["base", "sunny", "pool", "coral", "grape"],
}
# Shots a film may close on besides the usual one
CLOSINGS: dict[str, list[str]] = {"ch03-business": ["span", "stack", "object"], "ch04-futuretech": ["meter", "energy", "device"]}
CLOSE: dict[str, str] = {"ch03-business": "span", "ch04-futuretech": "meter"}


def closing(channel: str) -> str:
    return CLOSE.get(channel, "reveal")


def closings(channel: str) -> list[str]:
    """Every shot this channel may end its story on (the subscribe call comes after it)."""
    return CLOSINGS.get(channel, [closing(channel)])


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
    if kind != FOLLOW and kind not in CATALOG[channel]:
        return f"'{kind}' is not a {channel} shot; use one of: {', '.join(CATALOG[channel])}"
    return None


def help_text(channel: str) -> str:
    """The channel's shot list, for the writer prompt."""
    return "\n".join(f"[{k}: {a}]\n    {d}" for k, (a, d) in CATALOG.get(channel, {}).items())


# ---------------------------------------------------------------- checking a direction before it is filmed
# Shots whose arguments are sentences (a note, a message, a quote); every other argument is a short on-screen label.
LONG_TEXT = {("ch09-horror", "note"), ("ch09-horror", "crossed"), ("ch09-horror", "phone"), ("ch09-horror", "reveal"),
             ("ch04-futuretech", "quote"), ("ch08-words", "reveal")}
LABEL_WORDS, SENTENCE_WORDS = 9, 30
# key=value values that name countries (ch07): matched against Natural Earth names, common names repaired
COUNTRY_KEYS = {"ch07-maps": {"focus", "a", "b", "home"}}
COUNTRY_ALIAS = {
    "usa": "United States of America", "us": "United States of America", "u.s.": "United States of America", "united states": "United States of America",
    "america": "United States of America", "uk": "United Kingdom", "britain": "United Kingdom", "great britain": "United Kingdom",
    "england": "United Kingdom", "scotland": "United Kingdom", "wales": "United Kingdom", "northern ireland": "United Kingdom",
    "czech republic": "Czechia", "drc": "Dem. Rep. Congo", "dr congo": "Dem. Rep. Congo", "democratic republic of the congo": "Dem. Rep. Congo",
    "republic of the congo": "Congo", "ivory coast": "Côte d'Ivoire", "cote d'ivoire": "Côte d'Ivoire", "north macedonia": "Macedonia",
    "eswatini": "eSwatini", "swaziland": "eSwatini", "bosnia": "Bosnia and Herz.", "bosnia and herzegovina": "Bosnia and Herz.",
    "south sudan": "S. Sudan", "central african republic": "Central African Rep.", "dominican republic": "Dominican Rep.",
    "equatorial guinea": "Eq. Guinea", "western sahara": "W. Sahara", "burma": "Myanmar", "holland": "Netherlands",
    "the netherlands": "Netherlands", "vatican city": "Vatican", "east timor": "Timor-Leste", "cape verde": "Cabo Verde",
    "faroe islands": "Faeroe Is.", "falkland islands": "Falkland Is.", "solomon islands": "Solomon Is.", "marshall islands": "Marshall Is.",
    "turkiye": "Turkey", "türkiye": "Turkey", "russian federation": "Russia", "south korea": "South Korea", "korea": "South Korea",
    "north korea": "North Korea", "uae": "United Arab Emirates", "emirates": "United Arab Emirates", "laos": "Laos",
    "antigua and barbuda": "Antigua and Barb.", "saint kitts and nevis": "St. Kitts and Nevis", "trinidad": "Trinidad and Tobago",
    "papua new guinea": "Papua New Guinea", "new guinea": "Papua New Guinea", "sao tome and principe": "São Tomé and Principe",
}
_NAMES: dict[str, str] | None = None


def country_names() -> dict[str, str]:
    """lower-case name -> Natural Earth name, from the map data the ch07 kit draws (empty if not installed)."""
    global _NAMES
    if _NAMES is None:
        import json
        from pathlib import Path
        p = Path(__file__).resolve().parents[3] / "motion" / "node_modules" / "world-atlas" / "countries-50m.json"
        try:
            geo = json.loads(p.read_text(encoding="utf-8"))["objects"]["countries"]["geometries"]
            _NAMES = {g["properties"]["name"].lower(): g["properties"]["name"] for g in geo if g.get("properties", {}).get("name")}
        except (OSError, KeyError, ValueError):
            _NAMES = {}
    return _NAMES


def country(name: str) -> str | None:
    """The Natural Earth name for a country as a writer may spell it, or None if no map shape has it."""
    names, k = country_names(), " ".join(str(name).split()).lower().strip(" .")
    if not names:
        return str(name).strip() or None
    if k in names:
        return names[k]
    alias = COUNTRY_ALIAS.get(k) or COUNTRY_ALIAS.get(k.removeprefix("the "))
    if alias and alias.lower() in names:
        return names[alias.lower()]
    for long, short in ((" islands", " is."), (" island", " i."), ("republic", "rep."), ("democratic", "dem."), ("saint ", "st. ")):
        k = k.replace(long, short)
    return names.get(k)


def numeric_slots(channel: str, kind: str) -> list[int]:
    """Argument positions that must hold a number: those whose example in the shot list is a figure or a time."""
    spec = CATALOG.get(channel, {}).get(kind)
    if not spec:
        return []
    parts = [p.strip() for p in spec[0].split(";")[0].split("|")]
    return [i for i, p in enumerate(parts) if re.fullmatch(r"[\d.,:]+(?:\s*[a-zA-Z%]{0,3})?", p) or re.match(r"(number|year|date|size|its size)\b", p)]


def review(channel: str, kind: str, body: str) -> tuple[str, list[str], list[str]]:
    """(repaired body, notes about repairs, problems the writer must fix) for one film direction.
    Repairs: country names to their map names, stray spaces. Problems: a missing number where the shot
    shows one, unreadable coordinates or times, on-screen text too long to fit, unknown countries."""
    notes: list[str] = []
    problems: list[str] = []
    head, *kvs = [x.strip() for x in body.split(";")]
    args = [a.strip() for a in head.split("|")]
    for i in numeric_slots(channel, kind):
        if i >= len(args) or not re.search(r"\d", args[i]):
            problems.append(f"[{kind}] argument {i + 1} must be a number (it is drawn as one)")
    limit = SENTENCE_WORDS if (channel, kind) in LONG_TEXT else LABEL_WORDS
    for a in args:
        n = len(re.findall(r"[A-Za-z0-9']+", a))
        if n > limit:
            problems.append(f"[{kind}] on-screen text too long ({n} words, max {limit}): {a[:50]!r}")
    if not any(args):
        problems.append(f"[{kind}] has no arguments")
    out_kv = []
    for kv in kvs:
        if "=" not in kv:
            if kv:
                problems.append(f"[{kind}] '{kv}' is not key=value")
            continue
        k, v = (x.strip() for x in kv.split("=", 1))
        if k in COUNTRY_KEYS.get(channel, set()):
            fixed = []
            for name in [x.strip() for x in v.split(",") if x.strip()]:
                if name == "?" and kind == "border":   # the side the film is still hiding
                    fixed.append(name); continue
                c = country(name)
                if c is None:
                    problems.append(f"[{kind}] country {name!r} is not on the map (use its common English name)")
                else:
                    if c != name:
                        notes.append(f"[{kind}] country {name!r} -> {c!r}")
                    fixed.append(c)
            v = ",".join(fixed)
        if k in ("lon", "lat", "span"):
            try:
                x = float(v)
                if (k == "lat" and abs(x) > 90) or (k == "lon" and abs(x) > 180) or (k == "span" and not 0 < x <= 60):
                    raise ValueError
            except ValueError:
                problems.append(f"[{kind}] {k}={v!r} is not a valid number")
        if k in ("from", "to") and channel == "ch07-maps":
            try:
                lo, la = (float(x) for x in v.split(","))
                if abs(lo) > 180 or abs(la) > 90:
                    raise ValueError
            except ValueError:
                problems.append(f"[{kind}] {k}= must be lon,lat (for example -9.14,38.72), got {v!r}")
        out_kv.append(f"{k}={v}")
    if channel == "ch07-maps" and kind == "route":   # the atlas has no lakes or roads: a short hop is drawn on an empty page (P-44)
        kv = dict(x.split("=", 1) for x in out_kv)
        try:
            (x0, y0), (x1, y1) = ([float(v) for v in kv[k].split(",")] for k in ("from", "to"))
            if abs(y1 - y0) + abs(x1 - x0) * math.cos(math.radians((y0 + y1) / 2)) < 1:
                problems.append("[route] is under about 100 km: the map is empty at that scale; show it with [border] or [locate]")
        except (KeyError, ValueError):
            pass
    if channel == "ch09-horror" and kind == "clock" and not re.search(r"\b\d{1,2}[:.]\d{2}\b", args[0] if args else ""):
        problems.append("[clock] argument 1 must be a time like 3:12")
    body = " | ".join(args) + "".join(f" ; {x}" for x in out_kv)
    return body, notes, problems


# ---------------------------------------------------------------- props: drawings the developer agent adds (P-35)
# Each film kit keeps a library of things it can draw. The researcher names the props a topic needs, the
# writer puts their ids in the shot's key, and the developer agent (Claude Opus) codes any id the library
# lacks as motion/lib/film/props/<channel>/<id>.js, in the kit's own idiom. A prop stays in the library for
# every later video. ch02 (machines are built from part kinds) and ch07 (maps of real countries) take none.
PROPS_DIR = Path(__file__).resolve().parents[3] / "motion" / "lib" / "film" / "props"
PROP_API = {
    "ch02-engineering": {
        "key": "obj", "shots": "every shot (the film's one machine: put obj=<id> on the first shot)",
        "signature": "(api) => ({ parts: [{ name: 'Plug', kind: 'rod', draw(g, x, y, t, st, api) { ... } }, ... 2 to 6 parts] }) — "
                     "a prop that draws only the named part, one model at a time, adds solo: true, and the camera stays near it; "
                     "each part is drawn around its anchor (x, y) of the model with api.box/prism/disc in true axonometric 3D "
                     "(about ±200 wide, ±130 tall); st = {base (fill colour), hl, fail, xray, spin, style}",
        "api": "C (palette: load amber, motion teal, safe blue, fail red), FONT, TAU, F, E, P(x, y, z), prism(g, poly, z0, z1, style), "
               "box(g, x0, y0, z0, x1, y1, z1, style), disc(cx, cy, r, n), gearPoly(cx, cy, r, teeth, rot), line3(g, a, b, col, lw, dash), rect",
        "study": "const assembly = and its const shape = (the part primitives), const elevator = (a hand-built model)",
        "native": ["elevator"]},
    "ch01-space": {
        "key": "type", "shots": "body, orbit, lineup, fill, reveal (any world slot)",
        "signature": "(g, r, t, api) — draw centred on 0,0 so it fits a circle of radius r (r can be 20 or 600)",
        "api": "C (palette), FONT, sphere(g, type, x, y, r, t), craft(g, x, y, r, t), astronaut(g, x, y, r, t)",
        "study": "const sphere = (the shading of worlds), const craft = and const astronaut = (drawn objects)",
        "native": ["earth", "moon", "mars", "venus", "jupiter", "saturn", "neptune", "rocky", "sun", "pea", "craft", "comet",
                   "blackhole", "reddwarf", "redgiant", "bluegiant", "astronaut"]},
    "ch03-business": {
        "key": "obj", "shots": "object, ledger, flow (to=), span (a=, b=)",
        "signature": "(g, p, t, api) — p is the build-in progress 0..1; centred on 0,0 inside about 700 × 700 px",
        "api": "C, FONT, shadow(g, ...), motif(g, ...), card(g, ...)",
        "study": "const OBJ = { ... } (every entry builds itself as p goes 0→1, flat paper-craft on a wood table)",
        "native": ["cards", "shop", "press", "console", "club", "coin", "plane", "box", "phone", "bottle", "factory", "car", "tower", "bag"]},
    "ch04-futuretech": {
        "key": "obj", "shots": "device, energy",
        "signature": "(P, R, ring, api) — push [x, y, z] points (within about ±300, 400 to 3000 points) into the array P; "
                     "R() is a seeded random 0..1, ring(n, a => [x, y, z]) pushes n points around a circle",
        "api": "C, FONT, TAU",
        "study": "const shape = (name) => (each shape is a point cloud of rings and lines the hologram assembles)",
        "native": ["torus", "chip", "qubit", "sphere", "chamber", "lock", "battery", "rocket", "panel", "dna", "brain", "screen", "phone",
                   "car", "drone", "robot"]},
    "ch05-history": {
        "key": "draw", "shots": "plate, stamp, telex (draw=), split (a=, b=), measure (obj=), reveal (mark=)",
        "signature": "(g, p, t, api, o) — p is the etching progress 0..1; centred on 0,0 inside about 760 × 760 px",
        "api": "C, FONT, solid(g, pathFn, p), ink(g, pts, p, lw, col, seed), hatch(...), cross(...)",
        "study": "const PLATES = {} and the PLATES.<name> = entries (copperplate engraving: ink lines, then hatching)",
        "native": ["orbiter", "mars", "trajectory", "burn", "ship", "warship", "fleet", "submarine", "torpedo", "tower", "crowd", "gear", "document", "city", "portrait",
                   "crown", "train", "coin", "map", "bridge", "plane"]},
    "ch06-food": {
        "key": "food", "shots": "every shot (the film's one ingredient)",
        "signature": "(api) => ({ path(c, r) { ...build a closed path of size r on c... }, skin: '#hex', flesh: '#hex' })",
        "api": "C, FONT, TAU",
        "study": "const FOODS = { ... } (each food is a riso-printed silhouette path with a skin and a flesh colour)",
        "native": ["kernel", "egg", "bean", "drop", "milk", "loaf", "fruit", "cheese", "leaf", "cube"]},
    "ch08-words": {
        "key": "draw", "shots": "scene, word",
        "signature": "(api) => [[x, y], ...] — ONE continuous pencil line (200 to 900 points) within about ±500 px, "
                     "drawn as the pencil travels it",
        "api": "C, FONT",
        "study": "const LINES = {} and LINES.ship = (a single line that never lifts the pencil)",
        "native": ["ship", "harbor", "hourglass"]},
    "ch09-horror": {
        "key": "obj", "shots": "closer",
        "signature": "(g, t, o, api) — centred on 0,0 inside about 700 × 500 px, seen from above under the flashlight",
        "api": "C, FONT, LAMP, MOON, glow(g, x, y, r, rgb, a), paperTex(), woodTex()",
        "study": "const OBJ = {} and the OBJ.<name> = entries; motion/lib/film/props/ch09-horror/lantern.js is a prop",
        "native": ["tag", "bag", "photo", "key", "letter", "box", "mirror", "candle", "phone"]},
    "ch10-psychology": {
        "key": "item", "shots": "test, crowd and every shot with the treat",
        "signature": "(g, t, api) — the treat standing on y = 0, about 70 × 60 px (it is scaled up to 2.2×), thick ink outline",
        "api": "C, FONT, blob(g, x, y, size, col, t, o), shadowEl(g, x, y, w)",
        "study": "const marsh = (the default treat) and const blob = (the characters)",
        "native": ["marshmallow"]},
}
PROP_KEYS = {"ch03-business": ("to", "a", "b"), "ch05-history": ("a", "b", "obj", "mark"), "ch10-psychology": ("treat",)}
PROP_ID = re.compile(r"^[a-z][a-z0-9-]{1,31}$")


def library(channel: str) -> list[str]:
    """Every prop id the channel can draw today: the kit's own and the ones the developer added."""
    api = PROP_API.get(channel)
    if not api:
        return []
    added = sorted(p.stem for p in (PROPS_DIR / channel).glob("*.js")) if (PROPS_DIR / channel).is_dir() else []
    return api["native"] + [n for n in added if n not in api["native"]]


def props_used(channel: str, directions: list[str]) -> list[str]:
    """Prop ids the directions ask for in the channel's prop key (and the a=/b=/to=/mark= slots of ch03/ch05)."""
    api = PROP_API.get(channel)
    if not api:
        return []
    keys = {api["key"], *PROP_KEYS.get(channel, ())}
    out = []
    for d in directions:
        for k, v in re.findall(r";\s*([a-z]+)\s*=\s*([^;\]]+)", d):
            v = v.strip().lower()
            if k in keys and PROP_ID.match(v) and v not in out:
                out.append(v)
    return out


def missing_props(channel: str, directions: list[str]) -> list[str]:
    have = set(library(channel))
    return [p for p in props_used(channel, directions) if p not in have]
