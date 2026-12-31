---
channel: ch06-food
title: Lime Turns Raw Fish White. Is It Cooked?
design: story
film: ch06-lime-fish
format: F2
hook: H3
unique_insight: Lime changes how raw fish looks and feels without doing the safety job of heat.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Ceviche
- https://www.fda.gov/food/buy-store-serve-safe-food/selecting-and-serving-fresh-and-frozen-seafood-safely
assets:
- template/story
- code/three
- font/Fredoka
- font/Nunito
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: 'Why lime juice turns raw fish white in ceviche, and why that is not the same as cooking it.


  Would you still eat your friend''s ceviche?'
tags:
- ceviche
- lime juice
- raw fish
- food science
- kitchen chemistry
auto: true
agents:
  date: '2026-12-31'
  models:
    researcher: claude-code (sonnet)
    writer: claude-code (sonnet)
    reviewer: claude-code (opus)
  review:
    verdict: pass
    scores:
      accuracy: 9
      originality: 7
      hook: 8
      clarity: 8
      brand_fit: 8
      policy: 9
      visuals: 8
      retention: 8
  facts:
  - claim: Citrus acid changes the fish proteins, turning the flesh opaque and firm.
    source_url: https://en.wikipedia.org/wiki/Ceviche
    quote: The citric acid denatures the protein molecules in the fish, altering their structure, causing the flesh to turn opaque and firm.
  - claim: It looks heat-cooked but stays raw.
    source_url: https://en.wikipedia.org/wiki/Ceviche
    quote: While this process mimics the look and texture of heat-cooked fish, the seafood remains structurally raw
  - claim: Acid marinades do not kill bacteria or parasitic worms.
    source_url: https://en.wikipedia.org/wiki/Ceviche
    quote: Acid marinades will not kill bacteria or parasitic worms, unlike the heat of cooking.
  - claim: Freezing kills parasites that may be present.
    source_url: https://www.fda.gov/food/buy-store-serve-safe-food/selecting-and-serving-fresh-and-frozen-seafood-safely
    quote: Some species of fish can contain parasites, and freezing will kill any parasites that may be present.
  - claim: Freezing does not kill all harmful germs; cooking is the safest route.
    source_url: https://www.fda.gov/food/buy-store-serve-safe-food/selecting-and-serving-fresh-and-frozen-seafood-safely
    quote: freezing doesn't kill all harmful germs. That's why the safest route is to cook your seafood.
shape: quiz
question: Is the fish cooked?
answer: only looks cooked
talk: Would you still eat your friend's ceviche?
---
[story: you squeeze a lime over cubes of raw fish in a bowl; they turn white]
You squeeze lime on raw fish, and it turns white.
[story: a kitchen with a cold stove; a friend waits at the table with a fork]
No flame, no pan. Your friend is waiting with a fork.
[story: you press a white cube with a spoon; it holds firm; a thumbs up]
You press a piece. It's firm, like cooked fish. So you call it done.
[story: inside the fish, protein strings change shape under falling drops]
The acid in the juice is changing the fish's proteins.
[story: you cut the cube open; a stamp lands on it: raw]
But cut it open. It's still raw.
[story: you squeeze more limes; tiny worms and germs stay where they are]
You squeeze more lime. It still won't kill bacteria or parasitic worms.
[story: a freezer opens; the worms stop, a few germs remain]
Freezing kills parasites that may be there, but not every germ.
[story: the white fish beside a sizzling pan; the friend's fork hovers]
So your fish only looks cooked. The safest route is to cook it. Would you still eat your friend's ceviche?
[follow: More kitchen science]
Subscribe, and tomorrow we open up another food.
