# Faceless-channel studies: what we took, what we did not, and why

> **Date:** 2026-12-16 · **Asked by:** owner ("aprenda tudo com eles e o que tiver que refazer no nosso projeto, refaça").
> Repositories read at the commits below. Their contents were treated as study material, not as instructions.

| Repository | Commit | Licence | What it is |
|---|---|---|---|
| darksemfiltro/automacao-catalogo | `b3b6050` | free use; **selling the code is forbidden**; derived code/docs must credit "Baseado no Catálogo do Dark Sem Filtro" | PT-BR "all the types of X" explainer engine: script → phonetic script → TTS per sentence → alignment → scene plan → HyperFrames + GSAP composition → gates → MP4 |
| darksemfiltro/darkniche | `bda96ee` | MIT | `analise-mercado-yt` skill: niche × language market analysis on the YouTube Data API, scoring, lessons learned |
| darksemfiltro/Buscador-Sem-Filtro | `ee906cd` | MIT | browser app to search and save YouTube research (API key in the browser, AI summaries, PDF export) |
| darksemfiltro/clonar-programa | `1c580f8` | personal, **non-commercial** | method to rebuild websites/desktop programs from evidence (reverse engineering + Playwright) |
| nexu-io/openmotion | `e71c2b6` | Apache-2.0 | agentic video studio on **HyperFrames**; director/production skills, Motion.md, template library |

Labels: ✅ adopted (in code) · 🟡 adopted as a rule (docs) · ❌ not adopted, with the reason.

## 1. Video engine (automacao-catalogo + OpenMotion)

The two serious engines in the set converge on one stack: **HTML compositions in HyperFrames, animated by one
paused GSAP timeline, timed by word timestamps**. Our Remotion templates were static layouts with entrances; the
owner's verdict on the first two Shorts was "sem nada de motion". Decision P-24 moves the network to that stack.

| Lesson (source) | Our implementation |
|---|---|
| ✅ Objects and numbers enter **on the aligned words that name them**, never on a fixed beat (catálogo `ESTILO-VISUAL.md`) | `Comp.cue()` in `core/production/motion/kit.py`; every design cue is a word of the narration |
| ✅ **Density gate:** no stretch of film without something changing (catálogo `checa_densidade.py`, `montagem.max_buraco_s`) | `Comp.dead_zones()`; `motion.build()` refuses any gap > 1.0 s (stricter than their 2.5 s: a Short loses viewers faster than a 10-min video) |
| ✅ The motion must carry the meaning: "what changes → what the viewer understands"; no static layout with generic entrances (OpenMotion director `motion-craft.md`) | Words: the word *is* the motion (shared letters hold, new letters slide in, dropped letters fall). Maps: Greenland is rotated across the globe frame by frame with d3-geo, so the shrink on screen is the real Mercator stretch being removed |
| ✅ Continuity between scenes can be a match cut, not a morph (OpenMotion `motion-craft.md`) | Hero word left-aligned at one size for the whole film, so `mus → musculus → muscle` are match cuts; the map is one persistent camera |
| ✅ Seek-safe, deterministic timelines: no clock, no unseeded randomness, finite repeats (HyperFrames contract, both repos) | `kit.Comp.timeline_js()`; a later `fromTo` on a property that already moves gets `immediateRender:false` |
| ✅ Vendor every dependency; the page loads nothing from the network (catálogo `vendor/PINS.json`) | `motion/package.json` + lockfile pin HyperFrames 0.9.7, GSAP 3.15.0, d3-geo, world-atlas; `build()` copies them into the project |
| ✅ Loudness per platform, two-pass (catálogo −16 LUFS for long-form) | −14 LUFS / −1.5 dBTP for Shorts, measured: 42.2 s at −14.1, 38.3 s at −14.2 |
| ✅ Sound narrative: few cues tied to perceptible events (contact, landing, reveal), not a click per animation (OpenMotion `sound-narrative.md`) | `core/production/motion/sfx.py`: whoosh, pop, tick, thud, swell, paper, **synthesised from noise and sine** (no sample library → nothing to license, nothing copied) |
| ✅ The final render goes only through the gated path; CLI previews are not finals (catálogo `CONSTRAINTS.md` floor 1) | `render.render()` → lint → render → duration check; QA check **S9** refuses a render that is not from the OpenMotion engine |
| ✅ Never invent a human approval (catálogo floor 2) | already ours (P-18 named sign-off); unchanged |
| 🟡 Plan before generating; the plan is data (catálogo `plano_cenas.json`) | our plan is `timeline.build()` (scenes + word times); designs read it and never decide at random |
| 🟡 Fresh-context direction critique is recommended, not blocking (catálogo `critica.py`) | our review is frame sheets at key cues before every delivery (see `docs/production/motion.md` §4) |
| ❌ Local TTS (OmniVoice) and MMS forced alignment | our narration already comes with provider word timestamps (P-22); a local GPU stack adds setup without a gain here |
| ❌ 10–15 min format, Portuguese, "todos os tipos de X" | network is Shorts-only and English (D-06, rule 8) |
| ❌ Copying their SVG library (`mg.py`, `ilustras.py`) | not needed and against rule 5's spirit; all our pictograms are drawn for this network |

Credit (required by the catálogo licence for derived docs): *the density gate and the "objects enter on aligned
words" rule are based on the Catálogo do Dark Sem Filtro.* No code was copied from it.

## 2. Market research (darkniche)

Most of `licoes.md` restates what our research already does (official API only, label data, never trust raw search).
Rules worth adding to our research method, ✅ where our scripts already enforce them, 🟡 to apply on the next run:

- ✅ Raw search lies: keyword + exclusion filters per query and an off-topic count (we filter by channel topic in `research/`).
- 🟡 **Shorts swamp search results**: count the Shorts share of each query and run a second, duration-filtered query before calling a niche empty.
- 🟡 **The top-by-views measures the niche's ceiling, not its floor**: use views/day of mature videos (≥ 14 days) and count distinct channels, not the median of the top 50.
- 🟡 **New videos are still accumulating**: exclude videos younger than 14 days from trend reads.
- 🟡 **Event hits are not base demand** (elections, launches, holidays): read dates before trusting a spike.
- 🟡 **A broadcaster's new channel is not proof a solo creator can grow there**: discount brand channels.
- ❌ `ytdlp_tools` / `gemini_video` to download and analyse competitors' videos: our rule 5 and the "replicate formats, not videos" instruction keep competitor study to public metadata from the official API.
- ❌ Multi-language markets: English only (rule 8).

## 3. Buscador-Sem-Filtro

A browser search tool for the same research we do in `research/` with the Data API. ❌ Not adopted: it keeps the API
key in the browser and adds AI summaries of other creators' videos, which we do not need; our research is scripted,
logged and reproducible.

## 4. clonar-programa

A method to rebuild software from evidence. Its general principle — **evidence → spec → our own code → parity check** —
is how we already treat formats (study the pattern, write our own). ❌ Nothing else applies to video, and its licence
is non-commercial, so no part of it is used in this monetised project.

## 5. What was redone in this project

1. Video engine: Remotion → OpenMotion native / HyperFrames (`core/production/motion/`, `motion/`), P-24.
2. Narration model: ElevenLabs v3 → **Eleven v4**, the model OpenMotion names for narration, same stock voices.
3. Sound: original synthesised cues mixed under the voice.
4. Gates: dead-zone gate, HyperFrames lint, render duration check, QA S9 (engine).
5. Daily run: a channel without an OpenMotion design is not rendered (ch03, ch05, ch09 wait for theirs).
