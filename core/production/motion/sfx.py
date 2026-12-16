"""Original sound design for the motion engine (P-24), synthesised with FFmpeg from
noise and sine tones: no sample library, so nothing to license and nothing copied.

Kinds: whoosh (filtered-noise sweep), pop (short pitched blip), tick (click), thud
(low impact), swell (rising tone under a reveal), paper (soft noise brush).

`mix()` lays the cues under the narration at a level that never competes with the voice
and loudness-normalises the result (two-pass, -14 LUFS / -1.5 dBTP, like narrate.py).
"""
from __future__ import annotations

import json
import subprocess
import tempfile
from pathlib import Path

RATE = 48000

# kind -> (seconds, ffmpeg lavfi source + filters). Mono, then panned centre.
RECIPES: dict[str, tuple[float, str]] = {
    "whoosh": (0.42, "anoisesrc=c=pink:r={r}:a=0.9:d={d},highpass=f=300,lowpass=f=5200,"
                     "afade=t=in:st=0:d=0.24:curve=exp,afade=t=out:st=0.24:d=0.18"),
    "pop":    (0.14, "sine=f=740:r={r}:d={d},volume=0.9,afade=t=out:st=0.012:d=0.12:curve=exp,"
                     "aeval='val(0)*(1+0.5*sin(2*PI*1480*t))':c=mono"),
    "tick":   (0.05, "anoisesrc=c=white:r={r}:a=0.8:d={d},highpass=f=2500,afade=t=out:st=0:d=0.045:curve=exp"),
    "thud":   (0.38, "sine=f=62:r={r}:d={d},volume=1.4,afade=t=in:st=0:d=0.006,afade=t=out:st=0.03:d=0.34:curve=exp"),
    "swell":  (0.9,  "sine=f=220:r={r}:d={d},aeval='val(0)*0.6*(t/{d})':c=mono,"
                     "afade=t=out:st=0.78:d=0.12"),
    "paper":  (0.3,  "anoisesrc=c=brown:r={r}:a=0.7:d={d},highpass=f=900,lowpass=f=3800,"
                     "afade=t=in:st=0:d=0.08,afade=t=out:st=0.1:d=0.2"),
}

# Level of each kind under the voice (linear gain on the cue before the mix).
LEVEL = {"whoosh": 0.22, "pop": 0.16, "tick": 0.12, "thud": 0.32, "swell": 0.12, "paper": 0.14}


def _run(cmd: list[str]) -> subprocess.CompletedProcess:
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"ffmpeg failed: {' '.join(cmd[:6])}...\n{r.stderr[-1500:]}")
    return r


def render_kind(kind: str, dest: Path) -> Path:
    d, chain = RECIPES[kind]
    _run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", chain.format(r=RATE, d=d), "-ac", "1", "-ar", str(RATE),
          "-c:a", "pcm_s16le", str(dest)])
    return dest


def mix(narration: Path, cues: list[tuple[float, str, float]], total: float, dest: Path) -> Path:
    """narration (mp3/wav) + sound cues -> one loudness-normalised AAC track of `total` seconds."""
    cues = sorted(c for c in cues if 0 <= c[0] < total)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        files = {k: render_kind(k, tmp / f"{k}.wav") for k in sorted({c[1] for c in cues})}
        inputs, parts = ["-i", str(narration)], []
        order = list(files)
        for k in order:
            inputs += ["-i", str(files[k])]
        labels = []
        for n, (t, kind, gain) in enumerate(cues):
            src = order.index(kind) + 1
            ms = int(round(t * 1000))
            parts.append(f"[{src}:a]volume={LEVEL[kind] * gain:.3f},adelay={ms}|{ms}[c{n}]")
            labels.append(f"[c{n}]")
        bed = ""
        if labels:
            parts.append(f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0,aformat=channel_layouts=mono[fx]")
            bed = "[fx]"
        parts.append(f"[0:a]aformat=sample_rates={RATE}:channel_layouts=mono[v]")
        parts.append(f"[v]{bed}amix=inputs={2 if bed else 1}:normalize=0,apad,atrim=0:{total:.3f}[m]")
        graph = ";".join(parts)
        pre = tmp / "pre.wav"
        _run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", graph, "-map", "[m]", "-ar", str(RATE),
              "-c:a", "pcm_s16le", str(pre)])
        r = _run(["ffmpeg", "-v", "info", "-i", str(pre), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
                  "-f", "null", "-"])
        m = json.loads(r.stderr[r.stderr.rindex("{"):r.stderr.rindex("}") + 1])   # newer ffmpeg prints more after the JSON
        ln = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
              f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
        dest.parent.mkdir(parents=True, exist_ok=True)
        _run(["ffmpeg", "-y", "-v", "error", "-i", str(pre), "-af", ln, "-ac", "2", "-ar", str(RATE), "-c:a", "aac",
              "-b:a", "192k", str(dest)])
    return dest
