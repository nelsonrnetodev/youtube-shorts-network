# Run requests

A Claude Code session cannot start a GitHub workflow (the Actions API is closed to it), so it asks
for a live `daily` run by pushing a file here: `<UTC time>-<reason>.txt`, one line saying why.
Every push to this folder starts one live run of the `daily` workflow (`.github/workflows/daily.yml`).
