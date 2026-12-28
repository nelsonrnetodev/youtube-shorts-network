"""The sound of a story film (P-48): music, air and effects, all synthesised here with numpy (nothing sampled, nothing to license).

`bed(total, spec, times, seed)` returns one mono track: a small piece of music in the film's mood that grows toward the turn of
the story, the air of the place (wind, sea, room, night) and the sounds of what happens on screen, each at the time it is seen.
`mix()` puts it under the narration, pushes it down while the voice speaks, and normalises to -14 LUFS.
"""
from __future__ import annotations

import json
import subprocess
import tempfile
from pathlib import Path

import numpy as np

SR = 48000
A4 = 440.0


def hz(n: float) -> float:
    return A4 * 2 ** ((n - 69) / 12)


def _t(d: float) -> np.ndarray:
    return np.arange(int(d * SR)) / SR


def _env(n: int, a: float, r: float) -> np.ndarray:
    e = np.ones(n)
    k, m = max(1, int(a * SR)), max(1, int(r * SR))
    e[:k] = np.linspace(0, 1, k)[: len(e[:k])]
    e[-m:] *= np.linspace(1, 0, m)[-len(e[-m:]):]
    return e


def _band(x: np.ndarray, lo: float, hi: float) -> np.ndarray:
    """Band-pass in the frequency domain, with soft edges."""
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = 1 / (1 + (lo / np.maximum(f, 1e-3)) ** 4) / (1 + (f / hi) ** 4)
    return np.fft.irfft(np.fft.rfft(x) * g, len(x))


def _noise(rng, d: float, lo: float, hi: float) -> np.ndarray:
    x = _band(rng.standard_normal(int(d * SR)), lo, hi)
    return x / (np.abs(x).max() + 1e-9)


# ---------------------------------------------------------------- instruments: note (midi), seconds -> samples
def marimba(n, d=1.1):
    t, f = _t(d), hz(n)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 5) + 0.35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 16) + 0.1 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 34)) * _env(len(t), 0.002, 0.05)


def piano(n, d=2.4):
    t, f = _t(d), hz(n)
    x = sum(np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * t) * np.exp(-t * (1.6 + 0.9 * k)) / k ** 1.35 for k in range(1, 8))
    return x * _env(len(t), 0.004, 0.2)


def bell(n, d=2.6):
    t, f = _t(d), hz(n)
    return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in ((1, 1, 1.8), (2.76, 0.45, 3.4), (5.4, 0.2, 6), (8.9, 0.08, 9))) * _env(len(t), 0.002, 0.3)


def pluck(n, d=1.4):
    t, f = _t(d), hz(n)
    return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (2.2 + 1.9 * k)) / k for k in range(1, 9)) * _env(len(t), 0.003, 0.08)


def pad(n, d):
    t, f = _t(d), hz(n)
    x = sum(np.sin(2 * np.pi * f * k * (1 + e) * t + k) / k ** 1.9 for k in range(1, 6) for e in (-0.0022, 0.0019))
    return x * _env(len(t), min(1.2, d / 3), min(1.4, d / 3)) * (0.9 + 0.1 * np.sin(2 * np.pi * 0.21 * t))


def bass(n, d=0.9):
    t, f = _t(d), hz(n)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 2.4) * _env(len(t), 0.006, 0.1)


INST = {"marimba": marimba, "piano": piano, "bell": bell, "pluck": pluck}

