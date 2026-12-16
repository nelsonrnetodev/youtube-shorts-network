# Agents runbook: the daily Claude review (P-30)

The day's agents are split by cost (owner, 2026-12-16):

| Step | Who | When | Where |
|---|---|---|---|
| Research + writing | OpenAI API, the best-value model the key can use (`agents.openai.models`) | 07:30 BRT | GitHub Actions `agents` workflow |
| Review + edit, once | Claude (Opus), in the scheduled Claude Code session | 08:30 BRT | this runbook |
| Verify, narrate, render, upload | code + OpenRouter (narration only) | after the push | GitHub Actions `daily` workflow |

**This session never calls OpenAI, OpenRouter or any other paid API.** It only reviews the drafts the
`agents` workflow pushed to `channels/*/scripts/review/`.

**Why there is no back-and-forth any more.** The reviewer is also the editor: it fixes what can be fixed
with wording inside the verified facts, then says pass or reject. No draft goes back to a writer.
Each channel also gets one spare draft, so a rejection rarely empties a slot. The code re-checks every
edit (`agents apply-review`), so an edit cannot add an unverified number.

## 0. Setup

```bash
cd youtube-shorts-network && git pull -q origin main
pip install -q -r requirements.txt
(cd motion && npm ci --no-audit --no-fund)    # the icon list comes from lucide-static
ls channels/*/scripts/review/*.json           # today's drafts from the agents workflow
```

If there is no file, stop and report "no drafts from the agents workflow" (check its run on GitHub).

## 1. Review: two Opus subagents, nothing else

Split the files into two lists of about the same size, keeping each channel's files together.
Start **two** subagents with the Agent tool, `model: opus`, in the background, each with its list and
this instruction:

> You are the final reviewer and editor of these Shorts drafts. For each file F:
> 1. Run `python -m core.cli agents brief --role reviewer --draft F` and follow it exactly.
> 2. Write your JSON answer to `/tmp/review-<file name>` (with `"draft"` set to the full fixed draft if
>    you edited it, otherwise `null`).
> 3. Run `python -m core.cli agents apply-review F --review /tmp/review-<file name>`. If it reports a
>    blocking problem, you may fix the draft once more and apply again; then move on.
> Never add facts, never call a paid API, never edit other files. Reply with one line per file:
> file, verdict, title.

Do not review, rewrite or re-run anything yourself, and do not start more subagents.

## 2. Accept and push once

```bash
python -m core.cli agents accept      # best reviewed drafts -> scripts/drafts (up to each channel's need); the rest are logged and removed
git add -A channels/*/scripts state/agents
git commit -m "agents: reviewed drafts <today>" && git push origin main
```

The push starts the `daily` workflow. On the runner, where the network is open, it checks every quote
against its page again, drops what fails, narrates (OpenRouter), renders, runs QA and uploads.

## 3. Report

End with a short summary in Portuguese: accepted drafts per channel, what was rejected and why, and
the OpenAI spend of the morning run (`state/agents/<today>/openai-run.json`, field `spent_usd`).

## Rules the agents must keep

These are network rules 1–12 (README) and the brief:

- Facts and numbers come only from pages the code downloaded. A number of 10 or more, or with
  decimals, must be written in a verified fact. No computed ratios.
- The video is motion graphics only: there are no photos, footage or images to mention or credit.
- Work must be original: never copy another creator's video, script, title or story.
- Everything is in English.
