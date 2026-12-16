#!/usr/bin/env bash
# The daily production run on a fresh cloud machine (or any machine), end to end.
#
#   bash scripts/daily.sh            # set up, run `daily`, commit + push state/
#   bash scripts/daily.sh --plan     # set up and show what would happen; nothing changes, nothing is spent
#
# Needs: Python 3.11+, Node 22+, ffmpeg, Chrome/Chromium (HyperFrames finds it; REMOTION_BROWSER for legacy), git push access.
# OpenRouter credit is read and guarded by the run itself (network.yaml production:*).
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

pip install -q -r requirements.txt
python core/brand/fetch_fonts.py >/dev/null
[ -d production/node_modules ] || (cd production && npm ci --no-audit --no-fund --loglevel=error)
[ -d motion/node_modules ] || (cd motion && npm ci --no-audit --no-fund --loglevel=error)   # P-24 video engine
if [ -z "${REMOTION_BROWSER:-}" ]; then
  REMOTION_BROWSER="$(find /opt/pw-browsers -type f -name chrome-headless-shell 2>/dev/null | head -1)"
  export REMOTION_BROWSER
fi

if [ "${1:-}" = "--plan" ]; then
  python -m core.cli state load
  python -m core.cli daily --plan --local
  exit 0
fi

python -m core.cli daily
git add state/
if ! git diff --cached --quiet; then
  git -c user.name="Pipeline" -c user.email="noreply@anthropic.com" commit -q -m "daily run $(date -u +%F): state snapshot"
  for i in 1 2 3 4; do git push -q origin HEAD && break || sleep $((2 ** i)); done
fi
