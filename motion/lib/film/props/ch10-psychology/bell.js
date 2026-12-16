/* ch10-psychology prop "bell": a desk bell that rings now and then (conditioning experiments).
   Contract: film_catalog.PROP_API["ch10-psychology"]. */
F.prop("ch10-psychology", "bell", (g, t, api) => {
  const { C } = api, ring = Math.max(0, Math.sin(t * 2.2)) ** 8;
  g.fillStyle = "#F2C14E"; g.strokeStyle = C.ink; g.lineWidth = 5;
  g.beginPath(); g.moveTo(-34, -8); g.bezierCurveTo(-34, -60, 34, -60, 34, -8); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#FFFFFF"; F.rrect(g, -40, -10, 80, 10, 4); g.fill(); g.stroke();
  F.circle(g, 0, -56 + ring * -4, 6, C.ink);
  if (ring > 0.2) { g.strokeStyle = F.rgba(C.ink, ring); g.lineWidth = 3; for (const sx of [-1, 1]) { g.beginPath(); g.arc(0, -36, 52, sx > 0 ? -0.6 : Math.PI - 0.0, sx > 0 ? 0.0 : Math.PI + 0.6); g.stroke(); } }
});
