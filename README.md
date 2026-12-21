# YouTube Shorts Network

A data-driven media operation of **10 English-language YouTube channels**, **Shorts-only and built on short stories** (decision D-06), built to be produced, published, measured and optimized from one central system.

> **Current phase: 5/6 — daily operation: 1 Short a day per channel at 20:00 BRT, exactly 10 a day (P-38, P-39).** Rules in force, in one page: [`docs/rules.md`](docs/rules.md). The 10 film languages (P-31…P-35) replaced the shared explainer; latest review: [`docs/reviews/2026-12-16-revisao-geral.md`](docs/reviews/2026-12-16-revisao-geral.md). Pipeline: [`docs/architecture/README.md`](docs/architecture/README.md) · adding channels: [`docs/architecture/add-a-channel.md`](docs/architecture/add-a-channel.md).
> Start here: [`docs/channel-strategy/00-network-strategy.md`](docs/channel-strategy/00-network-strategy.md) · Phase 1: [`docs/opportunity-report.md`](docs/opportunity-report.md)

## Phase status
| Phase | Scope | Status |
|---|---|---|
| 1. Research | Market, competitors, niches, **official monetization policy validation**, opportunity report | ✅ Done (approved) |
| 2. Strategy | 10 channels, positioning, aesthetics, editorial strategy, growth plan | ✅ Done (Shorts-only, D-06) |
| 3. Branding | Names, handles, logos, banners, visual guides (real files) | ✅ Names approved (P-16); handles to claim, trademarks to check |
| 4. Infrastructure | Architecture, per-channel config, database, dashboard, publishing | ✅ Approved (P-18, P-19); no channel connected yet |
| 5. Production | Scripts, first videos, editing templates | 🟡 Wave-1 templates + 5 pilot scripts + silent previews; narration, music and illustrations pending |
| 6. Operation | Calendar, monitoring, cross-channel optimization | 🟡 Daily runs live since 2026-12-18 (P-37…P-39) |

## Key findings (Phase 1)
1. From **Feb 1, 2027**, new channels need **1k subs + 8,000 watch hours/365d or 20M Shorts views/90d** to join YPP, and must hold **10M Shorts views/90d** every month to earn from the Shorts pool. → The owner chose **Shorts-only** (D-06, replacing the earlier long-form-anchored plan): the money path is 3M → 20M → 10M Shorts views/90d, with brand deals, affiliates and memberships from the 500-subscriber tier as the main expected revenue.
2. YouTube's 2025–2026 policies explicitly demonetize templated, mass-produced AI content and **AI "expert" personas** in health, finance, legal and politics. → Each channel needs its own thesis per video, signature format, voice and art style.
3. Policy violations can affect **all channels of an operator**. → Central, mandatory policy-QA gate.

## Repository layout
```
docs/
  00-decision-log.md            every decision, evidence and status
  research-api.md               how research reuses the canalyoutube Google Cloud project (P-13)
  opportunity-report.md         Phase 1 conclusions + 10 proposed concepts
  market-research/              market overview, formats & hooks, niche analysis, references, sources
  monetization-policies/        YPP rules, originality, AI disclosure, copyright/music, API limits
  channel-strategy/             network strategy (Shorts-only) + one GENERATED strategy doc per channel
  brand/                        Phase 3 summary: names, assets, how to rebuild
  architecture/                 Phase 4: how the pipeline works, script template
  production/                   Phase 5: templates, visual directions, pilots, fact-check, what is missing;
                                narration.md (AI voices, P-22), daily-run.md (daily cycle, P-23), skills.md,
                                agents.md (daily agents + unattended day, P-26/P-27)
research/
  niche_candidates.yaml         scored niche matrix (analyst estimates)
  reference_channels.yaml       competitor list to verify via the official API
  discovery_queries.yaml        per-channel searches for discover_shorts.py
  verified/                     observed API output (created on first run)
channels/<id>/
  config/channel.yaml           single source of truth for a channel (strategy, aesthetic, formats, story engine, hooks, ideas)
  brand/                        brand.yaml (name, tagline, handles) + GENERATED logo, avatar, banner, watermark, title card, guide.pdf
  assets/ scripts/ videos/ thumbnails/
network/network.yaml            launch waves, publish slots, cadence tiers, gates, KPIs, seasonal calendar
core/channels/
  channel_config.py             load + validate channel configs (python -m core.channels.channel_config)
  render_strategy.py            generate docs/channel-strategy/*.md (python -m core.channels.render_strategy)
tests/                          pytest suite for configs and network rules
core/brand/
  fetch_fonts.py                download OFL fonts from the Google Fonts API (gitignored)
  identities.py                 the 10 symbols, wordmark type and banner fields
  build.py / render.mjs         generate every brand file (Chromium via Playwright)
  check_handles.py              are the proposed handles already used? (Data API key)
core/db/                        SQLite schema + YAML sync (data/network.db, gitignored)
core/pipeline/                  scripts.py, qa.py (policy gate), flow.py (sign-off), schedule.py, tiers.py
core/youtube/                   auth.py (OAuth per channel), publish.py (official API, dry run by default)
core/analytics/                 ingest.py (Analytics API), studio_csv.py (viewed vs swiped)
core/dashboard/build.py         static operations dashboard
core/production/                timeline.py (script -> timed scenes), tts.py, render.py, themes.py
motion/                         video engine (P-24): pinned HyperFrames + GSAP + d3-geo; designs in core/production/motion/
production/                     legacy Remotion templates (comparison only), assets.yaml licence register
core/cli.py                     python -m core.cli --help
core/research/
  score_niches.py               reproducible weighted ranking
  verify_channels.py            observed stats of reference channels (YouTube Data API v3, read-only key)
  discover_shorts.py            most-viewed recent story Shorts per niche (YouTube Data API v3, read-only key)
```

## Run the tools
```bash
pip install -r requirements.txt
python -m core.channels.channel_config      # validate all channels (Shorts-only rules, D-06)
python -m core.channels.render_strategy     # regenerate docs/channel-strategy/*.md
python -m pytest -q
python core/research/score_niches.py
python core/research/verify_channels.py --proxy-key   # or YOUTUBE_API_KEY=... ; see docs/research-api.md
python core/research/discover_shorts.py --proxy-key
python core/brand/fetch_fonts.py && python core/brand/build.py   # brand assets
python core/brand/check_handles.py --proxy-key
python -m core.cli sync && python -m core.cli dashboard   # pipeline + dashboard (see docs/architecture)
(cd production && npm ci) && python -m core.cli produce channels/ch08-words/scripts/*.md --preview   # Phase 5
bash scripts/daily.sh --plan                                         # daily production run (P-23)
python -m core.cli autopilot                                         # the unattended day, plan only (P-26/P-27)
```

## Claude skills
Official skills (document formats, design, video) are installed with a pinned script, not committed:
```bash
bash scripts/install-skills.sh
```
Includes `docx`, `pdf`, `pptx`, `xlsx`, `canvas-design`, `algorithmic-art`, `theme-factory`, `frontend-design`, `web-artifacts-builder`, `webapp-testing`, `skill-creator`, `mcp-builder` (anthropics/skills, Apache-2.0) and all `remotion-*` skills (remotion-dev/skills). Remotion is free for individuals and organizations with up to 3 people; larger teams need a company license.

## Ground rules
The numbered network rules 1–12 cited in code and docs are in [`docs/rules.md`](docs/rules.md). Evidence is labelled **official / third-party / estimate / hypothesis**. No invented statistics. No copied scripts, visuals or audio. No mass-produced content. Monetization is planned from day one.
