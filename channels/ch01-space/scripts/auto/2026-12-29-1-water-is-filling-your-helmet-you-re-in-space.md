---
channel: ch01-space
title: Water Is Filling Your Helmet. You're in Space
design: story
film: ch01-water-helmet
format: F5
hook: H2
unique_insight: The water that threatened a spacewalker came from the very suit keeping him alive.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Christopher_Cassidy
- https://en.wikipedia.org/wiki/Expedition_36
- https://en.wikipedia.org/wiki/Luca_Parmitano
assets:
- template/story
- code/three
- data/natural-earth-countries-50m
- font/Space Grotesk
- font/Inter
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: 'A reconstruction of a real 2013 spacewalk, when water began collecting inside an astronaut''s helmet. You are the one wearing it.


  Would you wear that suit again?'
tags:
- space
- spacewalk
- astronaut
- space station
- spacesuit
auto: true
agents:
  date: '2026-12-30'
  models:
    researcher: claude-code (sonnet)
    writer: claude-code (sonnet)
    reviewer: claude-code (opus)
  review:
    verdict: pass
    scores:
      accuracy: 9
      originality: 8
      hook: 9
      clarity: 9
      brand_fit: 8
      policy: 10
      visuals: 8
      retention: 9
  facts:
  - claim: On 16 July 2013 Parmitano reported water steadily leaking into his helmet during EVA-23.
    source_url: https://en.wikipedia.org/wiki/Expedition_36
    quote: On 2013 July 16, during EVA-23, Luca Parmitano reported that water was steadily leaking into his helmet.
  - claim: The water was floating behind his head inside the helmet.
    source_url: https://en.wikipedia.org/wiki/Christopher_Cassidy
    quote: The EVA was cut short when Parmitano reported water floating behind his head inside his helmet.
  - claim: Orbital sunset came just before he started back.
    source_url: https://en.wikipedia.org/wiki/Luca_Parmitano
    quote: Water in his helmet posed the danger of drowning and made his return to the airlock even more difficult, as orbital sunset had occurred just before he started to return.
  - claim: By the time the airlock repressurized he had difficulty seeing, hearing and speaking.
    source_url: https://en.wikipedia.org/wiki/Expedition_36
    quote: by this time Parmitano was having difficulty seeing, hearing, and speaking due to the amount of water in his suit.
  - claim: Crewmates removed the helmet and soaked up the water with towels; he was not injured.
    source_url: https://en.wikipedia.org/wiki/Expedition_36
    quote: quickly removed Parmitano's helmet and soaked up the water with towels.
  - claim: A clogged filter made water from the suit's cooling system back up.
    source_url: https://en.wikipedia.org/wiki/Luca_Parmitano
    quote: Engineers found that contamination had clogged one of the suit's filters, causing water from the suit's cooling system to back up.
shape: you-are-there
question: Where is the water in your helmet coming from?
answer: the suit's own cooling water
talk: Would you wear that suit again?
---
[story: the leak]
You're on a spacewalk. And water is creeping into your helmet.
[story: the job]
In 2013, this really happened. Now it's you, busy working outside the space station.
[story: the wrong guess]
Something wet sits behind your head. Sweat? Your drink?
[story: go back]
But it keeps coming. The spacewalk is off. Get inside, now.
[story: sunset]
Then the Sun sets.
[story: in the dark]
It's dark. Soon it's hard to see, hear or speak.
[story: towels]
At last, your crew pulls off the helmet and grabs towels. You're okay.
[story: the clogged filter]
The culprit? A clogged filter. It backed the suit's own cooling water up, into your helmet. Would you wear that suit again?
[follow: One space story a day]
Subscribe. Tomorrow, another one from up there.
