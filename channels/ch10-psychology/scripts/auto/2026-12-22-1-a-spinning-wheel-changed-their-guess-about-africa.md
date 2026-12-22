---
channel: ch10-psychology
title: A Spinning Wheel Changed Their Guess About Africa
design: film
format: F1
hook: H5
unique_insight: A number you know is random can still pull your estimate, though clearly random numbers sometimes fail to.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Anchoring_effect
assets:
- template/film
- font/Baloo 2
- font/Nunito
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: In 1974, Tversky and Kahneman described anchoring. In one experiment, people watched a rigged wheel before guessing. See how the first number pulled their answers, and where anchoring did not replicate.
tags:
- psychology
- anchoring effect
- cognitive bias
- Kahneman
- Tversky
- psychology experiment
- brain bugs
auto: true
agents:
  date: '2026-12-22'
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
      brand_fit: 9
      policy: 9
      visuals: 7
  facts:
  - claim: Tversky and Kahneman described anchoring in their 1974 work.
    source_url: https://en.wikipedia.org/wiki/Anchoring_effect
    quote: In their seminal 1974 work, they described anchoring as a heuristic used to make estimates under uncertainty.
  - claim: Participants watched a roulette wheel rigged to stop on 10 or 65 before estimating the share of African countries in the United Nations.
    source_url: https://en.wikipedia.org/wiki/Anchoring_effect
    quote: Before estimating, the participants first observed a roulette wheel that was predetermined to stop on either 10 or 65.
  - claim: Average guesses were 25% after the wheel stopped on 10 and 45% after it stopped on 65.
    source_url: https://en.wikipedia.org/wiki/Anchoring_effect
    quote: Participants whose wheel stopped on 10 guessed lower values (25% on average) than participants whose wheel stopped at 65 (45% on average).
  - claim: In an Ariely study, people with higher social security digits bid 60 to 120 percent more for items.
    source_url: https://en.wikipedia.org/wiki/Anchoring_effect
    quote: the audience members with higher two-digit numbers would submit bids that were between 60 percent and 120 percent higher than those with the lower social security numbers
  - claim: A small number of studies using clearly random procedures failed to replicate anchoring.
    source_url: https://en.wikipedia.org/wiki/Anchoring_effect
    quote: a small number of studies used procedures that were clearly random, such as Excel random generator button [ 17 ] and die roll, [ 18 ] and failed to replicate anchoring effects
---
[test: Spin the wheel ; item=wheel ; timer=no]
A random number can change your guess. Scientists tested it with a spinning wheel. Ready to spin?
[date: 1974 | The wheel experiment]
In 1974, Amos Tversky and Daniel Kahneman described a mental shortcut called anchoring. In one experiment, people first watched a roulette wheel. It was rigged to stop on either 10 or 65.
[test: Guess the share ; item=wheel ; timer=no]
Then they guessed what share of the United Nations is African countries. The wheel had nothing to do with the answer.
[scale: 65: guess 45% | 10: guess 25% ; q=Same question]
Wheel on 10? The average guess was 25%. Wheel on 65? The average guess was 45%. Same question, but the number they saw first pulled their answers.
[link: Social security number | Bid ; year=Dan Ariely ; note=illustration]
Another study, by Dan Ariely, asked people to bid on items. People with higher two-digit social security numbers bid between 60 percent and 120 percent higher.
[reveal: Anchoring: not guaranteed ; line=That number you saw first might have nudged you.]
But here's the caveat. A small number of studies using clearly random numbers, like a die roll, failed to replicate anchoring. So anchoring is not guaranteed. And that number you saw first? It might have nudged you.
