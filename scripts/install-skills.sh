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
#   Third-party video skills (requested by the owner, reviewed 2026-12-15, see docs/production/skills.md):
#   howseen-ai/claude-motion-design MIT · kajisho5/ffmpeg-skill MIT · AgriciDaniel/claude-gif MIT
#   browser-use/video-use MIT · nateherkai/herk-edit-kit MIT · nextlevelbuilder/ui-ux-pro-max-skill MIT
#   calesthio/OpenMontage AGPL-3.0 (use as a local tool only; never copy its code into this repo)
#   appariciojunior/video-editor-skills CC BY-NC 4.0 (NON-COMMERCIAL: reference only, not for the
#                                         monetized pipeline unless the author grants permission)
# Skills are NOT committed to this repo (see .gitignore); re-run this script in each new environment.
# On a name clash the first installed skill wins; later ones get a repo prefix (e.g. ves-edit-video).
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

# name|repo|ref|path inside repo|prefix for clashes|skills to skip
THIRD_PARTY=(
  "herk|https://github.com/nateherkai/herk-edit-kit.git|10511e5af86fc47756ea89803b397422e2d89284|.claude/skills|herk|"
  "ffmpeg-skill|https://github.com/kajisho5/ffmpeg-skill.git|041d3f3a8ef97c76a248ea68db72eff2271f3cf9|skills|ffs|"
  "motion|https://github.com/howseen-ai/claude-motion-design.git|3d90d349ef3fdde9b7e89de4df4a2159c9e8697f|skill|cmd|"
  "video-use|https://github.com/browser-use/video-use.git|43cfc566833548093455c9d4a46bd69913b7e552|skills|vu|"
  "gif|https://github.com/AgriciDaniel/claude-gif.git|7bb7e475612e7003351ea4d4186985b9c282659f|skills|gif|"
  "uiux|https://github.com/nextlevelbuilder/ui-ux-pro-max-skill.git|425e9b04ff3f37abb03b75401cb1861e521681fa|.claude/skills|uiux|"
  # faceswap / video-download: impersonation and re-use of other people's videos break rules 5-7.
  # remotion*: the official remotion-dev skills above already cover these.
  "openmontage|https://github.com/calesthio/OpenMontage.git|5e978c76d30dd8f209f27ef332be02099ec2807e|.claude/skills|om|faceswap video-download remotion remotion-best-practices"
  "ves|https://github.com/appariciojunior/video-editor-skills.git|6709678d7d5b169149e13480428e12b0f09a47f0|skills|ves|"
)
# Repos whose skills call scripts at the repo root are also kept whole, here:
REPO_HOME="$HOME/.claude/skill-repos"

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

for entry in "${THIRD_PARTY[@]}"; do
  IFS="|" read -r name repo ref _ _ _ <<<"$entry"
  fetch "$repo" "$ref" "$WORK/$name"
done

install_one() { # src target name
  rm -rf "${2:?}/$3"
  cp -R "$1" "$2/$3"
  # keep the frontmatter name equal to the folder name so clashes stay resolved
  sed -i "0,/^name:.*/s//name: $3/" "$2/$3/SKILL.md"
}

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
  declare -A seen=()
  for s in "$target"/*/; do seen["$(basename "$s")"]=1; done
  for entry in "${THIRD_PARTY[@]}"; do
    IFS="|" read -r name _ _ sub prefix skip <<<"$entry"
    for d in "$WORK/$name/$sub"/*/; do
      s="$(basename "$d")"
      [[ -f "$d/SKILL.md" ]] || continue
      [[ " $skip " == *" $s "* ]] && continue
      dest="$s"; [[ -n "${seen[$s]:-}" ]] && dest="$prefix-$s"
      install_one "$d" "$target" "$dest"; seen["$dest"]=1
    done
  done
  # video-use ships its main skill at the repo root, with helpers/ beside it
  mkdir -p "$target/video-use"
  cp "$WORK/video-use/SKILL.md" "$target/video-use/"
  cp -R "$WORK/video-use/helpers" "$target/video-use/"
  unset seen
  echo "Installed $(ls "$target" | wc -l) skills into $target"
done
mkdir -p "$REPO_HOME"
for name in herk openmontage; do
  rm -rf "${REPO_HOME:?}/$name"; rm -rf "$WORK/$name/.git"; cp -R "$WORK/$name" "$REPO_HOME/$name"
done
echo "Full copies of herk-edit-kit and OpenMontage are in $REPO_HOME (their skills call repo scripts)."
echo "Start a new Claude Code session (or reload) for new skills to be picked up."
