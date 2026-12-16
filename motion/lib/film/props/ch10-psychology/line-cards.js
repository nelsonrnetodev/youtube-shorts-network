/* ch10-psychology prop "line-cards": the two cards of a line-judgement (conformity) test: one reference line,
   three comparison lines. Contract (film_catalog.PROP_API["ch10-psychology"]): (g, t, api), standing on y = 0,
   about 70 x 60 px, thick ink outline. */
F.prop("ch10-psychology", "line-cards", (g, t, api) => {
  const { C } = api;
  for (const [x, lines] of [[-22, [34]], [24, [22, 34, 16]]]) {
    g.fillStyle = "#FFFFFF"; g.strokeStyle = C.ink; g.lineWidth = 4; F.rrect(g, x - 20, -62, 40, 58, 6); g.fill(); g.stroke();
    lines.forEach((h, k) => { const lx = x - (lines.length - 1) * 7 + k * 14; g.lineWidth = 4; g.strokeStyle = k === 1 && lines.length > 1 ? C.rose : C.ink;
      g.beginPath(); g.moveTo(lx, -12); g.lineTo(lx, -12 - h); g.stroke(); });
  }
});
