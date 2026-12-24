---
channel: ch01-space
title: On Mercury, One Day Lasts Two Years
design: film
format: F4
hook: H3
unique_insight: Mercury spins faster than it orbits, yet one sunrise to the next takes two of its years.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Mercury_(planet)
- https://solarsystem.nasa.gov/planets/mercury/overview/
assets:
- template/film
- font/Space Grotesk
- font/Inter
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: Mercury spins once in 58.7 Earth days and circles the Sun in 88. So why does the next sunrise take 176? The answer is a 3-to-2 rhythm.
tags:
- Mercury
- planets
- solar day
- spin-orbit resonance
- space
- astronomy
auto: true
agents:
  date: '2026-12-24'
  models:
    researcher: openai gpt-4.1-mini
    writer: openai gpt-4.1-mini
    reviewer: claude-code (opus)
  review:
    verdict: pass
    scores:
      accuracy: 9
      originality: 8
      hook: 9
      clarity: 8
      brand_fit: 9
      policy: 10
      visuals: 8
  facts:
  - claim: Mercury takes about 88 Earth days to complete one orbit around the Sun.
    source_url: https://solarsystem.nasa.gov/planets/mercury/overview/
    quote: It's the fastest planet, zipping around the Sun every 88 Earth days.
  - claim: Mercury rotates slowly, completing one rotation approximately every 58.7 Earth days.
    source_url: https://en.wikipedia.org/wiki/Mercury_(planet)
    quote: A sidereal day (the period of rotation) lasts about 58.7 Earth days.
  - claim: A solar day on Mercury (sunrise to sunrise) lasts about 176 Earth days, longer than its year.
    source_url: https://en.wikipedia.org/wiki/Mercury_(planet)
    quote: Due to Mercury's 3:2 spin-orbit resonance, a solar day lasts about 176 Earth days.
  - claim: Mercury is in a 3:2 spin-orbit resonance, rotating three times for every two orbits around the Sun.
    source_url: https://en.wikipedia.org/wiki/Mercury_(planet)
    quote: Radar observations in 1965 proved that the planet has a 3:2 spin-orbit resonance, rotating three times for every two revolutions around the Sun.
---
[body: Mercury | Two years in one day ; type=mercury]
On Mercury, two years go by in one day. Mercury years, that is.
[orbit: Sun | Mercury | 88 Earth days ; orbiter=mercury]
It is the fastest planet, zipping around the Sun every 88 Earth days. That is its year.
[body: One spin | 58.7 Earth days ; type=mercury]
It spins once every 58.7 Earth days. But one spin is not one day, from sunrise to sunrise.
[orbit: Sun | Mercury | 3 spins, 2 orbits ; orbiter=mercury]
Here's the catch: it spins three times for every two trips around the Sun.
[body: Sunrise to sunrise | 176 Earth days ; type=clock-face]
So the next sunrise takes 176 Earth days. The small hand is the year: two laps. The big hand is the day: one.
[reveal: Two years until sunrise ; body=mercury]
The planet with the fastest year makes you wait for morning. Two years, until sunrise.
