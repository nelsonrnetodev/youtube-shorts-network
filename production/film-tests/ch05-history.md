---
channel: ch05-history
title: The Mars Orbiter That Was Lost to a Unit Mix-up
design: film
format: F1
hook: H1
unique_insight: The Mars Climate Orbiter was not lost to a broken part but to two programs that never agreed on English or metric units.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Mars_Climate_Orbiter
- https://science.nasa.gov/mission/mars-climate-orbiter/
assets:
- template/explainer
- icons/lucide-static
- font/Libre Baskerville
- font/Source Serif 4
- font/Special Elite
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: On September 23, 1999, the Mars Climate Orbiter made its last contact, nine months after launch. One piece of software used English units, another used metric, and that small mismatch sent the spacecraft too close to Mars.
tags:
- history
- nasa
- mars climate orbiter
- space history
- metric
- engineering mistakes
- turning point
auto: true
agents:
  date: '2026-12-16'
  models:
    researcher: claude-code subagent (haiku)
    writer: claude-code subagent (sonnet)
    reviewer: claude-code subagent (opus)
  review:
    verdict: pass
    scores:
      accuracy: 9
      originality: 8
      hook: 8
      clarity: 9
      brand_fit: 8
      policy: 10
      visuals: 9
  facts:
  - claim: The Mars Climate Orbiter failed because of a navigation error caused by not translating English units to metric.
    source_url: https://science.nasa.gov/mission/mars-climate-orbiter/
    quote: the Mars Climate Orbiter was unsuccessful due to a navigation error caused by a failure to translate English units to metric.
  - claim: Ground software used English units while the onboard software worked in metric, sending the spacecraft too close to Mars.
    source_url: https://science.nasa.gov/mission/mars-climate-orbiter/
    quote: Ground software used English units, while onboard software worked in metric. The discrepancy caused errors in trajectory calculations which sent the spacecraft too close to Mars.
  - claim: Last contact was on Sept. 23, 1999, nine months after launch; the spacecraft burned up in Mars' atmosphere.
    source_url: https://science.nasa.gov/mission/mars-climate-orbiter/
    quote: Last contact with the spacecraft was on Sept. 23, 1999, nine months after launch, and an investigation found that the spacecraft burned up in Mars' atmosphere.
  - claim: The spacecraft's trajectory would have taken it within 57 km (35 mi) of the Martian surface.
    source_url: https://en.wikipedia.org/wiki/Mars_Climate_Orbiter
    quote: post-failure calculations showed that the spacecraft's trajectory would have taken it within 57 km (35 mi) of the surface.
---
[stamp: Sept. 23, 1999 | Last contact ; draw=orbiter]
September 23, 1999. 9 months after launch, the Mars Climate Orbiter makes its last contact. Then, silence.
[plate: Nine months to Mars | guided by software ; draw=trajectory]
Rewind. For 9 months, the spacecraft is guided toward Mars. Its whole path depends on trajectory calculations done by software.
[split: Ground | English units | Onboard | Metric ; a=gear ; b=orbiter]
But two programs disagree. On the ground, the software uses English units. Onboard, the software works in metric.
[telex: Units never translated | GROUND  →  ORBITER ; draw=trajectory ; head=MCO / NAVIGATION]
And nobody translates one into the other. Units never translated. That small failure is the turning point.
[measure: 57 | too close to Mars ; suffix= km ; ground=planet ; obj=orbiter]
The trajectory math goes wrong, and the orbiter drifts too close to Mars. Later calculations show its path would take it within 57 kilometers, or 35 miles, of the surface.
[plate: Burned up | in the atmosphere of Mars ; draw=burn]
An investigation finds it burned up in the atmosphere of Mars.
[loupe: What if someone checked?]
What if someone checked which units each program used? Would it have made it? Tell me below.
[reveal: Lost to a Unit Mix-up]
A whole spacecraft, 9 months of flight, lost to a unit mix-up. Small detail. Giant consequence.
