---
channel: ch07-maps
title: This Island Changes Hands Every 6 Months
design: film
format: F2
hook: H1
unique_insight: One uninhabited river island is run by two countries in turns, set by the calendar.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Pheasant_Island
- https://en.wikipedia.org/wiki/Treaty_of_the_Pyrenees
assets:
- template/film
- code/d3-array
- code/d3-geo
- code/topojson-client
- data/natural-earth-countries-50m
- font/Archivo
- font/Inter Tight
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: An uninhabited island between France and Spain changes who is in charge every six months. Here is how the turns work.
tags:
- geography
- maps
- borders
- France
- Spain
- Pheasant Island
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
      originality: 7
      hook: 9
      clarity: 9
      brand_fit: 9
      policy: 10
      visuals: 7
  facts:
  - claim: Pheasant Island is an uninhabited river island in the Bidasoa river between France and Spain.
    source_url: https://en.wikipedia.org/wiki/Pheasant_Island
    quote: is an uninhabited river island located in the Bidasoa river, located between France and Spain
  - claim: Spain governs it from 1 February to 31 July and France from 1 August to 31 January.
    source_url: https://en.wikipedia.org/wiki/Pheasant_Island
    quote: Spain (1 February – 31 July) and of a French viceroy (1 August – 31 January)
  - claim: As of January 2018 the island was about 200 metres long and 40 metres wide.
    source_url: https://en.wikipedia.org/wiki/Pheasant_Island
    quote: As of January 2018[update], the island was approximately 200 metres (660 ft) long and 40 metres (130 ft) wide
  - claim: There are no pheasants on the island.
    source_url: https://en.wikipedia.org/wiki/Pheasant_Island
    quote: There are no pheasants on the island.
  - claim: The Treaty of the Pyrenees was signed on 7 November 1659 and ended the Franco-Spanish War.
    source_url: https://en.wikipedia.org/wiki/Treaty_of_the_Pyrenees
    quote: was signed on 7 November 1659 and ended the Franco–Spanish War
  - claim: The Treaty of the Pyrenees was negotiated and signed on Pheasant Island.
    source_url: https://en.wikipedia.org/wiki/Treaty_of_the_Pyrenees
    quote: Negotiations were conducted and the treaty was signed on Pheasant Island
  - claim: The administration alternates between the two nations every six months.
    source_url: https://en.wikipedia.org/wiki/Pheasant_Island
    quote: whose administration alternates between the two nations every six months.
---
[locate: Pheasant Island | every 6 months ; lon=-1.765 ; lat=43.343 ; focus=France,Spain ; span=7]
This island changes hands every 6 months. It is called Pheasant Island, and it sits between France and Spain.
[highlight: In charge | every 6 months ; focus=France,Spain]
Spain is in charge from 1 February to 31 July. Then France takes over, from 1 August to 31 January. Every 6 months, they swap again.
[locate: Bidasoa River | 40 metres wide ; lon=-1.765 ; lat=43.343 ; span=0.9]
It lies in the Bidasoa River, and nobody lives there. In 2018, it was about 200 metres long and 40 metres wide. And despite the name, it has no pheasants.
[highlight: Treaty of the Pyrenees | 1659 ; focus=France,Spain]
But France and Spain ended a war here. The Treaty of the Pyrenees was signed on this island in 1659, and its terms kept the island shared.
[reveal: Every 6 months ; focus=France,Spain]
So the island never moves, but the country in charge changes every 6 months.
