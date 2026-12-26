---
channel: ch02-engineering
title: 'No Fan, No Pump: How a Gas Burner Pulls In Its Own Air'
design: film
format: F1
hook: H1
unique_insight: 'A gas burner needs no fan: the pressure of the gas alone draws in the air it burns with.'
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Gas_stove
- https://en.wikipedia.org/wiki/Inspirator
- https://en.wikipedia.org/wiki/Venturi_effect
assets:
- template/film
- font/IBM Plex Sans Condensed
- font/IBM Plex Mono
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: 'A cutaway of a typical gas stove burner. The gas jet, the mixing tube and the flame ring, and how the pressure of the gas alone draws in the air. Source: Wikipedia.'
tags:
- gas stove
- burner
- inspirator
- venturi
- engineering
- cutaway
auto: true
agents:
  date: '2026-12-26'
  models:
    researcher: openai gpt-4.1-mini
    writer: openai gpt-4.1-mini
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
  - claim: An inspirator mixes fuel gas with air using only the pressure of the gas; it is the most simple and common mixing device for gas stoves and furnaces.
    source_url: https://en.wikipedia.org/wiki/Inspirator
    quote: Only the pressure of the fuel gas is used to draw in and mix the air. They are the most simple and common type of mixing device for gas stoves and furnaces.
  - claim: In an inspirator a gas pipe ends in an orifice, and the gas blows into a wider tube in front of it that usually narrows.
    source_url: https://en.wikipedia.org/wiki/Inspirator
    quote: The first is a fuel gas pipe with an orifice at the end where the gas comes out. Then in front of this there is another section of tubing with a larger diameter that the gas blows into. Usually (but not always) this second piece of tubing is tapered so that it starts getting narrower downstream from the orifice.
  - claim: Inspirators mix air and flammable gas in gas stoves and Bunsen burners.
    source_url: https://en.wikipedia.org/wiki/Venturi_effect
    quote: Inspirators mix air and flammable gas in grills , gas stoves and Bunsen burners
  - claim: Electric ignition stoves use sparks to light the burners; that is the clicking sound just before the burner lights.
    source_url: https://en.wikipedia.org/wiki/Gas_stove
    quote: Electric ignition stoves use electric sparks to ignite the surface burners. This is the "clicking sound" audible just before the burner actually lights. The sparks are initiated by turning the gas burner knob to a position typically labeled "LITE" or by pressing the 'ignition' button.
---
[view: Flame ring | no fan ; state=engaged ; obj=gas-stove-burner]
The flame on a gas stove needs air. But this burner has no fan, and no pump. The gas pulls in its own air.
[cut: Gas jet | the orifice ; state=idle ; obj=gas-stove-burner]
Start at the bottom, with the gas jet. The gas pipe ends in an orifice, a hole where the gas comes out.
[cut: Mixing tube | gas meets air ; state=idle ; obj=gas-stove-burner]
Right in front of it is a second, wider tube, usually narrowing as it goes. The gas blows into it, and this is where gas meets air.
[view: Mixing tube | the inspirator ; state=idle ; obj=gas-stove-burner]
Engineers call this the inspirator. Only the pressure of the gas draws the air in and mixes it.
[view: Flame ring | the clicking sound ; state=engaged ; obj=gas-stove-burner]
At the top, on many stoves, an electric spark lights the mix. That is the clicking sound, just before the flame.
[explode: Four parts]
So on paper, it all comes down to four parts. Flame ring, shell, mixing tube, gas jet.
[reveal: The gas brings the air ; part=mixing tube ; obj=gas-stove-burner]
Bunsen burners mix gas and air the same way. No fan. No pump. The gas brings the air.
