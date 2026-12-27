"""P-44: every film holds one question open, answers it late, and shows something new every few seconds."""
import copy
import re

import pytest

from core.agents import retention, roles, variety
from core.agents.run import blocking
from core.channels.channel_config import ROOT, load
from core.production.motion import film_catalog as fc
from core.production.motion.beats import LONGEST, WHOLE, beats, strong

CHANNELS = sorted(fc.LOOKS)


def cfg_of(ch):
    return load(ROOT / "channels" / ch)


def words(text, at=0.0, step=0.4):
    return [{"text": w, "start": at + k * step, "end": at + k * step + step * 0.9} for k, w in enumerate(text.split())]


def plan(channel, scenes, n=3):
    """A plan as timeline.py builds it, at a steady pace."""
    ws, out = [], []
    for s in scenes:
        m = re.match(r"\[([a-z]+):\s*(.*)\]$", s["direction"])
        kv = dict(x.strip().split("=", 1) for x in m.group(2).split(";")[1:])
        mine = words(s["narration"], ws[-1]["end"] + 0.3 if ws else 0.35)
        out.append({"type": m.group(1), "kv": kv, "text": s["narration"], "firstWord": len(ws), "lastWord": len(ws) + len(mine) - 1,
                    "start": mine[0]["start"] - 0.15, "end": 0})
        ws += mine
    for a, b in zip(out, out[1:]):
        a["end"] = b["start"]
    out[-1]["end"] = ws[-1]["end"] + 1
    return {"channel": channel, "look": {"n": n}, "words": ws, "scenes": out}


@pytest.mark.parametrize("channel", CHANNELS)
def test_the_example_of_every_channel_meets_its_own_rules(channel):
    ex, cfg = retention.example(channel), cfg_of(channel)
    d = {**copy.deepcopy(ex), "format": "F1", "hook": "H1", "description": "x", "tags": [], "fact_ids": ["f1"]}
    topic = {"facts": [{"id": "f1", "claim": " ".join(re.findall(r"\d[\d.,]*", str(ex))), "quote": "", "source_url": "u"}]}
    _, problems = roles.validate(d, cfg, topic, roles.word_target(cfg, "F1"))
    assert [p for p in problems if not p.startswith(variety.SIMILAR)] == []
    assert ex["title"] in retention.prompt(cfg) and "NEVER its topic" in retention.prompt(cfg)


def test_an_answer_given_early_or_in_the_title_is_sent_back():
    cfg, ex = cfg_of("ch06-food"), retention.example("ch06-food")
    assert retention.problems(ex, cfg) == []
    early = copy.deepcopy(ex)
    early["scenes"][0]["narration"] = "Swiss cheese is losing its holes. Blame hay dust."
    assert any("given away" in p for p in retention.problems(early, cfg))
    assert any("title already tells" in p for p in retention.problems({**ex, "title": "Hay Dust Makes the Holes in Swiss Cheese"}, cfg))
    assert any("never spoken" in p for p in retention.problems({**ex, "answer": "tiny mice"}, cfg))
    assert any("name the one" in p for p in retention.problems({**ex, "answer": ""}, cfg))


def test_encyclopedia_entries_are_sent_back():
    cfg = cfg_of("ch05-history")
    s = [{"direction": "[plate: Clock]", "narration": f"In {y} the railroads changed the clock again and most of the cities kept on using the local solar time for years."}
         for y in (1871, 1883, 1893, 1918)]
    out = " ".join(retention.problems({"title": "T", "question": "q", "answer": "time for years", "scenes": s}, cfg))
    for part in ("dates", "talks to nobody", "sentence of", "hit="):
        assert part in out


def test_it_blocks_the_editor_but_never_empties_a_slot():
    p = [f"{retention.LOSES} 9 figures"]
    assert blocking(p) == p and blocking(p, similar=False) == []


def test_a_hit_that_is_not_said_is_dropped():
    d = retention.repair({"scenes": [{"direction": "[hero: Egg ; food=egg ; hit=it explodes]", "narration": "Then the egg sets."},
                                     {"direction": "[hero: Egg ; hit=the egg sets ; food=egg]", "narration": "Then the egg sets."}]})
    assert d["scenes"][0]["direction"] == "[hero: Egg ; food=egg]" and "hit=the egg sets" in d["scenes"][1]["direction"]


