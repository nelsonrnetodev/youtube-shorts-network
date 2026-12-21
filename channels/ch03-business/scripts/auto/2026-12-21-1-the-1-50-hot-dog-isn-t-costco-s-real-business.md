---
channel: ch03-business
title: The $1.50 Hot Dog Isn't Costco's Real Business
design: film
format: F2
hook: H4
unique_insight: The famous cheap hot dog is the bait, while membership fees supply most of the operating profit.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Costco
assets:
- template/film
- font/Playfair Display
- font/Inter
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: Costco's $1.50 hot dog combo gets the attention, but membership fees supplied most of its net operating income. A short look at the hidden model behind the warehouse.
tags:
- costco
- business model
- membership
- hot dog
- hidden business models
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
  - claim: Costco sells only to paying members.
    source_url: https://en.wikipedia.org/wiki/Costco
    quote: Costco is a membership-only warehouse where customers must purchase a membership to access the warehouse and make purchases.
  - claim: Membership fees were over 72% of net operating income in fiscal 2022 and 2023, and 65.5% in fiscal 2024.
    source_url: https://en.wikipedia.org/wiki/Costco
    quote: Revenue from membership fees accounts for the majority of the company's profits, accounting for over 72% of the company's net operating income in fiscal years 2022 and 2023, and 65.5% in fiscal year 2024.
  - claim: In September 2024 Costco raised Gold Star and Business fees from $60 to $65, affecting 52 million members.
    source_url: https://en.wikipedia.org/wiki/Costco
    quote: In September 2024, Costco raised its membership fees, increasing Gold Star and Business memberships from $60 to $65 and Executive memberships from $120 to $130, affecting 52 million members
  - claim: The CEO promised in July 2024 that the $1.50 hot dog combo price would not rise.
    source_url: https://en.wikipedia.org/wiki/Costco
    quote: In a July 2024 interview, CEO Ron Vachris reiterated Costco's commitment to the US$1.50 price point for the hot dog combo and promised that the price would not rise on his watch.
  - claim: In April 2013 Costco switched soda suppliers to keep the hot dog combo at $1.50.
    source_url: https://en.wikipedia.org/wiki/Costco
    quote: In April 2013, Pepsi replaced all Coca-Cola fountain drinks sold at US locations because Coke had raised its prices; this helped keep the hot dog combo with soda at its original US$1.50 price
---
[object: Hot dog combo | $1.50 ; obj=hotdog]
You think Costco makes its money on a hot dog and a soda. It doesn't. That combo costs $1.50.
[ledger: 2013 | Soda ; obj=bottle]
In April 2013, Costco switched its soda supplier, because Coke had raised its prices. The combo stayed at $1.50.
[ledger: 2024 | CEO ; obj=hotdog]
In July 2024, the CEO promised the price would not rise on his watch.
[object: Membership | Membership ; obj=memberscard]
So where is the profit? At the door. Costco is a membership-only warehouse. Customers must buy a membership just to shop.
[stack: 72% | net operating income ; vs=65.5% ; obj=memberscard]
Membership fees were over 72% of net operating income in fiscal 2022 and 2023. In fiscal 2024, 65.5%.
[ledger: 2024 | Fees ; obj=memberscard]
In September 2024, Costco raised its fees. Gold Star and Business went from $60 to $65, affecting 52 million members.
[span: 2013 | $1.50 | 2024 | Membership ; a=coin ; b=memberscard ; obj=hotdog ; gap=price held]
From 2013 to 2024, the price held at $1.50. The hot dog is the bait. The membership is the business.
