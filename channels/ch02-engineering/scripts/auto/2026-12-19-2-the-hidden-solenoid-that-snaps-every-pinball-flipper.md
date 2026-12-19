---
channel: ch02-engineering
title: The Hidden Solenoid That Snaps Every Pinball Flipper
design: film
format: F2
hook: H3
unique_insight: 'A pinball flipper''s snap comes from a solenoid: power its coil and the magnetic field moves a metal plunger'
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Pinball
assets:
- template/film
- font/IBM Plex Sans Condensed
- font/IBM Plex Mono
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: 'The part that moves a pinball flipper is hidden under the playfield: a solenoid. Power its coil and the magnetic field moves a metal plunger. Plus where flippers began: the Hercules Novelty Company''s Double-Shuffle in 1932 and Gottlieb''s Just 21 in January 1950. Source: Wikipedia (Pinball).'
tags:
- pinball
- pinball flipper
- solenoid
- electromagnet
- how it works
auto: true
agents:
  date: '2026-12-19'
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
      visuals: 8
  facts:
  - claim: The earliest pinball flippers were introduced in 1932 with the Hercules Novelty Company's Double-Shuffle.
    source_url: https://en.wikipedia.org/wiki/Pinball
    quote: 1932 also saw the earliest version of flippers used on a pinball machine with the Hercules Novelty Company's Double-Shuffle.
  - claim: The familiar dual-inward-facing flipper design appeared in January 1950 with Gottlieb's Just 21.
    source_url: https://en.wikipedia.org/wiki/Pinball
    quote: The familiar dual-inward-facing-flipper design was Gottlieb's Just 21 released in January 1950.
  - claim: Solenoids, electromagnets that cause a metal plunger to move, are found in every modern pinball machine since the flipper age.
    source_url: https://en.wikipedia.org/wiki/Pinball
    quote: 'Solenoids or coils : These are found in every modern pinball machine since the flipper age. They are usually hidden under the playfield, or covered by playfield components.'
  - claim: By applying power to the solenoid coil, a magnetic field causes a metal plunger to move, enabling the flipper to snap back instantly.
    source_url: https://en.wikipedia.org/wiki/Pinball
    quote: By applying power to the coil, the magnetic field created by electromagnetism causes a metal object (usually called a plunger) to move.
---
[view: Baton | pinball flipper ; state=idle ; obj=pinball-flipper]
Every pinball flipper is driven by a part you never see. It's hidden under the playfield.
[cut: Plunger | a solenoid ; obj=pinball-flipper]
Cut the machine open and there it is: a solenoid, an electromagnet with a metal plunger.
[view: Plunger | the plunger moves ; state=engaged ; obj=pinball-flipper]
Apply power to the coil, and its magnetic field makes the plunger move. That's what snaps the flipper.
[plate: 1932 | Double-Shuffle]
Flippers first appeared in 1932, on the Hercules Novelty Company's Double-Shuffle.
[plate: 1950 | Just 21]
The familiar inward-facing pair arrived in January 1950, with Gottlieb's Just 21.
[reveal: One hidden solenoid behind every flip ; part=Plunger ; obj=pinball-flipper]
Since the flipper age, every modern pinball machine has them. One hidden solenoid behind every flip.