def test_only_words_that_mean_something_fill_the_screen():
    say = lambda t, hit="": (strong(words(t), hit) or (0, None))[1]  # noqa: E731
    assert say("It cost more than $1 million a year.") == "$1 million"
    assert say("They are in the United States today.") == "United States"
    assert say("In 1883, the clocks changed.") == "1883"
    assert say("That is only 2 of them, without doubt.") is None
    assert say("So wait until the lake freezes.", "the lake freezes") == "the lake freezes"


@pytest.mark.parametrize("channel", CHANNELS)
@pytest.mark.parametrize("n", range(1, 6))
def test_no_view_stays_longer_than_a_few_seconds(channel, n):
    p = plan(channel, retention.example(channel)["scenes"], n)
    bs = beats(p)
    assert bs and all(b["t1"] - b["t0"] <= LONGEST + 1.6 for b in bs)        # the cut waits for a word, never for a scene
    assert all(b["t0"] >= a["t1"] - 0.01 for a, b in zip(bs, bs[1:]))        # in order, without holes that hide a view
    show = (ROOT / "motion/lib/film/show.js").read_text(encoding="utf-8")
    assert all(b["view"] == "wide" or b["view"] in show for b in bs)
    slams = [b["slam"] for b in bs if b.get("slam")]
    assert all(y["at"] - x["at"] >= 1.79 for x, y in zip(slams, slams[1:]))      # marked phrases are never lost (P-46), but never pile up
    if channel == "ch09-horror":
        asked = {s["kv"].get("hit") for s in p["scenes"]}
        assert all(s["text"] in asked for s in slams)                       # fear comes from the writer, not from a name in red


def test_a_script_without_a_look_has_no_beats():
    p = plan("ch06-food", retention.example("ch06-food")["scenes"])
    assert beats({**p, "look": None}) == []


def test_a_short_hop_is_not_drawn_on_an_empty_map():
    _, _, bad = fc.review("ch07-maps", "route", "Ice road | 22 miles ; from=-95.0,48.98 ; to=-95.08,49.32")
    assert any("empty at that scale" in b for b in bad)
    _, _, ok = fc.review("ch07-maps", "route", "Maine to Africa | far ; from=-67.0,44.8 ; to=-9.6,31.5")
    assert not any("empty" in b for b in ok)


@pytest.mark.parametrize("channel", CHANNELS)
@pytest.mark.parametrize("n", range(1, 8))
def test_words_charts_and_timelines_are_never_cropped(channel, n):
    """2026-12-27: "nice" was shown as "nic", "7,000" lost its first digit and a chart was cut into strips of nothing."""
    whole = WHOLE.get(channel, set())
    assert whole <= set(fc.CATALOG[channel])
    p = plan(channel, retention.example(channel)["scenes"], n)
    for b in beats(p):
        sc = next(s for s in p["scenes"] if s["start"] - 0.06 <= b["t0"] < s["end"])
        if sc["type"] in whole:
            assert b["view"] in ("wide", "near", "roll", "card", "mark", "invert"), (sc["type"], b["view"])
            assert b["view"] != "card" or b.get("whole")
        if channel in ("ch07-maps", "ch08-words"):
            assert b["view"] != "bands"                                     # strips cut names in half


def test_a_thing_that_is_alone_is_not_shown_three_times():
    """2026-12-27: "completely alone", and the strips drew three warships."""
    from core.production.motion.beats import LONELY
    for said in ("This Dutch warship is completely alone.", "The last ship out of Java.", "One small ship."):
        assert LONELY.search(said), said
    assert not LONELY.search("The crew cut down trees.")
    for channel in CHANNELS:
        for n in range(1, 8):
            p = plan(channel, retention.example(channel)["scenes"], n)
            for b in beats(p):
                sc = next(s for s in p["scenes"] if s["start"] - 0.06 <= b["t0"] < s["end"])
                assert b["view"] != "bands" or not LONELY.search(sc["text"]), (channel, sc["text"])


def test_the_opening_changes_under_the_viewer_within_a_second():
    from core.production.motion.film import second_blow
    assert second_blow({"words": words("This part of your seat belt works once", 0.1, 0.3)}) == pytest.approx(1.0)
    assert second_blow({"words": words("Slowly", 2.0)}) == 0.9              # nobody speaks yet: it still changes


