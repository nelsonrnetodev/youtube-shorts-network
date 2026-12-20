/* ch09-horror prop "rulebook": the night watcher's slim leather rulebook lying open under the flashlight —
   scuffed cover edges, yellowed pages of handwritten rules (ink scribbles, no legible text), a red ribbon, a page
   that turns over every few seconds, and one rule being struck out in shaky red ink.
   Contract (film_catalog.PROP_API["ch09-horror"]): (g, t, o, api), centred on 0,0, about 700 × 500 px. */
F.prop("ch09-horror", "rulebook", (g, t, o, api) => {
  const { C } = api, PW = 170, PH = 240;
  // leather cover, worn lighter at the corners
  g.fillStyle = "#3B1E14"; F.rrect(g, -PW - 22, -PH - 18, 2 * PW + 44, 2 * PH + 36, 14); g.fill();
  g.shadowColor = "transparent";
  F.each(10, 12, (i, a, b, c) => { const x = (i % 2 ? 1 : -1) * (PW + 14), y = (b - 0.5) * 2 * PH; g.fillStyle = `rgba(150,95,60,${0.12 + c * 0.2})`; g.beginPath(); g.ellipse(x, y, 6 + c * 6, 14 + a * 30, 0, 0, Math.PI * 2); g.fill(); });
  // the two yellowed pages of the spread, page edges stacked underneath
  for (const s of [-1, 1]) {
    for (let k = 3; k >= 1; k--) { g.fillStyle = k % 2 ? "#B9A57E" : "#CDBB92"; F.rrect(g, s < 0 ? -PW - k * 2 : k * 2 - 4, -PH + k * 2, PW + 4, 2 * PH, 4); g.fill(); }
    const pg = g.createLinearGradient(0, 0, s * PW, 0); pg.addColorStop(0, "#A8936B"); pg.addColorStop(0.18, "#D8C9A2"); pg.addColorStop(1, "#CCB98C");
    g.fillStyle = pg; F.rrect(g, s < 0 ? -PW : 0, -PH, PW, 2 * PH, 3); g.fill();
  }
  // handwriting: rule markers and wavy ink lines
  const lineAt = (x0, y, w, seed, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath();
    for (let x = 0; x <= w; x += 6) { const yy = y + Math.sin(x * 0.35 + seed) * 2.2 + F.noise(x * 0.05, seed) * 3; x ? g.lineTo(x0 + x, yy) : g.moveTo(x0 + x, yy); } g.stroke(); };
  for (const s of [-1, 1]) { const x0 = s < 0 ? -PW + 26 : 26;
    for (let r = 0; r < 4; r++) { const y = -PH + 54 + r * 112;
      F.circle(g, x0 + 4, y, 6, "rgba(35,22,12,0.8)");
      for (let l = 0; l < 3; l++) lineAt(x0 + 20, y + l * 22, (PW - 70) * (l === 2 ? 0.6 : 1), r * 7 + l + s * 3, "rgba(35,22,12,0.75)", 2.4); } }
  // today's rule (right page, third) struck out in shaky red ink
  const cp = F.clamp(((t % 9) - 1.5) / 2.5), ry = -PH + 54 + 2 * 112 + 10;
  if (cp > 0) { g.strokeStyle = F.rgba(C.red, 0.9); g.lineWidth = 5; g.lineCap = "round"; g.beginPath();
    for (let x = 0; x <= (PW - 40) * cp; x += 4) { const yy = ry + Math.sin(x * 0.6) * 1.6 + (F.noise(x * 0.2, 4) - 0.5) * 7; x ? g.lineTo(40 + x, yy) : g.moveTo(40 + x, yy); } g.stroke();
    if (cp >= 1) { g.lineWidth = 3; g.beginPath(); g.moveTo(44, ry - 18); for (let x = 0; x <= PW - 50; x += 5) g.lineTo(44 + x, ry - 18 + x * 0.24 + (F.noise(x * 0.3, 9) - 0.5) * 5); g.stroke(); }
    F.circle(g, 40 + (PW - 40) * cp, ry, 4, F.rgba(C.red, 0.6)); }
  // spine shadow and the red ribbon running off the bottom
  const sp = g.createLinearGradient(-30, 0, 30, 0); sp.addColorStop(0, "rgba(40,25,10,0)"); sp.addColorStop(0.5, "rgba(40,25,10,0.55)"); sp.addColorStop(1, "rgba(40,25,10,0)"); g.fillStyle = sp; g.fillRect(-30, -PH, 60, 2 * PH);
  g.fillStyle = "#8E1620"; g.beginPath(); g.moveTo(-4, -PH); g.lineTo(10, -PH); g.bezierCurveTo(18, 40, 30, PH, 26, PH + 70); g.lineTo(18, PH + 58); g.lineTo(8, PH + 74); g.bezierCurveTo(14, PH, 4, 40, -4, -PH); g.fill();
  // a page lifts and turns over to the next rule
  const f = F.clamp(((t + 4.5) % 9) / 1.4); if (f > 0 && f < 1) {
    const w = Math.cos(f * Math.PI) * PW, lift = Math.sin(f * Math.PI) * 26, x1 = w;
    g.fillStyle = w > 0 ? "#D3C39A" : "#BFAE85"; g.beginPath(); g.moveTo(0, -PH); g.quadraticCurveTo(x1 * 0.6, -PH - lift, x1, -PH - lift * 0.4); g.lineTo(x1, PH - lift * 0.4); g.quadraticCurveTo(x1 * 0.6, PH - lift, 0, PH); g.closePath(); g.fill();
    g.strokeStyle = "rgba(60,40,20,0.35)"; g.lineWidth = 2; g.stroke(); }
});
