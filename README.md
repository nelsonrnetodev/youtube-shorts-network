# YouTube Shorts Network

A data-driven media operation of **10 English-language YouTube channels**, Shorts-first, built to be produced, published, measured and optimized from one central system.

> **Current phase: 2 — Strategy (complete, awaiting owner review).**
> Start here: [`docs/channel-strategy/00-network-strategy.md`](docs/channel-strategy/00-network-strategy.md) · Phase 1: [`docs/opportunity-report.md`](docs/opportunity-report.md)

## Phase status
| Phase | Scope | Status |
|---|---|---|
| 1. Research | Market, competitors, niches, **official monetization policy validation**, opportunity report | ✅ Done (approved) |
| 2. Strategy | 10 channels, positioning, aesthetics, editorial strategy, growth plan | ✅ Done, under review |
| 3. Branding | Names, handles, logos, banners, visual guides (real files) | — |
| 4. Infrastructure | Architecture, per-channel config, database, dashboard, publishing | — |
| 5. Production | Scripts, first videos, editing templates | — |
| 6. Operation | Calendar, monitoring, cross-channel optimization | — |

## Key findings (Phase 1)
1. From **Feb 1, 2027**, new channels need **1k subs + 8,000 watch hours/365d or 20M Shorts views/90d** to join YPP, and must hold **10M Shorts views/90d** every month to earn from the Shorts pool. → Shorts-only does not pay; the plan is **Shorts-first, long-form-anchored**.
2. YouTube's 2025–2026 policies explicitly demonetize templated, mass-produced AI content and **AI "expert" personas** in health, finance, legal and politics. → Each channel needs its own thesis per video, signature format, voice and art style.
3. Policy violations can affect **all channels of an operator**. → Central, mandatory policy-QA gate.

## Repository layout
```
docs/
  00-decision-log.md            every decision, evidence and status
  opportunity-report.md         Phase 1 conclusions + 10 proposed concepts
  market-research/              market overview, formats & hooks, niche analysis, references, sources
  monetization-policies/        YPP rules, originality, AI disclosure, copyright/music, API limits
  channel-strategy/             network strategy + one GENERATED strategy doc per channel
  architecture/                 (Phase 4)
research/
  niche_candidates.yaml         scored niche matrix (analyst estimates)
  reference_channels.yaml       competitor list to verify via the official API
channels/<id>/
  config/channel.yaml           single source of truth for a channel (strategy, aesthetic, formats, hooks, ideas)
  brand/ assets/ scripts/ videos/ thumbnails/
network/network.yaml            launch waves, publish slots, cadence tiers, gates, KPIs, seasonal calendar
core/channels/
  channel_config.py             load + validate channel configs (python -m core.channels.channel_config)
  render_strategy.py            generate docs/channel-strategy/*.md (python -m core.channels.render_strategy)
tests/                          pytest suite for configs and network rules
core/research/
  score_niches.py               reproducible weighted ranking
  verify_channels.py            pulls observed channel stats from YouTube Data API v3
```

## Run the tools
```bash
pip install pyyaml pytest
python -m core.channels.channel_config
python -m core.channels.render_strategy
python -m pytest -q
python channels/<id>/
  config/channel.yaml           single source of truth for a channel (strategy, aesthetic, formats, hooks, ideas)
  brand/ assets/ scripts/ videos/ thumbnails/
network/network.yaml            launch waves, publish slots, cadence tiers, gates, KPIs, seasonal calendar
core/channels/
  channel_config.py             load + validate channel configs (python -m core.channels.channel_config)
  render_strategy.py            generate docs/channel-strategy/*.md (python -m core.channels.render_strategy)
tests/                          pytest suite for configs and network rules
core/research/score_niches.py
YOUTUBE_API_KEY=... python channels/<id>/
  config/channel.yaml           single source of truth for a channel (strategy, aesthetic, formats, hooks, ideas)
  brand/ assets/ scripts/ videos/ thumbnails/
network/network.yaml            launch waves, publish slots, cadence tiers, gates, KPIs, seasonal calendar
core/channels/
  channel_config.py             load + validate channel configs (python -m core.channels.channel_config)
  render_strategy.py            generate docs/channel-strategy/*.md (python -m core.channels.render_strategy)
tests/                          pytest suite for configs and network rules
core/research/verify_channels.py
```

## Claude skills
Official skills (document formats, design, video) are installed with a pinned script, not committed:
```bash
bash scripts/install-skills.sh
```
Includes `docx`, `pdf`, `pptx`, `xlsx`, `canvas-design`, `algorithmic-art`, `theme-factory`, `frontend-design`, `web-artifacts-builder`, `webapp-testing`, `skill-creator`, `mcp-builder` (anthropics/skills, Apache-2.0) and all `remotion-*` skills (remotion-dev/skills). Remotion is free for individuals and organizations with up to 3 people; larger teams need a company license.

## Ground rules
Evidence is labelled **official / third-party / estimate / hypothesis**. No invented statistics. No copied scripts, visuals or audio. No mass-produced content. Monetization is planned from day one.