def test_every_name_the_writer_is_offered_is_really_drawn():
    """A submarine film drew a sailing ship and a crowd: the names in the catalog must exist in the kit."""
    kit = (ROOT / "motion/lib/film/ch05-history.js").read_text(encoding="utf-8")
    for name in fc.PROP_API["ch05-history"]["native"]:
        assert f"PLATES.{name} = " in kit, name
    holo = (ROOT / "motion/lib/film/ch04-futuretech.js").read_text(encoding="utf-8")
    for name in fc.PROP_API["ch04-futuretech"]["native"]:
        assert f'"{name}"' in holo, name


def test_every_font_face_is_loaded_before_it_is_drawn():
    """2026-12-27: only one weight of each family was warmed, so the first caption could flash in a fallback letter."""
    import inspect

    from core.production.motion import film
    assert "font-weight:{w};font-style:{st}" in inspect.getsource(film.design)


def test_a_card_with_a_whole_picture_is_not_tilted_twice():
    show = (ROOT / "motion/lib/film/show.js").read_text(encoding="utf-8")
    assert "F.cardFrame" in show and "0.704" in show                        # the full width of the picture fits the card


# ---------------------------------------------------------------------- P-46: the line for the viewer, and phrases never lost
def test_the_talk_line_is_timed_by_its_own_words():
    from core.production.motion.film import talk
    scenes = [{"direction": "[surface: x]", "narration": "Mars is red. Its sunset is blue."},
              {"direction": "[reveal: x]", "narration": "Dust did it. Red sunset or blue sunset: which one do you pick?"},
              {"direction": "[follow: x]", "narration": "Subscribe for more."}]
    p = plan("ch01-space", scenes)
    p["look"]["talk"] = "Red sunset or blue sunset: which one do you pick?"
    got = talk(p)
    first = next(w for w in p["words"] if w["text"] == "Red")
    assert got["t0"] == pytest.approx(first["start"] - 0.12, abs=0.01) and not got["send"] and len(got["at"]) == 10
    p["look"]["talk"] = "Something nobody said?"
    assert talk(p) is None                                                  # never drawn when it is not spoken


@pytest.mark.parametrize("line,ok", [("Red sunset or blue sunset: which one do you pick?", True), ("Send this to someone who owes you one.", True),
                                     ("What do you think?", False), ("Comment below which one you like?", False), ("That is how it works.", False)])
def test_worn_or_idle_talk_lines_are_sent_back(line, ok):
    good = line.endswith("?") or retention.SEND.search(line)
    assert bool(good and not retention.STALE.search(line)) is ok


@pytest.mark.parametrize("channel", CHANNELS)
def test_every_example_ends_on_a_talk_line_that_passes_the_rules(channel):
    ex = retention.example(channel)
    assert ex["talk"] and len(ex["talk"].split()) <= retention.TALK_WORDS and not retention.STALE.search(ex["talk"])
    story = [s for s in ex["scenes"] if not s["direction"].startswith("[follow")]
    assert ex["talk"] in story[-1]["narration"]                             # said last, before the subscribe call
    assert variety.look(channel, ex, [])["talk"] == ex["talk"]


def test_an_asked_phrase_said_last_in_its_scene_reaches_the_screen():
    """41 of 88 marked phrases, answers among them, never showed because they closed their scene."""
    scenes = [{"direction": "[surface: x]", "narration": "You look up at the evening sky and the sun is slowly going down."},
              {"direction": "[surface: x ; hit=turns blue]", "narration": "And around the sinking sun the whole sky turns blue."},
              {"direction": "[planet: x]", "narration": "Fine dust in the thin air scatters the light forward."}]
    p = plan("ch01-space", scenes)
    end = p["scenes"][1]["end"]
    shown = [b["slam"] for b in beats(p) if b.get("slam", {}).get("text") == "turns blue"] + [b for b in beats(p) if b.get("word") == "turns blue"]
    assert shown and all(s.get("end", 0) <= end + 0.31 for s in shown)


def test_nothing_else_is_slammed_over_the_talk_line():
    p = plan("ch06-food", retention.example("ch06-food")["scenes"])
    talk = {"t0": p["scenes"][-2]["start"] + 2.0}
    assert all(b["slam"]["at"] < talk["t0"] for b in beats(p, None, talk) if b.get("slam"))


def test_a_label_without_an_alignment_is_measured_from_the_left():
    """Left-aligned handwriting was judged as centred and vanished in the nearer views."""
    core = (ROOT / "motion/lib/film/core.js").read_text(encoding="utf-8")
    assert 'F.measure(g, s, o), o.align || "left"' in core


