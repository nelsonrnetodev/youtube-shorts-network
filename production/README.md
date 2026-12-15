# Editing templates (Remotion)

One composition, `Short` (1080×1920, 30 fps), renders any channel: the props come from
`core/production/timeline.py` and pick the channel's template. See `docs/production/README.md`.

```bash
npm ci
npm run dev          # Remotion Studio with src/sample.json as the default props
npx tsc --noEmit     # type check
```
Renders are made from the repository root with `python -m core.cli produce <script>`.
