/* ch10-psychology prop "group-of-people": an Asch line-test panel in miniature — four blob confederates of
   different colours and sizes, and one distinct participant (lavender, in front, a touch bigger). One by one the
   confederates pop the same wrong answer (a short rose line in a bubble); the participant looks back and forth,
   wobbles, then gives the same answer. Contract (film_catalog.PROP_API["ch10-psychology"]): (g, t, api),
   standing on y = 0, about 70 x 60 px, thick ink outline. */
F.prop("ch10-psychology", "group-of-people", (g, t, api) => {
  const { C, blob } = api, CYC = 6, u = t % CYC;
  const bubble = (x, y, p, wrong) => {
    if (p <= 0) return; const k = 1.35 * (Math.min(1, p * 1.25) - Math.max(0, p - 0.8) * 0.25);
    g.save(); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#FFFFFF"; g.strokeStyle = C.ink; g.lineWidth = 2.2; F.rrect(g, -6, -9, 12, 12, 4); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-2, 3); g.lineTo(0, 6); g.lineTo(2, 3); g.fill();
    g.strokeStyle = wrong ? C.rose : C.ink; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, -1); g.lineTo(0, -6); g.stroke();   // the short (wrong) line
    g.restore(); };
  // the four confederates, back row, answering in turn
  const crew = [[-28, 10.5, C.sky], [-9, 9.5, C.mint], [10, 11, C.butter], [29, 10, C.blush]];
  crew.forEach(([x, s, col], k) => {
    const at = 0.5 + k * 0.7, p = F.clamp((u - at) / 0.25), hop = p > 0 && p < 1 ? Math.sin(p * Math.PI) * 2 : 0;
    blob(g, x, -16 - hop, s, col, t, { seed: k * 3 + 1, look: 0.15, mouth: p > 0 ? -1 : 0 });
    bubble(x, -16 - s * 1.15 - 12, p, true); });
  // the participant: hesitates (looks along the row, wobbles), then conforms
  const doubt = F.clamp((u - 3.2) / 1.2), give = F.clamp((u - 4.6) / 0.3), wob = doubt > 0 && give <= 0 ? Math.sin(u * 14) * 0.12 : 0;
  const look = give > 0 ? 0.1 : doubt > 0 ? Math.sin(u * 3.5) * 0.9 : -0.5;
  blob(g, 18, 0, 13.5, "#C9B6F2", t, { seed: 9, look, tilt: wob, mouth: give > 0 ? -1 : 0, squash: give > 0 && give < 1 ? 0.06 : 0 });
  if (doubt > 0 && give <= 0) for (let k = 0; k < 3; k++) { const a = F.clamp(doubt * 3 - k); if (a > 0) F.circle(g, 34 + k * 5, -14 - k * 5, 1.8 * a, C.ink); }   // thinking dots
  bubble(40, -20, give, true);
});
