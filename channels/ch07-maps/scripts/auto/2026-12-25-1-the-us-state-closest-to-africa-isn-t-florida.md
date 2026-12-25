---
channel: ch07-maps
title: The US State Closest to Africa Isn't Florida
design: film
format: F1
hook: H4
unique_insight: The US state closest to Africa is Maine, at a lighthouse on the easternmost land of the 48 contiguous states, not Florida
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Maine
- https://en.wikipedia.org/wiki/Quoddy_Head_State_Park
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
description: 'Which US state comes closest to Africa? Not Florida. The answer is Maine, at Quoddy Head Lighthouse, and a great circle shows the path. Source: Wikipedia (Maine, Quoddy Head State Park, Great circle).'
tags:
- geography
- maps
- Maine
- Africa
- great circle
auto: true
agents:
  date: '2026-12-25'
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
      policy: 10
      visuals: 8
  facts:
  - claim: Quoddy Head Lighthouse in Maine is the closest place in the United States to Africa and Europe.
    source_url: https://en.wikipedia.org/wiki/Maine
    quote: Its Quoddy Head Lighthouse is also the closest place in the United States to Africa and Europe.
  - claim: Quoddy Head State Park is the closest geographic point in the United States to Africa.
    source_url: https://en.wikipedia.org/wiki/Quoddy_Head_State_Park
    quote: Quoddy Head State Park is also the closest geographic point in the United States to the African continent.
  - claim: West Quoddy Head is the easternmost point of land in the 48 contiguous states.
    source_url: https://en.wikipedia.org/wiki/Maine
    quote: West Quoddy Head in Lubec is the easternmost point of land in the 48 contiguous states.
---
[locate: Florida | closest to Africa? ; lon=-80.2 ; lat=25.8 ; focus=United States of America ; span=7]
Which US state is closest to Africa? Florida is a natural guess. It's also the wrong one.
[locate: Quoddy Head | Maine ; lon=-66.95 ; lat=44.81 ; focus=United States of America ; span=7]
Go north. A long way north, to Maine, and a lighthouse at Quoddy Head. No other state comes closer to Africa.
[locate: Easternmost | 48 states ; lon=-66.95 ; lat=44.81 ; focus=United States of America ; span=40]
See how far east it sits. West Quoddy Head is the easternmost point of land in the 48 contiguous states.
[route: Maine to Africa | great circle ; from=-66.95,44.81 ; to=-9.27,32.54 ; focus=United States of America,Morocco]
Now draw the trip from Maine to Africa. On a globe, the shortest path between two points follows a great circle. Put that same path on a flat Mercator map, and it becomes a curve.
[reveal: Maine, not Florida ; lon=-66.95 ; lat=44.81 ; focus=United States of America,Morocco]
So the American state on Africa's doorstep isn't Florida. It's Maine, at the foot of a lighthouse.
