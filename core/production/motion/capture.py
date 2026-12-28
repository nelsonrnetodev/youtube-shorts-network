"""Renderer of the story design (P-48): draws the film frame by frame in headless Chromium and encodes it.

A story film is one canvas that is a pure function of time (`F.render(t)`), so nothing has to be played or waited for: the film is
split into as many pieces as there are workers, each worker opens the page in its own browser, draws its frames, hands them to its
own ffmpeg as JPEG, and the pieces are joined with the sound. Same frames as HyperFrames, about three times faster.
"""
from __future__ import annotations

import base64
import multiprocessing as mp
import os
import subprocess
import tempfile
import time
from pathlib import Path

GL_FLAGS = ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--force-color-profile=srgb"]
GRAB = """([ts]) => { const c = document.getElementById('film'), out = []; for (const t of ts) { F.render(t); out.push(c.toDataURL('image/jpeg', 0.95).slice(23)); }
  return [out, window.__FILM_ERRORS || []]; }"""


class CaptureError(RuntimeError):
    pass


def chrome() -> str | None:
    """PREFLIGHT_CHROME or the machine's own Chromium; None: Playwright's, which the daily workflow installs."""
    for exe in (os.environ.get("PREFLIGHT_CHROME", ""), "/opt/pw-browsers/chromium"):
        if exe and Path(exe).exists():
            return exe
    return None     # playwright's own


def open_page(p, project: Path):
    b = p.chromium.launch(executable_path=chrome(), args=GL_FLAGS)
    page = b.new_page(viewport={"width": 1080, "height": 1920})
    page.goto((project / "index.html").as_uri(), timeout=120_000)
    page.wait_for_function("document.fonts.status === 'loaded' && window.S && window.S.ready && window.S.ready()", timeout=120_000)
    page.wait_for_timeout(250)      # the film is built a second time once its fonts are in
    return b, page


def _piece(project: str, a: int, b: int, fps: int, out: str, q) -> None:
    from playwright.sync_api import sync_playwright
    try:
        ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", str(fps), "-i", "-", "-vf",
                               "scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p", "-c:v", "libx264", "-preset", "fast", "-crf", "17",
                               "-maxrate", "12M", "-bufsize", "24M", "-g", "60", "-threads", "2", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                               "-color_range", "tv", out], stdin=subprocess.PIPE)
        with sync_playwright() as p:
            br, page = open_page(p, Path(project))
            for k in range(a, b, 6):
                imgs, errs = page.evaluate(GRAB, [[f / fps for f in range(k, min(k + 6, b))]])
                if errs:
                    raise CaptureError(f"frame {k}: {errs[:3]}")
                for im in imgs:
                    ff.stdin.write(base64.b64decode(im))
            br.close()
        ff.stdin.close()
        if ff.wait():
            raise CaptureError("ffmpeg failed")
        q.put(None)
    except Exception as e:  # noqa: BLE001 - the parent raises it
        q.put(f"{type(e).__name__}: {str(e)[:600]}")


def render(project: Path, out: Path, *, total: float, fps: int = 30, start: float = 0.0, end: float | None = None, workers: int | None = None) -> Path:
    first, last = round(start * fps), round((end if end is not None else total) * fps)
    n = max(1, min(workers or int(os.environ.get("STORY_WORKERS", 0)) or max(2, (os.cpu_count() or 2)), 8, (last - first + 29) // 30))
    cuts = [first + round((last - first) * k / n) for k in range(n + 1)]
    out.parent.mkdir(parents=True, exist_ok=True)
    ctx = mp.get_context("spawn")
    with tempfile.TemporaryDirectory() as tmp:
        q, jobs, files = ctx.Queue(), [], []
        for k in range(n):
            files.append(f"{tmp}/{k}.mp4")
            jobs.append(ctx.Process(target=_piece, args=(str(project), cuts[k], cuts[k + 1], fps, files[-1], q)))
            jobs[-1].start()
            time.sleep(0.2)
        errs = []
        for _ in jobs:
            e = q.get()
            if e:
                errs.append(e)
                for j in jobs:
                    j.terminate()
                break
        for j in jobs:
            j.join()
        if errs:
            raise CaptureError(errs[0])
        lst = Path(tmp) / "list.txt"
        lst.write_text("".join(f"file '{f}'\n" for f in files))
        mix = project / "mix.m4a"
        snd = ["-ss", str(start), "-i", str(mix), "-map", "0:v", "-map", "1:a", "-c:a", "copy", "-shortest"] if mix.exists() else []
        r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), *snd, "-c:v", "copy", "-movflags", "+faststart", str(out)], capture_output=True, text=True)
        if r.returncode:
            raise CaptureError(r.stderr[-800:])
    return out
