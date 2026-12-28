# Rules in force

One page with every rule that applies **today**, and the decision it comes from. The decision log
([`00-decision-log.md`](00-decision-log.md)) keeps the history; when this page and an older doc disagree,
this page and the newest decision win. Last consolidated: 2026-12-26 (after P-44).

## 1. Network rules 1–12

Code, tests and docs cite these by number ("rule 5", "rule 6"…). The numbers 2, 5, 6, 7, 8, 10 and 12 are
the ones already cited across the repository; 1, 3, 4, 9 and 11 were never written down and are filled
here from the README ground rules and approved decisions, so every citation now points somewhere.

| # | Rule | Source / where enforced |
|---|---|---|
| 1 | Evidence is labelled **official / third-party / estimate / hypothesis**. | README ground rules |
| 2 | **Never invent numbers.** Every figure shown or spoken comes from a verified fact; an empty dashboard beats a placeholder. | `roles.validate`, `tiers.py`, dashboard |
| 3 | **Central policy-QA gate before any upload**: a violation can hit every channel of the operator. | P-01; `core/pipeline/qa.py` |
| 4 | **Monetization is planned from day one** (Shorts-only path, YPP 2027 rules). | D-06, P-07 |
| 5 | **Original work only.** Competitors are studied for patterns (hook, arc, length, series), never copied: no titles, scripts, stories, visuals or audio. | README; `discover_shorts.py`, QA similarity |
| 6 | **No mass-produced content.** Skip a slot rather than publish a weak Short; volume is a ceiling, not a target. | P-26; `agents.accept`, QA gate |
| 7 | **Each channel has its own identity**: voice, look, palette, symbol. No two channels share a narrator or a film language. | P-15, P-22, P-31; `test_production.py` |
| 8 | **English only**, Shorts only. | D-06; `network.yaml language: en` |
| 9 | **Disclosure**: every upload declares synthetic media and not-made-for-kids, and every description says how the Short was made. | P-18, P-36 (4); `publish.py` |
| 10 | **Sources are recorded**: each script keeps its verified facts with their source; the description cites "Publisher: Page title" (no links, P-37). | P-26, P-37 |
| 11 | **No synthetic "expert" persona** in health, finance, legal or politics; no excluded niches. | P-02, P-05 |
| 12 | **Viral is not profit**: the north star is qualified Shorts views per production hour, and revenue per hour, not raw views. | network strategy §4; `kpis.north_star` |

## 2. Operating rules (what the system does every day)

