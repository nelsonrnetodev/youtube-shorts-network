# Daily production run (P-23)

> **Current rules:** [`../rules.md`](../rules.md). Steps 3 and 6 (human fact-check and sign-off) were replaced by
> automated gates (P-26); step 7 no longer waits for a launch date (every channel is live since 2026-12-16, P-27).

One command moves every Short as far as it can go today. It is safe to repeat, and it never spends
money or publishes beyond the limits in `network/network.yaml → production`.

```bash
bash scripts/daily.sh          # set up the machine, run, commit + push state/
bash scripts/daily.sh --plan   # what would happen today; changes nothing, spends nothing
python -m core.cli daily       # the run itself (load state -> steps -> save state)
```

## The cycle

| # | Step | Automatic? | Gate |
|---|---|---|---|
| 0 | **Load state** (`state/network.sql`, narration takes, render records) | yes | — |
| 1 | **Rebuild renders** that a fresh machine lacks, from the cached takes (free) | yes | sign-off kept only if the inputs are identical (`inputs_sha`) |
| 2 | **Intake** of new script files in `channels/*/scripts/` + script QA | yes | QA checks 1–9, S1–S6 |
| 3 | **Fact-check** of scripts marked `draft: true` | **you** | nothing is narrated while `draft: true` |
| 4 | **Narrate + render** the most-needed channel first | yes | render limit; daily budget; never below the OpenRouter reserve; a cached take costs $0 |
| 5 | **Full QA** on the render (duration from the real file, narration source recorded) | yes | all blocking checks |
| 6 | **Sign-off**: watch it, then `approve <id> --reviewer "Name"` or `reject` | **you** | named reviewer + fingerprint |
| 7 | **Schedule** approved videos | yes | never before the channel's launch date (all channels: 2026-12-16) |
| 8 | **Publish**: private + `publishAt`, via the official API | dry run until you set `live_publish: true` | cap 40 per day; all disclosure fields explicit |
| 9 | **Report** to `state/reports/daily-YYYY-MM-DD.md`: what waits for you, today's slot per channel (P-40), next ideas for empty channels | yes | — |
| 10 | **Save state** + commit + push | yes (`daily.sh`) | — |

## What is kept, and where

Cloud sessions are wiped, so everything that cannot be rebuilt for free is committed under `state/`:

- The database, as SQL text.
- The paid narration takes, about 1 MB per Short.
- The render records, with voice, source and `inputs_sha`.
- The daily reports.

**Renders are not stored.** A render is rebuilt from the script, the take, the fonts and the template code.

- This was tested on 2026-12-16: `data/` and `renders/` were deleted and `daily` was run.
- The database and the 6 files came back from `state/`, both videos were rebuilt at $0, and `inputs_sha`
  was identical.
- A rebuilt render keeps its sign-off. If the script, the voice or the template changes, the sign-off is
  voided and the video goes back for review.

The GitHub Release store was tried first; this session type is not allowed to create releases. When the
narration takes outgrow git (about 0.4 GB per year at 1 Short a day on 5 channels), move `state/narration`
to object storage.

## End-to-end test (2026-12-15/16, ch07 and ch08 pilots)

script → `add-script` → `produce --tts --register` → `qa` (16 checks, now S1 from the real file: 54 s and
42 s; S8 narration source) → `approve` (on a scratch copy of the database, test reviewer) → `schedule`
→ `publish` dry run.

The upload bodies were checked: private, `publishAt`, `containsSyntheticMedia`, `selfDeclaredMadeForKids`,
paid placement, sources in the description.

Gaps found and fixed:

1. QA used the estimated length (39 s) instead of the render's (54 s).
2. The narration source was not recorded (new check S8, asset of kind `voice`).
3. The scheduler placed pilots on 2026-12-16, before the launch date (now blocked).
4. A fresh machine lost the database, the renders and the paid takes (now `state/` plus rebuild).
5. Machine-written scripts could be narrated before a fact-check (now `draft: true`).

## To switch production on (owner)

> **Superseded on 2026-12-16 by P-26/P-27.** The agents write, review and approve. The daily workflow
> publishes 1 Short per channel at 20:00 BRT (P-38, P-39). See [agents.md](agents.md). The list below is kept as history.

1. **OpenRouter credit.** Audio stops at the $0.50 reserve; about $0.05 per Short.
2. **Voices.** `narrate audition <script> --voices a,b,c`, then pick one per channel in
   `core/production/themes.py`.
3. **Sign off** videos 1 and 2 (and the next ones) after watching them.
4. **Scheduled run.** A daily cloud session runs `bash scripts/daily.sh` and writes the next scripts from the
   report's "Write next" list, as `draft: true`, sourced, in the script template. Nothing is created yet;
   it is enabled when you say so. Suggested prompt:
   > In nelsonrnetodev/youtube-shorts-network: run `bash scripts/daily.sh`. Then, for each wave-1 channel
   > listed under "Write next" in today's report, write up to 2 new scripts from the next ideas, following
   > docs/architecture/script-template.md, with real sources only and `draft: true`. Run
   > `python -m core.cli daily --plan --local` to confirm they pass script QA, commit, push, and summarise
   > the report: what needs a fact-check or a sign-off.
5. **Live uploads.** Create OAuth tokens per channel (`auth`), check one upload by hand, then set
   `live_publish: true`.
