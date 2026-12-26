"""P-43: films of one channel differ from each other, open strong, turn in the middle and ask to subscribe."""
import re
from pathlib import Path

import pytest

from core.agents import roles, variety
from core.channels.channel_config import ROOT, load
from core.production.motion import film_catalog as fc

CHANNELS = sorted(fc.LOOKS)
SHOW = (ROOT / "motion" / "lib" / "film" / "show.js").read_text(encoding="utf-8")


def film(kinds, title="A title", shape="", look=None):
    return {"title": title, "kinds": kinds, "shape": shape, "look": look or {}, "follow": ""}


@pytest.mark.parametrize("channel", CHANNELS)
def test_palettes_and_styles_exist_in_the_film_engine(channel):
    src = (ROOT / "motion" / "lib" / "film" / f"{channel}.js").read_text(encoding="utf-8")
    table = re.search(r"const C = F\.palette\(\{.*?\}, \{\n(.*?)\n  \}\);", src, re.S).group(1)
    assert fc.LOOKS[channel] == ["base"] + re.findall(r"^    (\w+): \{", table, re.M)
    styles = set(variety._pick(variety.OPENINGS, channel)) | {p for p in variety._pick(variety.PAYOFFS, channel) if p} | set(variety.SPECIAL.values())
    assert all(re.search(rf"\bP\.{s} = ", SHOW) for s in styles)


@pytest.mark.parametrize("channel", CHANNELS)
def test_consecutive_films_never_look_alike(channel):
    history, seen = [], []
    for k in range(40):
        lk = variety.look(channel, {"opening": {"kind": "statement", "text": f"Line {k}"}}, history)
        if history:
            last = history[0]["look"]
            assert lk["palette"] != last["palette"] and lk["captions"] != last["captions"] and lk["cuts"] != last["cuts"]
            assert lk["follow"] != last["follow"] and lk["open"]["style"] != last["open"]["style"]
        history = [film([], look=lk)] + history[:7]
        seen.append(tuple(str(lk[x]) for x in ("palette", "captions", "cuts", "frame", "turn", "payoff", "follow")))
    assert len(set(seen)) == 40                                   # forty films, forty different looks
    assert len({s[3] for s in seen}) == len(variety._pick(variety.FRAMES, channel))   # and every option gets used
    assert len({s[5] for s in seen}) == len(set(variety._pick(variety.PAYOFFS, channel)))


def test_the_choice_is_the_same_on_every_machine():
    h = [film(["scale"], look={"n": 7, "open": {"style": "slam"}})]
    d = {"opening": {"kind": "number", "text": "14 times bigger"}}
    assert variety.look("ch07-maps", d, h) == variety.look("ch07-maps", d, h)
    assert variety.look("ch07-maps", d, h)["open"]["style"] == "number"
    assert variety.look("ch07-maps", {"opening": {"kind": "number", "text": "No figure here"}}, h)["open"]["style"] != "number"
    assert variety.look("ch09-horror", {"opening": {"kind": "myth", "text": "Do not open the bag"}}, h)["open"]["style"] != "myth"


@pytest.mark.parametrize("channel", CHANNELS)
def test_every_film_ends_on_a_subscribe_call(channel):
    cfg = load(ROOT / "channels" / channel)
    used = []
    for _ in range(4):
        d = variety.repair({"title": "One plain title", "scenes": [{"direction": "[reveal: x]", "narration": "The end."}]}, cfg,
                           [{**film(["x"]), "follow": f} for f in used])
        last = d["scenes"][-1]
        assert last["direction"].startswith("[follow:") and "subscribe" in last["narration"].lower()
        used.insert(0, last["direction"][9:-1].strip())
    assert len(set(used)) == 4                                    # and not with the same words every day


def test_repair_keeps_a_good_call_and_moves_it_last():
    cfg = load(ROOT / "channels" / "ch07-maps")
    call = {"direction": "[follow: Next map tomorrow]", "narration": "Subscribe, the next map is stranger."}
    d = variety.repair({"title": "Why? Because", "opening": {"kind": "question", "text": "Who drew this line?"},
                        "scenes": [{"direction": "[locate: a]", "narration": "A."}, call]}, cfg, [])
    assert d["scenes"][-1] == call and d["opening"]["text"] == "Who drew this line?"


def test_problems_catch_a_repeated_film():
    cfg = load(ROOT / "channels" / "ch07-maps")
    kinds = ["locate", "count", "swap", "border", "reveal"]
    d = {"title": "Why Maps Lie", "shape": "myth", "scenes": [{"direction": f"[{k}: x]", "narration": "Some words here."} for k in kinds]}
    out = variety.problems(d, cfg, [film(kinds, "Why A", "myth"), film(["swap"], "Why B")])
    assert sum(p.startswith(variety.SIMILAR) for p in out) == 4   # first shot, sequence, title, shape
    assert any(p.startswith("no twist") for p in out)
    d["scenes"][2]["narration"] = "One two. But there's a catch. " + "word " * 40
    out = variety.problems(d, cfg, [])
    assert any("max 30" in p for p in out)


def test_similarity_never_empties_a_slot_on_the_runner():
    from core.agents.run import blocking
    p = [f"{variety.SIMILAR} it opens the same way"]
    assert blocking(p) == p and blocking(p, similar=False) == []


def test_twist_is_a_whole_short_sentence_or_only_its_first_word():
    w = "One two three four. But there's a catch. Five six seven eight nine ten.".split()
    t = [(k, k + 0.9) for k in range(len(w))]
    assert variety.twist(w, t) == (4, 7, True)
    w = "One two three four five. But the pilot had already seen the lights. Six seven.".split()
    t = [(k, k + 0.9) for k in range(len(w))]
    assert variety.twist(w, t) == (5, 5, False)
    assert variety.twist(w, None) is None                          # a draft must bring a real one
    assert variety.twist("One two three four five.".split(), None) is None


def test_the_agents_are_told_the_past_and_the_rules():
    cfg = load(ROOT / "channels" / "ch03-business")
    _, user = roles.writer_prompt(cfg, {}, {"format": "F1", "facts": []}, (100, 140), None, None)
    last = variety.past("ch03-business")[0]
    assert last["title"] in user and '"opening"' in user and "subscribe" in user and "[follow:" in user
