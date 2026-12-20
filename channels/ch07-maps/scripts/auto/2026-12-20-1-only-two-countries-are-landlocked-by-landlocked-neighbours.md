---
channel: ch07-maps
title: Only Two Countries Are Landlocked by Landlocked Neighbours
design: film
format: F2
hook: H5
unique_insight: Only two countries on Earth, Liechtenstein and Uzbekistan, have no coast and no neighbour with one.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Doubly_landlocked_country
- https://en.wikipedia.org/wiki/Uzbekistan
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
description: Out of 44 landlocked countries, only two are doubly landlocked. We look at where they are, how the list changed in 1918 and 1991, and one catch about a sea.
tags:
- maps
- geography
- borders
- landlocked
- weird borders
auto: true
agents:
  date: '2026-12-20'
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
      clarity: 8
      brand_fit: 9
      policy: 10
      visuals: 8
  facts:
  - claim: 'There are 44 landlocked countries, and two of them are doubly landlocked: Liechtenstein and Uzbekistan.'
    source_url: https://en.wikipedia.org/wiki/Doubly_landlocked_country
    quote: there are 44 landlocked countries, two of them doubly landlocked due to being surrounded by other landlocked nations (Liechtenstein and Uzbekistan)
  - claim: Uzbekistan gained independence in 1991 and became the second doubly landlocked country.
    source_url: https://en.wikipedia.org/wiki/Doubly_landlocked_country
    quote: gained its independence with the dissolution of the latter in 1991 and became the second doubly landlocked country.
  - claim: Uzbekistan's doubly landlocked status depends on whether the Caspian Sea is considered a lake or a sea.
    source_url: https://en.wikipedia.org/wiki/Doubly_landlocked_country
    quote: However, Uzbekistan's doubly landlocked status depends on whether the Caspian Sea is considered a lake or a sea.
  - claim: Uzbekistan borders Turkmenistan and Afghanistan to the southwest, Tajikistan to the southeast and Kyrgyzstan to the northeast.
    source_url: https://en.wikipedia.org/wiki/Uzbekistan
    quote: north and northwest, Turkmenistan and Afghanistan to the southwest, Tajikistan to the southeast, and Kyrgyzstan to the northeast
  - claim: Uzbekistan is the only Central Asian state to border all the other four.
    source_url: https://en.wikipedia.org/wiki/Uzbekistan
    quote: Uzbekistan is one of the largest Central Asian states and the only Central Asian state to border all the other four.
  - claim: Austria-Hungary dissolved in 1918 and an independent, landlocked Austria was created.
    source_url: https://en.wikipedia.org/wiki/Doubly_landlocked_country
    quote: dissolution of Austria-Hungary in 1918 and creation of an independent, landlocked
  - claim: Liechtenstein was the sole doubly landlocked country until 1938.
    source_url: https://en.wikipedia.org/wiki/Doubly_landlocked_country
    quote: Liechtenstein became the sole doubly landlocked country until 1938.
---
[locate: Doubly landlocked | Uzbekistan ; lon=64.5 ; lat=41.4 ; span=10 ; focus=Uzbekistan,Kazakhstan,Kyrgyzstan,Tajikistan,Afghanistan,Turkmenistan]
Only two countries on Earth are doubly landlocked, surrounded only by landlocked neighbours. One of them is Uzbekistan.
[highlight: Every neighbour | Landlocked too ; focus=Uzbekistan,Kazakhstan,Kyrgyzstan,Tajikistan,Afghanistan,Turkmenistan]
Uzbekistan borders Kazakhstan, Kyrgyzstan, Tajikistan and Turkmenistan, all four other Central Asian states, plus Afghanistan. Every neighbour is landlocked too.
[locate: Liechtenstein | The other one ; lon=9.55 ; lat=47.14 ; span=0.35 ; focus=Liechtenstein,Austria]
The other one is Liechtenstein. After Austria-Hungary dissolved in 1918, a landlocked Austria appeared. Until 1938, Liechtenstein was the only one.
[locate: Uzbekistan | 1991 ; lon=64.5 ; lat=41.4 ; span=10 ; focus=Uzbekistan]
Then, in 1991, Uzbekistan became independent. The list finally had a second country.
[highlight: One catch | Lake or sea ; lon=57 ; lat=42 ; span=10 ; focus=Uzbekistan]
There is one catch. Uzbekistan's status depends on whether the Caspian Sea counts as a lake or a sea.
[reveal: 2 of 44 are landlocked twice over ; focus=Uzbekistan ; home=Uzbekistan]
So, 2 of 44 landlocked countries are landlocked twice over. Which odd corner of your country would you put on this map?
