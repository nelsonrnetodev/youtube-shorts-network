"""The story engine (P-48): every film has its script, its sounds and a picture; the renderer draws the same frame every time."""
from __future__ import annotations

import json
import re
import subprocess

import pytest

from core.channels.channel_config import ROOT
from core.pipeline.scripts import parse
from core.production import motion, render as R, timeline
from core.production.motion import capture, preflight, score, story
from core.youtube.redo import requested

PUBLISHED = [p for p in sorted((ROOT / "channels").glob("*/scripts/auto/*.md")) if parse(p).meta.get("design") == "story"]
EXAMPLE = ROOT / "tests" / "fixtures" / "story" / "ch03-business" / "scripts" / "auto" / "example.md"     # keeps the checks alive when no story script is in the repo
SCRIPTS = [*PUBLISHED, EXAMPLE]
IDS = [p.parts[-4] for p in SCRIPTS]


def browser() -> bool:
    try:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            p.chromium.launch(executable_path=capture.chrome(), args=capture.GL_FLAGS).close()
        return True
    except Exception:  # noqa: BLE001
        return False


def test_there_are_story_films():
    assert list((story.LIB / "films").glob("*.js"))
    assert len({parse(p).meta["film"] for p in PUBLISHED}) == len(PUBLISHED)      # one film never serves two scripts


@pytest.mark.parametrize("path", SCRIPTS, ids=IDS)
def test_film_belongs_to_its_script(path):
    m = parse(path).meta
    kinds = [s.type for s in timeline.scenes_of(parse(path))]
    assert story.film_path(m["film"]).exists() and m["film"].startswith(m["channel"][:4])
    assert set(kinds[:-1]) == {"story"} and kinds[-1] == "follow"
    assert m["assets"] == story.assets(m["channel"], m["film"])
    props, _ = R.plan(path)
    c = motion.compose(props)           # raises when a sound waits for a word the narration never says
    assert c.mixer and "lib/story/film.js" in c.files


def test_every_word_a_film_waits_for_is_in_its_script():
    for p in SCRIPTS:
        text = [re.sub(r"[^a-z0-9']", "", w.lower()) for w in parse(p).narration.split()]
        src = story.film_path(parse(p).meta["film"]).read_text(encoding="utf-8")
        for cue, nth in re.findall(r'\bq\("([^"]+)"(?:, (\d+))?\)', src):
            want = [re.sub(r"[^a-z0-9']", "", w) for w in cue.split()]
            hits = sum(1 for k in range(len(text)) if all(k + j < len(text) and text[k + j].startswith(w) if j == len(want) - 1 else text[k + j:k + j + 1] == [w] for j, w in enumerate(want)))
            assert hits >= int(nth or 1), f"{p.name}: {cue!r} ({nth or 1})"


def test_films_never_use_clock_or_chance():
    for f in [*(story.LIB / "films").glob("*.js"), *(story.LIB / x for x in story.ENGINE_FILES)]:
        assert not re.search(r"Math\.random|Date\.now|new Date|performance\.now|requestAnimationFrame|fetch\(", f.read_text(encoding="utf-8")), f.name


def test_cues():
    words = [{"text": w, "start": i, "end": i + .5} for i, w in enumerate("And no. And no. The end".split())]
    at = story.cue_times({"words": words, "durationInFrames": 300, "fps": 30, "scenes": [{"start": 0}, {"start": 4}]})
    assert (at("and no"), at("and no#2"), at("no+0.5"), at("s1"), at("end-1"), at("start")) == (0, 2, 1.5, 4, 9, 0)
    with pytest.raises(ValueError):
        at("never")


def test_score_is_repeatable_and_not_silent():
    import numpy as np
    spec = {"music": "curious", "turn": 3, "air": [[0, 4, "wind", 1]], "fx": [[1, "pop", 1]]}
    a, b = (score.bed(4.0, spec, float, 7) for _ in range(2))
    assert np.array_equal(a, b) and np.abs(a).max() > 0.01


def test_film_ids_cannot_leave_the_folder():
    for bad in ("../x", "a/b", "", "A"):
        with pytest.raises(ValueError):
            story.film_path(bad)


