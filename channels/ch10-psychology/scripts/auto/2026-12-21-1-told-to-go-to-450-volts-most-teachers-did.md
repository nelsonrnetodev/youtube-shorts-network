---
channel: ch10-psychology
title: Told to Go to 450 Volts, Most Teachers Did
design: film
format: F1
hook: H1
unique_insight: Milgram's poll predicted almost nobody would reach the top of the scale, yet most did, until peers refused.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Milgram_experiment
assets:
- template/film
- font/Baloo 2
- font/Nunito
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: Milgram's obedience study at Yale, and what happened when other teachers refused to go on. A short look at the method, the result and the replication.
tags:
- psychology
- milgram
- obedience
- experiment
- socialpsychology
auto: true
agents:
  date: '2026-12-21'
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
  - claim: The experiments began in August 1961 at Yale University.
    source_url: https://en.wikipedia.org/wiki/Milgram_experiment
    quote: The experiments began in August 1961 at Yale University
  - claim: The volts ranged from 15 to 450.
    source_url: https://en.wikipedia.org/wiki/Milgram_experiment
    quote: The volts ranged from 15 to 450.
  - claim: In the first version, 65% went up to the full 450 volts.
    source_url: https://en.wikipedia.org/wiki/Milgram_experiment
    quote: 65% went up to the full 450 volts.
  - claim: Milgram's poll predicted an average of 1.2 teachers out of 100 would inflict the maximum voltage.
    source_url: https://en.wikipedia.org/wiki/Milgram_experiment
    quote: (the range was from zero to 3 out of 100, with an average of 1.2) would be prepared to inflict the maximum voltage
  - claim: In Experiment 17, when two additional teachers refused to comply, only four of 40 participants continued.
    source_url: https://en.wikipedia.org/wiki/Milgram_experiment
    quote: In Experiment 17, when two additional teachers refused to comply, only four of 40 participants continued in the experiment.
  - claim: Burger's replication found obedience rates virtually identical to Milgram's 1961–62 results.
    source_url: https://en.wikipedia.org/wiki/Milgram_experiment
    quote: Burger found obedience rates virtually identical to those reported by Milgram in 1961–62
  - claim: The shocks were fake but would have been fatal if real.
    source_url: https://en.wikipedia.org/wiki/Milgram_experiment
    quote: These fake electric shocks gradually increased to levels that would have been fatal if they had been real.
---
[test: Keep going? ; item=shockboard ; timer=no]
Someone tells you to keep going. Would you press every switch, all the way to 450 volts?
[date: 1961 | Milgram begins at Yale]
In August 1961, Milgram began a study at Yale University.
[test: Wrong answer, next switch ; item=shockboard ; timer=no]
Each wrong answer meant the next switch, a shock 15 volts higher every time. The shocks were fake, but at the top they would have been fatal if real.
[scale: 65% went to 450 | 1.2 in 100 predicted ; q=How many would go all the way?]
How many would go all the way? Milgram's poll predicted an average of 1.2 teachers in 100. In the first version, 65% went to 450 volts.
[crowd: First version | Two others refuse | Only 4 of 40 continue ; item=shockboard]
That was the first version. In another, two other teachers refused, and only 4 of 40 people continued.
[reveal: Replicated ; line=Obedience bends with the room.]
Burger's replication found obedience rates virtually identical to Milgram's. So it does not show everyone obeys. It shows how much a room, and the people in it, can pull on you.
