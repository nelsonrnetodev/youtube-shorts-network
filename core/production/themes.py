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


# Explainer look per channel (P-27): the one design every daily Short uses
# (core/production/motion/explainer.py). Colour roles map to the channel palette by name;
# a "#hex" value is a tint derived from that palette where the palette has no mid-tone.
EXPLAINER: dict[str, dict] = {
    "ch01-space": {"mood": "dark", "pattern": "stars",
                   "colors": {"bg": "Void", "fg": "Star White", "accent": "Signal Cyan", "accent2": "Sun Amber",
                              "panel": "Deep Navy", "muted": "#7F93AD"},
                   "display": "Space Grotesk", "text": "Inter", "mono": "Space Grotesk",
                   "fonts": [("Space Grotesk", "SpaceGrotesk-700.ttf", "700"), ("Space Grotesk", "SpaceGrotesk-500.ttf", "500"),
                             ("Inter", "Inter-600.ttf", "600"), ("Inter", "Inter-700.ttf", "700")]},
    "ch02-engineering": {"mood": "dark", "pattern": "blueprint",
                         "colors": {"bg": "Blueprint Ink", "fg": "Line White", "accent": "Safety Amber", "accent2": "Steel",
                                    "panel": "Drafting Blue", "muted": "Steel"},
                         "display": "IBM Plex Sans Condensed", "text": "IBM Plex Sans Condensed", "mono": "IBM Plex Mono",
                         "fonts": [("IBM Plex Sans Condensed", "IBMPlexSansCondensed-700.ttf", "700"),
                                   ("IBM Plex Sans Condensed", "IBMPlexSansCondensed-600.ttf", "600"),
                                   ("IBM Plex Mono", "IBMPlexMono-500.ttf", "500"), ("IBM Plex Mono", "IBMPlexMono-600.ttf", "600")]},
    "ch03-business": {"mood": "dark", "pattern": "grid",
                      "colors": {"bg": "Onyx", "fg": "Ivory", "accent": "Gilt", "accent2": "Bordeaux", "panel": "Graphite",
                                 "muted": "#8C877C"},
                      "display": "Playfair Display", "text": "Inter", "mono": "Inter",
                      "fonts": [("Playfair Display", "PlayfairDisplay-900.ttf", "900"), ("Playfair Display", "PlayfairDisplay-700.ttf", "700"),
                                ("Playfair Display", "PlayfairDisplay-400i.ttf", "400", "italic"), ("Inter", "Inter-600.ttf", "600"),
                                ("Inter", "Inter-700.ttf", "700")]},
    "ch04-futuretech": {"mood": "dark", "pattern": "grid",
                        "colors": {"bg": "Night Lab", "fg": "Lavender White", "accent": "Neon Mint", "accent2": "Signal Magenta",
                                   "panel": "#1A1033", "muted": "Ultraviolet"},
                        "display": "Sora", "text": "Inter", "mono": "Orbitron",
                        "fonts": [("Sora", "Sora-700.ttf", "700"), ("Sora", "Sora-600.ttf", "600"), ("Orbitron", "Orbitron-700.ttf", "700"),
                                  ("Inter", "Inter-600.ttf", "600"), ("Inter", "Inter-700.ttf", "700")]},
    "ch05-history": {"mood": "light", "pattern": "paper",
                     "colors": {"bg": "Parchment", "fg": "Sepia Ink", "accent": "Seal Red", "accent2": "Brass",
                                "panel": "#DCCDAE", "muted": "Dust"},
                     "display": "Libre Baskerville", "text": "Source Serif 4", "mono": "Special Elite",
                     "fonts": [("Libre Baskerville", "LibreBaskerville-700.ttf", "700"), ("Libre Baskerville", "LibreBaskerville-400i.ttf", "400", "italic"),
                               ("Source Serif 4", "SourceSerif4-600.ttf", "600"), ("Special Elite", "SpecialElite-400.ttf", "400")]},
    "ch06-food": {"mood": "light", "pattern": "molecules",
                  "colors": {"bg": "Cream", "fg": "Grape", "accent": "Tomato", "accent2": "Mint", "panel": "Mustard", "muted": "Mint"},
                  "display": "Fredoka", "text": "Nunito", "mono": "Nunito",
                  "fonts": [("Fredoka", "Fredoka-700.ttf", "700"), ("Fredoka", "Fredoka-600.ttf", "600"),
                            ("Nunito", "Nunito-800.ttf", "800"), ("Nunito", "Nunito-700.ttf", "700")]},
    "ch07-maps": {"mood": "light", "pattern": "grid",
                  "colors": {"bg": "Paper", "fg": "Atlas Navy", "accent": "Reveal Red", "accent2": "Sea Glass",
                             "panel": "Sea Glass", "muted": "Harbor Blue"},
                  "display": "Archivo", "text": "Inter Tight", "mono": "Inter Tight",
                  "fonts": [("Archivo", "Archivo-900.ttf", "900"), ("Archivo", "Archivo-800.ttf", "800"),
                            ("Inter Tight", "InterTight-600.ttf", "600")]},
    "ch08-words": {"mood": "light", "pattern": "dots",
                   "colors": {"bg": "Cream", "fg": "Ink", "accent": "Vermilion", "accent2": "Pencil", "panel": "#EDE5D3",
                              "muted": "Pencil"},
                   "display": "Fraunces", "text": "Fraunces", "mono": "DM Mono",
                   "fonts": [("Fraunces", "Fraunces-900.ttf", "900"), ("Fraunces", "Fraunces-600.ttf", "600"),
                             ("Fraunces", "Fraunces-600i.ttf", "600", "italic"), ("DM Mono", "DMMono-500.ttf", "500")]},
    "ch09-horror": {"mood": "analog", "pattern": "noise",
                    "colors": {"bg": "Pitch", "fg": "Bone", "accent": "Signal Red", "accent2": "Fog", "panel": "Swamp",
                               "muted": "Fog"},
                    "display": "Cormorant Garamond", "text": "Cormorant Garamond", "mono": "VT323",
                    "fonts": [("Cormorant Garamond", "CormorantGaramond-700.ttf", "700"),
                              ("Cormorant Garamond", "CormorantGaramond-500.ttf", "500"),
                              ("Cormorant Garamond", "CormorantGaramond-400i.ttf", "400", "italic"), ("VT323", "VT323-400.ttf", "400")]},
    "ch10-psychology": {"mood": "light", "pattern": "dots",
                        "colors": {"bg": "Sky", "fg": "Outline Ink", "accent": "#D9346B", "accent2": "Butter", "panel": "Butter",
                                   "muted": "#6E7F96"},
                        "display": "Baloo 2", "text": "Nunito", "mono": "Nunito",
                        "fonts": [("Baloo 2", "Baloo2-800.ttf", "800"), ("Baloo 2", "Baloo2-700.ttf", "700"),
                                  ("Nunito", "Nunito-800.ttf", "800"), ("Nunito", "Nunito-700.ttf", "700")]},
}

