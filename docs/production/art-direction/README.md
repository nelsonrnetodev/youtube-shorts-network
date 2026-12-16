# Art direction: ten channels, ten films (P-31)

The old "explainer" design put one icon, one number or one line of text on a flat background
for each beat. Every channel looked the same and nothing on screen explained what the voice was saying.
The owner rejected it on 2026-12-16 ("todos os videos seguem a mesma estetica e sao apenas
transições de fala, sem nada visual"). The **film** design replaces it.

## What is shared and what is not

| Shared (mechanics, `motion/lib/film/core.js`, `core/production/motion/film.py`) | Per channel (`motion/lib/film/<channel>.js`) |
|---|---|
| One canvas whose picture is a pure function of time (seekable, deterministic, seeded) | The world: materials, palette, fonts, textures |
| A clock tween drives `F.render(t)`; transitions composite the two shots | Shot kinds (the visual vocabulary the writer picks from) |
| Word timings, cues (`F.cueText`), captions engine, easing, camera maths, noise, textures | Camera grammar, transition, caption style, grain |
| Script directions `[kind: arg \| arg ; key=value]` checked by `film_catalog.check` | Sound cues (`film_catalog.SOUND`) |

So a fix to timing, captions or rendering reaches all ten channels, while no two channels share a look.

## What we took from Lemo-Opuscar (studied 2026-12-16)

We studied the 99 styles in 15 categories, their STYLE.md files and 48 of the demo films (we watched them as contact sheets, not just their titles).
We did **not** copy a style, and no channel is "style N". Here is what we kept as method:

- One subject, one goal and one turn per film. The hook lands in the first 3 seconds.
- Each style has one **native move**: the movement that only that medium can make (a lens dive, an ink blot, a fold). Every manual below names its own.
- At least four distinct camera moves per film. A move is never there for decoration: it shows scale, follows something or reveals something.
- Transitions are made from the medium (paper folds, scrolls rolling, a signal switching). There are no generic crossfades.
- A subtitle stays at least ~1.8 s, and text never repeats what the picture already shows.
- Review loop: a contact sheet of 16 frames, then a full render, then a motion-energy check (`review.py` flags any stretch frozen for 1.5 s or more), then a fix round.

The licence: the code is MIT, and the documentation and films are CC BY-NC / CC BY. We copied no code, art or films; we only read them as reference.

## Channel manuals

| Channel | Film language | Native move |
|---|---|---|
| [ch01 space](ch01-space.md) | Planetarium Instrument | lens dive / log-scale pull-back |
| [ch02 engineering](ch02-engineering.md) | Live Cutaway | section plane cutting the model |
| [ch03 business](ch03-business.md) | Ledger Table | whip-pan along the ledger tape |
| [ch04 futuretech](ch04-futuretech.md) | Holo Bench | particles assembling into the device |
| [ch05 history](ch05-history.md) | Engraved Chronicle | the engraving etching itself; scroll roll |
| [ch06 food](ch06-food.md) | Riso Kitchen Macro | split-open cutaway and burst; ink blot |
| [ch07 maps](ch07-maps.md) | Folded Plotter Atlas | globe → map dive; the map folds |
| [ch08 words](ch08-words.md) | Living Letterpress | letters re-setting between languages |
| [ch09 horror](ch09-horror.md) | Night Desk Tapes | signal switch through static; digital enhance |
| [ch10 psychology](ch10-psychology.md) | Blob Lab | a crowd of people becoming the chart |

Validation per channel (proposal, test script, render, review, fixes, comparison with the old design) is in
[validation.md](validation.md).
