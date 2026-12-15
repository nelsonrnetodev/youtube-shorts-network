# Architecture (Phase 4)

> **Date:** 2026-12-15 · **Status:** built and tested with mocked YouTube calls. Nothing has
> been uploaded: no channel is connected yet (each owner must authorize once, see §5).

## 1. Principles
1. **YAML holds the strategy, SQLite holds the operation.** `channels/<id>/config/channel.yaml` and
   `network/network.yaml` are the source of truth for what a channel is. `data/network.db` (gitignored)
   holds ideas, scripts, assets, videos, QA runs, uploads and metrics. Adding a channel = adding a folder.
2. **Nothing reaches YouTube without a person.** The automated QA gate makes a video *eligible*;
   a named reviewer signs it off after watching the render (doc 05 §4, item 1).
3. **Official APIs only.** YouTube Data API v3 for uploads, YouTube Analytics API v2 for metrics,
   Studio CSV export for what the API does not expose. No scraping, no browser automation of Studio.
4. **Dry run by default.** `publish` prints and records the exact request; `--live` is required to send.
5. **No invented numbers.** Empty data shows as empty. Thresholds that are guesses are marked `hypothesis: true`.
6. **Standard library first.** The pipeline needs only Python 3.11+ and PyYAML (no Google client library).

## 2. Flow
```
idea (config or manual)
  └─ new-script ─> channels/<id>/scripts/<slug>.md   (Markdown + YAML front matter)
       └─ add-script ─> videos.status = scripted
            └─ set-render ─> produced
                 └─ qa ─> qa_passed | qa_failed (fix, re-run)
                      └─ approve --reviewer ─> approved   (stores sha256 of script + render)
                           └─ schedule --apply ─> scheduled (publish_at in UTC)
                                └─ publish --live ─> published (uploaded as private + publishAt)
                                     └─ metrics / import-studio ─> metrics_daily ─> dashboard, tiers
any state before upload ─ reject ─> rejected
```
Editing a script or render after sign-off resets the video to `produced`, and `publish` refuses any
file whose bytes differ from what was signed off.

## 3. Modules
| Module | Role |
|---|---|
| `core/db/__init__.py` | Schema (10 tables), `connect()`, `sync_channels()` (YAML -> DB) |
| `core/pipeline/scripts.py` | Script format parser, narration word count, duration estimate, 5-gram shingles |
| `core/pipeline/qa.py` | Policy gate: originality checklist 1-9 (doc 02 §5) + Shorts/metadata rules S1-S7 |
| `core/pipeline/flow.py` | State transitions, asset licence register, human sign-off with fingerprint |
| `core/pipeline/schedule.py` | Slots from `network.yaml` (ET -> UTC, DST-aware), tier cadence, Series episode order |
| `core/pipeline/tiers.py` | Monthly tier review against the network median; recommendation only |
| `core/youtube/auth.py` | OAuth 2.0 (installed-app flow), one refresh token per channel |
| `core/youtube/publish.py` | `videos.insert` (resumable), `thumbnails.set`, Series playlists, daily cap |
| `core/analytics/ingest.py` | Analytics API: channel and per-video daily rows, Shorts filter, `engagedViews` |
| `core/analytics/studio_csv.py` | Studio CSV import for "Viewed vs. swiped away" |
| `core/dashboard/build.py` | Static HTML dashboard (`data/dashboard/index.html`), light/dark, empty states |
| `core/cli.py` | One command line for all of it: `python -m core.cli --help` |

## 4. Upload request (always explicit)
```json
{"snippet": {"title": "...", "description": "... + series line + fiction note + Sources + Credits",
             "tags": [...], "categoryId": "24", "defaultLanguage": "en", "defaultAudioLanguage": "en"},
 "status": {"privacyStatus": "private", "publishAt": "2027-02-06T02:00:00Z", "selfDeclaredMadeForKids": false,
            "containsSyntheticMedia": false, "embeddable": true, "license": "youtube"},
 "paidProductPlacementDetails": {"hasPaidProductPlacement": false}}
```
Why each field is explicit: a blank `privacyStatus` means **public**; `publishAt` needs `private`;
`hasPaidProductPlacement` no longer defaults to false (2026-11-16); `containsSyntheticMedia` is our
disclosure duty (doc 03). Category ids: 24 Entertainment (horror), 26 Howto & Style (food),
27 Education, 28 Science & Technology.

Limits: the project default is 100 `videos.insert` calls a day; we stop at 40 (`network.yaml: publishing`).
At full Scale tier the network needs at most 30 a day. Uploads are only attempted for videos due
within the next 48 h, and never less than 60 min before `publishAt`.

## 5. Secrets and accounts
| Secret | Used for | Where |
|---|---|---|
| `YOUTUBE_API_KEY` | read-only research (public data) | environment / GitHub secret (already set) |
| `YT_CLIENT_ID`, `YT_CLIENT_SECRET` | OAuth client (type "Desktop app") | environment of the machine that runs `publish`/`metrics` |
| `YT_<CHANNEL>_REFRESH_TOKEN` | one per channel, e.g. `YT_CH09_HORROR_REFRESH_TOKEN` | same |

To connect a channel: `python -m core.cli auth ch09-horror --write-to token.txt`, sign in with the
Google account that owns that channel, paste the code, store the file's content as the secret, delete
the file. Proposal P-19: use a **new Google Cloud project for this network** rather than the
`canalyoutube` one, so upload quota and any policy action stay separate.

## 6. Where it runs
`data/network.db` is a local file, so the operating jobs run on the one machine that keeps it
(the owner's computer or a small server). Example crontab (times in the machine's zone):
```
15 6 * * *   cd /path/youtube-shorts-network && python -m core.cli metrics && python -m core.cli dashboard
0 */6 * * *  cd /path/youtube-shorts-network && python -m core.cli publish --live >> data/publish.log 2>&1
```
GitHub Actions runs only the tests (`.github/workflows/tests.yml`). Moving the operation to Actions
would need a persistent database (e.g. a managed Postgres); that is a later decision, not needed for launch.

## 7. Known gaps (to close in Phase 5/6)
- **Studio CSV column names** are matched loosely (`studio_csv.PATTERNS`); confirm with the first real export.
- **Similarity threshold 0.25** is a hypothesis; recalibrate after 60 scripts.
- **Gore/profanity list** is a short word list, a first filter only; the human review is the real check.
- **Per-video Analytics** uses one request per video (fine at this scale: ~30 uploads/day at most).
- Comment moderation, community posts and Shorts content links are done in Studio by a person.
