# Third-party skills review (2026-12-15)

Installed at the owner's request by `scripts/install-skills.sh`, pinned to the reviewed commits, into
`.claude/skills/` (gitignored) and `~/.claude/skills/`. herk-edit-kit and OpenMontage are also kept whole in
`~/.claude/skill-repos/`, because their skills call scripts at their repo root.

**Review.** Every SKILL.md and script was searched for `curl | sh`, encoded payloads, secret or credential
reads, exfiltration endpoints and prompt-injection phrases. Nothing malicious was found. The network calls
in these scripts go only to the services the skills are for (FLUX, Pexels, Kie, MuAPI and so on), and only
when given that service's key.

| Repo | Licence | What it adds | Use here |
|---|---|---|---|
| remotion-dev/skills (already) | Remotion licence | Remotion APIs | **core**: our templates are Remotion |
| kajisho5/ffmpeg-skill | MIT | ffmpeg cut, loudness, captions, platform checks | **useful**: loudness and delivery checks |
| browser-use/video-use | MIT | conversational edit of real footage, manim | partial: we have no footage; manim for science channels later |
| howseen-ai/claude-motion-design | MIT | code-only motion-design pipeline (HTML + Playwright) | reference for motion and beat maps; its SFX search uses Mixkit (licence per file) |
| nateherkai/herk-edit-kit | MIT | HyperFrames, short-form-edit, video-storytelling, cut-silences | **ideas**: hook and payoff structure, SFX sync; HyperFrames is another renderer, not adopted |
| AgriciDaniel/claude-gif | MIT | GIF tools | low: GIFs are not a Shorts deliverable |
| nextlevelbuilder/ui-ux-pro-max-skill | MIT | UI/UX, banners, brand | dashboard and channel art |
| calesthio/OpenMontage | **AGPL-3.0** | 49 skills: ElevenLabs, music, SFX, STT, ffmpeg, manim, three.js... | local tool only; **never copy its code into this repo**. `faceswap`, `video-download` and its duplicate `remotion*` are not installed |
| appariciojunior/video-editor-skills | **CC BY-NC 4.0** | DaVinci Resolve vlog editing | **not for the monetised pipeline** (non-commercial licence) unless the author grants permission; its `edit-video` is installed as `ves-edit-video` |

**Not installed.** `faceswap` and `video-download`: impersonation and reuse of other creators' videos break
rules 5–7.

**Not run.** `make setup` (OpenMontage) and `playwright install` (the container already has Chromium, and
another download would not be found). Instead: `pip install imageio-ffmpeg numpy pillow playwright` and
`apt-get install gifsicle`.
