---
channel: ch02-engineering
title: 'Rock Hard or a Bit Softer: Which Bike Tire Is Faster?'
design: film
format: F1
hook: H1
unique_insight: 'A hard tire hands the job of soaking up the road to the only soft part left on the bike: the rider.'
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Bicycle_tire
- https://en.wikipedia.org/wiki/Contact_patch
assets:
- template/film
- font/IBM Plex Sans Condensed
- font/IBM Plex Mono
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: 'Two bikes, two tires, one race. On smooth road the answer is the one everybody gives. Then the road gets rough, and the energy goes somewhere you will feel.


  Rock hard or a bit soft: how do you ride?'
tags:
- bicycle tire
- tire pressure
- how things work
- engineering
- cycling
auto: true
agents:
  date: '2026-12-27'
  models:
    researcher: claude-code (sonnet)
    writer: claude-code (sonnet)
    reviewer: claude-code (opus)
  review:
    verdict: pass
    scores:
      accuracy: 9
      originality: 9
      hook: 8
      clarity: 9
      brand_fit: 8
      policy: 10
      visuals: 8
      retention: 9
  facts:
  - claim: Increasing inflation pressure tends to decrease rolling resistance because the tire deforms less.
    source_url: https://en.wikipedia.org/wiki/Bicycle_tire
    quote: Although increasing inflation pressure tends to decrease rolling resistance because it reduces tire deformation
  - claim: On rough surfaces, more pressure tends to increase the vibration felt by bicycle and rider, and that energy is dissipated in them.
    source_url: https://en.wikipedia.org/wiki/Bicycle_tire
    quote: on rough surfaces increasing inflation pressure tends to increase the vibration experienced by the bicycle and rider, where that energy is dissipated in their less-than-perfectly inelastic deformation
  - claim: Above the guideline pressure there is less rolling resistance in the tire itself but larger total energy loss, through vibrations passed to the bike and especially the rider.
    source_url: https://en.wikipedia.org/wiki/Bicycle_tire
    quote: Pressures above this leads to less rolling resistance in the tire itself but to larger total energy dissipation caused by passing vibrations to the bike and especially the rider
  - claim: More pressure can end in slower speed or higher energy use.
    source_url: https://en.wikipedia.org/wiki/Bicycle_tire
    quote: increasing inflation pressure can lead to increasing total energy dissipation and either slower speed or higher energy consumption
  - claim: A bicycle tire gets stiffer as its inflation pressure goes up.
    source_url: https://en.wikipedia.org/wiki/Bicycle_tire
    quote: as with motorcycle and automobile tires, increases with inflation pressure
  - claim: A larger inflation pressure gives a smaller contact patch.
    source_url: https://en.wikipedia.org/wiki/Contact_patch
    quote: The larger the inflation pressure, the smaller the contact patch.
shape: versus
question: On a rough road, what does a rock-hard tire turn you into?
answer: the shock absorber
talk: 'Rock hard or a bit soft: how do you ride?'
look:
  n: 3
  palette: graphite
  captions: own
  cuts: whip
  frame: straight
  turn: 1
  payoff: tape
  follow: rows
  open:
    style: versus
    text: Rock hard vs softer
  talk: 'Rock hard or a bit soft: how do you ride?'
---
[cut: Two bikes | who wins? ; obj=tire-duel ; hit=Who wins]
Two bikes. One has rock hard tires, the other a bit softer. Who wins?
[view: The squash | barely squashes ; obj=tire-duel ; hit=barely squashes]
Rock hard, obviously. It barely squashes, so the tire itself wastes less.
[view: Smooth road | that works ; obj=tire-duel]
And on a smooth road, that works. So you pump it even harder.
[view: Real road | every bump ; obj=tire-duel ; hit=hardly gives]
But real roads are rough. A hard tire hardly gives, so every bump kicks it up.
[view: The kick | going up ; obj=tire-duel ; hit=keeps going up]
And the kick keeps going up. Wheel. Frame. Saddle.
[cut: Something soft ; obj=tire-duel ; hit=What is it]
The tire won't soak it up. So something soft on that bike has to. What is it?
[reveal: You're the shock absorber ; part=something soft ; obj=tire-duel]
You. You're the shock absorber. Past a point, that costs more than the tire saves. On rough roads, softer can win. Rock hard or a bit soft: how do you ride?
[follow: Another machine tomorrow]
Subscribe, and we open up another machine tomorrow.
