/* ch10-psychology prop "chocolate-box": an open box of chocolates tipped towards us: two rows of different pieces in paper cups, the
   lid standing behind with a ribbon. Now and then one piece lifts a little, as if it asked to be taken. */
F.prop("ch10-psychology", "chocolate-box", (g, t, api) => {
  const { C } = api, TAU = Math.PI * 2; g.lineJoin = g.lineCap = "round"; g.strokeStyle = C.ink;
  // the lid behind, with its ribbon
  g.fillStyle = C.rose; g.lineWidth = 3.6; g.beginPath(); g.moveTo(-33, -34); g.lineTo(-29, -62); g.lineTo(29, -62); g.lineTo(33, -34); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = C.butter; g.beginPath(); g.moveTo(-5, -34); g.lineTo(-4, -62); g.lineTo(4, -62); g.lineTo(5, -34); g.closePath(); g.fill(); g.lineWidth = 2; g.stroke();
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -60); g.bezierCurveTo(s * 6, -74, s * 21, -72, s * 15, -62); g.closePath(); g.fill(); g.stroke(); }
  // the tray: a top we look into and a front edge
  g.fillStyle = "#FFF7E8"; g.lineWidth = 3.6; g.beginPath(); g.moveTo(-32, -36); g.lineTo(32, -36); g.lineTo(39, -7); g.lineTo(-39, -7); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = C.rose; F.rrect(g, -40, -9, 80, 10, 3); g.fill(); g.stroke();
  const piece = (x, y, k, z) => { const up = k === 5 ? Math.max(0, Math.sin(t * 1.7)) ** 6 * 7 : 0;
    g.save(); g.translate(x, y); g.scale(z, z);
    g.fillStyle = C.butter; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU, r = 8.6 + (i % 2) * 1.2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.62); } g.closePath(); g.fill(); g.stroke();
    g.translate(0, -3 - up); g.fillStyle = ["#5A3322", "#7A4A2E", "#5A3322", "#F3E3C9", "#7A4A2E", "#5A3322", "#7A4A2E", "#5A3322"][k]; g.lineWidth = 2.4;
    if (k % 3 === 0) F.rrect(g, -6.5, -6, 13, 10, 3); else { g.beginPath(); g.ellipse(0, -1, 7, 5.6, 0, 0, TAU); } g.fill(); g.stroke();
    g.strokeStyle = k === 3 ? "#7A4A2E" : "#F3E3C9"; g.lineWidth = 1.5; g.beginPath(); if (k % 2) { g.moveTo(-4, -2); g.quadraticCurveTo(-1, -6, 1, -2); g.quadraticCurveTo(3, 1, 5, -3); } else { g.moveTo(-4, -4); g.lineTo(4, 1); g.moveTo(-1, -5); g.lineTo(5, -2); } g.stroke(); g.restore(); };
  for (let k = 0; k < 4; k++) piece(-22.5 + k * 15, -27, k, 0.84);
  for (let k = 0; k < 4; k++) piece(-26 + k * 17.4, -14, k + 4, 0.97);
});
