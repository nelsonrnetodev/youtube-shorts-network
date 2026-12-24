---
channel: ch10-psychology
title: Can a Pen in Your Mouth Make Cartoons Funnier?
design: film
format: F3
hook: H4
unique_insight: A pen-induced smile made cartoons seem funnier in 1988, 17 labs did not find it, and a camera may be part of the reason.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Facial_feedback_hypothesis
assets:
- template/film
- font/Baloo 2
- font/Nunito
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: In a 1988 experiment, a pen in the teeth went with funnier cartoons. See what happened when 17 labs ran it again, and why cameras may matter.
tags:
- psychology
- facial feedback
- replication
- smiling
- classic experiments
auto: true
agents:
  date: '2026-12-24'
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
      brand_fit: 10
      policy: 10
      visuals: 7
  facts:
  - claim: Fritz Strack, Leonard L. Martin and Sabine Stepper ran the study in 1988.
    source_url: https://en.wikipedia.org/wiki/Facial_feedback_hypothesis
    quote: was conducted by Fritz Strack, Leonard L. Martin, and Sabine Stepper in 1988.
  - claim: Participants held a pen between their teeth, inducing a smile, or their lips, inducing a frown, while viewing cartoons.
    source_url: https://en.wikipedia.org/wiki/Facial_feedback_hypothesis
    quote: asking each participant to hold a pen in between their teeth (inducing a smile) or between their lips (inducing a frown) while instructed to view comedic cartoons.
  - claim: Participants were told the study was about accomplishing tasks without hands or arms.
    source_url: https://en.wikipedia.org/wiki/Facial_feedback_hypothesis
    quote: Told they were taking part in a study to determine the difficulty for people without the use of their hands or arms to accomplish certain tasks
  - claim: The teeth group reported significantly higher amusement than the lips group.
    source_url: https://en.wikipedia.org/wiki/Facial_feedback_hypothesis
    quote: participants in the Teeth condition reported significantly higher amusement ratings than those in the Lips condition.
  - claim: A 2016 replication in 17 labs did not find systematic effects of facial feedback.
    source_url: https://en.wikipedia.org/wiki/Facial_feedback_hypothesis
    quote: voiced in 2016 when a replication series of the original 1988 experiment coordinated by Eric-Jan Wagenmakers and conducted in 17 labs did not find systematic effects of facial feedback.
  - claim: A later analysis identified cameras on participants as a difference and replicated the original results with no camera.
    source_url: https://en.wikipedia.org/wiki/Facial_feedback_hypothesis
    quote: identified a significant methodological discrepancy (camera directed on participants) and replicated the original results under the no-camera condition.
---
[test: A pen in your mouth ; item=pen-face ; timer=no]
Can a pen in your mouth make a cartoon funnier? One experiment said yes.
[date: 1988 | pen and cartoons ; item=pen-face]
In 1988, Fritz Strack, Leonard Martin and Sabine Stepper tried it with a pen and cartoons. People were told it was about doing tasks without their hands or arms.
[test: Smile or frown? ; item=pen-face ; timer=no]
Smile or frown? A pen between the teeth pushes the face into a smile. A pen between the lips pushes it into a frown.
[test: The teeth group ; item=pen-face ; timer=no]
The result? The teeth group said the cartoons were more amusing than the other group did.
[date: 2016 | 17 labs ; from=1988 ; item=pen-face]
But did it replicate? In 2016, 17 labs ran it again, and did not find systematic effects.
[reveal: Mixed results ; line=Cameras may matter ; item=pen-face]
So, the verdict: mixed results. A later analysis spotted a difference: cameras had been pointed at the participants. With no camera, it found the original result again. Cameras may matter.
