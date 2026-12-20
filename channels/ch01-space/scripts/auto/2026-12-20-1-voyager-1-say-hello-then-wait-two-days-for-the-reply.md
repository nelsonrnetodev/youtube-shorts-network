---
channel: ch01-space
title: 'Voyager 1: Say Hello, Then Wait Two Days for the Reply'
design: film
format: F1
hook: H4
unique_insight: Voyager 1 is so far away that light needs a full day to reach it, so a reply takes two days.
original: true
fiction: false
sources:
- https://science.nasa.gov/mission/voyager/voyager-1/
- https://science.nasa.gov/mission/voyager/where-are-voyager-1-and-voyager-2-now/
assets:
- template/film
- font/Space Grotesk
- font/Inter
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: Voyager 1 has reached a distance that light needs 24 hours to cross. Here is what that means for sending it a message.
tags:
- voyager 1
- light-day
- nasa
- space
- interstellar
auto: true
agents:
  date: '2026-12-20'
  models:
    researcher: claude-code (sonnet)
    writer: claude-code (sonnet)
    reviewer: claude-code (opus)
  review:
    verdict: pass
    scores:
      accuracy: 9
      originality: 8
      hook: 8
      clarity: 8
      brand_fit: 8
      policy: 10
      visuals: 7
  facts:
  - claim: The spacecraft is 16.094 billion miles from Earth.
    source_url: https://science.nasa.gov/mission/voyager/where-are-voyager-1-and-voyager-2-now/
    quote: 16.094 billion miles (25.902 billion kilometers)
  - claim: Voyager 1 is the first human-made object to reach one light-day from Earth.
    source_url: https://science.nasa.gov/mission/voyager/where-are-voyager-1-and-voyager-2-now/
    quote: Voyager 1 will be the first human-made object to reach this distance from Earth
  - claim: A message to Voyager gets its response after two days.
    source_url: https://science.nasa.gov/mission/voyager/where-are-voyager-1-and-voyager-2-now/
    quote: you send your message and then you go home and you wait two days before you finally get a response
  - claim: A radio signal takes an entire day to reach the spacecraft now.
    source_url: https://science.nasa.gov/mission/voyager/voyager-1/
    quote: a radio signal takes an entire day to reach the spacecraft now
  - claim: Voyager is the first human-made object to venture into interstellar space.
    source_url: https://science.nasa.gov/mission/voyager/voyager-1/
    quote: Voyager 1 is the first human-made object to venture into interstellar space.
  - claim: Voyager 1 has been exploring our solar system since 1977.
    source_url: https://science.nasa.gov/mission/voyager/voyager-1/
    quote: Voyager 1 has been exploring our solar system since 1977.
  - claim: One light-day is the distance light travels in 24 hours.
    source_url: https://science.nasa.gov/mission/voyager/where-are-voyager-1-and-voyager-2-now/
    quote: the distance light travels in 24 hours, also known as one light-day
---
[travel: Earth | Voyager 1 | A full day ; what=light]
Say hello to Voyager 1, and you wait two days for the answer. Light itself needs a full day just to get there.
[body: Voyager 1 | Since 1977 ; type=craft]
Voyager 1 has been exploring our solar system since 1977. It is the first human-made object to venture into interstellar space.
[travel: Earth | Voyager 1 | 16.094 billion miles ; what=light]
Now it is 16.094 billion miles from Earth. That is the distance light travels in 24 hours, also known as 1 light-day. It is the first human-made object to reach that distance.
[body: Earth | Wait two days ; type=earth]
A radio signal takes an entire day to reach the spacecraft now. Then you wait two days before you finally get a response.
[reveal: Say hello to Voyager 1. Then wait two days. ; body=earth]
So say hello to Voyager 1. Then go home, and wait two days.
