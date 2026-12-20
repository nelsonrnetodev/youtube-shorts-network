/* ch09-horror prop "lookout-tower-window": a tall narrow fire-tower window, its worn wooden frame and
   cross bars around fogged, slightly warped glass; beyond it the dense black pines under the moon, which lean
   in a little closer the longer you look while shadows slide between them.
   Contract (film_catalog.PROP_API["ch09-horror"]): (g, t, o, api), centred on 0,0, about 700 × 500 px. */
F.prop("ch09-horror", "lookout-tower-window", (g, t, o, api) => {
  const { C, MOON, glow } = api, X = 150, Y = 240, lean = 1 - Math.exp(-t / 22);
  // the wooden frame (shadow cast by the closer shot falls from this silhouette)
  g.fillStyle = "#2A1C11"; F.rrect(g, -X - 46, -Y - 46, 2 * X + 92, 2 * Y + 92, 6); g.fill();
  g.shadowColor = "transparent";
  g.save(); g.beginPath(); g.rect(-X, -Y, 2 * X, 2 * Y); g.clip();
  // night sky and the moon behind the forest
  const sky = g.createLinearGradient(0, -Y, 0, Y); sky.addColorStop(0, "#34465C"); sky.addColorStop(0.5, "#1C2837"); sky.addColorStop(1, "#0B1016");
  g.fillStyle = sky; g.fillRect(-X, -Y, 2 * X, 2 * Y);
  glow(g, 70, -150, 220, MOON, 0.6); F.circle(g, 70, -150, 26, "#C9D3DE");
  // three rows of pines, the near rows darker, bigger, and leaning in over time
  const pine = (x, base, h, w, sway, col) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(x + sway, base - h);
    for (let k = 1; k <= 5; k++) { const yy = base - h + (h * k) / 5, ww = (w * k) / 5, sx = sway * (1 - k / 5);
      g.lineTo(x + sx + ww, yy); g.lineTo(x + sx + ww * 0.45, yy - h * 0.05); }
    g.lineTo(x + 6, base); g.lineTo(x - 6, base);
    for (let k = 5; k >= 1; k--) { const yy = base - h + (h * k) / 5, ww = (w * k) / 5, sx = sway * (1 - k / 5);
      g.lineTo(x + sx - ww * 0.45, yy - h * 0.05); g.lineTo(x + sx - ww, yy); }
    g.closePath(); g.fill(); };
  [["#1A232E", 150, 0.75, 11], ["#0E141B", 200, 0.95, 10], ["#05080B", 250, 1.2, 8]].forEach(([col, base, s, n], row) => {
    const R = F.rng(31 + row);
    for (let k = 0; k < n; k++) { const x0 = -X - 40 + (k + R() * 0.6) * ((2 * X + 80) / n), h = (140 + R() * 120) * s * (1 + lean * 0.18 * row), w = (34 + R() * 20) * s;
      const toward = (x0 < 0 ? 1 : -1) * lean * 26 * row, sway = toward + Math.sin(t * 0.4 + k) * 4 * row;
      pine(x0 + toward * 0.4, base + R() * 20 + lean * 30 * row, h, w, sway, col); } });
  // shadows moving between the trunks, low fog over the ground
  for (let k = 0; k < 3; k++) { const sx = -X + ((F.noise(t * 0.06, k * 7) * 1.6 + k * 0.4) % 1.2) * 2 * X, gr = g.createRadialGradient(sx, 120, 0, sx, 120, 90);
    gr.addColorStop(0, "rgba(0,0,0,0.6)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(-X, -Y, 2 * X, 2 * Y); }
  for (let k = 0; k < 4; k++) { const fy = 90 + k * 45, dx = Math.sin(t * 0.12 + k) * 60; g.fillStyle = `rgba(150,165,185,${0.04 + k * 0.01})`; g.beginPath(); g.ellipse(dx, fy, 260, 26, 0, 0, Math.PI * 2); g.fill(); }
  // fogged, warped glass: a milky film, condensation at the bottom, wavy streaks of moonlight
  const fogG = g.createLinearGradient(0, -Y, 0, Y); fogG.addColorStop(0, "rgba(170,185,200,0.06)"); fogG.addColorStop(1, "rgba(170,185,200,0.16)"); g.fillStyle = fogG; g.fillRect(-X, -Y, 2 * X, 2 * Y);
  g.strokeStyle = "rgba(220,230,240,0.05)"; g.lineWidth = 7;
  for (let k = 0; k < 4; k++) { g.beginPath(); for (let yy = -Y; yy <= Y; yy += 20) { const xx = -110 + k * 70 + Math.sin(yy * 0.02 + k) * 10 + yy * 0.18; yy === -Y ? g.moveTo(xx, yy) : g.lineTo(xx, yy); } g.stroke(); }
  F.each(40, 9, (i, a, b, c) => F.circle(g, -X + a * 2 * X, Y - b * b * 160, 1.5 + c * 3, `rgba(210,220,230,${0.12 + c * 0.15})`));
  g.restore();
  // muntins, sill and the worn edges of the frame
  g.fillStyle = "#2A1C11"; g.fillRect(-7, -Y, 14, 2 * Y); g.fillRect(-X, -60, 2 * X, 14); g.fillRect(-X, 110, 2 * X, 14);
  g.fillStyle = "#3A2817"; F.rrect(g, -X - 70, Y + 34, 2 * X + 140, 40, 6); g.fill();
  g.strokeStyle = "rgba(150,110,70,0.35)"; g.lineWidth = 3; g.strokeRect(-X - 2, -Y - 2, 2 * X + 4, 2 * Y + 4);
  g.strokeStyle = "rgba(10,6,3,0.7)"; g.lineWidth = 2;
  F.each(14, 5, (i, a, b, c) => { const side = i % 4, L = 20 + c * 50, u = (a - 0.5) * 2;
    const [x0, y0] = side === 0 ? [-X - 30, u * Y] : side === 1 ? [X + 30, u * Y] : side === 2 ? [u * X, -Y - 30] : [u * X, Y + 30];
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (side > 1 ? L : 3), y0 + (side > 1 ? 3 : L)); g.stroke(); });   // scratches and grain
  g.fillStyle = F.rgba(C.bone, 0.08); g.fillRect(-X - 46, -Y - 46, 2 * X + 92, 6);
});
