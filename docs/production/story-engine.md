# The story engine (P-48)

One Short = one take. A place, a person who wants something, and a camera that follows what happens to them. The words on screen
only name what the viewer is already looking at.

Study two films before writing one: `motion/lib/story/films/ch06-bad-apple.js` (characters, a message that travels) and
`motion/lib/story/films/ch05-warning-never-arrived.js` (people, several places joined without a cut).

## What makes it a story

- **Somebody, somewhere.** The viewer ("you") or a named role is in the picture from the first frame and is still there at the end.
- **Cause and effect.** Each sentence changes something in the world. If a sentence changes nothing, cut the sentence.
- **No cuts.** Go from one place to the next by moving the camera, following an object, or letting the world change around it.
- **Few words.** The title (first seconds), at most one or two labels at a time, always hanging from a thing. Captions do the rest.
- **The last picture answers the first.** Then the subscribe call.

## The file

`/* sound: {"music","turn","air":[[from,to,name,vol]],"fx":[[cue,name,vol]]} */` on the first line, then
`STORY((S, q) => ({ title, titleUntil, camera, shade, update(t), labels, over(g, t) }))`.

- `q("words")` is the time the narration says those words (`q("no", 2)` = the second time); sound cues are the same words, `"no#2"`,
  `"word+0.4"`, `"s3"`, `"end-1"`. A cue the narration never says stops the build. Names of music and sounds: `core/production/motion/score.py`.
- `camera`: keys `{ t, at, az, el, d, f, e }`. `at` is a point or a function; `az` 0 looks from +z, positive goes round to +x; at `f` 36 the
  visible width is about `0.365 * d`. The captions sit about 76% down: keep faces and action above.
- `labels`: `{ text, to, from, until, dx, dy, bg, color }`.
- Time: `S.tw(t, start, dur, ease)`, `S.on(t, a, b)`, `S.keys(t, [[t, value, ease]])`. Eases: `io2 io3 in2 in3 out2 out3 back lin`.
- Cast (`cast.js`): `S.person({...})` with `.act(t, [[time, pose]])`, `.mood`, `.look`, `.reach`; `S.face` puts a face on any object.
- Sets (`sets.js`): trees, houses, rooms, tables, cars, water, weather, letters, screens, `S.earth`, `S.globePatch`, `S.globeLine`.
- `update(t)` depends on `t` only. No randomness, clock, network or page access: the build refuses them.

## Checks and rendering

`agents apply-dev <draft>` builds the film with estimated timings and draws `watch.jpg`, free. The code then checks: film id, sound cues,
numbers in narration and labels against the verified facts, no page errors, no blank or frozen stretch. `capture.py` renders it frame by
frame (about 3 minutes with 4 cores; `STORY_WORKERS` sets how many browsers draw at once).
