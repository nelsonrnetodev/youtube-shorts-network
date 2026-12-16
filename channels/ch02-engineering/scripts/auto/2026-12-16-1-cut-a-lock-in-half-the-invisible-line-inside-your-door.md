---
channel: ch02-engineering
title: 'Cut a Lock in Half: The Invisible Line Inside Your Door'
design: film
format: F1
hook: H2
unique_insight: A key never forces a lock open; its only job is to lift every pin to one invisible line so the plug can turn.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Pin_tumbler_lock
assets:
- template/explainer
- icons/lucide-static
- font/IBM Plex Sans Condensed
- font/IBM Plex Mono
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: A three-layer cutaway of a pin tumbler lock, from a principle that may date to ancient Egypt to Linus Yale Jr.'s 1861 flat key, showing how the right key lines every pin up on the shear point.
tags:
- pin tumbler lock
- how a lock works
- shear line
- lock cutaway
- Linus Yale
- engineering
- how things work
- mechanism
auto: true
agents:
  date: '2026-12-16'
  models:
    researcher: openai (best value model, see openai.models)
    writer: openai (best value model, see openai.models)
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
      visuals: 9
  facts:
  - claim: A pin tumbler lock's plug typically has five or six vertical pin holes.
    source_url: https://en.wikipedia.org/wiki/Pin_tumbler_lock
    quote: A series of holes, typically five or six of them, are drilled vertically into the plug.
  - claim: With the correct key, the pins rise and align exactly at the shear point, letting the plug rotate.
    source_url: https://en.wikipedia.org/wiki/Pin_tumbler_lock
    quote: With a key properly cut and inserted into the groove on the end of the plug, the pins will rise causing them to align exactly at the shear point.
  - claim: Without a key, the pins straddle the shear point and block the plug from turning.
    source_url: https://en.wikipedia.org/wiki/Pin_tumbler_lock
    quote: When the key is not in the lock, the pins straddle the shear point, preventing the plug from rotating.
  - claim: The basic principle of the pin tumbler may date back to about 2000 BC in Egypt.
    source_url: https://en.wikipedia.org/wiki/Pin_tumbler_lock
    quote: Basic principles of the pin tumbler lock may date as far back as 2000 BC in Egypt
  - claim: In 1861 Linus Yale Jr. patented a smaller flat serrated key and pins of varying lengths, the design still used today.
    source_url: https://en.wikipedia.org/wiki/Pin_tumbler_lock
    quote: Later, in 1861, his son Linus Yale Jr. invented and patented a smaller flat key with serrated edges, as well as pins of varying lengths within the lock itself, the same design of the pin-tumbler lock in use today.
---
[cut: Key pins | One row of tiny pins ; state=idle ; obj=pin-tumbler-lock]
Cut a lock in half and you'll find a row of tiny pins deciding if your door opens. How does one key move them all?
[plate: 2000 BC | Idea traced to Egypt]
The pin tumbler idea may date to about 2000 BC, in Egypt.
[plate: 1861 | Yale patents the flat key]
In 1861, Linus Yale Jr. patented a flat serrated key and pins of varying lengths. That design is still in use.
[view: Plug | Layer one, the plug]
Layer one, the plug. The part your key turns is drilled with a row of pin holes, typically 5 or 6.
[steps: No key | Pins straddle | Plug blocked]
Layer two, the mechanism. With no key, the pins straddle the shear point. Plug blocked.
[view: Shear line | Layer three, the shear point]
Layer three, the clever trick. The right key's cuts push every pin up until they all align... exactly at the shear point.
[reveal: Line them up, then turn ; part=shear line]
Tiny pins, one invisible line. Line them up, then turn, and your door opens.