# mood -> tempo, chords (midi roots with their thirds), lead, how busy, percussion
MOODS = {
    "wonder": {"bpm": 84, "chords": [(57, 60, 64, 71), (53, 57, 60, 67), (48, 55, 64, 67), (55, 59, 62, 69)], "lead": "bell", "busy": 0.5, "beat": 0.35},
    "curious": {"bpm": 104, "chords": [(50, 57, 60, 65), (55, 59, 65, 69), (48, 55, 64, 67), (45, 52, 60, 67)], "lead": "marimba", "busy": 0.8, "beat": 0.8},
    "drive": {"bpm": 112, "chords": [(45, 52, 60, 64), (53, 57, 60, 65), (48, 55, 60, 64), (43, 50, 59, 62)], "lead": "pluck", "busy": 0.85, "beat": 1.0},
    "tech": {"bpm": 98, "chords": [(49, 56, 61, 64), (45, 52, 61, 64), (52, 56, 59, 68), (47, 54, 59, 63)], "lead": "pluck", "busy": 0.75, "beat": 0.7},
    "grave": {"bpm": 66, "chords": [(45, 52, 57, 60), (41, 48, 57, 60), (50, 53, 57, 62), (40, 47, 56, 59)], "lead": "piano", "busy": 0.45, "beat": 0.25},
    "travel": {"bpm": 108, "chords": [(48, 55, 64, 67), (55, 59, 62, 67), (45, 52, 60, 64), (53, 57, 60, 65)], "lead": "marimba", "busy": 0.85, "beat": 0.9},
    "dread": {"bpm": 58, "chords": [(38, 45, 50, 53), (38, 44, 50, 53), (36, 43, 51, 55), (37, 44, 49, 52)], "lead": "piano", "busy": 0.2, "beat": 0.0},
    "playful": {"bpm": 116, "chords": [(48, 55, 64, 69), (50, 57, 65, 69), (52, 59, 64, 67), (55, 59, 65, 74)], "lead": "marimba", "busy": 0.9, "beat": 0.85},
}


def _add(buf, x, at, g=1.0):
    k = int(at * SR)
    if k >= len(buf) or k < 0:
        return
    m = min(len(x), len(buf) - k)
    buf[k:k + m] += x[:m] * g


