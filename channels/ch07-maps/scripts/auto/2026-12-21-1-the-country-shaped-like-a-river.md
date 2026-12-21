---
channel: ch07-maps
title: The Country Shaped Like a River
design: film
format: F2
hook: H1
unique_insight: Gambia's borders mirror its river and were defined in 1889; the whole country is under 50 km wide, with Senegal on three sides.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/The_Gambia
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
description: A look at Gambia, a narrow country whose borders mirror its river, surrounded by Senegal on three sides, and the 1889 agreement that defined them.
tags:
- geography
- maps
- borders
- gambia
- senegal
- africa
- shorts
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
      clarity: 9
      brand_fit: 9
      policy: 10
      visuals: 8
  facts:
  - claim: The Gambia's borders mirror the meandering Gambia River.
    source_url: https://en.wikipedia.org/wiki/The_Gambia
    quote: The Gambia is a small and narrow country whose borders mirror the meandering Gambia River.
  - claim: The Gambia is less than 50 kilometres wide at its widest point.
    source_url: https://en.wikipedia.org/wiki/The_Gambia
    quote: The Gambia is less than 50 kilometres (31 miles) wide at its widest point
  - claim: The Gambia is the smallest country on the African mainland.
    source_url: https://en.wikipedia.org/wiki/The_Gambia
    quote: It is the smallest country on the African mainland.
  - claim: Senegal surrounds the Gambia on three sides, with 80 km of Atlantic coastline.
    source_url: https://en.wikipedia.org/wiki/The_Gambia
    quote: Senegal surrounds the Gambia on three sides, with 80 km (50 mi) of coastline on the Atlantic Ocean marking its western extremity.
  - claim: The present boundaries were defined in 1889 after a UK-France agreement.
    source_url: https://en.wikipedia.org/wiki/The_Gambia
    quote: The present boundaries were defined in 1889 after an agreement between the United Kingdom and France.
  - claim: The final borders took nearly 15 years after the Paris meetings to determine.
    source_url: https://en.wikipedia.org/wiki/The_Gambia
    quote: it took nearly 15 years after the Paris meetings to determine the final borders of the Gambia.
---
[locate: Gambia | The river country ; lon=-15.4 ; lat=13.5 ; focus=Gambia,Senegal]
This country looks like a river someone forgot to stop drawing. It is Gambia, and its borders mirror the meandering Gambia River.
[highlight: Senegal | Three sides ; focus=Senegal,Gambia]
Senegal surrounds it on three sides. Only the western edge touches the sea, with 80 km of Atlantic coastline.
[highlight: 1889 | United Kingdom and France ; focus=Gambia ; span=1.5]
The present boundaries were defined in 1889, after an agreement between the United Kingdom and France.
[highlight: The whole country | Less than 50 km wide ; focus=Gambia]
And the whole country is less than 50 km wide at its widest point.
[highlight: Final borders | Nearly 15 years ; focus=Gambia,Senegal]
Even then, it took nearly 15 years after the Paris meetings to determine the final borders.
[reveal: Smallest on the mainland ; focus=Gambia ; home=Senegal]
Gambia is the smallest country on the African mainland. Now tell us, which country near you has the strangest shape?
