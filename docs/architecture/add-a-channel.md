# Adding a channel (11, 12 … 30)

The pipeline (agents, QA, narration, render, schedule, upload, analytics) is channel-agnostic: it loops over
`channels/*/`. A new channel is **one folder plus one entry in each registry below**. Nothing is rebuilt.
`tests/test_channel_completeness.py` names every piece a channel still lacks, so run it first and work down its list:

```bash
python -m pytest -q tests/test_channel_completeness.py
```

| # | Piece | Where | Cost |
|---|---|---|---|
| 1 | Strategy (niche, pillars, 5 formats incl. a series, 5 hooks, 10 ideas, story engine, guardrails) | `channels/<id>/config/channel.yaml` — `python -m core.channels.channel_config` validates it (unique aesthetic and primary colour across the network) | writing |
| 2 | Name, handle, channel id | `channels/<id>/brand/brand.yaml` (verify the handle with `core/brand/check_handles.py`) | owner creates the channel |
| 3 | Symbol and wordmark, then all brand files | `core/brand/identities.py` → `python core/brand/build.py` (local Chromium, no paid API) | free |
| 4 | Voice, palette, fonts | `core/production/themes.py` (`THEMES`, one stock voice no other channel uses; audition with `narrate audition`) | ~$0.05 per audition |
| 5 | Film language | `motion/lib/film/<id>.js` (kit on top of `core.js`) + `docs/production/art-direction/<id>.md` (12-point manual) | the only real build work: 1–2 sessions |
| 6 | Shot catalogue the writer may use | `core/production/motion/film_catalog.py`: `CATALOG`, `LOOK`, `SOUND`, and `PROP_API` if the developer agent may add props | code |
| 7 | YouTube category | `core/youtube/publish.py` `CATEGORY` | code |
| 8 | Slots and launch wave | `network/network.yaml` `publish_slots`, `launch` | config |
| 9 | Market signals | `research/discovery_queries.yaml` | config |
| 10 | Upload token | GitHub secret `YT_<ID>_REFRESH_TOKEN` + the same name in `.github/workflows/daily.yml` and `auth-check.yml` env (`docs/architecture/oauth-setup.md`) | owner |

## Limits to watch when the network grows

| Limit | Today | Breaks at | Fix before it breaks |
|---|---|---|---|
| `daily` workflow: one sequential job, `timeout-minutes: 330`, 3–7 min per render | 20 renders/day | ~25 channels at 2/day | shard the run by channel into 2–3 parallel jobs (state is committed per step, so shards must own disjoint channels) |
| `publishing.max_uploads_per_day` | 40 | 20 channels at 2/day | raise it; the project quota is 100 `videos.insert`/day (doc 05), a second Cloud project beyond that |
| `agents.openai.budget_usd` | $0.60 for 10 channels | more channels | scale with the channel count (~$0.05–0.06 per channel per day, estimate); the order rotates daily so no channel always starves |
| Claude review (Opus, owner's plan) | ~20–26 drafts/day | plan rate limits | review a sample, or split review across two sessions |
| Reviewer and developer prompt size | grows with each kit's prop library | — | none needed yet |

The variable cost per Short does not depend on the number of channels; only the review time and the render
minutes do.
