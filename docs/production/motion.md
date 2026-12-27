# Motion engine (P-24): OpenMotion native / HyperFrames

> **Date:** 2026-12-16 · **Status:** words (ch08) and maps (ch07) designs built and used for the 2 pilots.
> business (ch03), history (ch05) and horror (ch09) designs are next; until they exist the daily run does not
> render those channels.

## 1. Why
The owner's review of the first two Shorts (Remotion templates): "sem nada de motion; o ritmo tá legal e a voz também".
The fix is not more decoration. It is the rule from OpenMotion's director skill: **motion must carry the meaning**,
and every key beat needs an action the viewer can see. The engine is the one OpenMotion produces natively,
HyperFrames (HTML + one paused GSAP timeline), which the faceless-channel engine we studied also uses
(`docs/research/dark-studies.md`).

## 2. Pipeline
```
script ─ timeline.build() ─ plan (scenes + word timestamps from Eleven v4 + channel theme)
          └─ core/production/motion/<design>.py   the channel's motion design → Comp (clips, tweens, sound cues)
               ├─ gate: dead zones ≤ 1.0 s (nothing on screen may stand still longer)
               ├─ sfx.mix(): narration + original cues → mix.m4a, −14 LUFS / −1.5 dBTP
               └─ motion/build/<ch>/<slug>/index.html (+ fonts/, lib/: everything local)
                    └─ hyperframes lint → hyperframes render (30 fps, delivery quality) → duration check
                         └─ renders/<ch>/<slug>.mp4 + .narration.json (voice, engine, inputs_sha)
```
Commands are unchanged: `python -m core.cli produce <script> --tts --register`, `python -m core.cli daily`.
Setup: `cd motion && npm ci` (HyperFrames 0.9.7, GSAP 3.15.0, d3-geo 3.1.2, world-atlas 2.0.2; Chrome or Chromium on the machine).
`--engine remotion` still renders the old templates, for comparison only: QA check S9 refuses them.

## 3. The designs
### words (ch08 Word Wayfarer)
- **The word is the motion.** The hero word is left-aligned at one size for the whole film, so shared letters do not
  move between scenes: `mus` holds while `culus` slides in; `cle` drops away with a thud.
- A **language change inverts the page** (cream → ink) on a wipe.
- **Pictograms act on their words** (original line art): the arm flexes on *flex/bump/biceps/shows*, the mouse draws
  itself on *mouse* and shrinks on *little*; with both on stage, *biceps* (or *joke*) slides the mouse onto the bump:
  the picture the etymology describes. *mice* releases five mice.
- `route` scenes draw the path node by node while the mouse runs along it.

### maps (ch07 Pin & Reveal)
- **One map, one camera** for the whole film (opens close on Greenland, pulls back on "map").
- Natural Earth shapes projected with d3-geo (`motion/lib/geo.mjs`); the true-size slide is computed **in the page,
  frame by frame, with the same projection**: Greenland is rotated across the globe, never scaled by hand.
