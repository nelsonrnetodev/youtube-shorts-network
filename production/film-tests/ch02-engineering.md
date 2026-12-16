---
channel: ch02-engineering
title: The One Part That Stops an Elevator if Its Rope Breaks
design: film
format: F2
hook: H3
unique_insight: Elevator safety rests on a separate brake that clamps the shaft's rails when the car goes too fast, not on cables that never fail.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Elevator
- https://en.wikipedia.org/wiki/Elisha_Otis
assets:
- template/explainer
- icons/lucide-static
- font/IBM Plex Sans Condensed
- font/IBM Plex Mono
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: 'How the elevator safety brake works: brake shoes that clamp the shaft''s rails when a car goes too fast. Elisha Otis invented a safety elevator that halts if the hoisting rope breaks, and demonstrated it in 1854.'
tags:
- elevator
- elevator safety
- Elisha Otis
- safety brake
- how elevators work
- engineering
- infrastructure
- how things work
auto: true
agents:
  date: '2026-12-16'
  models:
    researcher: openai (best value model, see openai.models)
    writer: openai (best value model, see openai.models)
    reviewer: claude-code (opus)
  review:
    verdict: pass
    scores:
      accuracy: 9
      originality: 8
      hook: 8
      clarity: 8
      brand_fit: 8
      policy: 10
      visuals: 8
  facts:
  - claim: Otis invented the safety elevator, which automatically halts if the hoisting rope breaks.
    source_url: https://en.wikipedia.org/wiki/Elisha_Otis
    quote: In response, Otis invented the safety elevator, which automatically comes to a halt if the hoisting rope breaks.
  - claim: Otis publicly demonstrated the invention at the New York Crystal Palace in 1854, after which demand rose.
    source_url: https://en.wikipedia.org/wiki/Elisha_Otis
    quote: After giving a public demonstration of his new invention at the New York Crystal Palace in 1854, demand for the safety elevator began to rise.
  - claim: The first passenger safety elevator was installed at the E. V. Haughwout Building in New York City in 1857.
    source_url: https://en.wikipedia.org/wiki/Elisha_Otis
    quote: He installed the first safety elevator for passenger service at the E. V. Haughwout Building in New York City in 1857.
  - claim: If a car descends faster than its design speed, a device makes brake shoes clamp onto the shaft's vertical rails.
    source_url: https://en.wikipedia.org/wiki/Elevator
    quote: if this happens, the device causes copper (or silicon nitride ceramic in high rise installations) brake shoes to clamp down along the vertical rails in the shaft, stopping the elevator quickly, but not so abruptly as to cause injury.
  - claim: A cab typically hangs on 2 to 6 redundant cables, each able to hold the rated load plus twenty-five percent alone.
    source_url: https://en.wikipedia.org/wiki/Elevator
    quote: An elevator cab is typically borne by 2 to 6 (up to 12 or more in high rise installations) redundant hoist cables or belts, each of which is capable on its own of supporting the rated load of the elevator plus twenty-five percent more weight.
---
[cut: Brake shoes | stop the car ; state=snap ; obj=elevator]
These brake shoes are the one part that stops an elevator if its rope breaks.
[view: Car | The safety elevator]
Elisha Otis invented the safety elevator to do exactly that.
[load: 4 | Each cable holds the load + 25%]
Without that brake, only cables hold the car: typically 2 to 6, each able to hold the rated load plus twenty-five percent alone.
[steps: Car too fast | Shoes clamp rails | Car stops]
If the car descends faster than its design speed, the shoes clamp the rails. It stops quickly, but not abruptly.
[plate: 1854 | Crystal Palace demonstration]
Otis demonstrated it at New York's Crystal Palace in 1854. Demand rose.
[plate: 1857 | First passenger safety elevator ; state=platform]
In 1857, the first passenger safety elevator was installed in New York City.
[reveal: Brake shoes on the rails ; part=shoes]
Cables carry you. The brake shoes wait for the moment they don't.
