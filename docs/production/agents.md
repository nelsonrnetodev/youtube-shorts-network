# Daily agents and the unattended day (P-26, P-30, P-35, P-38, P-39)

**OpenRouter is used for narration only** (owner, 2026-12-16). Research and writing run on the OpenAI API;
development and review run in Claude Code, on the owner's Claude plan (P-30, P-35). Rules in force: [`../rules.md`](../rules.md).

| Time (Brasília) | What runs |
|---|---|
| **08:30** | A scheduled **Claude Code session** starts the `agents` workflow (GitHub Actions), which researches and writes on the OpenAI API and pushes drafts to `channels/<id>/scripts/review/` (P-30; a 00:00 cron is the safety net). The session then develops the films and reviews and edits each draft once with two Opus subagents ([agents-runbook.md](agents-runbook.md)), and pushes the passing ones to `channels/<id>/scripts/drafts/`. |
| right after the push | The **`daily` GitHub workflow** turns the drafts into Shorts: it checks every fact against its source page, writes the scripts, narrates them (OpenRouter), renders them (HyperFrames), runs the QA gate, auto-approves and uploads. |
| 10:30 | A fallback run of the same workflow, if the push did not start one. |
| **20:00** | Each channel publishes today's Short, uploaded the same day as private + `publishAt` (P-38, P-39). |

No human reviews the Shorts. The owner chose this on 2026-12-16 (P-26).

## 1. The three agents (Claude Code subagents)

Since P-30, research and writing run on the OpenAI API (`core/agents/openai_drafts.py`, workflow `agents`) and Claude (Opus) reviews and edits each draft once in the 08:30 session ([agents-runbook.md](agents-runbook.md)). The P-29 split (Haiku/Sonnet/Opus subagents) is superseded.

| Agent | Job |
|---|---|
| Researcher | Proposes topics that fit the channel's brief and pillars (count + 2, at least 4). Each topic has 4–6 facts, and each fact has its source URL and a verbatim quote copied from the page it read. For fiction (ch09), the researcher proposes original premises instead, never a franchise, told by the recurring narrator Ezra Vale (P-34). Each topic also lists its **props**: the things the video must show, reusing the channel's library or describing new ones (look, moves) for the developer (P-35). |
| Writer | Writes the script: title, hook, 5–8 scenes (visual direction + narration), description, tags, and the ids of the facts it used. It runs the code checks itself and fixes what they find. |
| Developer | Claude **Opus** (P-35). Codes every prop the channel cannot draw yet, in the kit's own idiom, as `motion/lib/film/props/<channel>/<id>.js`; `agents apply-dev` lints it, builds the film without narration, preflights every shot and saves a contact sheet. Called only when a topic needs a new drawing (`agents dev-all` builds the rest for free). |
| Reviewer | Claude **Opus**, separate from the writer. It also opens the developer's contact sheet and judges the film, not only the script. It scores accuracy, originality, hook, clarity, brand fit, policy and visuals, edits what wording can fix, then gives a verdict: pass or reject. There is no revision round (P-30). |

Their instructions are generated from the channel's own config and the network rules:

- `python -m core.cli agents brief <channel> --role researcher|writer|reviewer`
- `python -m core.cli agents brief --role developer --draft <draft.json>`, `agents apply-dev <draft.json>`, `agents dev-all`
- `core/agents/roles.py`

## 2. Gates (code, not trust)

- **Fact verification** (`sources.verify`, on the runner). The code fetches every source page.
  - A fact counts only if its quote is on the page and every number in the claim is in the quote.
  - A topic needs at least 3 verified facts.
  - Social and video sites are refused as sources.
- **Validation** (`roles.validate`) checks the script itself:
  - every figure shown or spoken (10 or more, or with decimals) is in a verified fact; rounding within 1% is allowed;
  - nothing refers to images, photos or footage, because the video is motion graphics only;
  - icons exist;
  - the hook comes first, the channel's closing shot ends the story and the `[follow: ...]` subscribe scene comes after it (added by the code when missing);
  - it differs from the channel's last films ("too similar:" problems) and turns in the middle (`core/agents/variety.py`, P-43);
  - it holds the viewer ("loses viewers:" problems): one question, its answer late, short scenes and sentences, few dates and
    figures, `hit=` words (`core/agents/retention.py`, P-44). The writer and the reviewer get the channel's example script;
  - the length fits the format;
  - the text is English.
- **Review thresholds.** The reviewer must give accuracy ≥ 8, policy ≥ 9 and every other score ≥ 7.
- **QA gate.** The same checklist as before (doc 02 + Shorts rules). Approval is recorded as
  `automated (P-26): reviewer agent claude-code subagent + QA gate`.

A rejected draft is dropped and its slot stays empty. Rule 6: skip a slot rather than publish a
weak Short. Each draft's full record is kept in `state/agents/<date>/<channel>-<draft>.json`: the
facts as checked, the review and the result. The script's front matter records the review scores
and the verified facts with their URLs (rule 10).

## 3. Needs: how many Shorts to write

Exactly 10 Shorts a day (P-39): the count is each channel's free slot **today** (`agents.days_ahead: 0`), capped at 1 (`agents.max_new_per_channel`).

- A slot counts only if it is at least 20 + 75 min away.
- Shorts already in hand are subtracted: scripted, produced, QA-passed, approved, or drafts not yet verified.
- A channel already scheduled for today gets nothing new; nothing is written or kept for later days.
- One spare same-day draft per channel may be written (`agents.openai.spare_drafts`); `agents accept` discards it once the slot is filled.

## 4. Cost

| Item | Paid from | Estimate |
|---|---|---|
| Research + writing | OpenAI API | hard stop at `agents.openai.budget_usd` ($0.60) per run |
| Development + review | owner's Claude plan (tokens) | no API credit; uses the plan's limits |
| Narration | OpenRouter (Eleven v4, $0.00008 per character) | about $0.056 per Short, so about $0.56 a day for 10 (budget $0.70) |
| GitHub Actions | GitHub | private repo, about 1.5–2.5 h a day: roughly $15–25 a month beyond the free 2,000 min |

**History.** The first version called the agents' models through OpenRouter. Its live tests on
2026-12-16 cost $1.44. That version was removed the same day (P-28).

## 5. Secrets the workflow reads

These are set in GitHub → Settings → Secrets and variables → Actions:

- `OPENAI_API_KEY` (research and writing, `agents` workflow)
- `OPENROUTER_API_KEY` (narration)
- `YOUTUBE_API_KEY` (optional: niche signals)
- `YT_CLIENT_ID`
- `YT_CLIENT_SECRET`
- the 10 `YT_CHxx_*_REFRESH_TOKEN`

## 6. Commands

```bash
python -m core.cli agents needs                      # Shorts to write per channel
python -m core.cli agents brief ch01-space --role researcher --count 2
python -m core.cli agents check channels/ch01-space/scripts/drafts/2026-12-17-1.json
python -m core.cli autopilot                         # plan: what the workflow would do, no spend
```
