# Script template

One Markdown file per Short at `channels/<id>/scripts/<slug>.md`. Create a skeleton with
`python -m core.cli new-script <channel> --idea "<idea title from the config>"`.

```markdown
---
channel: ch09-horror
title: "Rule One: Never Answer the Lobby Phone"     # <= 100 characters, English
format: F1                                          # format id from channels/<id>/config/channel.yaml
hook: H1                                            # hook template id (rotated for hook testing)
idea: "The Night Shift Rules at Marrow Lake Motel"  # optional: idea title it comes from
series: {name: "Season 1: Marrow Lake", episode: 1, of: 6}   # Series formats only
unique_insight: "The caller is the narrator from a later night, warning himself too late"
original: true            # we wrote it; not read from a site, Reddit or the news
fiction: true             # true only on the horror channel; adds a fiction note to the description
sources: []               # source URLs; required on every nonfiction channel
draft: true              # set by machine-written scripts; remove after a human fact-check (nothing is narrated before)
synthetic_media: false    # realistic AI depiction of a real person, place or event? -> containsSyntheticMedia
sensitive_advice: false   # health, finance, legal or political advice blocks publication
paid_product_placement: false
duration_s: 68            # optional; otherwise estimated from words and the channel's narration pace
description: ""           # optional; sources, series line, fiction note and credits are appended
tags: [horror, scary story, short horror story]
assets: [music/dark-drone-01.wav, art/ch09/ep1-lobby.png]   # every asset registered with `add-asset`
---
The motel manual had seven rules and I broke the first one at midnight...

[Visual direction lines go in square brackets. They are not narration and are not counted.]
```

## What the QA gate checks
| ID | Check | Blocks |
|---|---|---|
| 1 | `unique_insight` has at least 6 words | yes |
| 2 | `original: true` | yes |
| 3 | every listed asset is registered with a licence | yes |
| 4 | 5-gram Jaccard similarity to each of the channel's last 30 scripts is below 0.25 (hypothesis, `network.yaml: qa`) | yes |
| 5 | `synthetic_media` declared true/false | yes |
| 6 | `sensitive_advice: false` | yes |
| 7 | no gore or profanity words in title and narration | yes |
| 8 | at least one source URL (nonfiction channels) | yes |
| 9 | no Content ID-claimed music in a Short longer than 60 s | yes |
| S1 | duration 1-180 s | yes |
| S2 | format and hook exist in the channel config | yes |
| S3 | title 1-100 chars without `<` `>`, description <= 5000, tags <= 500 chars | yes |
| S4 | English (at most 3 non-ASCII letters) | yes |
| S5 | `paid_product_placement` declared true/false | yes |
| S6 | fiction labelled as fiction and never "true story"; nonfiction not marked fiction | yes |
| S7 | rendered file attached | yes |
| W1 | length within ±20% of the format's range | warning |

Passing QA only makes a video eligible. A person must still watch the render and run
`approve <id> --reviewer "<name>"`.
