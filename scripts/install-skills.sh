#!/usr/bin/env bash
# Install the Claude Code skills this project uses, pinned to reviewed commits.
#
#   bash scripts/install-skills.sh            # install into .claude/skills (project) and ~/.claude/skills (user)
#   bash scripts/install-skills.sh --project  # project only
#
# Sources (official):
#   anthropics/skills   — Apache-2.0 (each skill ships its LICENSE.txt)
#   remotion-dev/skills — Remotion skills; Remotion itself is free for individuals and
#                         organizations with up to 3 people, a company license is required above that.
# Skills are NOT committed to this repo (see .gitignore); re-run this script in each new environment.
set -euo pipefail

ANTHROPIC_REPO="https://github.com/anthropics/skills.git"
ANTHROPIC_REF="c82f95bc9d46711013adb11f692bcd915f559ce0"
REMOTION_REPO="https://github.com/remotion-dev/skills.git"
REMOTION_REF="5aa7ec5dea3e3f8dcb97345393b05a4f43648e1a"

ANTHROPIC_SKILLS=(
  canvas-design      # posters, logos, banners as PNG/PDF (Phase 3 branding)
  algorithmic-art    # generative visuals, textures, backgrounds
  theme-factory      # consistent color/type themes per channel
  frontend-design    # dashboard UI (Phase 4)
  web-artifacts-builder
  webapp-testing     # Playwright checks for the dashboard
  docx pdf pptx xlsx # document formats: reports, style guides, decks, spreadsheets
  skill-creator      # build the network's own skills (script writer, QA gate...)
  mcp-builder        # MCP servers for YouTube/analytics integrations
)

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGETS=("$ROOT/.claude/skills")
[[ "${1:-}" == "--project" ]] || TARGETS+=("$HOME/.claude/skills")

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

fetch() { # repo ref dir
  git init -q "$3"
  git -C "$3" remote add origin "$1"
  git -C "$3" fetch -q --depth 1 origin "$2"
  git -C "$3" checkout -q FETCH_HEAD
}

fetch "$ANTHROPIC_REPO" "$ANTHROPIC_REF" "$WORK/anthropic"
fetch "$REMOTION_REPO" "$REMOTION_REF" "$WORK/remotion"

for target in "${TARGETS[@]}"; do
  mkdir -p "$target"
  for s in "${ANTHROPIC_SKILLS[@]}"; do
    rm -rf "${target:?}/$s"
    cp -R "$WORK/anthropic/skills/$s" "$target/$s"
  done
  for d in "$WORK/remotion/skills"/*/; do
    s="$(basename "$d")"
    rm -rf "${target:?}/$s"
    cp -R "$d" "$target/$s"
  done
  echo "Installed $(ls "$target" | wc -l) skills into $target"
done
echo "Start a new Claude Code session (or reload) for new skills to be picked up."
