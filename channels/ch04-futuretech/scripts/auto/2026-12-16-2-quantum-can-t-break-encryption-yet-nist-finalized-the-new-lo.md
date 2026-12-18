---
channel: ch04-futuretech
title: Quantum Can't Break Encryption Yet. NIST Finalized the New Lock
design: film
format: F3
hook: H4
unique_insight: Because encrypted data can be harvested now and decrypted later, the defense is finalized before the threat exists.
original: true
fiction: false
sources:
- https://www.nist.gov/cybersecurity/what-post-quantum-cryptography
- https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards
assets:
- template/explainer
- icons/lucide-static
- font/Sora
- font/Orbitron
- font/Inter
synthetic_media: false
sensitive_advice: false
paid_product_placement: false
description: Encryption works like a lock built from prime numbers, and a future quantum computer might pick it. Here is why the threat is still Lab on our Readiness Meter while NIST's new standard is already finalized.
tags:
- quantum computing
- encryption
- post-quantum cryptography
- NIST
- FIPS 203
- qubits
- cybersecurity
- future tech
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
      clarity: 8
      brand_fit: 9
      policy: 10
      visuals: 9
  facts:
  - claim: Conventional encryption multiplies two very large prime numbers; reversing that is very hard for a normal computer.
    source_url: https://www.nist.gov/cybersecurity/what-post-quantum-cryptography
    quote: While multiplying the prime numbers is easy and fast, it’s far more difficult and time-consuming to reverse the process and figure out which two prime numbers were multiplied together
  - claim: A capable quantum computer might solve that puzzle in days or hours instead of billions of years.
    source_url: https://www.nist.gov/cybersecurity/what-post-quantum-cryptography
    quote: Instead of billions of years, it’s possible a quantum computer could solve this puzzle in days or even hours, putting everything from state secrets to bank account information at risk.
  - claim: 'Qubits are fragile: tiny disturbances corrupt them before an operation can finish.'
    source_url: https://www.nist.gov/cybersecurity/what-post-quantum-cryptography
    quote: 'There is a fundamental problem: Qubits are fragile. The slightest disturbances can corrupt them and create errors before a quantum computer can successfully complete an operation, such as breaking an encryption code.'
  - claim: No one knows when a code-breaking quantum computer will exist; expert estimates range from a few years to a few decades.
    source_url: https://www.nist.gov/cybersecurity/what-post-quantum-cryptography
    quote: No one knows. Researchers need to surmount many technical challenges before this can happen. Experts’ estimates range from a few years to a few decades.
  - claim: '''Harvest now, decrypt later'': adversaries can capture encrypted data today and wait for a future quantum computer.'
    source_url: https://www.nist.gov/cybersecurity/what-post-quantum-cryptography
    quote: it could still be beneficial to capture encrypted data and hold onto it, in the hopes that a quantum computer will break the encryption down the road.
  - claim: NIST's finalized standard FIPS 203 is the primary standard for general encryption, with small keys and fast operation.
    source_url: https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards
    quote: Federal Information Processing Standard (FIPS) 203 , intended as the primary standard for general encryption. Among its advantages are comparatively small encryption keys that two parties can exchange easily, as well as its speed of operation.
---
[device: Your data | Stolen today, cracked later ; obj=lock]
Your data could be stolen today and cracked later. Our Readiness Meter has two readings.
[device: Two large primes | Easy to multiply, hard to reverse ; obj=lock]
Conventional encryption is a lock of two very large primes, multiplied. Multiplying is easy. Reversing it is very hard.
[device: Normal computer | Billions of years ; obj=chip]
A normal computer needs billions of years. A capable quantum computer might need days, or even hours.
[device: Qubits | Fragile ; obj=qubit]
The catch: qubits are fragile. Slight disturbances corrupt them.
[device: When? | A few years to decades ; obj=qubit]
So when? No one knows. Estimates range from a few years to a few decades.
[device: Harvest now | Decrypt later ; obj=screen]
The twist: data can be captured now and held for a future quantum computer. Harvest now, decrypt later.
[device: FIPS 203 | The new lock, finalized ; obj=lock]
So NIST finalized FIPS 203, its primary standard for general encryption.
[meter: Lab ; stages=Idea,Lab,Pilot,Scale,Everyday]
Readiness Meter: threat, Lab. New lock, standard finalized.