def music(total: float, mood: str, turn: float, seed: int) -> np.ndarray:
    """A short piece: chords and a few notes at the start, more voices as the story climbs, a breath before the turn, full after it."""
    m, rng, buf = MOODS[mood], np.random.default_rng(seed), np.zeros(int(total * SR) + SR)
    beat = 60 / m["bpm"]
    bar = beat * 4
    lead = INST[m["lead"]]
    motif = [int(rng.integers(0, 4)) for _ in range(8)]
    rhythm = [rng.random() < m["busy"] * (1.0 if k % 2 == 0 else 0.55) for k in range(8)]
    rhythm[0] = True
    n, t = 0, 0.0
    while t < total:
        ch = m["chords"][n % len(m["chords"])]
        grow = min(1.0, 0.35 + 0.65 * t / max(turn, 1)) if t < turn else 1.0
        hush = turn - 2.2 < t + bar / 2 < turn
        for k, note in enumerate(ch):
            _add(buf, pad(note, bar * 1.25), t, 0.05 * (0.7 if hush else 1) * (1.25 if k == 0 else 1))
        if not hush:
            _add(buf, bass(ch[0] - 12, beat * 2), t, 0.22 * grow)
            if grow > 0.6:
                _add(buf, bass(ch[0] - 12, beat), t + beat * 2.5, 0.16 * grow)
            for k in range(8):
                if rhythm[(k + (n % 2) * 3) % 8] and rng.random() < 0.35 + 0.65 * grow:
                    note = ch[motif[(k + n) % 8] % len(ch)] + 12 + (12 if rng.random() < 0.15 else 0)
                    _add(buf, lead(note), t + k * beat / 2 + rng.uniform(-0.006, 0.006), 0.12 * (0.75 + 0.25 * rng.random()))
            if m["beat"] and grow > 0.5:
                for k in range(8):
                    _add(buf, _noise(rng, 0.05, 5000, 14000) * np.exp(-_t(0.05) * 90), t + k * beat / 2, 0.035 * m["beat"] * (1 if k % 2 else 0.55))
                for k in (0, 2):
                    _add(buf, np.sin(2 * np.pi * (48 + 60 * np.exp(-_t(0.22) * 38)) * _t(0.22)) * np.exp(-_t(0.22) * 15), t + k * beat, 0.22 * m["beat"] * grow)
        t += bar
        n += 1
    x = buf[: int(total * SR)]
    # a short room around it
    wet = np.zeros_like(x)
    for d, g in ((0.031, 0.3), (0.047, 0.24), (0.071, 0.18), (0.113, 0.13), (0.167, 0.09)):
        k = int(d * SR)
        wet[k:] += x[:-k] * g
    x = x + _band(wet, 200, 5000)
    fade = int(1.2 * SR)
    x[-fade:] *= np.linspace(1, 0.0, fade)
    x[: SR // 4] *= np.linspace(0, 1, SR // 4)
    return x / (np.abs(x).max() + 1e-9)


# ---------------------------------------------------------------- the air of a place
def air(kind: str, d: float, rng) -> np.ndarray:
    n = int(d * SR)
    slow = np.interp(np.arange(n), np.linspace(0, n, max(4, int(d / 1.7))), rng.uniform(0.35, 1.0, max(4, int(d / 1.7))))
    if kind == "wind":
        return _noise(rng, d, 180, 900)[:n] * slow
    if kind == "sea":
        return _noise(rng, d, 90, 2200)[:n] * (0.35 + 0.65 * (0.5 + 0.5 * np.sin(2 * np.pi * np.arange(n) / SR / 5.2)) ** 2)
    if kind == "storm":
        return (_noise(rng, d, 90, 1500)[:n] * slow + 0.6 * _noise(rng, d, 1500, 7000)[:n] * 0.6)
    if kind == "night":
        t = np.arange(n) / SR
        return 0.25 * _noise(rng, d, 100, 500)[:n] + 0.16 * np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 23 * t) > 0.2) * (np.sin(2 * np.pi * 0.8 * t) > 0.1)
    if kind == "space":
        t = np.arange(n) / SR
        return 0.5 * _noise(rng, d, 40, 180)[:n] + 0.3 * np.sin(2 * np.pi * 55 * t) * slow
    if kind == "summer":
        x = 0.25 * _noise(rng, d, 200, 900)[:n] * slow
        for _ in range(int(d / 1.1)):
            _add(x, chirp(rng), rng.uniform(0, max(0.1, d - 1)), 0.4)
        return x
    if kind == "city":
        return _noise(rng, d, 60, 420)[:n] * slow
    return 0.5 * _noise(rng, d, 60, 300)[:n]      # room


def chirp(rng):
    t = _t(0.09)
    f = rng.uniform(2600, 3900)
    one = np.sin(2 * np.pi * (f + 900 * np.sin(np.pi * t / 0.09)) * t) * np.sin(np.pi * t / 0.09)
    x = np.zeros(int(0.6 * SR))
    for k in range(int(rng.integers(2, 5))):
        _add(x, one, k * 0.12)
    return x


