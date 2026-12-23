"""AI narration: one interface, several voice providers, a timing for every script word.

Providers
  openrouter  OpenRouter's speech API (POST /api/v1/audio/speech, OpenAI-compatible). One key
              reaches ElevenLabs, Google Gemini, Microsoft MAI, Mistral Voxtral, Fish Audio...
              Models that list `timestamp_granularities` (ElevenLabs v3/v4, Fish Drama 3) return
              word timings with the audio; for the others the audio is transcribed with word
              timestamps (POST /api/v1/audio/transcriptions) and aligned to the script.
  openai      OpenAI's speech API (P-41): the owner-approved, dated stand-in used when OpenRouter has
              no credit. The audio is transcribed with word timestamps and aligned to the script.
  google      Google Cloud Text-to-Speech with SSML marks (core/production/tts.py).

Credentials are never read into the code's output: on the cloud environment the network
proxy injects the OpenRouter key; elsewhere set OPENROUTER_API_KEY.

Every synthesis is cached under data/narration/ by a hash of (provider, model, voice,
settings, text), so re-rendering a script never pays for the same narration twice.
The narration is normalised to -14 LUFS integrated, -1.5 dBTP, stereo (two-pass loudnorm).

Policy notes (docs/production/narration.md): a stock AI narrator over non-realistic,
animated visuals is not "realistic altered content", so it alone does not require the
altered-content disclosure; never clone or imitate a real person's voice.
"""
from __future__ import annotations

import base64
import difflib
import hashlib
import json
import os
import re
import subprocess
import tempfile
import urllib.error
import urllib.request
from pathlib import Path

from core.channels.channel_config import ROOT
from core.pipeline.scripts import Script
from core.production.timeline import WORD, scenes_of

API = "https://openrouter.ai/api/v1"
CACHE = ROOT / "data" / "narration"
STT_MODEL = "openai/whisper-large-v3-turbo"
LOUDNESS = "loudnorm=I=-14:TP=-1.5:LRA=11"


class NarrationError(RuntimeError):
    pass


# --------------------------------------------------------------------------- text

def script_words(s: Script) -> list[str]:
    """The words exactly as the timeline tokenises them (one timing each)."""
    return [w for sc in scenes_of(s) for w in WORD.findall(sc.text)]


def narration_text(s: Script) -> str:
    """Scenes separated by a paragraph break, which every provider reads as a pause."""
    return "\n\n".join(" ".join(WORD.findall(sc.text)) for sc in scenes_of(s))


def _norm(w: str) -> str:
    return re.sub(r"[^a-z0-9]", "", w.lower())


# --------------------------------------------------------------------------- alignment

def align(words: list[str], got: list[dict], total: float) -> list[tuple[float, float]]:
    """Map provider/transcript words ({text|word, start, end}) onto the script's words.

    Matching runs on normalised tokens; script words with no match (a number read as words,
    a dropped article) are spread over the gap between their matched neighbours in
    proportion to their length. Returns one (start, end) per script word, monotonic.
    """
    if not words:
        return []
    got = [g for g in got if _norm(g.get("text", g.get("word", "")))]
    a = [_norm(w) for w in words]
    b = [_norm(g.get("text", g.get("word", ""))) for g in got]
    times: list[tuple[float, float] | None] = [None] * len(words)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            g = got[blk.b + k]
            times[blk.a + k] = (float(g["start"]), float(g["end"]))
    # fill unmatched runs
    i = 0
    while i < len(words):
        if times[i] is not None:
            i += 1
            continue
        j = i
        while j < len(words) and times[j] is None:
            j += 1
        lo = times[i - 1][1] if i > 0 else 0.0
        hi = times[j][0] if j < len(words) else total
        if hi < lo:
            hi = lo
        weights = [max(len(a[k]), 1) for k in range(i, j)]
        t, span = lo, hi - lo
        for k, wgt in zip(range(i, j), weights):
            d = span * wgt / sum(weights)
            times[k] = (t, t + d)
            t += d
        i = j
    out, last = [], 0.0
    for st, en in times:  # type: ignore[misc]
        st = max(st, last)
        en = max(en, st + 0.01)
        out.append((round(st, 3), round(en, 3)))
        last = st
    return out


