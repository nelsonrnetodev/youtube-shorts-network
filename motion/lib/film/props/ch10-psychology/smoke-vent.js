/* ch10-psychology prop "smoke-vent": a wall vent puffing smoke (the smoke-filled room experiment).
   Contract: film_catalog.PROP_API["ch10-psychology"]. */
F.prop("ch10-psychology", "smoke-vent", (g, t, api) => {
  const { C } = api;
  g.fillStyle = "#D9D4E2"; g.strokeStyle = C.ink; g.lineWidth = 4; F.rrect(g, -34, -40, 68, 40, 6); g.fill(); g.stroke();
  for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-26, -32 + k * 9); g.lineTo(26, -32 + k * 9); g.stroke(); }
  for (let k = 0; k < 5; k++) { const ph = (t * 0.35 + k / 5) % 1, r = 10 + ph * 26;
    g.globalAlpha = 0.8 * (1 - ph); g.fillStyle = "#B9B4C2"; F.circle(g, Math.sin(ph * 5 + k) * 14, -48 - ph * 90, r, "#B9B4C2", C.ink, 2); g.globalAlpha = 1; }
});