# ---------------------------------------------------------------- what happens on screen
def fx(kind: str, rng) -> np.ndarray:
    def sweep(d, a, b, k=6.0):
        t = _t(d)
        return np.sin(2 * np.pi * np.cumsum(a + (b - a) * t / d) / SR) * np.exp(-t * k)
    if kind == "whoosh":
        d = 0.9
        x = _noise(rng, d, 250, 3800)
        return x * np.sin(np.pi * np.linspace(0, 1, len(x)) ** 0.7) ** 2
    if kind == "long":      # a long camera flight
        d = 2.6
        x = _noise(rng, d, 120, 1500)
        return x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2
    if kind == "pop":
        return sweep(0.12, 420, 900, 26)
    if kind == "drop":
        return sweep(0.3, 900, 180, 10)
    if kind == "thud":
        return sweep(0.45, 95, 42, 9) + 0.25 * _noise(rng, 0.45, 60, 600) * np.exp(-_t(0.45) * 22)
    if kind == "boom":
        t = _t(1.8)
        return np.sin(2 * np.pi * (38 + 40 * np.exp(-t * 6)) * t) * np.exp(-t * 2.2) + 0.5 * _noise(rng, 1.8, 40, 900) * np.exp(-t * 3)
    if kind == "crash":
        t = _t(2.4)
        x = _noise(rng, 2.4, 80, 5200) * np.exp(-t * 1.9)
        for _ in range(26):
            _add(x, _noise(rng, 0.12, 500, 6000) * np.exp(-_t(0.12) * 34), float(rng.uniform(0, 1.7)), float(rng.uniform(0.2, 0.7)))
        return x + 0.9 * np.sin(2 * np.pi * 41 * t) * np.exp(-t * 2)
    if kind == "steps":
        x = np.zeros(int(1.5 * SR))
        for k in range(4):
            _add(x, _noise(rng, 0.09, 120, 1400) * np.exp(-_t(0.09) * 45), k * 0.34, 0.8)
        return x
    if kind == "snow":
        x = np.zeros(int(1.5 * SR))
        for k in range(4):
            _add(x, _noise(rng, 0.16, 900, 5200) * np.sin(np.pi * np.linspace(0, 1, int(0.16 * SR))), k * 0.34, 0.7)
        return x
    if kind == "tick":
        return (_noise(rng, 0.05, 1800, 7000) * np.exp(-_t(0.05) * 140) + 0.5 * sweep(0.05, 2400, 2000, 90))
    if kind == "clock":
        x = np.zeros(int(2.0 * SR))
        for k in range(4):
            _add(x, fx("tick", rng), k * 0.5, 1 if k % 2 == 0 else 0.7)
        return x
    if kind == "bell":
        return bell(83, 1.8)
    if kind == "chime":
        x = np.zeros(int(2.4 * SR))
        for k, n in enumerate((76, 79, 83, 88)):
            _add(x, bell(n, 1.8), k * 0.09, 0.6)
        return x
    if kind == "splash":
        t = _t(1.0)
        return _noise(rng, 1.0, 400, 6500) * np.exp(-t * 4.5) * np.minimum(1, t * 60) + 0.5 * sweep(1.0, 160, 60, 7)
    if kind == "creak":
        t = _t(0.9)
        return np.sin(2 * np.pi * np.cumsum(190 + 120 * np.sin(2 * np.pi * 1.1 * t) + 14 * np.sign(np.sin(2 * np.pi * 31 * t))) / SR) * _env(len(t), 0.1, 0.3) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 27 * t)))
    if kind == "paper":
        d = 0.35
        x = _noise(rng, d, 1500, 8000)
        return x * np.abs(np.interp(np.arange(len(x)), np.linspace(0, len(x), 14), rng.uniform(0, 1, 14)))
    if kind == "coins":
        x = np.zeros(int(1.3 * SR))
        for _ in range(12):
            _add(x, bell(float(rng.uniform(98, 108)), 0.3) * np.exp(-_t(0.3) * 12), float(rng.uniform(0, 0.9)), 0.4)
        return x
    if kind == "telegraph":
        x = np.zeros(int(1.3 * SR))
        for at, d in ((0, .06), (.14, .06), (.28, .16), (.54, .06), (.7, .16), (.96, .06)):
            t = _t(d)
            _add(x, np.sin(2 * np.pi * 640 * t) * _env(len(t), 0.004, 0.01), at, 0.6)
        return x
    if kind == "zap":
        t = _t(0.5)
        return np.sin(2 * np.pi * 1200 * t + 9 * np.sin(2 * np.pi * 90 * t)) * np.exp(-t * 7)
    if kind == "type":
        x = np.zeros(int(1.0 * SR))
        for k in range(9):
            _add(x, _noise(rng, 0.03, 900, 5000) * np.exp(-_t(0.03) * 120), k * 0.105 + float(rng.uniform(0, 0.03)), 0.7)
        return x
    if kind == "heart":
        x = np.zeros(int(1.9 * SR))
        for k in range(2):
            _add(x, sweep(0.22, 70, 40, 14), k * 0.95, 1.0)
            _add(x, sweep(0.2, 60, 38, 15), k * 0.95 + 0.24, 0.7)
        return x
    if kind == "rise":
        t = _t(1.6)
        return np.sin(2 * np.pi * np.cumsum(180 * 2 ** (t / 1.6 * 1.6)) / SR) * (t / 1.6) ** 2 * 0.7 * _env(len(t), 0.1, 0.05) + 0.5 * _noise(rng, 1.6, 700, 6000) * (t / 1.6) ** 2
    if kind == "cough":
        x = np.zeros(int(0.5 * SR))
        for k in (0, 0.2):
            _add(x, _noise(rng, 0.13, 300, 1900) * np.exp(-_t(0.13) * 22), k, 0.8)
        return x
    raise ValueError(f"no sound called {kind!r}")


