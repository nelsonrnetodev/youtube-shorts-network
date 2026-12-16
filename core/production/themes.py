"""Per-channel look for the editing templates (production/). Colours come from each
channel's palette (channels/<id>/config/channel.yaml); fonts are the OFL/Apache files
fetched by core/brand/fetch_fonts.py. Voices (P-22): AI narration through OpenRouter
(core/production/narrate.py) with OpenMotion's Eleven v4 model (P-24), one distinct stock voice per channel, chosen by audition
(python -m core.cli narrate audition ...); `fallback` is a Google Cloud TTS voice.
Never a cloned or imitated real person's voice.
"""
from __future__ import annotations

from core.channels.channel_config import ROOT, load

FONT_DIR = ROOT / "brand" / "fonts"

# P-24: OpenMotion's narration model ("narrate it with Eleven v4", nexu-io/openmotion README),
# reached through OpenRouter. v4 takes no speed parameter; pace comes from the script.
MOTION_VOICE = "elevenlabs/eleven-v4"

# template = the Remotion composition; fonts = (family name, file) pairs loaded by the renderer.
THEMES: dict[str, dict] = {
    "ch03-business": {
        "template": "business",
        "colors": {"bg": "Onyx", "fg": "Ivory", "accent": "Gilt", "negative": "Bordeaux", "panel": "Graphite"},
        "display": "Playfair Display", "text": "Inter", "mono": "Inter",
        "fonts": [("Playfair Display", "PlayfairDisplay-700.ttf", "700"), ("Playfair Display", "PlayfairDisplay-900.ttf", "900"),
                  ("Playfair Display", "PlayfairDisplay-400i.ttf", "400", "italic"), ("Inter", "Inter-500.ttf", "500"),
                  ("Inter", "Inter-700.ttf", "700")],
        "voice": {"provider": "openrouter", "model": MOTION_VOICE, "voice": "daniel", "max_chars": 10000,
                  "fallback": {"provider": "google", "voice": "en-US-Neural2-J", "rate": 1.0}},
    },
    "ch05-history": {
        "template": "history",
        "colors": {"bg": "Parchment", "fg": "Sepia Ink", "accent": "Seal Red", "map": "Brass", "muted": "Dust"},
        "display": "Libre Baskerville", "text": "Source Serif 4", "mono": "Special Elite",
        "fonts": [("Libre Baskerville", "LibreBaskerville-400.ttf", "400"), ("Libre Baskerville", "LibreBaskerville-700.ttf", "700"),
                  ("Libre Baskerville", "LibreBaskerville-400i.ttf", "400", "italic"), ("Source Serif 4", "SourceSerif4-600.ttf", "600"),
                  ("Special Elite", "SpecialElite-400.ttf", "400")],
        "voice": {"provider": "openrouter", "model": MOTION_VOICE, "voice": "george", "max_chars": 10000,
                  "fallback": {"provider": "google", "voice": "en-US-Neural2-D", "rate": 0.97}},
    },
    "ch07-maps": {
        "template": "maps",
        "colors": {"bg": "Paper", "fg": "Atlas Navy", "accent": "Reveal Red", "water": "Sea Glass", "muted": "Harbor Blue"},
        "display": "Archivo", "text": "Inter Tight", "mono": "Inter Tight",
        "fonts": [("Archivo", "Archivo-800.ttf", "800"), ("Archivo", "Archivo-900.ttf", "900"),
                  ("Inter Tight", "InterTight-600.ttf", "600"), ("Inter Tight", "InterTight-400.ttf", "400")],
        "voice": {"provider": "openrouter", "model": MOTION_VOICE, "voice": "eric", "max_chars": 10000,
                  "fallback": {"provider": "google", "voice": "en-US-Neural2-F", "rate": 1.05}},
    },
    "ch08-words": {
        "template": "words",
        "colors": {"bg": "Cream", "fg": "Ink", "accent": "Vermilion", "muted": "Pencil"},
        "display": "Fraunces", "text": "Fraunces", "mono": "DM Mono",
        "fonts": [("Fraunces", "Fraunces-600.ttf", "600"), ("Fraunces", "Fraunces-900.ttf", "900"),
                  ("Fraunces", "Fraunces-300i.ttf", "300", "italic"), ("Fraunces", "Fraunces-600i.ttf", "600", "italic"),
                  ("DM Mono", "DMMono-400.ttf", "400"), ("DM Mono", "DMMono-500.ttf", "500")],
        "voice": {"provider": "openrouter", "model": MOTION_VOICE, "voice": "lily", "max_chars": 10000,
                  "fallback": {"provider": "google", "voice": "en-GB-Neural2-B", "rate": 1.0}},
    },
    "ch09-horror": {
        "template": "horror",
        "colors": {"bg": "Pitch", "panel": "Swamp", "accent": "Signal Red", "fg": "Bone", "muted": "Fog"},
        "display": "Cormorant Garamond", "text": "Cormorant Garamond", "mono": "VT323",
        "fonts": [("Cormorant Garamond", "CormorantGaramond-500.ttf", "500"), ("Cormorant Garamond", "CormorantGaramond-700.ttf", "700"),
                  ("Cormorant Garamond", "CormorantGaramond-400i.ttf", "400", "italic"), ("VT323", "VT323-400.ttf", "400")],
        "voice": {"provider": "openrouter", "model": MOTION_VOICE, "voice": "callum", "max_chars": 10000,
                  "fallback": {"provider": "google", "voice": "en-US-Neural2-I", "rate": 0.9}},
    },
}


def theme(channel_id: str) -> dict:
    if channel_id not in THEMES:
        raise KeyError(f"no editing template for {channel_id} yet (wave 2 templates come later)")
    t = THEMES[channel_id]
    cfg = load(ROOT / "channels" / channel_id)
    by_name = {p["name"]: p["hex"] for p in cfg["aesthetic"]["palette"]}
    colors = {role: by_name[name] for role, name in t["colors"].items()}
    fonts = [{"family": f[0], "file": f[1], "weight": f[2], "style": f[3] if len(f) > 3 else "normal"} for f in t["fonts"]]
    return {"template": t["template"], "colors": colors, "display": t["display"], "text": t["text"], "mono": t["mono"],
            "fonts": fonts}