- *equator* draws the equator; *stretches* pops equal-area circles (6° radius) that balloon toward the pole.
- Figures appear as spoken, as bars proportional to the areas d3-geo measures (2.15M vs 30.0M km² on a sphere;
  the label shows the script's sourced 2.17M / 30.3M).
- *fourteen*: 14 true-size Greenlands stamp onto Africa while the counter runs 1→14.

### film (every channel, P-31)
One canvas per video, drawn as a pure function of time. `core/production/motion/film.py` builds the composition; it writes
`data/film.js` (shots, words, timing), copies `motion/lib/film/core.js` and the channel kit, vendors the kit's libraries
(`film_catalog.LIBS`, e.g. d3-geo and the Natural Earth atlas for ch07) and adds the kit's sound cues (`film_catalog.SOUND`).

- **Shared mechanics** (`core.js`): clock, seeded random and noise, easing, camera (`F.cam`, `F.path`, `F.drift`), drawing
  helpers, cached textures and shadows, word-timed captions, cue lookup (`F.cueText`, `F.spoken`).
- **Per-channel language** (`motion/lib/film/<channel>.js`): shots, transition, overlay (captions), fallback shot, ground
  colour. The manual for each language is in `docs/production/art-direction/<channel>.md`.
- **Directions**: `[kind: arg | arg ; key=value]`; the kinds of each channel are in `film_catalog.CATALOG` and are what the
  writer agent is offered. A kind of another channel is refused by `roles.validate`; the last story scene must be one of the
  channel's closing shots (`film_catalog.closings`), followed by `[follow: on-screen words]`, the subscribe call.
- **Show layer** (`motion/lib/film/show.js`, P-43), drawn over every kit when the script has a `look`: opening poster, twist
  card, payoff poster, subscribe card, framing, cuts and caption treatments, plus the kit's colour looks (`F.palette`).
  `core/agents/variety.py` chooses the look; old scripts without one draw as before.
- **Beats** (`core/production/motion/beats.py`, P-44): each scene is cut at the breaths of the narration into views of about 1-2.7 s:
  re-framed (`VIEWS` in `show.js`), on a card, in bands, marked, inverted (ch08) or blacked out (ch09), plus the `hit=` words slammed on
  the whole screen. While a view is re-framed, `F.lost` hides labels that the edge or the captions would cut; a kit that draws a plate
  behind a label asks `F.lost` first and passes `keep: true` to its text. Mostly empty shots go in the kit's `dull` list.
  **Whole pictures**: words, charts, timelines and comparisons are listed in `beats.WHOLE`; they are tilted, brought `near`er (a kit's
  `fitZoom(g, s)` says how near) and fitted on a card, never cropped to a corner or cut in bands. Map cards are always fitted.
  **Asked phrases** (P-46): a `hit=` phrase is always shown when it is said; said last in its scene it holds over the cut (at most 0.3 s).
- **Talk line** (P-46): `look.talk`, the last story sentence, is drawn by `drawTalk` as a comment being typed (a question) or a message
  being sent; `film.talk` times it by the narration and `beats` keeps everything else off the screen from then on.
- **No weak stretch** (P-47): the flash twist builds the whole sentence (said words stay, dimmed); every view and every plain framing keeps
  creeping in; `far` is 0.88. `reveal ; sun=set` (ch01) ends on the sunset, `word ; draw=` (ch08) draws what the word is about,
  `locate ; pick=yes` lights one land at a time and `lost=` strikes one out (ch07).
  What is counted is what is drawn: `stack ; obj=` piles up the things, not coins (ch03); `warship` is one ship, `fleet` is three
  (ch05); `scale ; item=` puts the thing on the pan (ch10). A label lit for one scene never stays on the closing poster (`F.posing`).
- **One scene, its own picture** (P-46): `food=` (ch06), `item=`, `who=two|alone|crowd`, `mood=` (ch10), `sun=set|down` (ch01),
  `land=`, `lines=yes` (ch07). `F.text` writes from the left unless `align` says otherwise, and `F.lost` is told so.
- **No empty starts**: with a `look`, a scene enters 0.4 s ahead of its own clock (`F.drawShot`) and gives the time back in the next
  second. The opening poster changes ground and picture on the word nearest 0.9 s (`film.second_blow`, `D.openHit`); the closing poster
  stays at most about 3 s and shows the scene that talks about its line. On maps a country keeps one colour through the film (`sides`).
- **Speed**: never use `ctx.filter` blur per frame (it made ch03 take 10+ min); use a cached blurred texture.
- **Review**: `film_snap.py`-style stills at chosen times and a full render with a motion-per-second trace; any stretch of
  1.5 s or more with almost no motion is fixed before a film is accepted.

### explainer (fallback for a channel without a film kit; daily design under P-27)
`core/production/motion/explainer.py` is a single grammar that each channel themes in `themes.EXPLAINER`. A theme sets:
- the mood (`light`, `dark` or `analog`);
- the background texture (grid, blueprint, stars, molecules, paper, noise or dots);
- the colours (by palette name) and the fonts.

| Scene direction | What it shows |
|---|---|
| `[hook: headline ; icon=X]` | The headline words, timed to the speech |
| `[icon: name \| label ; also=a,b]` | Lucide icons that draw on |
| `[number: value \| label ; prefix ; suffix ; from]` | A counter in a ring |
| `[compare: A \| vA \| B \| vB ; unit=]` | Bars, with each value counted as it grows |
| `[steps: a \| b \| c]` | Numbered steps |
| `[date: 1912 \| label]` | A date with a ticking ruler |
| `[quote: text \| who]` | A quote |
| `[reveal: payoff ; icon=X]` | The payoff |

- **Icons** come from `lucide-static@1.84.0` (ISC). They are inlined and drawn on with a stroke offset.
- **Analog mood** (ch09) adds grain, scanlines, a vignette, a VHS timecode, a REC dot and glitch cuts.
- **Transitions** are a wipe, an iris or a lift, with a whoosh.
- **Numbers** always use lining figures.

### Shared furniture (kit.py)
Kinetic captions from the word timestamps (the spoken word lights in the accent colour), a progress bar over the
film, ambient drift on the background, wipes at scene changes that are not match cuts.

## 4. Review before delivery
1. `npx hyperframes snapshot motion/build/<ch>/<slug> --at <cue times>` and read the sheet: every beat visible,
   nothing cut by the Shorts UI (keep content in x 60–960, y 100–1700), text readable.
2. Full render, then `ffprobe` (1080×1920, 30 fps, AAC 48 kHz) and `ebur128` (−14 ±1 LUFS).
3. Frames from the MP4 itself (not only snapshots).

Results for the pilots (2026-12-16): words 42.2 s, −14.1 LUFS, 427 tweens, 41 sound cues; maps 38.3 s, −14.2 LUFS.
Both pass QA (S1–S9) and wait for the owner's sign-off.

## 5. Adding a design for a channel
Write `core/production/motion/<template>.py` with `design(plan) -> Comp`, register it in `motion.DESIGNS`, and
check it with `tests/test_motion.py` (no dead zones, deterministic output, cues on the right words). Use only the
channel palette and fonts (P-15) and original drawings; never copy another channel's look (rule 5).

## 6. Licences
HyperFrames (Apache-2.0), OpenMotion skills (Apache-2.0), d3-geo / world-atlas (ISC), Lucide icons `lucide-static` 1.84.0 (ISC), Natural Earth (public domain),
GSAP 3.15 (GreenSock "no charge" standard licence, https://gsap.com/standard-license — free including commercial
use; its terms are not restated here: re-read them before any change of use). Fonts are the OFL/Apache files from P-15. Sound cues are synthesised by `sfx.py`.

Earth in ch01 is the real one: Natural Earth coastlines on a globe that leans 23.4 degrees (`globe()` in `ch01-space.js`, also behind
`api.sphere(g, "earth", ...)` in props). An orbiting body crosses in front of its star and stays in frame; a leader line is drawn only with its label.
