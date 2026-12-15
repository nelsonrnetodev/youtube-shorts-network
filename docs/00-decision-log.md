# Decision Log

Every strategic decision, its evidence and its status. Newest first.
Status: `proposed` (awaiting owner) · `approved` · `rejected` · `superseded`

| Date | ID | Decision | Evidence | Status |
|---|---|---|---|---|
| 2026-12-15 | P-13 | Competitor research reuses the Google Cloud project behind `canalyoutube`, via a separate **read-only API key restricted to YouTube Data API v3**, sent only to `youtube.googleapis.com` (the OAuth secrets stay in GitHub Actions and are not reused here) | `canalyoutube` reads `YT_CLIENT_ID/SECRET/REFRESH_TOKEN` from Actions secrets only; GitHub never returns secret values; scopes include `youtube`, so the same project can read public data | proposed (awaiting key) |
| 2026-12-15 | D-06 | **Shorts-only network.** No long-form anywhere: every video is a Short (≤ 3 min) built as a complete short story, with at least one serialized format (Shorts Series) per channel. Monetization path: 3M Shorts views/90d (expanded tier) → 20M/90d (YPP 2027) → 10M/90d each month (Creator Pool). Supersedes D-01 and P-06 | Owner instruction 2026-12-15 ("tire o long form… escalar dentro do Shorts com histórias curtas"); ✅ answer/12843009, answer/72851 | approved |
| 2026-12-15 | P-12 | Channel strategy lives in `channels/<id>/config/channel.yaml` (single source of truth); docs are generated; validator enforces 5 pillars/5 formats/5 hooks/10 ideas, unique aesthetics and (since D-06) Shorts-only rules: no long-form, ≤ 180 s, ≥1 series format, a story engine per channel | Architecture requirement: add channels without rebuilding | approved (Phase 2) |
| 2026-12-15 | P-11 | Cadence tiers Test/Grow/Scale with 30-day gates relative to network median; all channels start in Test (1 Short/day; long-form removed by D-06) | No reliable public per-niche benchmark; quality over volume | proposed |
| 2026-12-15 | P-10 | Launch dates: wave 1 (2D: business, history, maps, words, horror) 2027-02-01; wave 2 (3D: space, engineering, futuretech, food, psychology) 2027-03-01 | D-04 default; split by production pipeline | proposed (D-04) |
| 2026-12-15 | D-02 | 10 channels approved (with horror replacing mysteries) | Owner approval | approved |
| 2026-12-15 | D-01 | Shorts-first, long-form-anchored model approved | Owner approval | superseded by D-06 |
| 2026-12-15 | P-09 | Install official Claude skills (anthropics/skills: docx, pdf, pptx, xlsx, canvas-design, algorithmic-art, theme-factory, frontend-design, web-artifacts-builder, webapp-testing, skill-creator, mcp-builder; remotion-dev/skills: all) via pinned `scripts/install-skills.sh`; not vendored | Owner authorization; Apache-2.0 (Anthropic); Remotion free for orgs up to 3 people | approved |
| 2026-12-15 | P-08 | Channel 09 = **Original horror stories** (fiction); *Mysteries* moves to reserve (same audience/aesthetic) | Owner request; 📊 Mr. Nightmare ~7.1M, IMR Scary Tales 1.25M/312M views; ✅ dramatized non-graphic violence is ad-eligible (answer/6162278) | approved (owner) |
| 2026-12-15 | P-07 | Plan against the **Feb 1, 2027 YPP rules** (8,000 h or 20M Shorts/90d; 10M/90d Shorts pool floor), not the current ones | ✅ support.google.com/youtube/answer/12843009 | proposed |
| 2026-12-15 | P-06 | Business model **"Shorts-first, long-form-anchored"** | ✅ YPP 2027 rules; 📊 AIR Shorts RPM US$0.07–0.20 vs long-form US$2.30 | superseded by D-06 |
| 2026-12-15 | P-05 | Exclude 8 niches on policy grounds (Reddit/TTS, compilations, quotes, AI advisor personas, kids, animals in peril, gossip, ASMR loops) | ✅ answer/1311392 | proposed |
| 2026-12-15 | P-04 | Portfolio rules R1–R4 override the raw score (distinct promise, ≥2 narrative reach engines, ≥4 revenue engines, 10 distinct aesthetics) | Raw ranking had 5 "science explainer" channels and 0 narrative | proposed |
| 2026-12-15 | P-03 | Swap: + Mysteries (#13), + Psychology (#11); − Earth's extremes (#6, overlaps Space), − Aviation (#10, overlaps History/Engineering) | docs/market-research/03-niche-candidates.md | proposed (D-02); Mysteries part superseded by P-08 |
| 2026-12-15 | P-02 | No synthetic "expert" presenter in health/finance/legal/politics; all channels "not made for kids" | ✅ answer/1311392 (AI Personas policy) | proposed |
| 2026-12-15 | P-01 | Central, mandatory policy-QA gate before any upload (network risk) | ✅ "Creator responsibility" policy | proposed |
