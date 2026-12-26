"""Every shot of every film kit survives bad directions: missing args, garbage enums, huge numbers,
long text (P-31). Each film is preflighted in Chromium: no crashed shot, no blank frame, no text cut
by the frame. Slow (about 6 minutes), so it runs only with FILM_FUZZ=1 and a Chromium to drive."""
import json
import os
from pathlib import Path

import pytest

from core.agents import variety
from core.production.motion import film_catalog as fc

ROOT = Path(__file__).resolve().parents[1]
LONG = " ".join(["extraordinarily"] * 6 + ["long words that never end"] * 6)
VARIANTS = {
    "bare": "x",
    "garbage": ("banana | ??? | -- | | ; obj=zzz ; type=qqq ; view=nope ; draw=nope ; food=nope ; part=nope ; "
                "focus=Atlantis,Narnia ; a=Atlantis ; b= ; lon=abc ; lat=999 ; from=a,b ; to=1 ; span=0 ; n=-4 ; "
                "ratio=0 ; suffix= ; at=zzz ; mark="),
    "huge": f"99999999999 | {LONG} | 0 | -0.0001 | {LONG} | 1e9 ; unit={LONG} ; vs=abc ; times=100000",
}


def _chrome() -> bool:
    try:
        from core.production.motion import preflight
        return any(c and Path(c).exists() for c in preflight.CHROME_CANDIDATES) or bool(__import__("playwright"))
    except Exception:  # noqa: BLE001
        return False


pytestmark = pytest.mark.skipif(os.environ.get("FILM_FUZZ") != "1" or not _chrome(),
                                reason="set FILM_FUZZ=1 (needs Chromium) to run the film fuzz test")


def script(ch: str, body: str, variant: str = "bare") -> str:
    head = (ROOT / f"production/film-tests/{ch}.md").read_text(encoding="utf-8").split("\n---\n", 1)[0]
    # the show layer (P-43) with a bad hook line and, over the variants, different looks
    n = sorted(fc.CATALOG).index(ch) + 3 * sorted(VARIANTS).index(variant)
    lk = variety.look(ch, {"opening": {"kind": variety.OPENING_KINDS[n % 5], "text": {"bare": "x", "garbage": "??? 99 vs ---", "huge": LONG}[variant]}},
                      [{"look": {"n": n}, "kinds": [], "shape": "", "follow": "", "title": ""}])
    head += "\nlook: " + json.dumps(lk)
    kinds = [k for k in fc.CATALOG[ch] if k != fc.closing(ch)] + [fc.closing(ch)]
    return head + "\n---\n" + "\n".join(f"[{k}: {body}]\nShort words here for this {k} scene now." for k in kinds) + f"\n[follow: {body}]\nBut wait a minute. Subscribe now.\n"


@pytest.mark.parametrize("variant", sorted(VARIANTS))
@pytest.mark.parametrize("channel", sorted(fc.CATALOG))
def test_every_shot_survives_bad_directions(channel, variant):
    from core.production.motion import preflight
    report = preflight.check_text(script(channel, VARIANTS[variant], variant))
    assert report.ok, report.problems()
