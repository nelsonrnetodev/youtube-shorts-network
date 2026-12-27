---
channel: ch08-words
title: Which Everyday Word Began as Damage at Sea?
design: film
format: F1
hook: H2
unique_insight: The word for the middle of a set of numbers began as the bill for cargo thrown off a ship, split between everyone with goods on board.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Average
- https://en.wikipedia.org/wiki/General_average
assets:
- template/film
- font/Fraunces
- font/DM Mono
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: 'A storm, a stranger''s cargo and a bill with your name on it. The word it left behind is one you use all the time. Guess it before the last letter drops in.


  Be honest: would you have paid for his cargo?'
tags:
- etymology
- word origins
- guess the word
- english words
- language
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
      originality: 9
      hook: 9
      clarity: 8
      brand_fit: 9
      policy: 10
      visuals: 8
      retention: 8
  facts:
  - claim: Medieval Genoa Latin avaria meant damage, loss and unusual expenses on a merchant sea voyage.
    source_url: https://en.wikipedia.org/wiki/Average
    quote: damage, loss and non-normal expenses arising in connection with a merchant sea voyage
  - claim: 15th-century French avarie begot English averay (1491) and average (1502) with the same meaning.
    source_url: https://en.wikipedia.org/wiki/Average
    quote: 15th-century French avarie had the same meaning, and it begot English "averay" (1491) and English "average" (1502) with the same meaning.
  - claim: If goods had to be thrown overboard in a bad storm, all merchants with goods on the ship bore the loss proportionately, not only the owner of the lost goods.
    source_url: https://en.wikipedia.org/wiki/Average
    quote: if the ship met a bad storm and some of the goods had to be thrown overboard to make the ship lighter and safer, then all merchants whose goods were on the ship were to suffer proportionately
  - claim: The calculations of general average gave rise to average meaning arithmetic mean.
    source_url: https://en.wikipedia.org/wiki/Average
    quote: The type of calculations used in adjusting general average gave rise to the use of "average" to mean "arithmetic mean".
  - claim: General average is the maritime principle that everyone in a sea venture shares a loss made to save the whole, in proportion.
    source_url: https://en.wikipedia.org/wiki/General_average
    quote: proportionately share any losses resulting from a voluntary sacrifice of part of the ship or cargo to save the whole in an emergency
  - claim: Average comes from French avarie; it first referred to damages and developed into the sense of arithmetic mean through this principle.
    source_url: https://en.wikipedia.org/wiki/General_average
    quote: originally referred to incurred damages, but the meaning of the word developed into the additional modern senses of equitable distribution and arithmetic mean due to the principle
shape: quiz
question: Which word you use every day began as the name for damage at sea?
answer: average
talk: 'Be honest: would you have paid for his cargo?'
look:
  n: 9
  palette: butter
  captions: own
  cuts: fold
  frame: straight
  turn: 0
  payoff: echo
  follow: takeover
  open:
    style: tape
    text: His cargo sank. You pay
  talk: 'Be honest: would you have paid for his cargo?'
---
[scene: a bad storm ; draw=cargo-overboard ; hit=Not yours]
In a storm, the crew throws a stranger's cargo overboard. Not yours.
[scene: still dry ; draw=salt-sack]
Your goods are still dry. So it's his problem, right?
[scene: your share ; draw=contract ; hit=You pay too]
Wrong. Everyone with goods on that ship takes a share. You pay too.
[scene: open your purse ; draw=coin-purse]
Unfair? His loss made the ship safer. Open your purse.
[word: avarie | in French ; hit=Damage at sea]
But it had a name. Damage at sea. In French, it looked like this.
[morph: avarie | averay ; lang=French,English]
Then English reshaped it. You still say this word all the time. Guess.
[scene: one last clue ; draw=book]
One last clue. The math behind those shares gave it the meaning you learned in school.
[reveal: average ; word=averay]
The word is average. Your average grade is named after a loss at sea. Be honest: would you have paid for his cargo?
[follow: One word a day]
Subscribe for one strange word every day.
