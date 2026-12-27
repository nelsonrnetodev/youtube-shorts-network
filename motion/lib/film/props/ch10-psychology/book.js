/* ch10-psychology prop "book": a thick old book that lifts and tilts as if it were being handed over; a ribbon marks a page. */
F.prop("ch10-psychology", "book", (g, t, api) => {
  const { C } = api, k = Math.sin(t * 2) * 0.5 + 0.5; g.save(); g.translate(0, -4 * k); g.rotate(-0.04 + 0.05 * k); g.scale(1.3, 1.3); g.lineJoin = g.lineCap = "round"; g.strokeStyle = C.ink; g.lineWidth = 4;
  g.fillStyle = "#FFF7E3"; F.rrect(g, -30, -17, 62, 16, 3); g.fill(); g.stroke(); g.lineWidth = 1.6; for (const y of [-13, -9, -5]) { g.beginPath(); g.moveTo(-24, y); g.lineTo(30, y); g.stroke(); }
  g.lineWidth = 4; g.fillStyle = "#4C7BD9"; F.rrect(g, -34, -25, 68, 9, 4); g.fill(); g.stroke(); F.rrect(g, -34, -3, 68, 7, 3); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-32, -21); g.quadraticCurveTo(-43, -11, -32, 1); g.stroke();
  g.fillStyle = C.rose; g.beginPath(); g.moveTo(12, -2); g.lineTo(12, 13); g.lineTo(16, 9); g.lineTo(20, 13); g.lineTo(20, -2); g.closePath(); g.fill(); g.lineWidth = 2.6; g.stroke(); g.restore();
});
