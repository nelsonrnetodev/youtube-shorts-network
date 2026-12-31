---
channel: ch01-space
title: 16 Sunrises a Day. So When Is New Year in Space?
design: story
film: ch01-sixteen-sunrises
format: F2
hook: H2
unique_insight: When the Sun rises 16 times a day, midnight has to come from a clock, not the sky.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/International_Space_Station
- https://www.nasa.gov/blogs/spacestation/2014/12/31/happy-new-year-16-times-on-space-station/
- https://www.nasa.gov/international-space-station/space-station-facts-and-figures/
assets:
- template/story
- code/three
- data/natural-earth-countries-50m
- font/Space Grotesk
- font/Inter
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: 'You are on the space station waiting to toast the New Year, and the Sun keeps coming back. The answer to when midnight happens is not out the window.


  Would you toast once, or all 16 times?'
tags:
- space
- space station
- astronauts
- new year
- time in space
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
      originality: 8
      hook: 9
      clarity: 9
      brand_fit: 9
      policy: 9
      visuals: 8
      retention: 8
  facts:
  - claim: In 24 hours the station makes 16 orbits, with 16 sunrises and sunsets.
    source_url: https://www.nasa.gov/international-space-station/space-station-facts-and-figures/
    quote: In 24 hours, the space station makes 16 orbits of Earth, traveling through 16 sunrises and sunsets.
  - claim: The station operates on Coordinated Universal Time (UTC).
    source_url: https://en.wikipedia.org/wiki/International_Space_Station
    quote: The ISS operates on Coordinated Universal Time (UTC).
  - claim: Station midnight is midnight UTC, also known as GMT, in London.
    source_url: https://www.nasa.gov/blogs/spacestation/2014/12/31/happy-new-year-16-times-on-space-station/
    quote: midnight by the Universal Time Clock (UTC), also known as Greenwich Mean Time (GMT), in London.
  - claim: The crew was scheduled to be asleep but could stay up, with New Year's Day off.
    source_url: https://www.nasa.gov/blogs/spacestation/2014/12/31/happy-new-year-16-times-on-space-station/
    quote: The crew is scheduled to be in its sleep shift, but may elect to stay up late since it has a day off planned for New Year’s Day.
shape: one-object
question: When is midnight on the space station?
answer: London's midnight
talk: Would you toast once, or all 16 times?
---
[story: the astronaut at the window with a juice pouch as the Sun comes up over Earth]
You wait for New Year in space, and the Sun comes up.
[story: the astronaut holds up the juice and watches for darkness]
Your juice toast is ready. Midnight is dark, you think, so you wait.
[story: dark outside, the cup is raised, then the Sun bursts back]
The Sun sets. You lift your juice. Then it rises again.
[story: the station racing round Earth, day and night flicking past]
You're circling Earth so fast that you get 16 sunrises a day.
[story: the astronaut lowers the juice, puzzled, light and dark crossing the face]
But the sky can't help. Which night gets the toast?
[story: the astronaut turns from the window and floats to a clock on the wall]
So you turn away from the window and float over to a clock.
[story: the whole crew gathers round the same clock while the window changes]
The whole station follows one agreed time, whatever the sky is doing.
[story: the clock hits twelve, a small London clock tower on the globe below, the crew toasts]
So you toast at London's midnight, light or dark outside. Would you toast once, or all 16 times?
[follow: Next stop: tomorrow]
Subscribe. Tomorrow, another trip off the planet.
