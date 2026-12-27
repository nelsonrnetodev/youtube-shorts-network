# Agents runbook: the daily Claude development and review (P-30, P-35)

The day's agents are split by cost (owner, 2026-12-16):

| Step | Who | When | Where |
|---|---|---|---|
| Research (topic, facts, props to draw) + writing | OpenAI API, the best-value model the key can use (`agents.openai.models`) | 08:31 BRT, started by the session below; a 00:00 BRT cron is the safety net (GitHub runs crons up to 6 h late; a second run the same day writes nothing) | GitHub Actions `agents` workflow |
| Development: code the drawings a film lacks, build and preflight every film | code first (free), then Claude (Opus) only for new props | 08:30 BRT | this runbook, step 1 |
| Review + edit, once, looking at the film | Claude (Opus), in the scheduled Claude Code session | after step 1 | this runbook, step 2 |
| Verify, narrate, render, upload | code + OpenRouter (narration only) | after the push | GitHub Actions `daily` workflow |

**This session never calls OpenAI, OpenRouter or any other paid API.** It develops and reviews the drafts
the `agents` workflow pushed to `channels/*/scripts/review/`.

**Why there is no back-and-forth any more.** The reviewer is also the editor: it fixes what can be fixed
with wording inside the verified facts, then says pass or reject. No draft goes back to a writer.
Each channel may also get one spare draft for the same day, so a rejection rarely empties the slot; `agents accept` discards it once the slot is filled (P-39: never kept for later days). The code re-checks every
edit (`agents apply-review`), so an edit cannot add an unverified number.

## 0. Setup

```bash
cd youtube-shorts-network && git pull -q origin main
pip install -q -r requirements.txt
(cd motion && npm ci --no-audit --no-fund)    # the icon list comes from lucide-static
ls channels/*/scripts/review/*.json           # today's drafts from the agents workflow
```

If there is no file, stop and report "no drafts from the agents workflow" (check its run on GitHub).

## 1. Development: the films, then the drawings only Opus can add

```bash
python -m core.cli agents dev-all     # free: builds and preflights every film, saves its contact sheet
```

Each line is `ok`, `PREVIEW FAILS` (a shot breaks; the reviewer fixes the direction in step 2) or
`NEEDS DEVELOPER <draft>: draw <ids>`: the researcher described a prop the channel cannot draw yet.
If there is no `NEEDS DEVELOPER` line, go to step 2. Otherwise start **one** subagent with the Agent tool,
`model: opus`, with the list of those drafts and this instruction:

> You are the motion developer. For each draft F:
> 1. Run `python -m core.cli agents brief --role developer --draft F` and follow it exactly: write each
>    prop file it names, in the channel's own drawing idiom, after studying the kit it points to.
> 2. Run `python -m core.cli agents apply-dev F` until it passes (at most 3 runs), then open the contact
>    sheet it prints (Read the image) and make sure each prop reads as the thing described.
> Edit only `motion/lib/film/props/<channel>/<id>.js` files. Never call a paid API.
> Reply with one line per prop: id, file, what you drew, sheet path.

Every prop it writes stays in the channel's library, so later films reuse it at no cost.

## 1b. Direct: turn each draft into a story film (P-48)

The owner's standard since 2026-12-27. For each draft in `scripts/review/` of a channel that still needs a Short today, start one
subagent (`model: opus`, at most three at a time) with this instruction:

> You are the film director of draft F. Read `docs/production/story-engine.md` and the two films it names, then:
> 1. Rewrite `draft.scenes` as one story with a person in a place (`"direction": "[story: what we see]"`, last scene unchanged), using only the
>    verified facts. No computed numbers. Keep `question`, `answer`, `talk`, `title`.
> 2. Write `motion/lib/story/films/<chNN>-<name>.js` and set `draft.film` to that id.
> 3. Run `python -m core.cli agents apply-dev F` and read its `watch.jpg` (one frame a second). Fix and repeat until every second shows
>    what is being said, nobody blocks the camera, nothing is cropped, and there are no problems listed.
> Edit only F and your own film file. Never call a paid API. Reply with one line: file, film id, sheet path.

If a draft cannot be directed in time, leave it as it was: it is rendered with the `film` design. The director never reviews its own film:
step 2 does, with a fresh agent.

## 2. Review: two Opus subagents, nothing else

Split the files into two lists of about the same size, keeping each channel's files together.
Start **two** subagents with the Agent tool, `model: opus`, in the background, each with its list and
this instruction:

> You are the final reviewer and editor of these Shorts drafts. For each file F:
> 1. Run `python -m core.cli agents brief --role reviewer --draft F` and follow it exactly.
> 2. Write your JSON answer to `/tmp/review-<file name>` (with `"draft"` set to the full fixed draft if
>    you edited it, otherwise `null`).
> 3. Run `python -m core.cli agents apply-review F --review /tmp/review-<file name>`. It rebuilds the film. Read its new
>    `stills/watch.jpg` (one frame a second, next to the contact sheet) as a stranger would: if you would swipe before 25
>    seconds, or it reports a blocking problem, rewrite and apply again (at most 2 more times); then move on.
> Look at the contact sheet as a viewer would: does the first frame stop a thumb, does the middle surprise, is it
> clearly different from the channel's last films listed in the brief? Fix every "too similar:", "loses viewers:" and "no twist" problem
> yourself, not by rejecting: most first drafts are lists of facts, so expect to rewrite the narration from the first word, inside the
> verified facts, to the standard of the channel's example in the brief (`channels/<id>/config/example.yaml`).
> Never add facts, never call a paid API, never edit other files. Reply with one line per file:
> file, verdict, title.

Do not review, rewrite or re-run anything yourself, and do not start more subagents.

## 3. Accept, fill the empty channels, push once

```bash
python -m core.cli agents accept      # best reviewed drafts -> scripts/drafts (up to each channel's need); the rest are logged and removed
python -m core.cli agents needs       # channels still empty: the OpenAI drafts failed the fact check (fewer than 4 quotes on the pages)
```

Exactly 10 Shorts a day (P-39): `agents needs` lists only the channels whose 20:00 slot today is still empty; never write for
the others and never keep or produce spare drafts ahead. For every channel `agents needs` still lists above 0 (at most 1 each), write its Short with Claude before
pushing: one researcher subagent (`model: sonnet`, `agents brief <channel> --role researcher --count 1`), one
writer subagent (`model: sonnet`, `agents brief <channel> --role writer --topic <topic json>`, film directions)
and one reviewer subagent (`model: opus`, `agents brief --role reviewer --draft <draft json>`). Copy the draft
to `channels/<id>/scripts/drafts/` only if `python -m core.cli agents check <draft>` passes. Then:

```bash
git add -A channels/*/scripts state/agents motion/lib/film/props motion/lib/story/films
git commit -m "agents: reviewed drafts <today>" && git push origin main
```

The push starts the `daily` workflow. On the runner, where the network is open, it checks every quote
against its page again, drops what fails, narrates (OpenRouter), renders, runs QA and uploads.

## 4. Report

End with a short summary in Portuguese: props the developer drew (id and channel), accepted drafts per channel, what was rejected and why, and
the OpenAI spend of the morning run (`state/agents/<today>/openai-run.json`, field `spent_usd`).

## Rules the agents must keep

These are network rules 1–12 ([`../rules.md`](../rules.md)) and the brief:

- Facts and numbers come only from pages the code downloaded. A number of 10 or more, or with
  decimals, must be written in a verified fact. No computed ratios.
- The video is motion graphics only: there are no photos, footage or images to mention or credit.
- Work must be original: never copy another creator's video, script, title or story.
- Everything is in English.
