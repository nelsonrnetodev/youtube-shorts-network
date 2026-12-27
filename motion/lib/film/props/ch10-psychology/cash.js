/* ch10-psychology prop "cash": a small stack of banknotes with a paper band; the top note lifts as if it were being taken back. */
F.prop("ch10-psychology", "cash", (g, t, api) => {
  const { C } = api, lift = Math.max(0, Math.sin(t * 1.8)); g.lineJoin = "round"; g.strokeStyle = C.ink; g.lineWidth = 4;
  const note = (y, a, x = 0) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = "#7CC79A"; F.rrect(g, -42, -15, 84, 17, 4); g.fill(); g.stroke(); g.restore(); };
  for (let k = 0; k < 4; k++) note(-k * 10, k % 2 ? 0.02 : -0.02, k % 2 ? 2 : -2);
  g.save(); g.translate(6 * lift, -46 - 16 * lift); g.rotate(-0.06 - 0.12 * lift); g.fillStyle = "#A9E0BE"; F.rrect(g, -44, -36, 88, 40, 5); g.fill(); g.stroke(); F.circle(g, 0, -16, 11, "#FFFFFF", C.ink, 3); g.lineWidth = 3; g.beginPath(); g.moveTo(-32, -27); g.lineTo(-22, -27); g.moveTo(22, -5); g.lineTo(32, -5); g.stroke(); g.restore();
});
