---
channel: ch07-maps
title: France's Longest Border Is Not the One You Think
design: film
format: F1
hook: H1
unique_insight: France's longest land border is on another continent, not anywhere in Europe.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Brazil%E2%80%93France_border
- https://en.wikipedia.org/wiki/French_Guiana
- https://en.wikipedia.org/wiki/Geography_of_Spain
- https://en.wikipedia.org/wiki/Oyapock_River_Bridge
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
description: 'Most people hunt for France''s longest border on a map of Europe. The answer is across an ocean, with just one bridge over it. Be honest: which country did you point at?


  Be honest: did you point at Spain?'
tags:
- france
- geography
- maps
- borders
- french guiana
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
      visuals: 8
      retention: 9
  facts:
  - claim: The French Guiana-Brazil border is the longest land border France shares with another country, although it is not in metropolitan France.
    source_url: https://en.wikipedia.org/wiki/Brazil%E2%80%93France_border
    quote: in length, it is the longest border France shares with another country, despite not being located in metropolitan France.
  - claim: The second longest is the border with Spain.
    source_url: https://en.wikipedia.org/wiki/Brazil%E2%80%93France_border
    quote: The second longest is the one with Spain
  - claim: The border between French Guiana and Brazil is 730 kilometres long.
    source_url: https://en.wikipedia.org/wiki/Brazil%E2%80%93France_border
    quote: At 730 kilometres (450 mi) in length
  - claim: French Guiana is part of France and forms part of the European Union.
    source_url: https://en.wikipedia.org/wiki/French_Guiana
    quote: French Guiana, as part of France, forms part of the European Union
  - claim: The Oyapock bridge was completed in August 2011 but stayed closed to traffic for years because of delays with Brazilian checkpoint facilities.
    source_url: https://en.wikipedia.org/wiki/Oyapock_River_Bridge
    quote: Its construction was completed in August 2011. However, due to delays in the construction of Brazilian checkpoint facilities, the bridge was not open to traffic for many years.
  - claim: The bridge was inaugurated on 18 March 2017.
    source_url: https://en.wikipedia.org/wiki/Oyapock_River_Bridge
    quote: The inauguration ceremony of the bridge finally took place on 18 March 2017.
  - claim: The France-Spain border is 623 km long.
    source_url: https://en.wikipedia.org/wiki/Geography_of_Spain
    quote: 'France : 623 km (387 mi)'
  - claim: The Oyapock River Bridge is the only bridge crossing the France-Brazil border.
    source_url: https://en.wikipedia.org/wiki/Brazil%E2%80%93France_border
    quote: the only bridge crossing the border, which connects the towns
shape: quiz
question: Which country shares France's longest land border?
answer: Brazil
talk: 'Be honest: did you point at Spain?'
look:
  n: 8
  palette: mint
  captions: tag
  cuts: print
  frame: close
  turn: 1
  payoff: window
  follow: card
  open:
    style: quiz
    text: Who has France's longest border?
  talk: 'Be honest: did you point at Spain?'
---
[highlight: Pick one | France's neighbours ; focus=France,Spain,Italy,Switzerland,Germany,Belgium]
Quick: point at one of France's neighbours. Go for the longest border.
[highlight: Second place | 623 km ; focus=France,Spain ; line=France,Spain]
Did you say Spain? Good guess. That border runs 623 kilometres. And it only comes second.
[locate: French Guiana | South America ; lon=-53.1 ; lat=4.0 ; span=8 ; focus=France ; hit=France too]
But France doesn't stop there. Cross the ocean, to South America. This is French Guiana. It's France too.
[border: One bridge ; scene=road ; a=France ; b=? ; hit=just one bridge]
So who is on the other side? There's just one bridge across. Finished in 2011. Opened in 2017.
[locate: The border | 730 km ; lon=-52.8 ; lat=2.6 ; span=3 ; focus=France,Brazil ; line=France,Brazil ; hit=Brazil]
It's Brazil. And this border runs 730 kilometres. That's first place.
[reveal: South America ; focus=France,Brazil ; home=France ; lon=-52.8 ; lat=2.6]
So France's longest border isn't in Europe at all. Be honest: did you point at Spain?
[follow: A new map every day]
Subscribe for a new map every day.
