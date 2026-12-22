---
channel: ch04-futuretech
title: Why Chip Transistors Can’t Get Much Smaller
design: film
format: F4
hook: H5
unique_insight: Transistor scaling has hit physical limits (source-to-drain leakage, limited gate metals and channel materials) even as 2 nm chips arrive.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Moore%27s_law
assets:
- template/film
- font/Sora
- font/Orbitron
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: 'The finest transistor gates are now only a few atoms wide, and scaling has hit physical limits: source-to-drain leakage, limited gate metals and few options for channel materials. Semiconductor advancement has slowed industry-wide since around 2010, below the pace Moore''s law predicted.'
tags:
- semiconductors
- transistor
- Moore's law
- 2 nm chips
- chip scaling
auto: true
agents:
  date: '2026-12-22'
  models:
    researcher: openai gpt-4.1-mini
    writer: openai gpt-4.1-mini
    reviewer: claude-code (opus)
  review:
    verdict: pass
    scores:
      accuracy: 9
      originality: 8
      hook: 7
      clarity: 8
      brand_fit: 8
      policy: 9
      visuals: 7
  facts:
  - claim: The finest transistor gate today is only a few atoms wide, with 2 nm gates anticipated soon.
    source_url: https://en.wikipedia.org/wiki/Moore%27s_law
    quote: In 2024, Samsung outlined it's roadmap to include production of a 2 nm chip in 2025.
  - claim: IBM announced the creation of the first 2 nm computer chip in May 2021, with parts smaller than human DNA.
    source_url: https://en.wikipedia.org/wiki/Moore%27s_law
    quote: In May 2021, IBM announced the creation of the first 2 nm computer chip, with parts supposedly being smaller than human DNA.
  - claim: Semiconductor advancement has slowed industry-wide since around 2010, below the pace predicted by Moore's law.
    source_url: https://en.wikipedia.org/wiki/Moore%27s_law
    quote: Microprocessor architects report that semiconductor advancement has slowed industry-wide since around 2010, below the pace predicted by Moore's law.
  - claim: Physical limits to transistor scaling have been reached due to source-to-drain leakage, limited gate metals, and channel materials.
    source_url: https://en.wikipedia.org/wiki/Moore%27s_law
    quote: The physical limits to transistor scaling have been reached due to source-to-drain leakage, limited gate metals and limited options for channel material.
---
[device: chip | few atoms wide ; obj=chip]
The finest transistor gates today are only a few atoms wide. Making them smaller is the hard part.
[date: 2025 | 2 nm chips ; from=2024]
In 2024, Samsung outlined a roadmap to produce 2 nanometer chips in 2025.
[device: dna | human DNA ; obj=dna]
IBM announced the first 2 nanometer chip in 2021, with parts it said were smaller than human DNA.
[device: chip | leakage ; obj=chip]
At this scale, transistors hit physical limits: source-to-drain leakage, limited gate metals and limited channel materials.
[device: chip | since 2010 ; obj=chip]
Industry-wide, semiconductor advancement has slowed since around 2010, below the pace Moore's law predicted.
[meter: Pilot ; stages=Idea,Lab,Pilot,Scale,Everyday]
Public evidence shows 2 nanometer chips are real, but going much smaller hits hard limits. Our meter reads Pilot.
