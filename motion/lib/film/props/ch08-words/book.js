/* ch08-words prop "book": an open dictionary in one pencil line. Contract: film_catalog.PROP_API["ch08-words"]. */
F.prop("ch08-words", "book", (api) => {
  const pts = [[0, -180], [-140, -220], [-400, -200], [-400, 200], [-140, 180], [0, 220], [140, 180], [400, 200], [400, -200], [140, -220], [0, -180], [0, 220]];
  for (let r = 0; r < 4; r++) pts.push([0, -120 + r * 80], [-320, -130 + r * 80], [-320, -120 + r * 80], [0, -110 + r * 80]);
  for (let r = 0; r < 4; r++) pts.push([0, -120 + r * 80], [320, -130 + r * 80], [320, -120 + r * 80], [0, -110 + r * 80]);
  return pts;
});
