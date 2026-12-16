---
channel: ch01-space
title: If Earth Were a Pea, How Big Would the Sun Be?
design: film
format: F1
hook: H1
unique_insight: Shrink Earth to one pea and the Sun becomes a ball about 100 peas across, yet it is only an average-sized star.
original: true
fiction: false
sources:
- https://science.nasa.gov/sun/facts/
assets:
- template/explainer
- icons/lucide-static
- font/Space Grotesk
- font/Inter
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: Earth shrunk to a single pea, then the Sun measured in peas by volume and by width, before meeting stars far bigger than our own.
tags:
- Sun
- Earth
- scale
- space
- astronomy
- stars
- solar system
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
      policy: 10
      visuals: 8
  facts:
  - claim: It would take about 1.3 million Earths to fill the Sun's volume, and more than 330,000 Earths to match its mass.
    source_url: https://science.nasa.gov/sun/facts/
    quote: it would take more than 330,000 Earths to match the mass of the Sun, and it would take 1.3 million Earths to fill the Sun's volume.
  - claim: The Sun is about 100 times wider than Earth and about 10 times wider than Jupiter.
    source_url: https://science.nasa.gov/sun/facts/
    quote: The Sun is about 100 times wider than Earth and about 10 times wider than Jupiter, the biggest planet.
  - claim: Stars up to 100 times larger than the Sun have been found.
    source_url: https://science.nasa.gov/sun/facts/
    quote: it’s only an average star in terms of its size. Stars up to 100 times larger have been found.
---
[body: Earth | Shrunk to a pea ; type=earth]
If Earth were a pea in your palm, how big would the Sun be?
[fill: 1.3 million | Earths to fill the Sun ; small=earth ; big=sun]
To fill the Sun, you would need about 1.3 million Earths. That is 1.3 million peas, packed into one giant ball.
[scale: Earth | 1 | Sun | 100 ; unit=Earths across]
So how wide is that ball? About 100 peas across. Edge to edge, the Sun is about 100 times wider than Earth.
[lineup: Earth | 1 | Jupiter | 11 | Sun | 109]
It is also about 10 times wider than Jupiter, the biggest planet.
[lineup: Red dwarf | 0.4 | Sun | 1 | Blue giant | 7 ; mark=Sun]
Now the twist. Among stars, the Sun is only average in size.
[scale: Sun | 1 | Largest stars | 100 ; unit=Suns across ; b=redgiant]
Stars up to 100 times larger than the Sun have been found.
[reveal: Just one pea ; body=earth]
So hold that pea once more. Your whole world, beside a star that is merely ordinary.
