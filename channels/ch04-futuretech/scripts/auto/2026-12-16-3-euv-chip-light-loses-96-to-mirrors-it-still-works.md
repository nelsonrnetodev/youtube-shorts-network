---
channel: ch04-futuretech
title: EUV Chip Light Loses 96% to Mirrors. It Still Works
design: film
format: F4
hook: H5
unique_insight: EUV light is swallowed by glass, air and even mirrors, yet the lithography machine still reached 200 wafers per hour.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Extreme_ultraviolet_lithography
assets:
- template/explainer
- icons/lucide-static
- font/Sora
- font/Orbitron
- font/Inter
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: EUV lithography patterns chips with 13.5 nanometer light that glass and air absorb, so mirrors in a vacuum carry it and still lose 96%. Here is how far the machine has come and where our Readiness Meter lands.
tags:
- EUV lithography
- chips
- semiconductors
- ASML
- computing
- lithography
- future tech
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
  - claim: EUV lithography uses 13.5 nm extreme ultraviolet light to pattern chips.
    source_url: https://en.wikipedia.org/wiki/Extreme_ultraviolet_lithography
    quote: It is a type of photolithography that uses 13.5 nm extreme ultraviolet (EUV) light to create intricate patterns on semiconductor substrates.
  - claim: EUV light is absorbed by glass and air, so lenses are replaced by mirrors in a vacuum.
    source_url: https://en.wikipedia.org/wiki/Extreme_ultraviolet_lithography
    quote: EUV light is absorbed by glass and air, so instead of using lenses to focus the beams of light as done previously, mirrors in vacuum would be needed.
  - claim: The light source fires molten tin droplets about 25 micrometers wide at about 70 m/s through a vacuum chamber.
    source_url: https://en.wikipedia.org/wiki/Extreme_ultraviolet_lithography
    quote: The source architecture centers on a droplet generator that ejects ~25 μm diameter molten tin droplets at ~70 m/s through a vacuum chamber.
  - claim: The mirrors absorb 96% of the EUV light, so the source must be extremely bright.
    source_url: https://en.wikipedia.org/wiki/Extreme_ultraviolet_lithography
    quote: Since the mirrors absorb 96% of the EUV light, the ideal EUV source needs to be much brighter than its predecessors.
  - claim: ASML's first prototype in 2006 produced one wafer in 23 hours; by 2022 a scanner produced up to 200 wafers per hour.
    source_url: https://en.wikipedia.org/wiki/Extreme_ultraviolet_lithography
    quote: Their first prototype in 2006 produced one wafer in 23 hours. As of 2022, a step-and-scan system (scanner) produces up to 200 wafers per hour.
---
[device: EUV scanner | Light of 13.5 nanometers ; obj=chip]
EUV machines pattern chips with light of just 13.5 nanometers. Our Readiness Meter reads at the end.
[device: No lenses | Mirrors in a vacuum ; obj=chamber]
Glass and air absorb that light. So lenses are out. Mirrors in a vacuum do the job.
[energy: Light in | 100 | Light out | 4 ; unit=% ; obj=chamber]
Even then, the mirrors absorb 96% of the EUV light. So the source must be extremely bright.
[device: Light source | Molten tin droplets ; obj=chamber]
The light source fires molten tin droplets through a vacuum chamber.
[date: 2006 | One wafer in 23 hours ; from=2000]
ASML's first prototype, in 2006, made one wafer in 23 hours.
[date: 2022 | Up to 200 wafers per hour ; from=2006]
By 2022, a scanner made up to 200 wafers per hour.
[meter: Product ; stages=Idea,Lab,Pilot,Product,Everyday]
Readiness Meter: Product. Light of 13.5 nanometers, tamed by mirrors.
