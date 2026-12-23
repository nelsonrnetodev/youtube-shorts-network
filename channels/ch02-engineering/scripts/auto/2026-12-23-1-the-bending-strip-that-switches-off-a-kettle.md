---
channel: ch02-engineering
title: The Bending Strip That Switches Off a Kettle
design: film
format: F1
hook: H1
unique_insight: Steam from the boiling water bends a metal strip that cuts the kettle's current.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Bimetallic_strip
- https://en.wikipedia.org/wiki/Kettle
assets:
- template/film
- font/IBM Plex Sans Condensed
- font/IBM Plex Mono
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: 'An electric kettle in three layers: the water tank, the heating element, and the bimetallic strip that uses steam to switch it off. Sources: Wikipedia, Kettle and Bimetallic strip.'
tags:
- electric kettle
- bimetallic strip
- how it works
- engineering
- mechanism
auto: true
agents:
  date: '2026-12-23'
  models:
    researcher: claude-code (sonnet)
    writer: claude-code (sonnet)
    reviewer: claude-code (opus)
  review:
    verdict: pass
    scores:
      accuracy: 9
      originality: 7
      hook: 8
      clarity: 8
      brand_fit: 9
      policy: 10
      visuals: 8
  facts:
  - claim: In modern designs the kettle automatically switches off once the water boils, preventing damage to the heating element.
    source_url: https://en.wikipedia.org/wiki/Kettle
    quote: once the water has reached its boiling point, the kettle automatically deactivates, preventing the water from boiling away and damaging the heating element.
  - claim: In 1955 Russell Hobbs brought out the K1 as the first fully automatic kettle.
    source_url: https://en.wikipedia.org/wiki/Kettle
    quote: In 1955, the newly founded British company Russell Hobbs brought out its stainless steel K1 model as the first fully automatic kettle.
  - claim: The design has since been widely adopted by other manufacturers.
    source_url: https://en.wikipedia.org/wiki/Kettle
    quote: The design has since been widely adopted by other manufacturers.
  - claim: A bimetallic strip is two strips of different metals which expand at different rates as they are heated.
    source_url: https://en.wikipedia.org/wiki/Bimetallic_strip
    quote: consists of two strips of different metals which expand at different rates as they are heated.
---
[reveal: Switches itself off ; part=water tank ; obj=electric-kettle]
An electric kettle switches itself off once the water boils. How does it know?
[steps: Water tank ; obj=electric-kettle]
Layer one: the water tank, which holds the water. An electric kettle also has a heating element inside.
[view: heating element | heat ; obj=electric-kettle]
Layer two makes the heat: the heating element. Switching off stops the water from boiling away and damaging it.
[plate: 1955 | Sketch, not the K1 ; obj=electric-kettle]
In 1955, Russell Hobbs brought out the K1 as the first fully automatic kettle, and its design was later widely adopted.
[view: bimetallic strip | layer three ; obj=electric-kettle]
Layer three, the clever trick: a bimetallic strip. Two different metals that expand at different rates. Steam reaches it through a pipe, it flexes, and it cuts off the current.
[reveal: Steam flips the switch ; part=bimetallic strip ; obj=electric-kettle]
So in that design, the boiling water sends its own signal. Steam flips the switch.
