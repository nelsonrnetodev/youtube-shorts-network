---
channel: ch10-psychology
title: You Can't Have the Chocolate. Now Solve This Puzzle
design: film
format: F3
hook: H4
unique_insight: The people testing the idea again included one of its own defenders, and even then the tired willpower did not show up.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Ego_depletion
- https://en.wikipedia.org/wiki/Self-control
assets:
- template/film
- font/Baloo 2
- font/Nunito
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: 'A box of chocolates, one rule, and a maddening puzzle. A famous 1998 study by Roy Baumeister''s team said that saying no wears you out. Then 36 labs tried it again. Be honest: what did you say no to today?'
tags:
- psychology
- willpower
- ego depletion
- self control
- replication
auto: true
agents:
  date: '2026-12-27'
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
      brand_fit: 9
      policy: 9
      visuals: 9
      retention: 9
  facts:
  - claim: A 1998 experiment by Baumeister, Bratslavsky, Muraven and Tice gave early evidence of ego depletion.
    source_url: https://en.wikipedia.org/wiki/Ego_depletion
    quote: An experiment by Baumeister, Ellen Bratslavsky, Mark Muraven, and Dianne Tice in 1998, demonstrated some of the first evidence
  - claim: People who first resisted chocolates then persisted less on a hard, frustrating puzzle.
    source_url: https://en.wikipedia.org/wiki/Ego_depletion
    quote: people who initially resisted the temptation of chocolates were subsequently less able to persist on a difficult and frustrating puzzle task
  - claim: Baumeister and his colleagues described self-control as being like a muscle that can get tired.
    source_url: https://en.wikipedia.org/wiki/Ego_depletion
    quote: proposed a model that described self-control like a muscle, which can become both strengthened and fatigued
  - claim: Kathleen Vohs had argued for the idea together with Baumeister after the first failed replication.
    source_url: https://en.wikipedia.org/wiki/Ego_depletion
    quote: In response, Baumeister and Vohs argued that Baumeister's original protocol was rejected by the project coordinators
  - claim: A later project led by Kathleen Vohs, with 36 labs and 3531 participants, also found no effect.
    source_url: https://en.wikipedia.org/wiki/Ego_depletion
    quote: led by Kathleen Vohs and involving 36 labs testing 3531 participants
  - claim: The later project also failed to find an ego-depletion effect.
    source_url: https://en.wikipedia.org/wiki/Ego_depletion
    quote: also failed to find an ego-depletion effect
  - claim: The conclusions of the later studies are not universally agreed upon.
    source_url: https://en.wikipedia.org/wiki/Ego_depletion
    quote: The ultimate validity and conclusions of those later studies are not universally agreed upon
  - claim: Most meta-analyses have found no evidence that the effect exists, but the evidence is conflicting.
    source_url: https://en.wikipedia.org/wiki/Self-control
    quote: there is conflicting evidence about whether ego depletion is a real effect; meta-analyses have mostly found no evidence that the effect exists
shape: you-are-there
question: Does saying no make you give up sooner afterwards?
answer: didn't show up
talk: 'Be honest: what did you say no to today?'
look:
  n: 11
  palette: sunny
  captions: tag
  cuts: fold
  frame: lean
  turn: 2
  payoff: echo
  follow: rows
  open:
    style: quiz
    text: Can you run out of willpower?
  talk: 'Be honest: what did you say no to today?'
---
[scale: Chocolates | You ; item=chocolate-box ; mood=sad ; q=Not even one ; hit=can't have one]
You're in a lab with a box of chocolates. You can't have one.
[test: Just say no ; item=chocolate-box ; who=alone ; mood=sad ; timer=yes]
You stare at them. You really want one. You say no.
[test: Now the puzzle ; item=hard-puzzle ; who=alone ; mood=sad ; timer=no ; hit=when do you quit]
Next, a puzzle. It's hard. It's maddening. So when do you quit?
[date: 1998 | Baumeister's chocolate test ; item=chocolate-box ; hit=gave up sooner]
In 1998, a study tried this. People who said no to the chocolates gave up sooner.
[test: Willpower is a muscle? ; item=tired-arm ; who=crowd ; mood=neutral ; timer=no]
So willpower had to be like a muscle. Say no, and it gets tired. Feels true, right?
[crowd: 36 labs | 3531 people ; hit=3531 people]
But then came the retest. 36 labs. 3531 people. And one of the idea's own defenders in charge.
[reveal: It didn't show up ; item=chocolate-box]
The tired willpower? It didn't show up. Some scientists still disagree. But 36 labs couldn't make willpower run out. Be honest: what did you say no to today?
[follow: Another brain bug]
Subscribe for another brain bug tomorrow.
