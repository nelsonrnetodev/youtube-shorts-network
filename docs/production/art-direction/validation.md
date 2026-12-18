# Validation of the 10 film languages (P-31)

Each channel went through the same loop: proposal (its manual), a test film on the narration of a real script,
stills at chosen times, a full render with a motion trace (motion per second, stretches of 1.5 s or more nearly frozen),
fixes, and a re-render. Narration was reused from the saved takes (same text and voice), so no narration was paid for.
Nothing was published.

Test scripts: `production/film-tests/<channel>.md`. They have the same narration as the original script, with new shot directions.
Old version: the same script rendered with the shared `explainer` design (P-27).

## What changed for every channel

| Old explainer | New film |
|---|---|
| One grammar for all 10 channels, themed by colour and font | 10 visual languages with their own shots, camera, transition, captions and sound |
| A centred icon or number with a label, one per scene | A world or object that the camera explores, with layers in depth and continuous motion |
| On-screen text carried the idea | Narration carries the idea; text is a few words at most |
| The same wipe or iris cut | Each channel has its own transition (a dive, a map fold, a scroll roll, a type mask, static…) |

## Per channel

| Channel | Language | Test film | Problems found in review | Fixes |
|---|---|---|---|---|
| ch01 Astroruler | Planetarium instrument | Earth to Sun scale ("just one pea") | Last 2 s static on a point of light | The sky keeps receding, the marker pulses, and an orbit draws around the far sun |
| ch02 Three Layer View | Live cutaway | Elevator safety brake | Plates mostly empty, model faint; low motion at the end | Faster plot, bigger centred model on a construction grid, stamp moved off the model; the reveal orbits the model |
| ch03 Fork Ledger | Ledger table | Nintendo's card company origin | Render took 10+ min (canvas blur); the closing span was low-motion | Cached blurred shadows (render time back to normal); drift, pan and a zoom creep on the span |
| ch04 Readiness Meter | Holo bench | Fusion ignition vs the wall plug | Labels overlapped and sat in the unsafe zone; gain readout over the input; tunnel's last ring stuck; derived figures on screen (×1.5, 0.8%) broke the no-arithmetic rule | Fixed base line and fitted labels; counters moved up; tunnel formula fixed; ratios and gains only from script text (`gain=`, `ratio=`), and the script was rewritten to state them |
| ch05 Pivotal Minute | Engraved chronicle | Mars Climate Orbiter unit mix-up | Blurry parchment, small plates, empty sheets at shot start, cropped trajectory, fills before ink, small telex text; static end | Softer paper, plate size factors, sheets enter at once, fills gated by ink, larger telex; the camera travels to the burn plate and a red pencil rings it |
| ch06 Flavor Molecule | Riso kitchen macro | Popcorn as a pressure cooker | Captions with a heavy outline unreadable; kernel looked like a lemon; popcorn like dumplings; the dud hidden in the bowl | Captions in a box; teardrop kernel with a round crown; more lobes plus a hull cap; the dud sits on the rim, circled |
| ch07 Pin & Reveal | Folded plotter atlas | Baarle-Hertog enclaves | Regional map tiny (the Netherlands includes Caribbean islands); captions overflowed; counter over the map; wrong enclave count; reveal implied 26 pieces inside one country; static end | The map fits a box around the place; smaller captions; counter moved; exactly 22 + 7 pieces; reveal shows 22 inside plus the rest in the Belgium band; the pull-back lasts to the cut. Enclaves are schematic and labelled "schematic · not to scale" (Natural Earth has no Baarle enclaves) |
| ch08 Word Wayfarer | Living letterpress | The number inside "quarantine" | Shadows read as ghost letters; empty composition; the year appeared late; the tally scenes were text and lines with almost no motion | Real soft shadows; a giant pencil ghost letter; year on the cut; the tally became a story: the ship waits at anchor, one sun crosses its sky per counted day, and it sails off when the word appears |
| ch09 After Three Twelve | Lantern noir (fiction), replaced Night desk tapes on 2026-12-16 | Lost-and-found desk rules | Owner: the stick figure and pixel/VHS look were ugly; washed-grey fog; the figure looked like a sticker; blocky cells; the end title was cut when narration ran to the last frame | 3D night sets with per-corner light and fog; rim light only on backlit sets; finer cells; 3.2 s hold for the AFTER THREE TWELVE end title; narrator Ezra Vale named on screen and in narration. Approved by the owner 2026-12-16 |
| ch10 Buggy Brain Lab | Blob lab | Marshmallow test replication | Lab coats drawn as triangles looked like teeth; the reveal had 15 s of near-still frames | The coat is a white band with lapels; in the reveal the crowd hops in, the camera pushes in, and a road opens to a rising sun |

## Rules kept by every film
- Every on-screen number comes from the script, which comes from verified facts. No figure is computed on screen.
- Safe zones for Shorts: top about 220 px, bottom about 380 px, right about 150 px. Captions sit near y 1500.
- No third-party images or footage. Everything is drawn in code. The only data is Natural Earth (public domain) for ch07.
- Each language differs visibly: dark space, paper axonometric, walnut table, neon particles, parchment engraving, pastel riso,
  map paper, type on cream, CCTV grey-green and pastel characters (comparison sheet: `renders/film-tests/mosaic.jpg`, not committed).

## Known limits
- Each kit started with the subjects of its test film. Since P-35 the developer agent adds props per topic, and on
  2026-12-18 the three thinnest kits were widened: **ch02** now adopts developer-drawn machines (`obj=<id>`, 2–6
  parts with their own `draw`; library: elevator, pin-tumbler-lock, zipper), **ch08** draws mouse, crown, key, book,
  jester-cap and salt-sack in its `scene` shot, and **ch10** has line-cards, smoke-vent, cookie, bell and phone, and its
  `test` shot no longer forces a timer (`timer=no`). Remaining limit: a ch02 machine is shown as an exploded vertical
  stack of its parts (the Three Layer View idiom), not as a free 3D assembly.
- ch01 `readout`: the planet behind the dial lost its left strips under the camera zoom (hard vertical edge); fixed on
  2026-12-18 by culling with a camera-safe margin.
- The motion trace measures pixel change. A slow, deliberate hold can still be flagged; each flag was looked at by eye.
