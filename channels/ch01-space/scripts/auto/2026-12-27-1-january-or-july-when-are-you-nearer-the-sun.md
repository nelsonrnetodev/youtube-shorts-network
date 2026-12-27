---
channel: ch01-space
title: 'January or July: When Are You Nearer the Sun?'
design: film
format: F4
hook: H3
unique_insight: Earth is nearest the Sun during northern winter, and warmer overall when farthest.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Earth%27s_orbit
- https://en.wikipedia.org/wiki/Season
- https://science.nasa.gov/earth/facts/
- https://spaceplace.nasa.gov/seasons/en/
assets:
- template/film
- data/natural-earth-countries-50m
- font/Space Grotesk
- font/Inter
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: 'Pick a month before you watch: when does Earth sit closer to the Sun? Then find out why the obvious answer feels so right.


  Be honest: did you pick July?'
tags:
- earth
- sun
- seasons
- space
- astronomy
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
      originality: 8
      hook: 9
      clarity: 9
      brand_fit: 9
      policy: 10
      visuals: 8
      retention: 9
  facts:
  - claim: Earth's perihelion occurs around 3 January and aphelion around 4 July
    source_url: https://en.wikipedia.org/wiki/Earth%27s_orbit
    quote: In modern times, Earth's perihelion occurs around 3 January, and the aphelion around 4 July.
  - claim: Earth as a whole is slightly warmer when farther from the Sun, because the north has more land, which warms more readily than sea
    source_url: https://en.wikipedia.org/wiki/Season
    quote: the Earth as a whole is actually slightly warmer when farther from the Sun. This is because the Northern Hemisphere has more land than the Southern, and land warms more readily than sea.
  - claim: Earth's axis is tilted 23.4 degrees and this causes the seasons
    source_url: https://science.nasa.gov/earth/facts/
    quote: axis of rotation is tilted 23.4 degrees with respect to the plane
  - claim: The low winter Sun and shorter daylight mean the tilt accounts for most seasonal variation
    source_url: https://en.wikipedia.org/wiki/Season
    quote: Between this effect and the shorter daylight hours, the axial tilt of the Earth accounts for most of the seasonal variation in climate
  - claim: The gap between the closest and farthest points is over 3 million miles.
    source_url: https://spaceplace.nasa.gov/seasons/en/
    quote: While that is a difference of over 3 million miles, relative to the entire distance
  - claim: When the North Pole points away from the Sun there is less sunlight in the north, leading to winter.
    source_url: https://spaceplace.nasa.gov/seasons/en/
    quote: When it is pointing away, there is less sunlight, leading to winter.
shape: quiz
question: Why is it cold up north when Earth is nearest the Sun?
answer: the tilt
talk: 'Be honest: did you pick July?'
look:
  n: 2
  palette: aurora
  captions: tag
  cuts: fold
  frame: lean
  turn: 2
  payoff: null
  follow: mini
  open:
    style: versus
    text: January vs July
  talk: 'Be honest: did you pick July?'
---
[orbit: Sun | Earth | closest when? ; orbiter=earth ; hit=Pick one]
When are you closest to the Sun, January or July? Pick one.
[body: Sun | close ; type=sun ; hit=Hot means close]
July, right? It's northern summer. Hot means close.
[orbit: Sun | Earth | early January ; orbiter=earth ; hit=early January]
Wrong. It's early January, in the middle of that winter.
[travel: Sun | Earth ; what=light ; hit=3 million miles]
By July, you've drifted over 3 million miles farther out.
[orbit: Sun | Earth | farther ; orbiter=earth ; hit=warmer]
But it gets stranger. Farther away, the whole planet is slightly warmer.
[body: Earth | more land ; type=earth ; hit=more land]
How? The north has more land, and land warms up more easily than sea.
[surface: Earth | sets early ; sun=set]
So it isn't distance. Then why does your winter sun hang low and leave early?
[body: The tilt | leaning away ; type=lean-january ; hit=It's the tilt]
It's the tilt. In January, the north leans away from the Sun.
[reveal: Closer, but leaning away ; body=earth]
So you're closer, but leaning away. Be honest: did you pick July?
[follow: The universe, daily]
Subscribe, and the universe gets a little bigger every day.
