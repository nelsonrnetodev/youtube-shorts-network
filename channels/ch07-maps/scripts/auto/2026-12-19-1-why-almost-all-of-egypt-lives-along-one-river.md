---
channel: ch07-maps
title: Why Almost All of Egypt Lives Along One River
design: film
format: F4
hook: H4
unique_insight: Egypt's map is huge, but about 99% of its people use about 5.5% of the land, along the Nile, where the only arable land is.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Demographics_of_Egypt
- https://en.wikipedia.org/wiki/Egypt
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
description: Egypt is the world's 29th largest country, yet nearly everyone lives along one river. A quick map tour of why the Nile draws the population in.
tags:
- geography
- egypt
- nile
- maps
- population
- geography explains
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
      clarity: 9
      brand_fit: 9
      policy: 10
      visuals: 7
  facts:
  - claim: About 99% of Egyptians use about 5.5% of the land area.
    source_url: https://en.wikipedia.org/wiki/Egypt
    quote: population centres are concentrated along the narrow Nile Valley and Delta, meaning that about 99% of the population uses about 5.5% of the total land area.
  - claim: Egypt is the 29th largest country, about 1,001,450 square kilometres.
    source_url: https://en.wikipedia.org/wiki/Egypt
    quote: At 1,001,450 square kilometres (386,660 sq mi), it is the world's 29th largest country.
  - claim: The Nile provides about 90% of Egypt's water.
    source_url: https://en.wikipedia.org/wiki/Egypt
    quote: which provides approximately 90% of the country's total water resources, with an annual share of 55 billion cubic metres, unchanged since 1954.
  - claim: The Nile banks area where people live is about 40,000 square kilometres and holds the only arable land.
    source_url: https://en.wikipedia.org/wiki/Egypt
    quote: The great majority of its people live near the banks of the Nile River, an area of about 40,000 square kilometres (15,000 sq mi), where the only arable land is found.
  - claim: Nile regions average over 1,540 people per square kilometre versus 96 for the country overall.
    source_url: https://en.wikipedia.org/wiki/Demographics_of_Egypt
    quote: containing an average of over 1,540 people per km 2 , as compared to 96 persons per km 2  for the country as a whole.
---
[locate: Egypt | one river ; lon=31.2 ; lat=27 ; focus=Egypt]
Almost everyone in Egypt lives along one river. Here's why.
[highlight: Egypt | 29th largest ; focus=Egypt]
Egypt is the world's 29th largest country, about 1,001,450 square kilometres. That is a lot of map. Very little of it is where people live.
[locate: The Nile | 90% of water ; lon=32.5 ; lat=25.7 ; focus=Egypt]
The reason is the Nile. It provides about 90% of the country's water, and the land along its banks holds the only arable land.
[highlight: The Nile banks | 40,000 km2 ; focus=Egypt]
The great majority of Egyptians live near those banks, on about 40,000 square kilometres. A sliver of the map.
[locate: Nile and Delta | 1,540 per km2 ; lon=31.2 ; lat=30 ; focus=Egypt]
Along the Nile and the Delta, the average tops 1,540 people per square kilometre. For the country as a whole, it is just 96.
[reveal: 99% of people, 5.5% of the land ; focus=Egypt ; home=Egypt]
So the river is where the country lives. About 99% of Egyptians use about 5.5% of the land. What does your own country's map hide?
