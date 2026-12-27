---
channel: ch04-futuretech
title: Scientists Rebuilt a Movie From Brain Cells. Whose Brain?
design: film
format: F3
hook: H4
unique_insight: 'The movie was not a thought: it was what 177 cells responded to, and that was enough to rebuild a scene, and the viewer could not even talk.'
original: true
fiction: false
sources:
- https://en.wikipedia.org/wiki/Brain%E2%80%93computer_interface
assets:
- template/film
- font/Sora
- font/Orbitron
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: 'You are standing in a lab in 1999. The movie on the screen was rebuilt from brain cells, and you want to know who was watching. Then it was our turn. Your phone or your eyes: which would you let a stranger watch?'
tags:
- brain computer interface
- neuroscience
- neural decoding
- brain cells
- future tech
auto: true
agents:
  date: '2026-12-27'
  models:
    researcher: openai gpt-4.1-mini
    writer: openai gpt-4.1-mini
    reviewer: claude-code (opus)
  review:
    verdict: pass
    scores:
      accuracy: 9
      originality: 9
      hook: 9
      clarity: 9
      brand_fit: 8
      policy: 9
      visuals: 8
      retention: 9
  facts:
  - claim: In 1999 a team at the University of California, Berkeley decoded neuronal firings to reproduce images from cats.
    source_url: https://en.wikipedia.org/wiki/Brain%E2%80%93computer_interface
    quote: In 1999, Yang Dan et al. at University of California, Berkeley decoded neuronal firings to reproduce images from cats.
  - claim: Researchers targeted 177 brain cells in an area of the thalamus that decodes signals from the retina.
    source_url: https://en.wikipedia.org/wiki/Brain%E2%80%93computer_interface
    quote: Researchers targeted 177 brain cells in the thalamus lateral geniculate nucleus area, which decodes signals from the retina.
  - claim: The firings were recorded during eight short movies, and mathematical filters turned them back into recognizable scenes and moving objects.
    source_url: https://en.wikipedia.org/wiki/Brain%E2%80%93computer_interface
    quote: Neuron firings were recorded from watching eight short movies. Using mathematical filters, the researchers decoded the signals to reconstruct recognizable scenes and moving objects.
  - claim: The team used an array of electrodes embedded in the thalamus.
    source_url: https://en.wikipedia.org/wiki/Brain%E2%80%93computer_interface
    quote: The team used an array of electrodes embedded in the thalamus (which integrates the brain's sensory input).
  - claim: A 2011 study reconstructed videos watched by its subjects from fMRI brain scans.
    source_url: https://en.wikipedia.org/wiki/Brain%E2%80%93computer_interface
    quote: A 2011 study reported second-by-second reconstruction of videos watched by the study's subjects, from fMRI data.
  - claim: The result was a mash-up image that resembled the video the person had watched.
    source_url: https://en.wikipedia.org/wiki/Brain%E2%80%93computer_interface
    quote: These 100 one-second video extracts were then combined into a mash-up image that resembled the video.
shape: you-are-there
question: Whose brain did the movie come out of?
answer: a cat
talk: 'Your phone or your eyes: which would you let a stranger watch?'
look:
  n: 5
  palette: base
  captions: tag
  cuts: whip
  frame: close
  turn: 0
  payoff: tape
  follow: takeover
  open:
    style: echo
    text: This movie came out of a brain
  talk: 'Your phone or your eyes: which would you let a stranger watch?'
---
[date: 1999 | a movie out of a brain ; from=1990 ; hit=out of a brain]
It's 1999, and a movie is coming out of a brain.
[device: The screen | who saw this? ; obj=blurry-movie]
You're in the lab, watching it. Things move. So who saw this?
[device: A patient? | your first guess ; obj=brain]
You guess a patient. Some brave volunteer. Wrong.
[device: Electrodes | tapping the eyes' signal ; obj=chip ; hit=177 brain cells]
So follow the wires. They read 177 brain cells, right where signals from the eyes come in.
[device: Eight movies | cells in, pictures out ; obj=blurry-movie ; hit=back into pictures]
They played eight short movies. Math turned the firing back into pictures.
[quote: Is this what you saw? | you, to the viewer]
So you ask the viewer: is this what you saw? But it can't talk.
[device: The viewer | meow ; obj=cat ; hit=a cat]
Because the viewer is a cat. You've been watching what its eyes told its brain.
[date: 2011 | now it's people ; from=1999 ; hit=it was people]
Cute. Until 2011. Then it was people. Videos they watched, roughly rebuilt from brain scans.
[meter: Lab ; stages=Idea,Lab,Pilot,Scale,Everyday]
Readiness Meter: Lab. They got what the eyes saw, not thoughts. Your phone or your eyes: which would you let a stranger watch?
[follow: Real or hype?]
Subscribe to know which future is real.
