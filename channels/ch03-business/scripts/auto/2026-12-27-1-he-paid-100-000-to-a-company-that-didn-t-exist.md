---
channel: ch03-business
title: He Paid $100,000 to a Company That Didn't Exist
design: film
format: F3
hook: H5
unique_insight: 'The money came first: the check gave the founders a reason to make the company real.'
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Andy_Bechtolsheim
- https://en.wikipedia.org/wiki/Google
- https://en.wikipedia.org/wiki/History_of_Google
- https://en.wikipedia.org/wiki/Susan_Wojcicki
assets:
- template/film
- font/Playfair Display
- font/Inter
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: 'A brief meeting, a quick demo, and a check with nobody to cash it. Put yourself in the investor''s chair and guess the company before the end.


  Would you have written that check?'
tags:
- business story
- startup
- investing
- company history
- founders
auto: true
agents:
  date: '2026-12-27'
  models:
    researcher: openai gpt-4.1-mini
    writer: openai gpt-4.1-mini
    reviewer: claude-code (opus)
  review:
    verdict: pass
    scores:
      accuracy: 9
      originality: 8
      hook: 9
      clarity: 9
      brand_fit: 9
      policy: 10
      visuals: 8
      retention: 9
  facts:
  - claim: The first funding was given to a corporation that did not yet exist.
    source_url: https://en.wikipedia.org/wiki/History_of_Google
    quote: given to a corporation which did not yet exist
  - claim: The first $100,000 came from Andy Bechtolsheim in August 1998.
    source_url: https://en.wikipedia.org/wiki/Google
    quote: Google was initially funded by an August 1998 investment of $100,000 from Andy Bechtolsheim
  - claim: The investment pushed the founders to incorporate the company so they could use the money.
    source_url: https://en.wikipedia.org/wiki/Google
    quote: This initial investment served as a motivation to incorporate the company to be able to use the funds.
  - claim: The investors agreed after a brief meeting with a demo of the website.
    source_url: https://en.wikipedia.org/wiki/Google
    quote: After a brief meeting which included a demo of the website
  - claim: The founders used a friend's garage as their office for $1,700 a month.
    source_url: https://en.wikipedia.org/wiki/Susan_Wojcicki
    quote: garage as their office for $1,700 a month
  - claim: By the time Google went public, that investment was worth at least $1 billion.
    source_url: https://en.wikipedia.org/wiki/Andy_Bechtolsheim
    quote: this investment was worth at least $1 billion
  - claim: Google held its initial public offering in 2004.
    source_url: https://en.wikipedia.org/wiki/History_of_Google
    quote: making its initial public offering in 2004
  - claim: The garage belonged to their friend Susan Wojcicki.
    source_url: https://en.wikipedia.org/wiki/Google
    quote: garage as their office when the search engine was set up in 1998
  - claim: The founders formally incorporated the company on September 4, 1998.
    source_url: https://en.wikipedia.org/wiki/History_of_Google
    quote: on September 4, 1998
shape: you-are-there
question: Which company was the check for?
answer: Google
talk: Would you have written that check?
look:
  n: 4
  palette: slate
  captions: loud
  cuts: lens
  frame: lean
  turn: 2
  payoff: slam
  follow: card
  open:
    style: number
    text: $100,000. To which company?
  talk: Would you have written that check?
---
[ledger: 1998 | to which company? ; obj=check ; hit=doesn't exist]
It's 1998. You just wrote a check for $100,000. The company doesn't exist.
[object: The demo | a quick demo ; obj=search-computer]
Two men showed you a website. A brief meeting, a quick demo, and you were in.
[object: The check | no company yet ; obj=check ; hit=no company]
Deal done, right? But they can't use it. There's no company to take your money.
[ledger: 1998 | make it real ; obj=company-papers ; hit=start one]
If they want your money, they have to start one. In September 1998, they do.
[object: The office | $1,700 a month ; obj=garage ; hit=a friend's garage]
And the office of your new investment? A friend's garage, for $1,700 a month.
[ledger: 2004 | worth how much? ; obj=coin-heap ; hit=At least $1 billion]
In 2004, that company goes public. Your check is now worth how much? At least $1 billion.
[span: 1998 | no company | 2004 | on the stock market ; a=check ; b=name-bar ; obj=garage]
Google. That's who you paid before it existed. Would you have written that check?
[follow: One decision a day]
Subscribe for one business decision every day.
