"""AI narration: alignment of provider/transcript words to script words, caching, fallback. No network."""
from __future__ import annotations

import shutil

import pytest

from core.channels.channel_config import ROOT
from core.pipeline.scripts import parse
from core.production import narrate

SCRIPT = ROOT / "channels/ch08-words/scripts/muscle-means-little-mouse.md"

# shape returned by OpenRouter /audio/speech for elevenlabs/eleven-v3 (observed 2026-12-15)
OBSERVED = [{"text": "Your", "start": 0, "end": 0.16}, {"text": "muscles", "start": 0.21, "end": 0.56},
            {"text": "are", "start": 0.6, "end": 0.72}, {"text": "named", "start": 0.773, "end": 1.04},
            {"text": "after", "start": 1.08, "end": 1.28}, {"text": "a", "start": 1.32, "end": 1.36},
            {"text": "little", "start": 1.394, "end": 1.6}, {"text": "mouse.", "start": 1.68, "end": 2.16}]


def test_align_exact_match_keeps_provider_times():
    words = "Your muscles are named after a little mouse.".split()
    t = narrate.align(words, OBSERVED, 2.19)
    assert t[1] == (0.21, 0.56) and t[-1] == (1.68, 2.16)


def test_align_tolerates_punctuation_case_and_missing_words():
    words = ["“Your", "MUSCLES", "are", "named", "after", "a", "tiny", "little", "mouse!"]
    got = [g for g in OBSERVED]  # "tiny" never spoken by the provider
    t = narrate.align(words, got, 2.19)
    assert len(t) == len(words)
    assert t[0] == (0.0, 0.16) and t[-1] == (1.68, 2.16)
    assert t[5][1] <= t[6][0] + 1e-6 <= t[7][0]  # interpolated word sits between its neighbours
    assert all(b[0] >= a[0] for a, b in zip(t, t[1:]))


def test_align_numbers_read_as_words_are_spread_over_the_gap():
    words = ["It", "was", "1903", "then."]
    got = [{"word": "It", "start": 0, "end": 0.2}, {"word": "was", "start": 0.25, "end": 0.4},
           {"word": "nineteen", "start": 0.45, "end": 0.8}, {"word": "oh", "start": 0.8, "end": 0.9},
           {"word": "three", "start": 0.9, "end": 1.2}, {"word": "then.", "start": 1.3, "end": 1.6}]
    t = narrate.align(words, got, 1.7)
    assert t[2][0] >= 0.4 and t[2][1] <= 1.3 and t[3] == (1.3, 1.6)


def _fake_audio(monkeypatch, calls, words_fn):
    def speech(text, v):
        calls.append(("speech", v["model"], v["voice"]))
        return b"ID3fake", words_fn(text)
    monkeypatch.setattr(narrate, "openrouter_speech", speech)
    monkeypatch.setattr(narrate, "normalise", lambda src, dest: shutil.copy2(src, dest))
    monkeypatch.setattr(narrate, "audio_seconds", lambda p: 44.0)


def _even(text):
    ws = text.split()
    return [{"text": w, "start": i * 0.3, "end": i * 0.3 + 0.25} for i, w in enumerate(ws)]


def test_synthesize_caches_and_times_every_word(tmp_path, monkeypatch):
    monkeypatch.setattr(narrate, "CACHE", tmp_path / "cache")
    calls = []
    _fake_audio(monkeypatch, calls, _even)
    s = parse(SCRIPT)
    v = {"provider": "openrouter", "model": "elevenlabs/eleven-v3", "voice": "lily", "speed": 1.0}
    t1 = narrate.synthesize(s, v, tmp_path / "a.mp3")
    t2 = narrate.synthesize(s, v, tmp_path / "b.mp3")
    assert len(calls) == 1  # second run is served from the cache, not billed again
    assert t1 == t2 and len(t1) == len(narrate.script_words(s))
    narrate.synthesize(s, {**v, "voice": "george"}, tmp_path / "c.mp3")
    assert len(calls) == 2  # a different voice is a different narration


def test_models_without_timestamps_fall_back_to_transcription(tmp_path, monkeypatch):
    monkeypatch.setattr(narrate, "CACHE", tmp_path / "cache")
    calls = []
    _fake_audio(monkeypatch, calls, lambda text: None)
    s = parse(SCRIPT)
    seen = {}
    monkeypatch.setattr(narrate, "openrouter_transcribe",
                        lambda mp3, model=narrate.STT_MODEL: seen.setdefault("w", _even(narrate.narration_text(s))))
    t = narrate.synthesize(s, {"provider": "openrouter", "model": "google/gemini-3.8-flash-tts", "voice": "Charon"},
                           tmp_path / "a.mp3")
    assert "w" in seen and len(t) == len(narrate.script_words(s))


def test_too_long_narration_is_refused(tmp_path, monkeypatch):
    monkeypatch.setattr(narrate, "CACHE", tmp_path / "cache")
    with pytest.raises(narrate.NarrationError):
        narrate.synthesize(parse(SCRIPT), {"provider": "openrouter", "model": "m", "voice": "v", "max_chars": 50},
                           tmp_path / "a.mp3")


