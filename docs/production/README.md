# Production (Phase 5)

> **Update 2026-12-16 (P-24):** videos are now made by the OpenMotion/HyperFrames engine, see
> [motion.md](motion.md); the direction grammar below is unchanged.
>
> **Superseded in part** (rules in force: [`../rules.md`](../rules.md)): Remotion templates by the HyperFrames engine (P-24) and the film kits (P-31); the human fact-check and sign-off by automated gates (P-26).
>
> **Date:** 2026-12-15 · **Status:** editing templates for the 5 wave-1 channels are built. The first 5
> scripts are written and fact-checked, and silent previews are rendered. **Nothing is final:** the
> previews have no narration or music yet (see §5).

## 1. How a Short is made
```
script (channels/<id>/scripts/<slug>.md)
  └─ core/production/timeline.py   splits the script into scenes and times every word
       └─ narration: AI voice (core/production/narrate.py, docs/production/narration.md) | a recorded file | estimate (preview)
            └─ core/production/motion/ (OpenMotion native, HyperFrames)   the channel's motion design (P-24, motion.md)
                 └─ renders/<channel>/<slug>.mp4  ->  qa  ->  approve  ->  schedule  ->  publish
```
Commands:
```bash
python -m core.cli produce channels/ch08-words/scripts/muscle-means-little-mouse.md --preview   # silent preview
python -m core.cli produce <script> --tts --register        # AI narration with the channel's voice (P-22)
python -m core.cli daily                                    # the whole daily cycle (P-23, docs/production/daily-run.md)
python -m core.cli produce <script> --audio take1.wav --register   # recorded narration
```
Setup: `pip install -r requirements.txt`, `python core/brand/fetch_fonts.py`, `cd motion && npm ci` (video engine, P-24).
The legacy Remotion templates (`production/`, `--engine remotion`) need `cd production && npm ci` and, without a
downloadable browser, `REMOTION_BROWSER`; they are kept for comparison only.

## 2. Visual directions (what the editor writes in the script)
A line `[type: args | args; key=value]` starts a scene; the narration under it plays during that scene.

| Type | Example | What it draws |
|---|---|---|
| `title` | `[title: One of the biggest names in video games]` | headline |
| `word` | `[word: musculus \| Latin: little mouse]` | the word, letter by letter; new letters in the accent colour |
| `route` | `[route: mus > musculus > muscle]` | stops joined by a drawn line |
| `number` | `[number: 30.3M km² \| Africa]` | number counting up, with a label |
| `date` | `[date: 26 September 1983 \| shortly after midnight]` | date (stamp on history) |
| `card` | `[card: RULE ONE \| Never answer the lobby phone after midnight.]` | text card (typed on horror and history) |
| `tape` | `[tape: MARROW LAKE MOTEL \| NIGHT 1 \| 23:58]` | VHS overlay over the corridor drawing (horror) |
| `map` | `[map: mode=truesize; highlight=GRL,AFRICA; label=...]` | Natural Earth map; `mercator` or `truesize` |

Any other bracket is a note for the editor and draws nothing.

## 3. The five templates
| Channel | Template | Look (from the Phase 2/3 identity) |
|---|---|---|
| Word Wayfarer | `words` | cream ruled paper, Fraunces, letters change in vermilion, DM Mono glosses |
| Pin & Reveal | `maps` | Natural Earth maps, sea glass, one red highlight, caption chip; true-size move along great circles |
| Fork Ledger | `business` | onyx and gilt, ledger lines drawing, ivory paper cards, Playfair Display |
| Pivotal Minute | `history` | parchment with vignette, red seal stamps, typewriter cards (Special Elite) |
| After Three Twelve | `horror` | pitch black, grain and scanlines, VHS timecode, an original corridor drawing, typed cards |

All templates share: 1080×1920 at 30 fps; key content kept between y 260 and 1120 and captions at
y ≈ 1190, out of the Shorts interface; word-by-word captions; a Series badge; and a **PREVIEW · SILENT ·
NOT FOR UPLOAD** stamp on every preview. `flow.set_render` refuses preview files.

## 4. Pilot scripts (wave 1) and fact-check
| Channel | Script | Length* | Claims checked against |
|---|---|---|---|
| Word Wayfarer | Muscle Means 'Little Mouse' | 44 s | Latin *musculus* = diminutive of *mus* (mouse); Greek *mŷs* = mouse and muscle (Wikipedia, *Muscle*, Etymology) |
| Pin & Reveal | Greenland vs Africa: The Real Size | 38 s | Mercator 1569, area inflation away from the equator, Africa ≈ 14× Greenland (*Mercator projection*); 2,166,086 km² (*Greenland*); ≈ 30.3 million km² (*Africa*) |
| Fork Ledger | Nintendo Started as a Playing Card Company | 44 s | 23 Sep 1889, Kyoto, hanafuda, own wood-block press, cheaper decks for clubhouses that never reused a deck (*Fusajiro Yamauchi*, *History of Nintendo*); 1951 name; Color TV-Game 1977; Wright Flyer 17 Dec 1903 (*Wright brothers*) |
| Pivotal Minute | The Man Who Didn't Start a Nuclear War | 58 s | 26 Sep 1983, Serpukhov-15, 1 then 4 more missiles, launch-on-warning doctrine, his reasoning, sunlight on high-altitude clouds, made public in 1998 (*1983 Soviet nuclear false alarm incident*) |
| After Three Twelve | Marrow Lake Motel, Ep. 1 of 6 | 68 s | original fiction; labelled as fiction in the description |

\* Preview length at the channel's narration pace; the real length follows the narration.

Fact-check limits: Britannica refused automated access from this environment, so the sources are the
Wikipedia articles above (which cite primary sources). **The reviewer confirms each claim before sign-off**;
checking the draft already caught one error (the car, 1886, is older than Nintendo, so that line now compares with the airplane).

## 5. What is missing before a pilot can be approved
| Item | Who | Notes |
|---|---|---|
| **Narration** | done for ch07 and ch08 pilots (OpenRouter, P-22). Owner: add OpenRouter credit (audio needs a balance ≥ $0.50 for transcription; about $0.05 per Short), then audition the voices | `narrate audition`, then `produce --tts` |
| **Music** | owner: download tracks from the YouTube Audio Library (Studio) | register each with `add-asset --kind music --license "YouTube Audio Library"`; template mixing comes next |
| **Illustrations** for history and horror | owner decision | the identities call for engraving-style and painted illustrations; the templates currently use type, stamps and one drawn corridor |
| Human fact-check and sign-off | reviewer | `qa <id>` then `approve <id> --reviewer "Name"` |

## 6. Licences
Remotion is free for individuals and organizations of up to 3 people; a larger team needs a company
licence (remotion.dev/license). Fonts: OFL / Apache 2.0. Map data: Natural Earth (public domain) via
world-atlas (ISC). Everything each render uses is listed in `production/assets.yaml` and synced into
the licence register.
