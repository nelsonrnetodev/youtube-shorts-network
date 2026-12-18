---
channel: ch01-space
title: You Just Landed on Venus. The Survival Record Is Two Hours
design: film
format: F2
hook: H2
unique_insight: Standing on Venus stacks hotter-than-Mercury heat, deep-ocean pressure and acid clouds, and the best machine we ever landed there lasted only two hours.
original: true
fiction: false
sources:
- https://science.nasa.gov/venus/venus-facts/
assets:
- template/explainer
- icons/lucide-static
- font/Space Grotesk
- font/Inter
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: 'A calm second-person walk across the surface of Venus: the heat, the crushing air, the acid clouds and a backward sunrise, ending with how long real Soviet landers survived.'
tags:
- Venus
- space
- astronomy
- planets
- Venera
- solar system
- hottest planet
- science shorts
auto: true
agents:
  date: '2026-12-16'
  models:
    researcher: claude-code subagent (haiku)
    writer: claude-code subagent (sonnet)
    reviewer: claude-code subagent (opus)
  review:
    verdict: pass
    scores:
      accuracy: 9
      originality: 7
      hook: 8
      clarity: 8
      brand_fit: 8
      policy: 9
      visuals: 8
  facts:
  - claim: Venus has surface temperatures of about 872 degrees Fahrenheit (467 Celsius), making it the hottest planet.
    source_url: https://science.nasa.gov/venus/venus-facts/
    quote: Venus is the hottest planet in our solar system, with surface temperatures about 872 degrees Fahrenheit (467 Celsius).
  - claim: Surface pressure on Venus is like being more than 3,000 feet (930 meters) underwater on Earth.
    source_url: https://science.nasa.gov/venus/venus-facts/
    quote: And atmospheric pressure at the surface squeezes with the same force as being more than 3,000 feet underwater on Earth (930 meters).
  - claim: Venus is hotter than Mercury, the innermost planet.
    source_url: https://science.nasa.gov/venus/venus-facts/
    quote: Venus is hotter even than the innermost planet, charbroiled Mercury.
  - claim: Venus' atmosphere is mostly carbon dioxide with dense clouds of sulfuric acid.
    source_url: https://science.nasa.gov/venus/venus-facts/
    quote: The atmosphere is mostly carbon dioxide — the same gas drives the greenhouse effect on both Venus and Earth — with dense clouds composed of sulfuric acid.
  - claim: Ten Soviet probes reached the surface of Venus; the longest survived two hours and the shortest 23 minutes.
    source_url: https://science.nasa.gov/venus/venus-facts/
    quote: Ten probes made it to the surface, and a few functioned briefly after landing. The longest survivor lasted two hours; the shortest, 23 minutes.
  - claim: On Venus the Sun would rise in the west and set in the east because Venus spins backward compared to Earth.
    source_url: https://science.nasa.gov/venus/venus-facts/
    quote: the Sun would rise in the west and set in the east, because Venus spins backward compared to Earth.
---
[body: Venus | You just landed ; type=venus]
You just landed on Venus. The longest-lived machine to land here before you lasted two hours.
[readout: 467 | degrees Celsius on the ground ; body=venus ; suffix=°C]
First, the heat. The ground sits at about 872 degrees Fahrenheit, or 467 Celsius.
[orbit: Sun | Venus | Hotter than Mercury]
Venus is the hottest planet in our solar system, hotter even than Mercury, the innermost planet.
[surface: Venus | Like 930 meters underwater ; temp=467°C ; pressure=930 m deep]
Next, the squeeze. The air presses on you like being more than 3,000 feet underwater on Earth. That is 930 meters down.
[body: Venus | Acid clouds overhead ; type=venus]
The air is mostly carbon dioxide. Overhead hang dense sulfuric acid clouds.
[body: Venus | Spins backward ; type=venus]
Stay long enough, and the Sun rises in the west and sets in the east. Venus spins backward compared to Earth.
[readout: 23 | minutes, the shortest stay ; body=craft ; suffix= min]
So, how long would you last? Ten Soviet probes landed here. The longest lasted two hours. The shortest, just 23 minutes.
[reveal: Two hours, at best ; body=venus]
Welcome to Venus. The survival record down here belongs to a machine. Two hours, at best.
