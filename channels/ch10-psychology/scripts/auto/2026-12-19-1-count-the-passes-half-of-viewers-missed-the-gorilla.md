---
channel: ch10-psychology
title: 'Count the Passes: Half of Viewers Missed the Gorilla'
design: film
format: F1
hook: H2
unique_insight: A busy task can make people miss something huge that walks right through the scene.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Inattentional_blindness
assets:
- template/film
- font/Baloo 2
- font/Nunito
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: 'A look at the 1999 Simons and Chabris gorilla study, published in Perception: what volunteers were asked to do, how many missed the gorilla, and what the test does not show.'
tags:
- psychology
- attention
- experiment
- gorilla test
- brain
auto: true
agents:
  date: '2026-12-19'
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
      policy: 10
      visuals: 7
  facts:
  - claim: The paper by Simons and Chabris appeared in the journal Perception in 1999.
    source_url: https://en.wikipedia.org/wiki/Inattentional_blindness
    quote: was published in the journal Perception in 1999.
  - claim: Viewers watched a short video of two groups passing a basketball, in black or white T-shirts.
    source_url: https://en.wikipedia.org/wiki/Inattentional_blindness
    quote: asked subjects to watch a short video of two groups of people (either wearing black or white T-shirts) passing a basketball around.
  - claim: In one version a person in a full gorilla suit walks through the scene.
    source_url: https://en.wikipedia.org/wiki/Inattentional_blindness
    quote: In different versions of the video a person walks through the scene carrying an umbrella (as discussed above) or wearing a full gorilla suit.
  - claim: In most groups, 50% of subjects did not report seeing the gorilla.
    source_url: https://en.wikipedia.org/wiki/Inattentional_blindness
    quote: In most groups, 50% of the subjects did not report seeing the gorilla
  - claim: Out of 228 participants, only 194 who counted the passes correctly were used for the statistics.
    source_url: https://en.wikipedia.org/wiki/Inattentional_blindness
    quote: Out of 228 participants of the tests, only 194
  - claim: In one of the 16 tests the percentage was as low as 8%.
    source_url: https://en.wikipedia.org/wiki/Inattentional_blindness
    quote: The percentage was even as low as 8% in one of the 16 tests performed.
---
[test: Count the passes ; item=phone]
Your only job: count the passes. So how did half the people miss a gorilla?
[date: 1999 | Perception paper]
This is a real study by Simons and Chabris, published in the journal Perception in 1999.
[test: black or white ; item=bell ; timer=no]
Volunteers watched a short video of two teams, in black or white T-shirts, passing a basketball. Their job: count the passes.
[test: Gorilla suit ; item=cookie ; timer=no]
In one version of the video, a person in a full gorilla suit walks right through the scene.
[scale: Counting | Noticing ; q=Who noticed?]
So who noticed? In most groups, 50% did not report seeing the gorilla. Counting beat noticing. Only the 194 of 228 people who counted correctly were used.
[test: Not a verdict ; item=phone ; timer=no]
The honest part: the rate varied. In one of the 16 tests, it was as low as 8%. And this test is not a verdict on you, or a diagnosis.
[reveal: Missed it? ; line=A busy mind can miss a gorilla.]
It shows that people busy with a task can miss something big. If you would have missed it, you are in good company. A busy mind can miss a gorilla.