# Film look per channel (P-31): the fonts each kit draws with (motion/lib/film/<channel>.js holds
# the palette, materials and motion; docs/production/art-direction/<channel>.md explains them).
FILM: dict[str, list[tuple]] = {
    "ch01-space": [("Space Grotesk", "SpaceGrotesk-700.ttf", "700"), ("Space Grotesk", "SpaceGrotesk-500.ttf", "500"),
                   ("Inter", "Inter-600.ttf", "600")],
    "ch02-engineering": [("IBM Plex Sans Condensed", "IBMPlexSansCondensed-700.ttf", "700"),
                         ("IBM Plex Sans Condensed", "IBMPlexSansCondensed-600.ttf", "600"), ("IBM Plex Mono", "IBMPlexMono-600.ttf", "600"),
                         ("IBM Plex Mono", "IBMPlexMono-500.ttf", "500")],
    "ch03-business": [("Playfair Display", "PlayfairDisplay-900.ttf", "900"), ("Inter", "Inter-700.ttf", "700"), ("Inter", "Inter-500.ttf", "500")],
    "ch05-history": [("Libre Baskerville", "LibreBaskerville-700.ttf", "700"), ("Libre Baskerville", "LibreBaskerville-400i.ttf", "400", "italic"),
                     ("Special Elite", "SpecialElite-400.ttf", "400")],
    "ch06-food": [("Fredoka", "Fredoka-700.ttf", "700"), ("Nunito", "Nunito-800.ttf", "800")],
    "ch07-maps": [("Archivo", "Archivo-900.ttf", "900"), ("Archivo", "Archivo-800.ttf", "800"), ("Inter Tight", "InterTight-600.ttf", "600")],
    "ch08-words": [("Fraunces", "Fraunces-900.ttf", "900"), ("Fraunces", "Fraunces-600i.ttf", "600", "italic"), ("DM Mono", "DMMono-500.ttf", "500")],
    "ch09-horror": [("Cormorant Garamond", "CormorantGaramond-700.ttf", "700"), ("Cormorant Garamond", "CormorantGaramond-500.ttf", "500"),
                    ("Cormorant Garamond", "CormorantGaramond-400i.ttf", "400", "italic"), ("Inter", "Inter-600.ttf", "600")],
    "ch10-psychology": [("Baloo 2", "Baloo2-800.ttf", "800"), ("Nunito", "Nunito-800.ttf", "800"), ("Nunito", "Nunito-700.ttf", "700")],
    "ch04-futuretech": [("Sora", "Sora-700.ttf", "700"), ("Orbitron", "Orbitron-700.ttf", "700")],
}

