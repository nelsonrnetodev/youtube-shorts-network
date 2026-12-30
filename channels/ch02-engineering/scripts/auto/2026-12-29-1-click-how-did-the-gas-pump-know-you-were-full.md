---
channel: ch02-engineering
title: Click. How Did the Gas Pump Know You Were Full?
design: story
film: ch02-gas-pump-click
format: F2
hook: H1
unique_insight: The pump never looks into your tank; a thin tube in the nozzle notices for it.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Gasoline_pump
- https://en.wikipedia.org/wiki/Venturi_effect
assets:
- template/story
- code/three
- font/IBM Plex Sans Condensed
- font/IBM Plex Mono
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: 'You''re filling up when the handle clicks off by itself. Look inside the nozzle to see what noticed your full tank.


  Do you stop at the click, or squeeze again?'
tags:
- engineering
- how it works
- gas pump
- everyday objects
- venturi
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
      brand_fit: 9
      policy: 10
      visuals: 8
      retention: 8
  facts:
  - claim: Most modern pumps stop the flow automatically when the tank is full.
    source_url: https://en.wikipedia.org/wiki/Gasoline_pump
    quote: Most modern pumps have an automatic cut-off feature that stops the flow when the tank is full.
  - claim: A sensing tube runs from just inside the nozzle mouth to a Venturi pump in the handle.
    source_url: https://en.wikipedia.org/wiki/Gasoline_pump
    quote: This is done with an auxiliary sensing tube running from just inside the mouth of the nozzle to a Venturi pump in the pump handle.
  - claim: A mechanical valve in the handle detects a pressure change and closes.
    source_url: https://en.wikipedia.org/wiki/Gasoline_pump
    quote: A mechanical valve in the pump handle detects a change of pressure and closes, preventing the flow of fuel.
  - claim: The reduced pressure in a Venturi constriction can move other fluids.
    source_url: https://en.wikipedia.org/wiki/Venturi_effect
    quote: The reduction in pressure inside the constriction can be used both for measuring the fluid flow and for moving other fluids
  - claim: Forcing in extra fuel after the stop can have unexpected bad results.
    source_url: https://en.wikipedia.org/wiki/Gasoline_pump
    quote: Forcing the pump to deliver a few extra liters may have unexpected deleterious results
shape: you-are-there
question: How does the pump know your tank is full?
answer: a tiny tube
talk: Do you stop at the click, or squeeze again?
---
[story: filling up]
You're pumping gas, looking away. Click. It stops by itself.
[story: how did it know]
Your tank is full. But who told the pump?
[story: the wrong guess]
A computer, peeking into your car? Let's cut the nozzle open.
[story: the thin tube]
Inside runs a thin tube. It starts just inside the tip.
[story: the narrow spot]
It runs back to a narrow spot in the handle: the Venturi.
[story: tank fills]
Now rewind. You're pumping. Your tank fills up.
[story: fuel climbs to the tip]
Then the fuel climbs. The pressure changes.
[story: snap]
A valve in the handle feels it, and snaps shut. All thanks to a tiny tube. Forcing more in can cause trouble. Do you stop at the click, or squeeze again?
[follow: One machine a day]
Subscribe. Tomorrow, another machine.
