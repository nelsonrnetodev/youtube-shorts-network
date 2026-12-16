# Agents runbook: the daily Claude Code session (P-28)

This is what the scheduled Claude Code session does every day at 08:30 America/Sao_Paulo. It uses
the owner's Claude plan. **Never call OpenRouter or any other paid model API from this session.**
OpenRouter is for narration only, and narration runs later in GitHub Actions.

Each channel has three agents, run as separate subagents with the Agent tool. Each role has its own
model (P-29), passed as the Agent tool's `model` parameter. The heavy, checkable work goes to the
cheaper models; judgement goes to the strongest one:

| Agent | Model | Job | Output |
|---|---|---|---|
| researcher | `haiku` | Finds topics and facts on the web, with verbatim quotes | `topics.json` |
| writer (and revision) | `sonnet` | Writes the narration and the scene directions | a draft file |
| reviewer | `opus` | Scores the draft and decides pass / revise / reject | the draft file, with its review |

The researcher can use the cheapest model because its output is checked by code: every quote is
fetched again and must be on the page (`sources.verify`), so a weak fact is dropped, not published.
The reviewer is the last check before publication, so it gets the best model. Never give a role a
stronger model than this table says: the plan's 5-hour limit is shared by all 30 agents.

The session itself only orchestrates them. It does not research, write or review.

## 0. Setup

```bash
cd youtube-shorts-network && git pull -q origin main
pip install -q -r requirements.txt
(cd motion && npm ci --no-audit --no-fund)    # the icon list comes from lucide-static
mkdir -p /tmp/agents
python -m core.cli agents needs               # JSON: channel -> Shorts to write
```

Skip every channel whose number is 0. If all are 0, stop: there is nothing to write today.

## 1. Per channel: run up to 5 channels at a time

Here `CH` is the channel id, `N` is its number from step 0 and `W=/tmp/agents/CH`.

**Researcher** (`model: haiku`). Give a subagent the output of
`python -m core.cli agents brief CH --role researcher --count N`, plus this instruction:

> Use WebSearch to find pages and WebFetch to read them. Copy each quote verbatim from the page you
> read: it will be checked word for word against the live page. Prefer official and primary sources.
> Write only the JSON object to `W/topics.json`.

For ch09 (fiction), there are premises instead of facts.

**Writer** (`model: sonnet`). Use one subagent per channel; it writes all of the channel's drafts. Pick the N best
topics: a topic needs at least 4 facts, fiction needs none. Write each topic object to
`W/topic-k.json` for k = 1..N. Give the subagent the output of
`python -m core.cli agents brief CH --role writer --topic W/topic-k.json` for each k, plus this
instruction:

> For each k, write `W/draft-k.json` as `{"channel": "CH", "date": "<today>", "topic": <topic k>,
> "draft": <your JSON>, "review": {}}`. Then run `python -m core.cli agents check W/draft-k.json`
> and fix every blocking problem except "reviewer did not pass" (no review yet).

**Reviewer** (`model: opus`). Use one NEW subagent per channel, never the writer. Give it the output of
`python -m core.cli agents brief CH --role reviewer --draft W/draft-k.json` for each k, plus this
instruction:

> Judge each draft strictly and on its own: you are the last check before publication. Put your
> JSON answer in the "review" field of each draft file.

**Revision.** One round at most, only for the drafts marked "revise":

1. A writer subagent (`model: sonnet`) gets `python -m core.cli agents brief --role writer --draft W/draft-k.json`,
   which carries the reviewer's notes. It rewrites the draft and clears "review".
2. A new reviewer subagent (`model: opus`) reviews it again.

If a draft still does not pass, or its verdict is "reject", drop it. An empty slot is better than a
weak Short.

**Accept.** When `python -m core.cli agents check W/draft-k.json` exits 0, copy the file to
`channels/CH/scripts/drafts/<today>-<n>.json`. Here `n` is 1, 2, … and must not be in use yet in
that folder for today.

## 2. Hand-off: one push

```bash
git add channels/*/scripts/drafts && git commit -m "agents: drafts <today>" && git push origin main
```

Use one commit and one push at the end. The push starts the `daily` workflow. On the runner, where
the network is open, the workflow:

1. checks every quote against its page;
2. drops facts that fail;
3. runs the checks again;
4. narrates (OpenRouter), renders, runs QA and uploads.

## 3. Report

End with a short summary:

- the drafts per channel;
- what was dropped and why;
- the link to the workflow run (`gh api repos/nelsonrnetodev/youtube-shorts-network/actions/runs?per_page=1`).

## Rules the agents must keep

These are network rules 1–12 (README) and the brief:

- Facts and numbers come only from pages the researcher actually read. A number of 10 or more, or with
  decimals, must be written in a verified fact. No computed ratios.
- The video is motion graphics only: there are no photos, footage or images to mention or credit.
- Work must be original: never copy another creator's video, script, title or story.
- Everything is in English.
