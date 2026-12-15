"""Narration with Google Cloud Text-to-Speech, with a timepoint for every word.

Each word is preceded by an SSML <mark/>; the v1beta1 API returns the time of every mark
(enableTimePointing=SSML_MARK), which drives the word-by-word captions.

Credentials: GOOGLE_TTS_API_KEY (an API key restricted to the Text-to-Speech API, from the
network's own Google Cloud project, P-19). Never committed.

Use only where the channel allows a synthetic voice (themes.THEMES[...]['tts']['allowed']);
for the other channels this produces a scratch track for previews, replaced by the
contracted narrator's recording before sign-off.
"""
from __future__ import annotations

import base64
import html
import json
import os
import subprocess
import urllib.error
import urllib.request
from pathlib import Path

from core.production.timeline import WORD, scenes_of
from core.pipeline.scripts import Script

API = "https://texttospeech.googleapis.com/v1beta1/text:synthesize"


class TTSError(RuntimeError):
    pass


def ssml(s: Script) -> tuple[str, int]:
    parts, n = ["<speak>"], 0
    for i, sc in enumerate(scenes_of(s)):
        if i:
            parts.append('<break time="300ms"/>')
        for w in WORD.findall(sc.text):
            parts.append(f'<mark name="w{n}"/>{html.escape(w)} ')
            n += 1
    parts.append("</speak>")
    return "".join(parts), n


def audio_seconds(path: Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         capture_output=True, text=True, check=True)
    return float(out.stdout.strip())


def synthesize(s: Script, voice: str, rate: float, out: Path, key: str | None = None) -> list[tuple[float, float]]:
    text, n = ssml(s)
    body = {"input": {"ssml": text}, "voice": {"languageCode": "-".join(voice.split("-")[:2]), "name": voice},
            "audioConfig": {"audioEncoding": "MP3", "speakingRate": rate, "sampleRateHertz": 44100},
            "enableTimePointing": ["SSML_MARK"]}
    headers = {"Content-Type": "application/json"}
    key = key or os.environ.get("GOOGLE_TTS_API_KEY")
    if key:
        headers["X-Goog-Api-Key"] = key
    req = urllib.request.Request(API, data=json.dumps(body).encode(), headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            res = json.loads(r.read())
    except urllib.error.HTTPError as e:
        raise TTSError(f"Text-to-Speech HTTP {e.code}: {e.read()[:300].decode(errors='replace')}") from None
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(base64.b64decode(res["audioContent"]))
    marks = {tp["markName"]: float(tp["timeSeconds"]) for tp in res.get("timepoints", [])}
    starts = [marks.get(f"w{i}") for i in range(n)]
    if any(t is None for t in starts):
        raise TTSError("the voice did not return a timepoint for every word (choose a voice that supports SSML marks)")
    total = audio_seconds(out)
    return [(a, (starts[i + 1] if i + 1 < n else total)) for i, a in enumerate(starts)]