| Area | Rule in force | From | Config / code |
|---|---|---|---|
| Format | Every video is a Short (≤ 180 s) told as a story; ≥ 1 series format per channel. | D-06, P-12 | `channel_config.py` |
| Cadence | **1 Short a day per channel at 20:00 America/Sao_Paulo; exactly 10 a day for the network.** | P-38, P-39 | `publish_slots`, `cadence_tiers` |
| Tiers | Every tier publishes 1 Short a day. A promotion (30-day gates vs the network median, recorded by a person with `tiers --set`) earns more Series episodes per week: test 1, grow 2, scale 3. | P-11 gates, P-40 | `cadence_tiers`, `tier_gates` |
| Scheduling | Approved Shorts get slots up to 3 days ahead (`schedule_horizon_days`), the same for the daily and the autopilot run; uploads go up 48 h before their slot. | P-40 | `production.*` |
| Daily report | The **Today** section says, per channel, whether today's slot is filled; **Write next** lists channels whose slot is empty with nothing in work. | P-40 | `daily.buffer_report` |
| What to write | Only for channels whose **20:00 slot today is still empty**; at most 1 new Short per channel per run; nothing produced ahead. | P-39 | `agents.days_ahead: 0`, `max_new_per_channel: 1` |
| Spare draft | One spare **same-day** draft per channel may be written, so a rejection does not empty the slot; `agents accept` discards it once the slot is filled (never kept for later days). | P-30, P-39 | `agents.openai.spare_drafts: 1` |
| Research + writing | OpenAI API, best-value model the key can use, hard budget $0.60 per run; the code downloads the pages and keeps only quotes found on them. | P-30 | `agents.openai` |
| Development | `agents dev-all` builds and preflights every film for free; one Opus developer only for props a channel cannot draw. | P-35 | `motion/lib/film/props/` |
| Review | Claude **Opus** reviews AND edits each draft **once** (pass or reject, no revision round). | P-30 | `agents-runbook.md` |
| Fallback writing | A channel still empty after `accept` gets one Claude-written Short (Sonnet researcher + writer, Opus reviewer). | P-39 runbook | `agents-runbook.md` §3 |
| Facts | A fact counts only if its quote is on the downloaded page and its numbers are in the quote; ≥ 3 verified facts per topic. | P-26 | `sources.verify` |
| Approval | No human sign-off: QA gate + reviewer agent, recorded as automated. | P-26 (replaces P-18 sign-off) | `production.auto_approve` |
| **Story design** | Every Short is one take in its own 3D world: people act the story out, the camera never cuts, words only label what is happening. One film file per Short, never reused. Replaces the film design for new Shorts; the shot-kind, `hit=` and cut-pace rules below apply only to `film` fallbacks. | P-48 | `docs/production/story-engine.md`, `motion/lib/story/` |
| Film design (fallback) | One film language per channel (own kit, shots, closing shot); the explainer is only a fallback for a channel without a kit. | P-31, P-32, P-33 | `motion/lib/film/` |
| Variety | Films of one channel never look or run alike: the look rotates by itself (stored as `look` in the script); same first shot, shot sequence, title start or story shape as the last films is sent back. | P-43 | `core/agents/variety.py` |
| Attention: story | One question held open; its answer is in neither title nor opening and is spoken after 55% of the story. Story of 30-42 s (horror 44-58 s), at most 21 words a scene, 17 a sentence, 2 dates, 6 figures; it says "you". A short twist in the middle. Retention score 7 or more. The editor rewrites freely; problems start with "loses viewers:". | P-44 | `retention.problems`, `channels/*/config/example.yaml` (the standard, one per channel) |
| Attention: picture | Giant hook line in the first 2 s; then a new view about every 2.7 s, and the words marked `hit=` slammed on the whole screen as they are said (always, even at the end of a scene). Labels never sit under the captions. The opening changes again within its first second; no scene starts empty; words, charts and place names are never cropped; what is drawn is the thing that is said (a submarine film shows a submarine). No lone function word fills the screen and no view stands still (P-47). | P-43, P-44, P-45, P-46, P-47 | `variety.py`, `beats.WHOLE`, `show.js`, `roles.PASS_MIN` |
| Talk line | Just before the subscribe call the film speaks one line of at most 13 words that asks for an answer (two sides, no "comment below") or to send the film to somebody; drawn as a comment or a message, repeated in the description. | P-46 | `look.talk` in the script, `retention.problems`, `show.js` |
| Subscribe call | Every film ends on one spoken subscribe sentence (at most 12 words, rotated) with the button pressed on screen. | P-43 | `cta.subscribe` in each `channel.yaml` |
| Robustness | Every film is preflighted in Chromium before narration is bought; a failing script is skipped. | P-32 | `preflight.py` |
| Horror | Told by Ezra Vale in first person; ends on his own subscribe call (P-43; the end title card before it); the fiction label lives in description and About. | P-34 | `roles.validate` |
| Narration | AI voice via OpenRouter (Eleven v4), one distinct voice per channel, −14 LUFS; budget $0.70 a day, reserve $0.05 (was $0.50; owner 2026-12-22). Without OpenRouter credit, OpenAI narrates with its own stock voices, only until `openai_narration_until` (2027-01-05, P-41/P-42). | P-22, P-24, P-38, P-41 | `production.*` |
| Metadata | No links in title, description or tags (QA S10, upload refuses). | P-37 | `qa.py`, `publish.py` |
| Publishing | Official API only, private + `publishAt`; cap 40 uploads a day; `publishAt` ≥ 20 min ahead. | P-18, P-27 | `publishing.*` |
| Auth | One OAuth app in its own Google Cloud project, one refresh token per channel. | P-19, P-25 | `auth-check` |
| Research API | Read-only key on the `canalyoutube` project, Data API v3 only. | P-13 | `research-api.md` |

## 3. Superseded: do not apply

| Old rule | Replaced by |
|---|---|
| Shorts-first, long-form-anchored (D-01, P-06) | D-06 Shorts-only |
| Two launch waves 2027-02-01 / 2027-03-01 (D-04, P-10) and the 14-Short pre-launch buffer | P-27: every channel live since 2026-12-16 |
| Staggered ET slots per channel (network strategy §5) | P-38: 20:00 BRT on every channel |
| 2 Shorts a day at 11:00 and 20:00, working one day ahead (P-27) | P-38 (1 a day) and P-39 (today only) |
| Tier cadences 1 / 2 / 3 a day (P-11) | P-40: 1 a day on every tier; promotion = more Series episodes |
| Buffer of 14 banked Shorts per channel (report line "x/14 banked") | P-40: Today section (is today's slot filled?) |
| Hook rotation H1…H5 with 8 samples per hook (`hook_testing`) | removed by P-40: never implemented in code; reopen as a new decision if wanted |
| Two scheduling horizons (75 days daily, 3 days autopilot) | P-40: one `schedule_horizon_days: 3` |
| Mandatory named human sign-off (P-18, P-23 steps 3 and 6) | P-26 automated approval |
| Human narrators for business, history, horror, psychology (D-03, P-21) | P-22 AI narration |
| Remotion templates (P-20); explainer as the daily design (P-27) | P-24 engine, P-31 film kits |
| Agents as Claude Code subagents (P-28), one model per role Haiku/Sonnet/Opus (P-29) | P-30 OpenAI research + writing, Opus review |
| One revision round after review (P-26) | P-30: review and edit once, no second round |
| At most 2 new Shorts per channel per run (P-37 (6)) | P-38: at most 1 |
| Publish public at upload until 2026-12-18 (P-37 (3)) | expired; key removed by P-40 (the `publish_now_until` switch still works if set again) |
| "Operation paused by the owner" (2026-12-16 stop) | lifted by P-37 (uploads 18/12) and P-38/P-39 (daily runs) |
