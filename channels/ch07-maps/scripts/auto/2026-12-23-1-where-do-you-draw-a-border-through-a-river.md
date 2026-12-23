---
channel: ch07-maps
title: Where Do You Draw a Border Through a River?
design: film
format: F2
hook: H1
unique_insight: 'India and Bangladesh share a 4,096 km border drawn in 1947: on rivers the midstream was chosen as the line, while the land parts only got their current shape in 2015, after an exchange of enclaves.'
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/India%E2%80%93Bangladesh_border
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
description: 'India and Bangladesh share a border 4,096 km long. For its river stretches, the midstream was chosen as the line. On land, it took an exchange of enclaves to reach the current shape in 2015. Source: Wikipedia, India-Bangladesh border. Map data: Natural Earth.'
tags:
- borders
- India
- Bangladesh
- maps
- geography
- Radcliffe Line
- enclaves
auto: true
agents:
  date: '2026-12-23'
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
      policy: 9
      visuals: 7
  facts:
  - claim: The India-Bangladesh border is 4,096 km long.
    source_url: https://en.wikipedia.org/wiki/India%E2%80%93Bangladesh_border
    quote: Length 4,096 km (2,545 mi)
  - claim: The border was established on 17 August 1947 following the Partition of British India.
    source_url: https://en.wikipedia.org/wiki/India%E2%80%93Bangladesh_border
    quote: Established 17 August 1947 Creation of the Radcliffe Line by Sir Cyril Radcliffe due to the Partition of British India
  - claim: The border shape was last changed on 7 May 2015 after an exchange of enclaves and simplification of land boundaries.
    source_url: https://en.wikipedia.org/wiki/India%E2%80%93Bangladesh_border
    quote: Current shape 7 May 2015 Exchange of enclaves , simplification of land boundaries
  - claim: A general principle was agreed that in all cases of river line boundaries the midstream would be regarded as the border.
    source_url: https://en.wikipedia.org/wiki/India%E2%80%93Bangladesh_border
    quote: It was decided that in all cases of river line boundaries the midstream would be regarded as the border.
---
[locate: Midstream | A river in the way ; lon=88.6 ; lat=24.35 ; span=3 ; focus=India,Bangladesh]
Where do you draw a border when there's a river in the way? Here, it was decided: midstream. Right down the middle of the water.
[highlight: One long border | 4,096 km ; focus=India,Bangladesh]
This is the border between India and Bangladesh. One long border: 4,096 km.
[seal: 1947]
It dates from 1947 and the Partition of British India. It's called the Radcliffe Line, after Sir Cyril Radcliffe, who created it.
[locate: Enclaves | On land ; lon=88.95 ; lat=26.3 ; span=2 ; focus=India,Bangladesh]
But a river can only draw part of a line. On land, the border left enclaves: pieces of one country sitting inside the other.
[swap: Enclaves | Exchanged | Simplified]
So the enclaves were exchanged, and the land boundaries were simplified.
[reveal: Current shape: 2015 ; focus=India,Bangladesh ; home=India]
That gave this border its current shape in 2015. So, does your country have a border that follows a river?