# --------------------------------------------------------------------------- audio helpers

def audio_seconds(path: Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         capture_output=True, text=True, check=True)
    return float(out.stdout.strip())


def normalise(src: Path, dest: Path) -> None:
    """Two-pass EBU R128 loudnorm to -14 LUFS / -1.5 dBTP, stereo (a mono track is measured
    3 LU quieter than the same track played on both channels, which is how it ships)."""
    stereo = ["-ac", "2", "-ar", "48000"]
    first = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(src), *stereo,
                            "-af", LOUDNESS + ":print_format=json", "-f", "null", "-"],
                           capture_output=True, text=True, check=True).stderr
    m = json.loads(first[first.rindex("{"):first.rindex("}") + 1])
    second = (f"{LOUDNESS}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
              f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(src), *stereo, "-af", second,
                    "-c:a", "libmp3lame", "-b:a", "192k", str(dest)], check=True)


# --------------------------------------------------------------------------- OpenRouter

def _post(path: str, body: dict, timeout: int = 180) -> dict:
    headers = {"Content-Type": "application/json"}
    key = os.environ.get("OPENROUTER_API_KEY")
    headers["Authorization"] = f"Bearer {key or 'proxy-injected'}"  # the cloud proxy replaces the placeholder
    req = urllib.request.Request(API + path, data=json.dumps(body).encode(), headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        detail = e.read()[:400].decode(errors="replace")
        if e.code == 402:
            raise NarrationError("OpenRouter: not enough credit for audio (it needs a balance of at least $0.50). "
                                 "Add credit at openrouter.ai/settings/credits.") from None
        raise NarrationError(f"OpenRouter {path} HTTP {e.code}: {detail}") from None
    except urllib.error.URLError as e:
        raise NarrationError(f"OpenRouter unreachable: {e.reason}") from None


def speech_models() -> list[dict]:
    req = urllib.request.Request(API + "/audio/speech/models",
                                 headers={"Authorization": f"Bearer {os.environ.get('OPENROUTER_API_KEY') or 'proxy-injected'}"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read())["data"]


def openrouter_speech(text: str, v: dict) -> tuple[bytes, list[dict] | None]:
    body = {"model": v["model"], "input": text, "voice": v["voice"], "response_format": "mp3"}
    if v.get("speed") not in (None, 1, 1.0):
        body["speed"] = v["speed"]
    if v.get("instructions"):
        body["instructions"] = v["instructions"]
    if v.get("timestamps", True):
        body["timestamp_granularities"] = ["word"]
    res = _post("/audio/speech", body)
    if "audio" not in res:
        raise NarrationError(f"OpenRouter speech returned no audio (keys: {sorted(res)})")
    return base64.b64decode(res["audio"]), res.get("words")


def openrouter_transcribe(mp3: bytes, model: str = STT_MODEL) -> list[dict]:
    body = {"model": model, "input_audio": {"data": base64.b64encode(mp3).decode(), "format": "mp3"},
            "response_format": "verbose_json", "timestamp_granularities": ["word"]}
    res = _post("/audio/transcriptions", body)
    words = res.get("words") or [w for seg in res.get("segments", []) for w in seg.get("words", [])]
    if not words:
        raise NarrationError(f"transcription returned no word timestamps (model {model})")
    return words


# --------------------------------------------------------------------------- OpenAI (P-41)

OPENAI_API = "https://api.openai.com/v1"
OPENAI_STT = "whisper-1"


def _openai(path: str, data: bytes, content_type: str, timeout: int = 180) -> bytes:
    key = os.environ.get("OPENAI_API_KEY")
    if not key:
        raise NarrationError("OPENAI_API_KEY is not set")
    req = urllib.request.Request(OPENAI_API + path, data=data, method="POST",
                                 headers={"Authorization": f"Bearer {key}", "Content-Type": content_type})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        raise NarrationError(f"OpenAI {path} HTTP {e.code}: {e.read()[:300].decode(errors='replace')}") from None
    except urllib.error.URLError as e:
        raise NarrationError(f"OpenAI unreachable: {e.reason}") from None


def openai_speech(text: str, v: dict) -> bytes:
    body = {"model": v["model"], "input": text, "voice": v["voice"], "response_format": "mp3"}
    if v.get("instructions"):
        body["instructions"] = v["instructions"]
    return _openai("/audio/speech", json.dumps(body).encode(), "application/json")


def openai_transcribe(mp3: bytes, model: str = OPENAI_STT) -> list[dict]:
    mark = "narration-" + hashlib.sha256(mp3).hexdigest()[:24]
    fields = [("model", model), ("language", "en"), ("response_format", "verbose_json"), ("timestamp_granularities[]", "word")]
    head = "".join(f'--{mark}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{x}\r\n' for k, x in fields)
    head += (f'--{mark}\r\nContent-Disposition: form-data; name="file"; filename="narration.mp3"\r\n'
             "Content-Type: audio/mpeg\r\n\r\n")
    data = head.encode() + mp3 + f"\r\n--{mark}--\r\n".encode()
    words = json.loads(_openai("/audio/transcriptions", data, f"multipart/form-data; boundary={mark}")).get("words")
    if not words:
        raise NarrationError(f"transcription returned no word timestamps (model {model})")
    return words


# --------------------------------------------------------------------------- entry point

def cache_key(text: str, v: dict) -> str:
    blob = json.dumps({"text": text, **{k: v.get(k) for k in ("provider", "model", "voice", "speed", "instructions", "rate")}},
                      sort_keys=True)
    return hashlib.sha256(blob.encode()).hexdigest()[:16]


def dropped(words: list[str], got: list[dict]) -> list[str]:
    """Script passages the voice never said: 3+ words in a row missing from the transcript, or any missing
    ending. (gpt-4o-mini-tts stopped before the last sentences in 5 of 9 takes on 2026-12-23.)"""
    a = [_norm(w) for w in words]
    b = [n for n in (_norm(g.get("text", g.get("word", ""))) for g in got) if n]
    return [" ".join(words[i1:i2]) for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes()
            if tag != "equal" and (i2 - i1) - (j2 - j1) >= (1 if i2 == len(a) else 3)]


def _join(parts: list[bytes], pause: float = 0.35) -> bytes:
    """One mp3 out of several, with a pause between them."""
    with tempfile.TemporaryDirectory() as tmp:
        args, chain = [], ""
        for i, p in enumerate(parts):
            f = Path(tmp) / f"{i}.mp3"
            f.write_bytes(p)
            args += ["-i", str(f)]
            chain += f"[{i}:a]aresample=24000,apad=pad_dur={pause if i < len(parts) - 1 else 0.05}[a{i}];"
        chain += "".join(f"[a{i}]" for i in range(len(parts))) + f"concat=n={len(parts)}:v=0:a=1[o]"
        out = Path(tmp) / "joined.mp3"
        subprocess.run(["ffmpeg", "-y", "-v", "error", *args, "-filter_complex", chain, "-map", "[o]", "-c:a", "libmp3lame",
                        "-b:a", "128k", str(out)], check=True)
        return out.read_bytes()


def openai_take(text: str, words: list[str], v: dict) -> tuple[bytes, list[dict]]:
    """A complete take or an error: whole script twice, then scene by scene twice."""
    lost: list[str] = []
    for by_scene in (False, False, True, True):
        raw = _join([openai_speech(p, v) for p in text.split("\n\n")]) if by_scene else openai_speech(text, v)
        got = openai_transcribe(raw)
        lost = dropped(words, got)
        if not lost:
            return raw, got
    raise NarrationError(f"the voice skipped part of the script in every take: {'; '.join(lost)[:200]}")


def _has_take(s: Script, v: dict) -> bool:
    key = cache_key(narration_text(s), v)
    if not (CACHE / f"{key}.raw.mp3").exists():
        return False
    if v.get("provider") != "openai":
        return True
    meta = CACHE / f"{key}.json"
    return meta.exists() and not dropped(script_words(s), json.loads(meta.read_text())["words"])


def cached_voice(s: Script, voices: list[dict]) -> dict | None:
    """The first of `voices` that already has a paid take of this script (re-rendering it is free)."""
    return next((v for v in voices if v.get("provider", "openrouter") != "google" and _has_take(s, v)), None)


def synthesize(s: Script, v: dict, out: Path, *, refresh: bool = False) -> list[tuple[float, float]]:
    """Narrate `s` with voice settings `v` into `out` (mp3). Returns one timing per script word."""
    words, text = script_words(s), narration_text(s)
    if v.get("provider", "openrouter") == "google":
        from core.production import tts
        return tts.synthesize(s, v["voice"], v.get("rate", 1.0), out)
    if len(text) > v.get("max_chars", 5000):
        raise NarrationError(f"narration is {len(text)} characters; {v['model']} accepts {v.get('max_chars', 5000)}")
    key = cache_key(text, v)
    raw_mp3, meta = CACHE / f"{key}.raw.mp3", CACHE / f"{key}.json"
    if refresh or not (raw_mp3.exists() and meta.exists() and _has_take(s, v)):
        source = "speech"
        if v.get("provider") == "openai":
            (raw, got), source = openai_take(text, words, v), "transcription"
        else:
            raw, got = openrouter_speech(text, v)
        if not got:
            got, source = openrouter_transcribe(raw, v.get("stt_model", STT_MODEL)), "transcription"
        CACHE.mkdir(parents=True, exist_ok=True)
        raw_mp3.write_bytes(raw)
        meta.write_text(json.dumps({"model": v["model"], "voice": v["voice"], "timing_source": source, "words": got,
                                    "characters": len(text)}, indent=1))
    info = json.loads(meta.read_text())
    out.parent.mkdir(parents=True, exist_ok=True)
    normalise(raw_mp3, out)
    return align(words, info["words"], audio_seconds(out))


def provenance(s: Script, v: dict) -> dict:
    """What produced the narration of `s` (for the render's sidecar and the asset register)."""
    if v.get("provider", "openrouter") == "google":
        return {"source": f"Google Cloud Text-to-Speech, voice {v['voice']}", "provider": "google", "voice": v["voice"],
                "kind": "ai_voice"}
    key = cache_key(narration_text(s), v)
    info = json.loads((CACHE / f"{key}.json").read_text())
    provider = v.get("provider", "openrouter")
    return {"source": f"{'OpenAI' if provider == 'openai' else 'OpenRouter'} {info['model']}, stock voice '{info['voice']}'",
            "provider": provider,
            "model": info["model"], "voice": info["voice"], "timing_source": info["timing_source"],
            "characters": info["characters"], "cache": f"data/narration/{key}.raw.mp3", "kind": "ai_voice"}


def audition(s: Script, voices: list[dict], out_dir: Path, scenes: int = 2) -> list[Path]:
    """Narrate the first `scenes` scenes (the hook) with each voice, for picking a channel voice by ear."""
    sc = scenes_of(s)[:scenes]
    text = "\n\n".join(" ".join(WORD.findall(x.text)) for x in sc)
    out_dir.mkdir(parents=True, exist_ok=True)
    paths = []
    for v in voices:
        raw, _ = openrouter_speech(text, {**v, "timestamps": False})
        name = f"{s.channel}--{v['model'].split('/')[-1]}--{v['voice']}.mp3".replace(":", "_")
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp) / "raw.mp3"
            p.write_bytes(raw)
            normalise(p, out_dir / name)
        paths.append(out_dir / name)
    return paths
