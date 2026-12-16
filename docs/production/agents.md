# Daily agents and the unattended day (P-26, P-27)

Every day at **08:30 America/Sao_Paulo** the workflow `.github/workflows/daily.yml` runs
`python -m core.cli autopilot --live --scheduled`. Each channel's Shorts go out at **11:00 and
20:00** (Brasília time). No human reviews them: the owner chose this on 2026-12-16 (P-26).

## 1. The day, step by step (`core/pipeline/autopilot.py`)

1. **Catch up.** Rebuild renders from `state/`, take in scripts, produce, run QA, auto-approve.
2. **Needs.** Count each channel's free slots from now to the end of tomorrow
   (`agents.days_ahead: 1`). A slot counts only if it is at least
   `publishing.min_lead_minutes` + `agents.min_minutes_before_slot` (20 + 75 min) away.
   Videos already in hand (scripted, produced, QA-passed or approved) are subtracted.
   - **Steady state:** today's Shorts went up yesterday, so the 08:30 run writes tomorrow's 2.
     A render on a 2-core runner takes 3–7 min, so the run never races the 11:00 slot.
   - **First run (2026-12-16):** today's 20:00 slot plus tomorrow's two, so 3 per channel.
3. **Balance check.** The agents run only if the OpenRouter balance covers
   `min_balance_usd` plus `budget_per_channel_usd` for every channel that needs a Short.
4. **Agents** (below). They run 5 channels at a time; each channel has its own budget.
5. **Catch up again.** The new scripts are narrated, rendered, QA-checked and auto-approved.
6. **Schedule and publish.** Approved Shorts go into slots up to 3 days ahead. Then they are
   uploaded through the official YouTube Data API: resumable `videos.insert`, `private` +
   `publishAt`, well under 100 inserts a day (doc 05).
7. **Report and state.** The report goes to `state/reports/autopilot-<date>.md` and the job
   summary. The database, scripts, narration takes and agent logs are committed back to `main`.

A **manual run** (Actions → daily → Run workflow) is a **plan** by default: nothing is spent
or uploaded. Choose `live` to run the real day. Scheduled runs before
`production.scheduled_runs_from` (2026-12-17) do nothing. On 2026-12-16 the owner starts the first
run by hand.

## 2. The three agents of a channel (`core/agents/`)

| Role | Model (OpenRouter) | Job |
|---|---|---|
| Researcher | `anthropic/claude-sonnet-5.5` + web plugin | Proposes up to 4 topics that fit the channel's brief and pillars. Each fact comes with its source URL and an exact quote from that page. For fiction (ch09), it proposes original premises instead, never a franchise. |
| Writer | `anthropic/claude-opus-5.5` | Writes the script: title, hook, 5–8 scenes with a visual direction and narration each, description and tags, and the fact ids it uses. |
| Reviewer | `anthropic/claude-sonnet-5.5` | Scores the script 0–10 on accuracy, originality, hook, clarity, brand fit, policy and visuals, then gives a verdict: pass, revise or reject. |

**Gates.** All of them are code, not trust.

- **Fact verification** (`sources.verify`). The code fetches each source page itself. A fact
  counts only if its quote is on the page and every number in the claim is in the quote. A
  topic needs at least 3 verified facts. Social and video sites are refused as sources.
- **Validation** (`roles.validate`) checks the script itself:
  - every number on screen is supported by a verified fact (rounding within 1%);
  - icons exist (unknown icons fall back to `sparkles`);
  - hook first and reveal last;
  - narration length fits the format;
  - the text is English.
- **Review.** To pass, a script needs accuracy ≥ 8, policy ≥ 9 and every other score ≥ 7. One
  revision round is allowed. A script that still fails is dropped, and its slot stays empty:
  rule 6 says skip a slot rather than publish a weak Short.
- **QA gate.** This is the same checklist as before (doc 02 + Shorts rules). Auto-approval
  records the reviewer as `automated (P-26): reviewer agent <model> + QA gate`.

Every call is logged with its tokens and cost in `state/agents/<date>/<channel>.json`. The script
goes to `channels/<id>/scripts/auto/<date>-<n>-<slug>.md`. Its front matter records the models, the
review scores and the verified facts with their URLs (rule 10).

Market signals: if `YOUTUBE_API_KEY` is set, the researcher also sees recent top niche Shorts
titles, as patterns only. The prompt forbids copying them (rules 5 and 7).

## 3. Cost (estimate, not observed)

OpenRouter list prices on 2026-12-16 were Sonnet 5.5 at $2/$10 and Opus 5.5 at $4/$20 per 1M
tokens (input/output). Eleven v4 narration was $0.00008 a character.

| Item | Estimate |
|---|---|
| Agents, per channel per day | $0.25–0.45 (hard cap $1.00) |
| Agents, network per day | $2.5–4.5 |
| Narration, 20 Shorts per day | $0.9–1.3 a day ($27–40 a month) |
| GitHub Actions (private repo, ~1.5–2.5 h a day) | ~$15–25 a month beyond the free 2,000 min (check GitHub billing) |

The real figures come from the run logs. Each report has the actual cost of every call.

## 4. Secrets the workflow reads

These are set in GitHub → Settings → Secrets and variables → Actions:

- `OPENROUTER_API_KEY`
- `YOUTUBE_API_KEY`
- `YT_CLIENT_ID`
- `YT_CLIENT_SECRET`
- the 10 `YT_CHxx_*_REFRESH_TOKEN` secrets

No step prints a secret.

## 5. Commands

```bash
python -m core.cli autopilot                 # plan: what today would do, no spend
python -m core.cli autopilot --live          # the real day (loads/saves state/)
python -m core.cli agents --channel ch01-space --count 1   # agents only, one channel
```
