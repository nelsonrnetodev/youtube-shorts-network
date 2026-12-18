---
channel: ch01-space
title: Astronauts Float, but Gravity Never Left Them
design: film
format: F4
hook: H3
unique_insight: Astronauts float not because gravity is gone, but because the whole station is falling around Earth nonstop.
original: true
fiction: false
sources:
- https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-grades-5-8/
assets:
- template/explainer
- icons/lucide-static
- font/Space Grotesk
- font/Inter
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: 'Why astronauts float even though Earth''s gravity at the Space Station is still about 90 percent as strong as on the ground. Short answer: they are falling, all the time.'
tags:
- space station
- gravity
- microgravity
- astronauts
- space myths
- physics
- orbit
- science shorts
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
      originality: 7
      hook: 8
      clarity: 8
      brand_fit: 8
      policy: 9
      visuals: 7
  facts:
  - claim: At the station's altitude, Earth's gravity is about 90 percent of its strength at the surface.
    source_url: https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-grades-5-8/
    quote: At that altitude, Earth’s gravity is about 90 percent of what it is on the planet’s surface.
  - claim: A person weighing 100 pounds on Earth's surface would weigh 90 pounds at the top of a ladder reaching the station.
    source_url: https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-grades-5-8/
    quote: if a person who weighed 100 pounds on Earth’s surface could climb a ladder all the way to the space station, that person would weigh 90 pounds at the top of the ladder.
  - claim: Astronauts float because the spacecraft, crew and objects are all falling toward but around Earth together.
    source_url: https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-grades-5-8/
    quote: The spacecraft, its crew and any objects aboard are all falling toward but around Earth.
  - claim: The space station moves at 17,500 miles per hour, so it keeps falling toward Earth but never hits it.
    source_url: https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-grades-5-8/
    quote: It also is moving at a very fast speed – 17,500 miles per hour.
  - claim: Calling microgravity 'zero gravity' is misleading.
    source_url: https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-grades-5-8/
    quote: Microgravity is sometimes called “zero gravity,” but this is misleading.
---
[body: Astronaut | Gravity never left ; type=astronaut]
Astronauts float, yet gravity never left them.
[orbit: Earth | Station | Zero gravity is a myth]
It's called zero gravity. That is a myth, and NASA calls the name misleading.
[readout: 90 | percent of surface gravity ; body=earth ; suffix=%]
At the Space Station, gravity is still about 90 percent of surface strength.
[readout: 90 | pounds at the top of the ladder ; body=earth ; suffix= lb]
Someone weighing 100 pounds on the ground would weigh 90 pounds at the top of a ladder to the station.
[orbit: Earth | Station | Falling around Earth]
So why float? The station and its crew are falling around Earth together.
[readout: 17,500 | miles per hour ; body=earth]
At 17,500 miles per hour, they keep falling but never hit Earth.
[reveal: Not floating. Falling. ; body=earth]
They are not floating. They are falling, nonstop.