def test_cache_key_depends_on_text_and_voice_only():
    v = {"provider": "openrouter", "model": "m", "voice": "a", "speed": 1.0}
    assert narrate.cache_key("x", v) == narrate.cache_key("x", {**v, "fallback": {"voice": "z"}})
    assert narrate.cache_key("x", v) != narrate.cache_key("y", v) != narrate.cache_key("x", {**v, "voice": "b"})


def test_openai_voice_is_transcribed_cached_and_recorded(tmp_path, monkeypatch):
    import json
    from core.production.themes import OPENAI_VOICES, THEMES, openai_voice
    assert set(OPENAI_VOICES) == set(THEMES) and len({v for v, _ in OPENAI_VOICES.values()}) == len(THEMES)
    monkeypatch.setattr(narrate, "CACHE", tmp_path / "cache")
    monkeypatch.setattr(narrate, "normalise", lambda src, dest: shutil.copy2(src, dest))
    monkeypatch.setattr(narrate, "audio_seconds", lambda p: 44.0)
    s, v, sent = parse(SCRIPT), openai_voice("ch08-words"), []

    def http(path, data, content_type, timeout=180):
        sent.append((path, data, content_type))
        return b"ID3fake" if path == "/audio/speech" else json.dumps({"words": [
            {"word": w["text"], "start": w["start"], "end": w["end"]} for w in _even(narrate.narration_text(s))]}).encode()
    monkeypatch.setattr(narrate, "_openai", http)
    assert narrate.cached_voice(s, [THEMES["ch08-words"]["voice"], v]) is None
    t = narrate.synthesize(s, v, tmp_path / "a.mp3")
    assert narrate.synthesize(s, v, tmp_path / "b.mp3") == t and len(t) == len(narrate.script_words(s))
    assert [p for p, *_ in sent] == ["/audio/speech", "/audio/transcriptions"]
    assert json.loads(sent[0][1])["voice"] == "shimmer" and b"ID3fake" in sent[1][1] and b'name="timestamp_granularities[]"' in sent[1][1]
    assert narrate.cached_voice(s, [THEMES["ch08-words"]["voice"], v]) == v
    p = narrate.provenance(s, v)
    assert p["provider"] == "openai" and p["source"].startswith("OpenAI gpt-4o-mini-tts")


def test_dropped_finds_skipped_sentences_but_not_numbers_read_aloud():
    said = lambda t: [{"word": w} for w in t.split()]   # noqa: E731
    words = "It cost 4,096 dollars. The keeper before me left. It holds us here.".split()
    assert narrate.dropped(words, said("It cost 4 096 dollars the keeper before me left it holds us here")) == []
    assert narrate.dropped(words, said("It cost 4 096 dollars the keeper before me left")) == ["It holds us here."]
    assert narrate.dropped(words, said("It cost 4 096 dollars it holds us here")) == ["The keeper before me left."]


def test_incomplete_openai_take_is_never_kept(tmp_path, monkeypatch):
    import json
    from core.production.themes import openai_voice
    monkeypatch.setattr(narrate, "CACHE", tmp_path / "cache")
    monkeypatch.setattr(narrate, "normalise", lambda src, dest: shutil.copy2(src, dest))
    monkeypatch.setattr(narrate, "audio_seconds", lambda p: 44.0)
    monkeypatch.setattr(narrate, "_join", lambda parts, pause=0.35: b"".join(parts))
    s, v, calls = parse(SCRIPT), openai_voice("ch08-words"), []
    full = [{"word": w["text"], "start": w["start"], "end": w["end"]} for w in _even(narrate.narration_text(s))]
    monkeypatch.setattr(narrate, "openai_speech", lambda text, v: calls.append(text) or b"x")
    monkeypatch.setattr(narrate, "openai_transcribe", lambda raw: full[:-5])
    with pytest.raises(narrate.NarrationError, match="skipped part"):
        narrate.synthesize(s, v, tmp_path / "a.mp3")
    assert not list((tmp_path / "cache").glob("*")) and len(calls) > 4   # whole script twice, then by scene
    # a cached incomplete take (bought before the check existed) is bought again
    key = narrate.cache_key(narrate.narration_text(s), v)
    narrate.CACHE.mkdir(parents=True, exist_ok=True)
    (narrate.CACHE / f"{key}.raw.mp3").write_bytes(b"old")
    (narrate.CACHE / f"{key}.json").write_text(json.dumps({"words": full[:-5]}))
    assert narrate.cached_voice(s, [v]) is None
    monkeypatch.setattr(narrate, "openai_transcribe", lambda raw: full)
    narrate.synthesize(s, v, tmp_path / "b.mp3")
    assert (tmp_path / "b.mp3").read_bytes() == b"x" and narrate.cached_voice(s, [v]) == v


@pytest.mark.skipif(not shutil.which("ffmpeg"), reason="ffmpeg missing")
def test_join_puts_a_pause_between_scenes(tmp_path):
    import subprocess
    f = tmp_path / "t.mp3"
    subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "sine=d=1:r=24000", str(f)], check=True)
    out = tmp_path / "j.mp3"
    out.write_bytes(narrate._join([f.read_bytes(), f.read_bytes()], 0.5))
    assert 2.4 < narrate.audio_seconds(out) < 2.8