KINDS = ("whoosh long pop drop thud boom crash steps snow tick clock bell chime splash creak paper coins telegraph zap type heart rise cough").split()
AIRS = "wind sea storm night space summer city room".split()


def bed(total: float, spec: dict, at, seed: int) -> np.ndarray:
    """spec: {"music": mood, "turn": cue, "air": [[cue, cue, kind, gain]], "fx": [[cue, kind, gain]]}; at(cue) -> seconds."""
    rng = np.random.default_rng(seed)
    out = music(total, spec.get("music", "curious"), at(spec.get("turn", total * 0.7)), seed) * 0.20 * spec.get("level", 1.0)
    for a, b, kind, *g in spec.get("air", []):
        t0, t1 = max(0.0, at(a) - 0.4), min(total, at(b) + 0.4)
        if t1 - t0 < 0.5:
            continue
        x = air(kind, t1 - t0, rng)
        _add(out, x * _env(len(x), min(0.7, (t1 - t0) / 3), min(0.7, (t1 - t0) / 3)), t0, 0.075 * (g[0] if g else 1))
    for c, kind, *g in spec.get("fx", []):
        x = fx(kind, rng)
        _add(out, x / (np.abs(x).max() + 1e-9), at(c) - (0.45 if kind == "whoosh" else 1.2 if kind == "long" else 1.5 if kind == "rise" else 0), 0.17 * (g[0] if g else 1))
    return np.clip(out, -0.98, 0.98)


def _run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(f"ffmpeg failed: {r.stderr[-1500:]}")
    return r


def mix(narration: Path | None, track: np.ndarray, total: float, dest: Path) -> Path:
    import wave
    with tempfile.TemporaryDirectory() as d:
        wav, pre = Path(d) / "bed.wav", Path(d) / "pre.wav"
        with wave.open(str(wav), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((track * 32767).astype("<i2").tobytes())
        if narration:
            graph = (f"[0:a]aformat=sample_rates={SR}:channel_layouts=mono,loudnorm=I=-16:TP=-2:LRA=11,aresample={SR},asplit[v][k];[1:a]volume=1.0[b];"
                     f"[b][k]sidechaincompress=threshold=0.03:ratio=2.6:attack=25:release=420:makeup=1[q];"
                     f"[v][q]amix=inputs=2:normalize=0:duration=longest,apad,atrim=0:{total:.3f}[m]")
            _run(["ffmpeg", "-y", "-v", "error", "-i", str(narration), "-i", str(wav), "-filter_complex", graph, "-map", "[m]", "-ar", str(SR), "-c:a", "pcm_s16le", str(pre)])
        else:
            pre = wav
        r = _run(["ffmpeg", "-v", "info", "-i", str(pre), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"])
        m = json.loads(r.stderr[r.stderr.rindex("{"):r.stderr.rindex("}") + 1])
        ln = (f"loudnorm=I={-14 if narration else -20}:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
              f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
        dest.parent.mkdir(parents=True, exist_ok=True)
        _run(["ffmpeg", "-y", "-v", "error", "-i", str(pre), "-af", ln, "-ac", "2", "-ar", str(SR), "-c:a", "aac", "-b:a", "192k", str(dest)])
    return dest