# Voices for the wave-2 channels (P-27): stock Eleven v4 voices listed by OpenRouter as
# supported_voices for elevenlabs/eleven-v4 (checked 2026-12-16); one distinct voice per channel.
WAVE2_VOICES = {"ch01-space": ("brian", "en-US-Neural2-A"), "ch02-engineering": ("chris", "en-GB-Neural2-D"),
                "ch04-futuretech": ("river", "en-US-Neural2-C"), "ch06-food": ("jessica", "en-US-Neural2-G"),
                "ch10-psychology": ("matilda", "en-US-Neural2-E")}
for _ch, (_v, _g) in WAVE2_VOICES.items():
    THEMES.setdefault(_ch, {"template": "explainer", "voice": {"provider": "openrouter", "model": MOTION_VOICE, "voice": _v,
                                                               "max_chars": 10000,
                                                               "fallback": {"provider": "google", "voice": _g, "rate": 1.0}}})
# P-41: stand-in narrators on OpenAI's speech API, used only until production.openai_narration_until and
# only for a Short OpenRouter has no credit for. Built-in stock voices, one per channel.
OPENAI_VOICES = {
    "ch01-space": ("onyx", "calm, full of wonder"), "ch02-engineering": ("ash", "clear and curious, like an engineer explaining"),
    "ch03-business": ("cedar", "confident and dry, like a business storyteller"), "ch04-futuretech": ("alloy", "crisp and energetic"),
    "ch05-history": ("fable", "warm, like a history storyteller"), "ch06-food": ("coral", "bright and friendly"),
    "ch07-maps": ("echo", "clear and intrigued"), "ch08-words": ("shimmer", "warm and playful"),
    "ch09-horror": ("ballad", "low, quiet and uneasy, with restrained dread"), "ch10-psychology": ("marin", "friendly and thoughtful")}
OPENAI_MODEL = "gpt-4o-mini-tts"


def openai_voice(channel: str) -> dict:
    voice, tone = OPENAI_VOICES[channel]
    return {"provider": "openai", "model": OPENAI_MODEL, "voice": voice, "max_chars": 4000,
            "instructions": f"Narrate a short documentary video in English. Tone: {tone}. Natural, fairly brisk pace; "
                            "a short pause between paragraphs. Read every word exactly as written."}


for _ch in ("ch03-business", "ch05-history", "ch09-horror"):   # no Remotion-era design is used any more (P-24)
    THEMES[_ch]["template"] = "explainer"


def _fonts(rows) -> list[dict]:
    return [{"family": f[0], "file": f[1], "weight": f[2], "style": f[3] if len(f) > 3 else "normal"} for f in rows]


def theme(channel_id: str, design: str | None = None) -> dict:
    """The look a render uses. `design` (a script's `design:` field) overrides the channel's
    default template; the explainer design takes its colours and fonts from EXPLAINER."""
    if channel_id not in THEMES:
        raise KeyError(f"no editing template for {channel_id} yet")
    t = THEMES[channel_id]
    template = design or t["template"]
    cfg = load(ROOT / "channels" / channel_id)
    by_name = {p["name"]: p["hex"] for p in cfg["aesthetic"]["palette"]}
    if template in ("film", "story"):
        return {"template": template, "colors": {}, "fonts": _fonts(FILM[channel_id])}
    if template == "explainer":
        e = EXPLAINER[channel_id]
        colors = {role: (name if name.startswith("#") else by_name[name]) for role, name in e["colors"].items()}
        return {"template": "explainer", "colors": colors, "display": e["display"], "text": e["text"], "mono": e["mono"],
                "fonts": _fonts(e["fonts"]), "mood": e["mood"], "pattern": e["pattern"]}
    colors = {role: by_name[name] for role, name in t["colors"].items()}
    return {"template": template, "colors": colors, "display": t["display"], "text": t["text"], "mono": t["mono"],
            "fonts": _fonts(t["fonts"])}
