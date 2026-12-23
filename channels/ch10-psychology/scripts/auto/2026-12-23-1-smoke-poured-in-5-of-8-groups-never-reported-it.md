---
channel: ch10-psychology
title: Smoke Poured In. 5 of 8 Groups Never Reported It
design: film
format: F1
hook: H2
unique_insight: Being in a group slowed students down in noticing smoke, and most groups never reported it.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Bystander_effect
assets:
- template/film
- font/Baloo 2
- font/Nunito
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: 'In 1968, Latané and Darley pumped smoke into a room where students were filling in a questionnaire. See what happened when students were alone and in groups, and where the wider bystander effect gets weaker. Source: Wikipedia, Bystander effect.'
tags:
- psychology
- bystander effect
- social psychology
- experiment
- diffusion of responsibility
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
      policy: 9
      visuals: 7
  facts:
  - claim: In 1968 Latané and Darley staged an emergency using Columbia University students.
    source_url: https://en.wikipedia.org/wiki/Bystander_effect
    quote: Latane and Darley (1968) staged an emergency using Columbia University students.
  - claim: Students filled in a questionnaire alone or with strangers while they waited.
    source_url: https://en.wikipedia.org/wiki/Bystander_effect
    quote: The students were placed in a room—either alone, with two strangers or with three strangers to complete a questionnaire while they waited for the experimenter to return.
  - claim: Smoke was pumped into the room through a wall vent.
    source_url: https://en.wikipedia.org/wiki/Bystander_effect
    quote: While they were completing the questionnaire, smoke was pumped into the room through a wall vent to simulate an emergency.
  - claim: Students alone noticed within 5 seconds; students in groups took up to 20 seconds.
    source_url: https://en.wikipedia.org/wiki/Bystander_effect
    quote: When students were working alone they noticed the smoke almost immediately (within 5 seconds). However, students who were working in groups took longer (up to 20 seconds) to notice the smoke.
  - claim: No one from five of eight groups reported the smoke at all.
    source_url: https://en.wikipedia.org/wiki/Bystander_effect
    quote: by the end of the experiment, no one from five of eight groups had reported the smoke at all.
  - claim: The smoke grew thick enough to irritate eyes or cause coughing.
    source_url: https://en.wikipedia.org/wiki/Bystander_effect
    quote: the smoke which had become so thick that it was obscuring their vision, irritating their eyes or causing them to cough
  - claim: A meta-analysis found the bystander effect weaker when situations were perceived as dangerous.
    source_url: https://en.wikipedia.org/wiki/Bystander_effect
    quote: The bystander effect was attenuated when situations were perceived as dangerous (compared with non-dangerous)
  - claim: The bystander experiments by Darley and Latané led to a highly replicable effect.
    source_url: https://en.wikipedia.org/wiki/Bystander_effect
    quote: resulted in one of the strongest and most replicable effects in social psychology.
---
[test: Smoke ; item=smoke-vent ; timer=no]
Smoke starts pouring into your room. You'd report it right away, wouldn't you?
[date: 1968 | Darley and Latané]
In 1968, Bibb Latané and John Darley tested this on Columbia students. They filled in a questionnaire, alone or with strangers, as smoke came through a wall vent.
[test: Alone ; item=smoke-vent]
Students who were alone noticed almost at once, within 5 seconds.
[reveal: 5 of 8 groups ; line=Nobody reported it]
Groups took longer, up to 20 seconds. Then came the strange part. In 5 of 8 groups, nobody reported the smoke at all, even as it grew thick enough to irritate eyes or cause coughing.
[crowd: Wider effect | Replicable | Weaker in danger]
The wider bystander effect, beyond this one test, is considered highly replicable. But a later review found it weaker when situations were perceived as dangerous.
[reveal: Bystander effect ; line=Would you speak up?]
Still, no study of the bystander effect can say what you'd do. Would you speak up?
