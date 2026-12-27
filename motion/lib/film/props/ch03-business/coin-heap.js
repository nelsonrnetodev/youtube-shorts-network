/* ch03-business prop "coin-heap": what the check turned into. A small paper check leans at the foot of a hill of gold coins; the
   hill builds up row by row and more coins keep dropping onto it.
   Contract: film_catalog.PROP_API["ch03-business"] — (g, p, t, api), centred on 0,0 inside about 700 × 700 px. */
F.prop("ch03-business", "coin-heap", (g, p, t, api) => {
  const { C } = api, E = F.ease, N = 11, RW = 34, top = 60 - N * 38;
  const coin = (x, y, r, k) => { g.save(); g.translate(x, y); g.rotate((F.noise(k * 2.7, 3) - 0.5) * 0.5); g.beginPath(); g.ellipse(0, 7, r, r * 0.42, 0, 0, 7); g.fillStyle = C.gilt2; g.fill(); g.beginPath(); g.ellipse(0, 0, r, r * 0.42, 0, 0, 7); g.fillStyle = C.gilt; g.fill(); g.strokeStyle = C.gilt2; g.lineWidth = 3; g.stroke(); g.beginPath(); g.ellipse(0, -1, r * 0.62, r * 0.24, 0, 0, 7); g.stroke(); g.restore(); };
  api.shadow(g, 640, 130, 0, 12);
  // the hill, back to front, bottom to top
  for (let r = 0; r < N; r++) { const n = N - r, q = F.seg(p, r / N * 0.75, r / N * 0.75 + 0.25); if (q <= 0) continue;
    for (let k = 0; k < n; k++) { const id = r * 17 + k, x = (k - (n - 1) / 2) * 56 + (F.noise(id, 1) - 0.5) * 20, y = 44 - r * 38 + (F.noise(id, 9) - 0.5) * 12; g.globalAlpha = Math.min(1, q * 2); coin(x, y - (1 - E.out3(q)) * 160, RW, id); } }
  g.globalAlpha = 1;
  // coins that keep coming
  if (p > 0.8) for (let k = 0; k < 7; k++) { const u = (t * 0.9 + k / 7) % 1, side = (k % 2 ? 1 : -1) * (18 + k * 30), y1 = top + 26 + Math.abs(side) * 1.36, y = F.lerp(y1 - 260, y1, u * u); g.globalAlpha = Math.min(1, u * 5, (1 - u) * 8); coin(side, y, RW * 0.9, k * 5 + 1); }
  g.globalAlpha = 1;
  // glints
  for (let k = 0; k < 6; k++) { const a = Math.max(0, Math.sin(t * 2.6 + k * 1.9)) * F.seg(p, 0.7, 1), x = (k - 2.5) * 74, y = -30 - ((k * 97) % 5) * 42 * (1 - Math.abs(k - 2.5) / 4); F.stroke(g, [[x - 15 * a, y], [x + 15 * a, y]], "#FFFFFF", 4 * a); F.stroke(g, [[x, y - 15 * a], [x, y + 15 * a]], "#FFFFFF", 4 * a); }
  // the little check that started it
  g.save(); g.translate(0, 34); g.rotate(-0.09); const z = E.back(F.seg(p, 0, 0.3)); g.scale(z, z); F.rrect(g, -120, -58, 240, 116, 7); g.fillStyle = "#F3EEDC"; g.fill(); g.strokeStyle = "#2F6B5D"; g.lineWidth = 4; g.stroke(); g.fillStyle = "#2F6B5D"; g.fillRect(-120, -58, 240, 12);
  F.text(g, "$100,000", 0, 16, { family: "Playfair Display", size: 46, weight: 900, color: "#1D3C6E", align: "center", keep: true, free: true, stroke: "rgba(0,0,0,0)", lw: 1 });
  F.stroke(g, [[-100, 38], [-20, 38]], "#8B9A90", 4); F.stroke(g, [[20, 40], [34, 28], [44, 42], [58, 26], [70, 40], [100, 34]], "#1D3C6E", 4, 1, { smooth: true }); g.restore();
});