def test_run_request_ids():
    assert requested("why\nredo: 114 115 114\nredo: 9\n") == [114, 115, 9]
    assert requested("please redo: 5\nredo: 1; rm x\nredo:7") == []


@pytest.mark.skipif(not browser(), reason="no browser on this machine")
def test_renders_the_same_moving_picture_with_sound(tmp_path):
    props, _ = R.plan(SCRIPTS[-1])
    project, c = motion.build(props, "test-story", None)
    try:
        a, b = (capture.render(project, tmp_path / f"{k}.mp4", total=c.total, start=2.0, end=2.4, workers=1) for k in "ab")
        info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-of", "json", str(a)], capture_output=True, text=True).stdout)["streams"]
        assert {s["codec_type"] for s in info} == {"video", "audio"} and (info[0]["width"], info[0]["height"]) == (1080, 1920)
        md5 = [subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-map", "0:v", "-f", "framemd5", "-"], capture_output=True, text=True).stdout for f in (a, b)]
        frames = [r.split(",")[-1] for r in md5[0].splitlines() if not r.startswith("#")]
        assert md5[0] == md5[1] and len(set(frames)) == len(frames) == 12
    finally:
        import shutil
        shutil.rmtree(project, ignore_errors=True)


def test_a_film_file_only_draws_and_claims_nothing_new(monkeypatch, tmp_path):
    for p in SCRIPTS:
        m = parse(p).meta
        assert story.film_problems(m["channel"], m["film"]) == []
    monkeypatch.setattr(story, "FILMS", tmp_path)
    (tmp_path / "ch01-bad.js").write_text('/* sound: {"music":"grave"} */ STORY((S) => { fetch("x"); S.window(1); return { title: "fetch it", labels: [{ text: "999 people" }] } })')
    assert ["'fetch'" in x for x in story.film_problems("ch01-space", "ch01-bad")] == [True]
    assert story.film_problems("ch02-engineering", "ch01-bad") and story.film_problems("ch01-space", "ch01-none")
    assert story.labels("ch01-bad") == ["fetch it", "999 people"]


def test_numbers_on_the_story_scripts_are_in_their_facts():
    from core.agents import roles
    for p in SCRIPTS:
        s = parse(p)
        if s.meta.get("fiction"):
            continue
        num = lambda x: [n.replace(",", "") for n in re.findall(r"\d+(?:[.,]\d+)*", x)]  # noqa: E731
        facts = {n for f in s.meta["agents"]["facts"] for n in num(f["claim"] + " " + f["quote"])}
        shown = [n for x in [s.narration, *story.labels(s.meta["film"])] for n in num(x)]
        assert [n for n in shown if roles._counts(n) and not roles.supported(n, facts)] == [], p.name


def test_a_draft_becomes_a_story_script(monkeypatch):
    from core.agents import roles, run as agents
    from core.channels.channel_config import load
    p = EXAMPLE
    s, cfg = parse(p), load(ROOT / "channels" / "ch03-business")
    m = s.meta
    facts = [{"id": f"f{k}", **f} for k, f in enumerate(m["agents"]["facts"])]
    draft = {"title": m["title"], "film": m["film"], "format": m["format"], "hook": m["hook"], "unique_insight": m["unique_insight"], "question": m["question"],
             "answer": m["answer"], "talk": m["talk"], "description": m["description"], "tags": m["tags"], "fact_ids": [f["id"] for f in facts],
             "scenes": [{"direction": f"[{x.type}: {' | '.join(x.args)}]", "narration": x.text} for x in timeline.scenes_of(s)]}
    fixed, problems = roles.validate(draft, cfg, {"facts": facts, "format": m["format"], "hook": m["hook"]}, roles.word_target(cfg, m["format"]))
    assert agents.blocking(problems) == [], problems
    text = agents.script_text(cfg, fixed, {"facts": facts}, {"verdict": "pass"}, {}, "2026-12-27")
    assert "design: story" in text and f"film: {m['film']}" in text and "look:" not in text and "template/story" in text
    draft["scenes"][0]["direction"] = "[flow: a | b]"
    assert any("bad direction" in x for x in roles.validate(draft, cfg, {"facts": facts}, (60, 100))[1])
