---
channel: ch10-psychology
title: Why Do People Pick the Wrong Answer to Fit In?
design: film
format: F1
hook: H1
unique_insight: People often choose clearly wrong answers to avoid standing out in a group.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Asch_conformity_experiments
assets:
- template/film
- font/Baloo 2
- font/Nunito
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: 'In Solomon Asch''s 1951 conformity experiments at Swarthmore College, one-third of all answers were wrong, often matching the group''s wrong answer, and 74% of participants gave at least one wrong answer. Some said they knew the right answer but didn''t want to seem out of step. Source: Wikipedia, Asch conformity experiments.'
tags:
- conformity
- Asch experiment
- social behavior
- peer pressure
auto: true
agents:
  date: '2026-12-20'
  models:
    researcher: openai gpt-4.1-mini
    writer: openai gpt-4.1-mini
    reviewer: claude-code (opus)
  review:
    verdict: pass
    scores:
      accuracy: 9
      originality: 7
      hook: 8
      clarity: 8
      brand_fit: 8
      policy: 10
      visuals: 7
  facts:
  - claim: Solomon Asch conducted the conformity experiments in 1951 at Swarthmore College.
    source_url: https://en.wikipedia.org/wiki/Asch_conformity_experiments
    quote: In 1951, Asch conducted his first conformity laboratory experiments at Swarthmore College , laying the foundation for his remaining conformity studies.
  - claim: One-third of all responses were incorrect and often matched the wrong answers of the majority group.
    source_url: https://en.wikipedia.org/wiki/Asch_conformity_experiments
    quote: … revealed that one-third of all responses were incorrect. These incorrect responses often matched the incorrect response of the majority group (i.e., actors).
  - claim: Overall, 74% of participants gave at least one incorrect answer out of the 12 critical trials.
    source_url: https://en.wikipedia.org/wiki/Asch_conformity_experiments
    quote: Overall, 74% of participants gave at least one incorrect answer out of the 12 critical trials.
  - claim: Some participants conformed knowing the correct answer but did not want to seem out of step with the group.
    source_url: https://en.wikipedia.org/wiki/Asch_conformity_experiments
    quote: These subjects reported that they knew what the correct answer was, but conformed with the majority group simply because they didn't want to seem out of step by not going along with the rest.
---
[test: Only one matches ; item=line-cards ; timer=no]
Only one of these lines matches. So why did most participants pick a wrong one at least once?
[date: 1951 | Asch at Swarthmore College ; from=1945]
In 1951, Solomon Asch ran his conformity experiments at Swarthmore College.
[test: The group were actors ; item=line-cards ; timer=no]
The catch: the rest of the group were actors. And sometimes, the majority gave the wrong answer.
[test: One-third wrong ; item=line-cards ; timer=no]
The result: one-third of all answers were wrong, and they often matched the group's wrong choice.
[test: 74% at least once ; item=line-cards ; timer=no]
Overall, 74% of participants gave at least one wrong answer, out of 12 critical trials.
[scale: fitting in | the right answer ; q=Why go along?]
Why go along? Some said they knew the right answer, but fitting in mattered more. They didn't want to seem out of step.
[reveal: Fitting in won ; line=Not always a failure to see]
So a wrong answer was not always a failure to see. Sometimes, fitting in won.
