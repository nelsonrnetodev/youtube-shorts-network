---
channel: ch04-futuretech
title: DNA Can Store Your Data. Writing It Is the Hard Part
design: film
format: F1
hook: H5
unique_insight: The dense part of DNA storage is real, but writing and reading it is the barrier.
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/DNA_digital_data_storage
- https://www.microsoft.com/en-us/research/project/dna-storage/
assets:
- template/film
- font/Sora
- font/Orbitron
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: How data goes into synthetic DNA and back out, and why cost and speed still hold it back.
tags:
- DNA data storage
- future tech
- computing
- data storage
- synthetic DNA
auto: true
agents:
  date: '2026-12-24'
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
      visuals: 7
  facts:
  - claim: DNA is extremely dense (up to about 1 exabyte per cubic millimeter) and durable (half-life of over 500 years).
    source_url: https://www.microsoft.com/en-us/research/project/dna-storage/
    quote: it is extremely dense (up to about 1 exabyte per cubic millimeter) and durable (half-life of over 500 years)
  - claim: DNA data storage encodes and decodes binary data to and from synthesized strands of DNA.
    source_url: https://en.wikipedia.org/wiki/DNA_digital_data_storage
    quote: DNA digital data storage is the process of encoding and decoding binary data to and from synthesized strands of DNA.
  - claim: The work uses advances in synthesizing, manipulating and sequencing DNA to develop archival storage.
    source_url: https://www.microsoft.com/en-us/research/project/dna-storage/
    quote: by leveraging biotechnology advances in synthesizing, manipulating and sequencing DNA to develop archival storage
  - claim: One DNA storage method cost $7000 to synthesize 2 megabytes of data and $2000 to read it.
    source_url: https://en.wikipedia.org/wiki/DNA_digital_data_storage
    quote: The method was not ready for large-scale use, as it costs $7000 to synthesize 2 megabytes of data and another $2000 to read it.
  - claim: The DNA Fountain method was published in March 2017.
    source_url: https://en.wikipedia.org/wiki/DNA_digital_data_storage
    quote: In March 2017, Yaniv Erlich and Dina Zielinski of Columbia University and the New York Genome Center published a method known as DNA Fountain
  - claim: In March 2019 the University of Washington and Microsoft team announced a fully automated system to encode and decode data in DNA.
    source_url: https://en.wikipedia.org/wiki/DNA_digital_data_storage
    quote: In March 2019, the same team announced they have demonstrated a fully automated system to encode and decode data in DNA.
  - claim: Practical use is severely limited by high cost and very slow read and write times.
    source_url: https://en.wikipedia.org/wiki/DNA_digital_data_storage
    quote: its practical use is currently severely limited because of its high cost and very slow read and write times.
---
[device: DNA | up to about 1 exabyte ; obj=dna]
One cubic millimeter of DNA could hold up to about 1 exabyte of data, according to Microsoft Research. And it lasts: its half-life is over 500 years.
[device: Binary data | encoded into DNA ; obj=chip]
Here is the trick. Your binary data gets encoded into DNA, as synthetic strands.
[device: Sequencing | decoded to data ; obj=screen]
To read it back, the DNA is sequenced, then decoded to data again.
[bars: 7000 | write 2 megabytes | 2000 | read it ; unit=dollars]
Now comes the bill. With a method published in 2017, it cost $7000 to write 2 megabytes, and another $2000 to read it.
[date: 2019 | fully automated ; from=2017]
In 2019, Microsoft and the University of Washington announced a fully automated system to encode and decode data in DNA.
[meter: Lab ; stages=Idea,Lab,Pilot,Scale,Everyday]
But high cost and very slow reading and writing still severely limit practical use. So our verdict on the Readiness Meter: Lab. Huge capacity, but hard to fill.
