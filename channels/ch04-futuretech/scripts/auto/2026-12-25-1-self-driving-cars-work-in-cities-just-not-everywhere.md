---
channel: ch04-futuretech
title: Self-Driving Cars Work in Cities. Just Not Everywhere
design: film
format: F1
hook: H1
unique_insight: A self-driving car is only self-driving inside the limits it was designed for; the boundary matters as much as the car.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Autonomous_car
- https://en.wikipedia.org/wiki/Operational_design_domain
- https://en.wikipedia.org/wiki/Self-driving_car
assets:
- template/film
- font/Sora
- font/Orbitron
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: 'Robotaxis can drive themselves on city streets, but only inside set limits. A look at the operational design domain, the boundary behind every self-driving car, and where the technology lands on our Readiness Meter. Source: Wikipedia.'
tags:
- self-driving cars
- autonomous cars
- robotaxi
- level 4 automation
- driverless cars
auto: true
agents:
  date: '2026-12-25'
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
      brand_fit: 8
      policy: 10
      visuals: 7
  facts:
  - claim: Waymo picked city streets in Phoenix and San Francisco for its Level 4 robotaxi service; until January 2026 Mercedes-Benz offered Level 3 in highway traffic jams at up to 40 miles per hour
    source_url: https://en.wikipedia.org/wiki/Autonomous_car
    quote: Waymo picked specific ODDs (city streets in Phoenix and San Francisco) for their Level 4 robotaxi service. Up until January 2026, Mercedes Benz offered Level 3 service in highway traffic jams at speeds up to 40 miles per hour (64 km/h).
  - claim: Current autonomous systems are designed to recognize operational design domains and adjust behavior accordingly
    source_url: https://en.wikipedia.org/wiki/Autonomous_car
    quote: Some systems recognize the ODD and modify their behavior accordingly. For example, an autonomous car might recognize that traffic is heavy and disable its automated lane change feature.
  - claim: In 2020 Waymo was the first to offer rides in driverless taxis in limited geographic areas; as of late 2025 no system had achieved full autonomy in all domains
    source_url: https://en.wikipedia.org/wiki/Self-driving_car
    quote: In 2020, Waymo was the first to offer rides in driverless taxis in the operational design domain (ODD) of limited geographic areas, but as of late 2025 [ update ] , no system has achieved full autonomy in all domains
  - claim: In January 2026 Mercedes removed its automated driving feature from its cars in favor of an upcoming Level 2 capability
    source_url: https://en.wikipedia.org/wiki/Self-driving_car
    quote: In January 2026, Mercedes removed the feature from its cars in favor of an upcoming Level 2 capability.
  - claim: In 2024 companies such as Waymo offered robotaxi services in parts of the US without safety drivers
    source_url: https://en.wikipedia.org/wiki/Self-driving_car
    quote: In 2024, companies such as Waymo began offering robotaxi services in parts of the US with fully autonomous vehicles without safety drivers.
  - claim: An operational design domain is the set of conditions, including geography and time of day, an automated system operates in
    source_url: https://en.wikipedia.org/wiki/Operational_design_domain
    quote: The context is defined by a set of conditions, including environmental, geographical, time of day, and other conditions.
---
[device: Robotaxi | no safety driver ; obj=car]
This robotaxi can drive itself through a city, with no safety driver. But only on the right part of the map.
[device: Design domain | place and time of day ; obj=sphere]
Engineers call that limit the operational design domain: the set of conditions a system works in, like the place and time of day.
[date: 2020 | first driverless taxi rides ; from=2015]
In 2020, Waymo was the first to offer driverless taxi rides, in limited areas. For its robotaxis, it picked city streets in Phoenix and San Francisco.
[device: Traffic jams | up to 40 miles per hour ; obj=car]
Mercedes-Benz picked highway traffic jams, at up to 40 miles per hour. In January 2026, it removed that feature from its cars.
[device: Heavy traffic | lane changes off ; obj=chip]
Some systems even recognize their own limits. In heavy traffic, a car might turn its automatic lane changes off.
[quote: no system has achieved full autonomy in all domains | Wikipedia, late 2025]
And everywhere, in every condition? As of late 2025, no system has achieved full autonomy in all domains.
[meter: Pilot ; stages=Idea,Lab,Pilot,Scale,Everyday]
So our verdict on the Readiness Meter: Pilot. The car can drive itself. Just not everywhere.
