---
channel: ch04-futuretech
title: Fusion Beat Its Laser Input. The Wall Plug Disagrees
design: film
format: F1
hook: H1
unique_insight: NIF's gain counts only the laser light, while the energy powering the lasers is far larger, so the bar is ten times that.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/National_Ignition_Facility
assets:
- template/explainer
- icons/lucide-static
- font/Sora
- font/Orbitron
- font/Inter
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: NIF's 2022 shot really did produce more fusion energy than the laser light it received. Here is why the whole facility still returned less than 1%, and why our Readiness Meter reads Lab.
tags:
- fusion
- NIF
- ignition
- fusion energy
- lasers
- readiness meter
- energy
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
      brand_fit: 9
      policy: 10
      visuals: 9
  facts:
  - claim: On December 5, 2022, NIF produced 3.15 megajoules of fusion energy from 2.05 megajoules of laser light, a gain of about 1.5.
    source_url: https://en.wikipedia.org/wiki/National_Ignition_Facility
    quote: The NIF became the first fusion experiment to achieve scientific breakeven on December 5, 2022, with an experiment producing 3.15 megajoules of energy from a 2.05 megajoule input of laser light for an energy gain of about 1.5.
  - claim: Counting the whole facility, the experiment produced less than 1% of the energy used to create it.
    source_url: https://en.wikipedia.org/wiki/National_Ignition_Facility
    quote: the experiment produced less than 1% of the energy the facility used to create it
  - claim: For energy production, output must be at least an order of magnitude more than the energy powering NIF's laser amplifiers, 400 MJ.
    source_url: https://en.wikipedia.org/wiki/National_Ignition_Facility
    quote: To be useful for energy production, a fusion facility must produce fusion output at least an order of magnitude more than the energy used to power the laser amplifiers – 400 MJ in the case of NIF.
  - claim: A February 2024 experiment yielded 5.2 MJ from 2.2 MJ of laser input.
    source_url: https://en.wikipedia.org/wiki/National_Ignition_Facility
    quote: An experiment in February 2024 yielded 5.2 MJ from 2.2 MJ of input, a 136% surplus.
  - claim: In 2010, Scientific American wrote that ignition was close, within a year or two.
    source_url: https://en.wikipedia.org/wiki/National_Ignition_Facility
    quote: Scientific American opened a 2010 review article with the statement "Ignition is close now. Within a year or two..."
---
[device: Fusion | More out than in. Not yet ; obj=chamber]
Fusion got more energy out than the laser light put in. Our Readiness Meter says: not yet.
[quote: Ignition is close now | Scientific American, 2010]
In 2010, Scientific American wrote: ignition is close now, within a year or two.
[date: 2022 | NIF reached scientific breakeven ; from=2010]
It took until December 5, 2022, when NIF, the National Ignition Facility, reached scientific breakeven.
[energy: Laser light in | 2.05 | Fusion out | 3.15 ; unit=MJ ; gain=Gain ≈ 1.5]
The count: laser light in, 2.05 megajoules. Fusion out, 3.15. A gain of about 1.5.
[device: The whole facility | Less than 1% back ; obj=chamber]
Now the fine print. Count the whole facility, and the experiment produced less than 1% of the energy used to create it.
[bars: 400 | Powering the lasers | 3.15 | Fusion out ; unit=MJ ; ratio=Beat 400 by 10×]
Powering the laser amplifiers took 400 megajoules. To be useful, fusion output must beat that by at least an order of magnitude.
[energy: Laser light in | 2.2 | Fusion out | 5.2 ; unit=MJ ; year=February 2024]
Progress is real. A February 2024 experiment yielded 5.2 megajoules from 2.2 of laser input.
[meter: Lab ; stages=Idea,Lab,Pilot,Grid,Everyday]
Our Readiness Meter reads: Lab. It moves when fusion output beats the energy powering the lasers by ten times or more, not just the laser light.
