"""Motion engine (P-24): designs compose offline, deterministically, with no dead zones and beats on the
right words. No browser, no network (the maps design needs node + motion/node_modules, else it is skipped)."""
from __future__ import annotations

import re
import shutil
import subprocess
from pathlib import Path

import pytest

from core.channels.channel_config import ROOT, channel_dirs, load
from core.pipeline.scripts import parse
from core.production import motion, timeline
from core.production.motion import kit, sfx, words
from core.production.themes import THEMES, theme

WORDS = ROOT / "channels/ch08-words/scripts/muscle-means-little-mouse.md"
MAPS = ROOT / "channels/ch07-maps/scripts/greenland-vs-africa-the-real-size.md"
HAS_NODE = shutil.which("node") and (motion.ENGINE / "node_modules" / "d3-geo").exists()


def plan_of(path: Path) -> dict:
    s = parse(path)
    return timeline.build(s, load(ROOT / "channels" / s.channel), theme(s.channel))


def test_every_wave1_template_is_known_and_unknown_ones_refuse():
    assert motion.has_design("words") and motion.has_design("maps")
    p = plan_of(WORDS)
    p["theme"] = {**p["theme"], "template": "nope"}
    with pytest.raises(motion.MotionError, match="no motion design"):
        motion.compose(p)


def test_words_design_is_dense_deterministic_and_on_cue():
    p = plan_of(WORDS)
    a, b = motion.compose(p), motion.compose(p)
    html_a = a.html(fonts_css="", libs=["lib/gsap.min.js"], audio="mix.m4a")
    assert html_a == b.html(fonts_css="", libs=["lib/gsap.min.js"], audio="mix.m4a")
    assert a.dead_zones(motion.DEAD_ZONE_S) == []
    assert "Math.random" not in html_a and "Date.now" not in html_a and "repeat:-1" not in html_a
    assert 'window.__timelines["root"] = tl' in html_a and 'data-composition-id="root"' in html_a
    # every narrated word is captioned
    assert html_a.count('class="w"') == len(p["words"])
    # the language chip lands on the word that names the language
    latin = next(w for w in p["words"] if w["text"].startswith("Latin"))
    assert any(t.note == "language chip" and abs(t.start - latin["start"]) < 0.01 for t in a.tweens)
    # match cut: "mus" after "muscle" keeps 3 letters and drops "cle"
    assert any(t.note == "dropped letters fall" for t in a.tweens)
    assert words.shared_prefix("musculus", "muscle") == 4   # m-u-s-c


def test_later_fromto_on_a_moving_property_does_not_render_immediately():
    c = kit.Comp({"durationInFrames": 90, "fps": 30, "words": [], "scenes": []})
    c.fromTo("#a", 0.1, 0.3, {"y": 10}, {"y": 0})
    c.fromTo("#a", 1.0, 0.3, {"y": 10}, {"y": 0})
    js = c.timeline_js().splitlines()
    assert "immediateRender" not in js[0] and '"immediateRender":false' in js[1]


def test_dead_zone_gate_finds_still_stretches():
    c = kit.Comp({"durationInFrames": 300, "fps": 30, "words": [], "scenes": []})
    c.fromTo("#a", 0, 1.0, {"x": 0}, {"x": 1})
    c.fromTo("#b", 4.0, 1.0, {"x": 0}, {"x": 1})
    assert c.dead_zones(1.0) == [(1.0, 4.0), (5.0, 10.0)]


@pytest.mark.skipif(not HAS_NODE, reason="node or motion/node_modules missing (cd motion && npm ci)")
def test_maps_design_uses_real_geometry_and_counts_the_script_number():
    p = plan_of(MAPS)
    c = motion.compose(p)
    html = c.html(fonts_css="", libs=[], audio=None)
    assert c.dead_zones(motion.DEAD_ZONE_S) == []
    assert "d3.geoRotation" in html and "SLIDE" in html            # true-size move computed in the page
    assert '"textContent":14' in html.replace(" ", "")              # 14x from the script, not invented
    assert html.count("greenland stamp") == 0                       # notes stay out of the page
    assert sum(1 for t in c.tweens if t.note == "greenland stamp") == 14
    g = __import__("core.production.motion.maps", fromlist=["geo"]).geo(["GRL", "AFRICA"], [])
    km = {f["code"]: f["km2"] for f in g["focus"]}
    assert 13 < km["AFRICA"] / km["GRL"] < 15                       # the geometry agrees with the script's "about 14"


@pytest.mark.skipif(not shutil.which("ffmpeg"), reason="ffmpeg missing")
def test_sound_cues_are_synthesised_and_mixed_to_target(tmp_path):
    for kind in sfx.RECIPES:
        assert sfx.render_kind(kind, tmp_path / f"{kind}.wav").stat().st_size > 1000
    voice = tmp_path / "v.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "sine=f=180:d=4", "-ar", "48000", str(voice)],
                   check=True)
    out = sfx.mix(voice, [(0.5, "whoosh", 1), (1.0, "pop", 1), (9.0, "thud", 1)], 5.0, tmp_path / "m.m4a")
    r = subprocess.run(["ffmpeg", "-nostats", "-i", str(out), "-af", "ebur128", "-f", "null", "-"], capture_output=True,
                       text=True)
    lufs = float(re.findall(r"I:\s+(-?\d+\.\d) LUFS", r.stderr)[-1])
    assert -15.5 < lufs < -12.5


def test_channels_without_a_design_are_listed():
    missing = sorted(t["template"] for t in THEMES.values() if not motion.has_design(t["template"]))
    assert missing == []                                   # P-27: every channel renders (explainer design)
    assert set(THEMES) == {d.name for d in channel_dirs()}


def test_film_catalog_matches_the_kits():
    """P-31: every shot the writer is offered is drawn by the channel's kit, and every channel can close its film."""
    import re
    from core.production.motion import film_catalog
    lib = ROOT / "motion" / "lib" / "film"
    for ch, shots in film_catalog.CATALOG.items():
        js = (lib / f"{ch}.js").read_text(encoding="utf-8")
        drawn = set(re.findall(r"shots\.([a-z]+)\s*=", js))
        assert set(shots) <= drawn, (ch, set(shots) - drawn)
        assert film_catalog.closing(ch) in shots and ch in film_catalog.LOOK
        assert f'F.kits["{ch}"]' in js
