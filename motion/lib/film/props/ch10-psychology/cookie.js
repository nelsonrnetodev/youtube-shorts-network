/* ch10-psychology prop "cookie": a chocolate-chip cookie. Contract: film_catalog.PROP_API["ch10-psychology"]. */
F.prop("ch10-psychology", "cookie", (g, t, api) => {
  const { C } = api;
  g.fillStyle = "#E8B873"; g.strokeStyle = C.ink; g.lineWidth = 5; g.beginPath(); g.ellipse(0, -28, 36, 28, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  for (const [x, y] of [[-14, -38], [10, -44], [16, -22], [-8, -18], [0, -32]]) F.circle(g, x, y, 5, "#5A3A26");
});
