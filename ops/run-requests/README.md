# Run requests

A Claude Code session cannot start a GitHub workflow (the Actions API is closed to it), so it asks
for a live `daily` run by pushing a file here: `<UTC time>-<reason>.txt`, one line saying why.
A line `redo: 114 115` also replaces those uploads of today (P-41, P-48): only while they are private and more than 90 minutes from
their publish time, only when the new script passed its review and its film passes preflight. It needs the owner's go-ahead.

Every push to this folder starts one live run of the `daily` workflow (`.github/workflows/daily.yml`).