def test_a_marked_phrase_is_never_split_between_two_views():
    from core.production.motion.beats import pieces
    ws = words("In 2021 they opened exactly 22 miles of ice as a road.", 0.0, 0.38)
    for k in range(12):
        shifted = words("So then " * k + "they opened 22 miles of ice as a road.", 0.0, 0.38)
        assert any(strong(p, "22 miles of ice") for p in pieces(shifted, "22 miles of ice"))
    assert any(strong(p, "22 miles of ice") for p in pieces(ws, "22 miles of ice"))


# ---------------------------------------------------------------------- P-47: no weak stretch
def test_the_full_screen_twist_shows_the_sentence_not_single_words():
    js = (ROOT / "motion/lib/film/show.js").read_text(encoding="utf-8")
    twist = js[js.index("} else if (v % 3 === 1) {   // full flash"):js.index("} else {   // a card drops in")]
    assert "lay.lines.forEach" in twist and "turn.text" in twist


def test_new_scene_keys_are_offered_to_the_writer_and_drawn():
    src = {c: (ROOT / f"motion/lib/film/{c}.js").read_text(encoding="utf-8") for c in ("ch01-space", "ch07-maps", "ch08-words")}
    assert "sun=set" in fc.CATALOG["ch01-space"]["reveal"][0] and "if (s.kv.sun)" in src["ch01-space"]
    assert "draw=" in fc.CATALOG["ch08-words"]["word"][0] and "if (s.kv.draw)" in src["ch08-words"]
    assert "pick=yes" in fc.CATALOG["ch07-maps"]["locate"][0] and "s.kv.pick" in src["ch07-maps"] and "LANDS[s.kv.lost]" in src["ch07-maps"]
    for prop in ("contract", "oath", "tombstone"):
        assert (ROOT / f"motion/lib/film/props/ch08-words/{prop}.js").exists()


def test_what_is_counted_is_what_is_drawn():
    src = {c: (ROOT / f"motion/lib/film/{c}.js").read_text(encoding="utf-8") for c in ("ch03-business", "ch05-history", "ch10-psychology")}
    assert "obj=" in fc.CATALOG["ch03-business"]["stack"][0] and 's.kind === "stack" && things(s)' in src["ch03-business"]
    assert "PLATES.fleet" in src["ch05-history"] and "PLATES.warship" in src["ch05-history"]
    assert "item=" in fc.CATALOG["ch10-psychology"]["scale"][0] and "if (s.kv.item) treat(" in src["ch10-psychology"]


def test_a_label_of_one_scene_does_not_stay_on_the_closing_poster():
    show = (ROOT / "motion/lib/film/show.js").read_text(encoding="utf-8")
    assert "F.posing = true" in show and "F.posing = false" in show
    assert "F.posing" in (ROOT / "motion/lib/film/ch02-engineering.js").read_text(encoding="utf-8")


def test_earth_is_the_real_earth():
    """2026-12-27: "more land up north" was said over a planet with invented continents."""
    kit = (ROOT / "motion/lib/film/ch01-space.js").read_text(encoding="utf-8")
    assert "world-atlas/countries-50m.json" in fc.LIBS["ch01-space"]
    assert "globe(g, x, y, r, rot - 0.25, 0.409" in kit
    assert "orbit" in WHOLE["ch01-space"]                                   # planet and star stay in sight together
    assert any("natural-earth" in a for a in fc.assets("ch01-space"))


def test_a_border_is_drawn_as_a_line_and_a_bridge_crosses_water():
    kit = (ROOT / "motion/lib/film/ch07-maps.js").read_text(encoding="utf-8")
    assert kit.count("shared(g, s, t,") >= 2 and "topo.mesh(window.WORLD" in kit      # line=Country,Country on locate and highlight
    assert r"\b(bridge|river)\b" in kit
    assert "line=Country,Country" in fc.CATALOG["ch07-maps"]["locate"][0] and "line=Country,Country" in fc.CATALOG["ch07-maps"]["highlight"][0]


def test_the_side_a_film_still_hides_may_be_a_question_mark():
    from core.production.motion import film_catalog as fc
    assert not fc.review("ch07-maps", "border", "Which side? ; a=France ; b=?")[2]
    assert fc.review("ch07-maps", "border", "Which side? ; a=France ; b=Nowhereland")[2]


def test_a_stamp_is_never_cut_into_strips():
    from core.production.motion.beats import WHOLE
    assert "stamp" in WHOLE["ch05-history"]
