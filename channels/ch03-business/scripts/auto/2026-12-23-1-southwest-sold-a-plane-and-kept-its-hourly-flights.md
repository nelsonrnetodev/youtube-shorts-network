---
channel: ch03-business
title: Southwest Sold a Plane and Kept Its Hourly Flights
design: film
format: F1
hook: H3
unique_insight: Giving up one of four planes pushed Southwest into the fast turnaround it became known for.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/History_of_Southwest_Airlines
- https://en.wikipedia.org/wiki/Lamar_Muse
assets:
- template/film
- font/Playfair Display
- font/Inter
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: 'In 1972, a money-losing Southwest Airlines sold one of its four planes and kept flying Dallas to Houston every hour. The answer was a 10-minute turnaround. Source: Wikipedia, History of Southwest Airlines and Lamar Muse.'
tags:
- business history
- Southwest Airlines
- case study
- airlines
- decisions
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
      accuracy: 8
      originality: 8
      hook: 8
      clarity: 8
      brand_fit: 9
      policy: 10
      visuals: 7
  facts:
  - claim: Southwest lost $3.8 million in 1971
    source_url: https://en.wikipedia.org/wiki/History_of_Southwest_Airlines
    quote: In 1971, Southwest lost $3.8 million.
  - claim: It lost $1.6 million in 1972
    source_url: https://en.wikipedia.org/wiki/History_of_Southwest_Airlines
    quote: In 1972 it lost $1.6 million.
  - claim: In October 1971 Southwest took a fourth 737 for hourly Dallas to Houston service, adding to the financial burden
    source_url: https://en.wikipedia.org/wiki/History_of_Southwest_Airlines
    quote: In October 1971 it took delivery of the fourth white tail 737 in order to offer hourly service on the Dallas to Houston route, increasing the financial burden further.
  - claim: The fourth 737 was offloaded in May 1972 at a small gain, the origin of the ten-minute turnaround
    source_url: https://en.wikipedia.org/wiki/History_of_Southwest_Airlines
    quote: Offloading the fourth 737 in May 1972, making a small gain on sale. This was the origin of Southwest's ten-minute aircraft turnarounds.
  - claim: Turnarounds were set at 25 minutes; hourly service with three aircraft required 10
    source_url: https://en.wikipedia.org/wiki/History_of_Southwest_Airlines
    quote: Southwest originally allocated 25 minutes to turnaround aircraft at airports, per PSA's recommendation. To continue to offer hourly service on Dallas to Houston with three aircraft required 10 minute turnarounds.
  - claim: Operations staff met the challenge, raising aircraft use and reducing costs
    source_url: https://en.wikipedia.org/wiki/History_of_Southwest_Airlines
    quote: Southwest's operations personnel met this challenge, substantially increasing aircraft utilization, materially reducing costs.
  - claim: Southwest made a $175,000 profit in 1973
    source_url: https://en.wikipedia.org/wiki/History_of_Southwest_Airlines
    quote: In 1973, it made a profit of $175,000.
  - claim: Profit came in 1973 after 10-minute turns, low fares and the move to Houston Hobby
    source_url: https://en.wikipedia.org/wiki/Lamar_Muse
    quote: Profitability came only in 1973, after inventing 10-minute aircraft turnarounds (thereby increasing aircraft use), discovering the power of low fares to stimulate discretionary travel and moving the airline's Houston base to Houston Hobby airport
  - claim: With 20-minute turns the airline would need two more aircraft
    source_url: https://en.wikipedia.org/wiki/History_of_Southwest_Airlines
    quote: Southwest's turnarounds were to increase from 10 to 20 minutes, the airline would require another two aircraft to fly its schedule.
---
[ledger: 1972 | Southwest sold 1 plane ; obj=jetliner]
In 1972, a money-losing Southwest Airlines sold 1 plane and kept its hourly flights.
[stack: 3.8 | million lost ; vs=1.6 ; unit=$ ; obj=jetliner]
It had lost $3.8 million in 1971. In 1972, it lost $1.6 million.
[ledger: 1971 | a 4th 737 ; obj=jetliner]
In October 1971, it had added a 4th 737 to fly Dallas to Houston every hour. That made the money problem worse.
[object: Cash | a small gain ; obj=coin]
So in May 1972, the 4th 737 became cash, sold at a small gain.
[stack: 25 | minutes to turn ; vs=10 ; obj=jetliner]
The catch: turning a plane around was allotted 25 minutes. Hourly service with 3 planes required 10 minutes.
[object: Dallas to Houston | every hour ; obj=jetliner]
The operations team managed it. With 3 planes, Dallas to Houston stayed every hour. Those planes worked much harder, and costs fell.
[ledger: 1973 | $175,000 profit ; obj=coin]
In 1973, with low fares and a move to Houston's Hobby airport also helping, Southwest made a $175,000 profit.
[span: 1972 | plane sold | 1978 | 2 more planes ; obj=jetliner ; a=coin ; b=jetliner]
The plane was sold in 1972. In its 1978 annual report, Southwest said that going from 10 to 20-minute turns would require 2 more planes. Those 10 minutes were worth 2 planes.
