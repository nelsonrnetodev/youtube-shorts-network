"""Phase 5: script -> edit plan (timeline), themes, TTS request, preview guard. No rendering here."""
from __future__ import annotations

from pathlib import Path

import pytest

from core.channels.channel_config import ROOT, load
from core.pipeline.scripts import parse
from core.production import timeline
from core.production.themes import EXPLAINER, THEMES, theme
from core.production.tts import ssml

PILOTS = sorted(ROOT.glob("channels/*/scripts/*.md"))


def test_pilots_exist_for_every_wave1_channel():
    from core.production.themes import WAVE2_VOICES
    assert {p.parts[-3] for p in PILOTS} >= set(THEMES) - set(WAVE2_VOICES)


@pytest.mark.parametrize("path", PILOTS, ids=lambda p: p.stem)
def test_plan_is_consistent(path: Path):
    s = parse(path)
    cfg = load(ROOT / "channels" / s.channel)
    plan = timeline.build(s, cfg, theme(s.channel), preview=True)
    scenes, words = plan["scenes"], plan["words"]
    assert all(sc["type"] in timeline.SCENE_TYPES for sc in scenes)
    # every narration word is in the plan, in order
    assert " ".join(w["text"] for w in words) == " ".join(timeline.WORD.findall(" ".join(sc["text"] for sc in scenes)))
    assert " ".join(sc["text"] for sc in scenes).split() == s.narration.split()
    # time moves forward; scenes tile the timeline; the video ends after the last word
    assert all(a["end"] <= b["start"] + 1e-6 for a, b in zip(words, words[1:]))
    assert scenes[0]["start"] == 0 and all(abs(a["end"] - b["start"]) < 1e-6 for a, b in zip(scenes, scenes[1:]))
    assert plan["durationInFrames"] / plan["fps"] > words[-1]["end"]
    assert plan["durationInFrames"] / plan["fps"] <= 180          # Shorts limit
    assert plan["preview"] is True


def test_direction_grammar():
    args, kv = timeline.parse_direction("mode=truesize; highlight=GRL,AFRICA; label=Greenland 2.17M km² · Africa")
    assert args == [] and kv["highlight"] == "GRL,AFRICA" and kv["mode"] == "truesize"
    args, kv = timeline.parse_direction("musculus | Latin: little mouse")
    assert args == ["musculus", "Latin: little mouse"] and kv == {}


def test_recorded_audio_spreads_words_over_its_length():
    s = parse(ROOT / "channels/ch08-words/scripts/muscle-means-little-mouse.md")
    cfg = load(ROOT / "channels/ch08-words")
    plan = timeline.build(s, cfg, theme(s.channel), audio="audio/x.wav", audio_duration=50.0)
    assert plan["words"][-1]["end"] <= 50.0 and plan["durationInFrames"] >= 50 * 30
    assert plan["preview"] is False and plan["audio"] == "audio/x.wav"


def test_tts_timepoints_must_match_words():
    s = parse(ROOT / "channels/ch08-words/scripts/muscle-means-little-mouse.md")
    cfg = load(ROOT / "channels/ch08-words")
    with pytest.raises(ValueError):
        timeline.build(s, cfg, theme(s.channel), timings=[(0.0, 0.5)])
    text, n = ssml(s)
    assert text.count("<mark ") == n == len(timeline.WORD.findall(" ".join(sc.text for sc in timeline.scenes_of(s))))


def test_themes_use_channel_palette_and_known_fonts():
    for ch in THEMES:
        th = theme(ch)
        hexes = {p["hex"] for p in load(ROOT / "channels" / ch)["aesthetic"]["palette"]}
        derived = {v for v in EXPLAINER[ch]["colors"].values() if v.startswith("#")} if th["template"] == "explainer" else set()
        assert set(th["colors"].values()) <= hexes | derived   # only palette colours, plus declared tints
        assert {th["display"], th["text"], th["mono"]} <= {f["family"] for f in th["fonts"]}


def test_every_channel_has_its_own_voice():
    voices = [(t["voice"]["model"], t["voice"]["voice"]) for t in THEMES.values()]
    assert len(set(voices)) == len(voices)  # rule 7: no two channels share a narrator
    for t in THEMES.values():
        assert t["voice"]["provider"] in {"openrouter", "google"} and t["voice"]["fallback"]["provider"] == "google"


def test_preview_render_cannot_be_attached(tmp_path):
    from core.db import connect, sync_channels
    from core.pipeline import flow
    con = connect(tmp_path / "t.db")
    sync_channels(con)
    vid = flow.add_script(con, ROOT / "channels/ch08-words/scripts/muscle-means-little-mouse.md")
    prev = ROOT / "renders" / "previews" / "_pytest.preview.mp4"
    prev.parent.mkdir(parents=True, exist_ok=True)
    prev.write_bytes(b"x")
    try:
        with pytest.raises(flow.FlowError):
            flow.set_render(con, vid, prev)
    finally:
        prev.unlink()


def test_production_assets_are_registered(tmp_path):
    from core.db import connect, sync_channels
    con = connect(tmp_path / "t.db")
    sync_channels(con)
    paths = {r["path"] for r in con.execute("SELECT path FROM assets")}
    for p in PILOTS:
        assert set(parse(p).meta["assets"]) <= paths
