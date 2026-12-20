/* ch09-horror prop "hospital-archive-desk": a dented steel archive desk seen from above — scattered manila
   folders with loose sheets, an old round desk clock ticking second by second, and a small gooseneck lamp
   throwing a warm pool across dusty metal; under the cold strip light the folders creep a little as if someone
   just touched them. Contract (film_catalog.PROP_API["ch09-horror"]): (g, t, o, api), centred on 0,0, ~700 × 500 px. */
F.prop("ch09-horror", "hospital-archive-desk", (g, t, o, api) => {
  const { C, LAMP, glow } = api, TAU = Math.PI * 2;
  // the steel desktop: grey-green enamel with a bevelled edge
  g.fillStyle = "#4E5650"; F.rrect(g, -350, -240, 700, 480, 14); g.fill();
  g.shadowColor = "transparent";
  const top = g.createLinearGradient(-350, -240, 350, 240); top.addColorStop(0, "#69736C"); top.addColorStop(1, "#47504A");
  g.fillStyle = top; F.rrect(g, -336, -226, 672, 452, 8); g.fill();
  g.strokeStyle = "rgba(220,235,230,0.18)"; g.lineWidth = 3; g.beginPath(); g.moveTo(-330, -224); g.lineTo(330, -224); g.stroke();   // strip-light glint on the edge
  F.each(260, 21, (i, a, b, c) => F.circle(g, -330 + a * 660, -220 + b * 440, 0.8 + c * 1.6, `rgba(200,195,180,${0.05 + c * 0.1})`));   // dust
  F.each(6, 23, (i, a, b, c) => { g.strokeStyle = "rgba(20,22,20,0.35)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-300 + a * 600, -200 + b * 400); g.lineTo(-300 + a * 600 + 40 + c * 60, -200 + b * 400 + 6); g.stroke(); });   // scratches
  // folders, each with a hard fluorescent shadow; they drift as if nudged
  const folder = (x, y, r, k) => { const n = F.noise(t * 0.25, k * 3.1) - 0.5, nudge = Math.max(0, Math.sin(t * 0.7 + k * 2.3)) ** 8;
    g.save(); g.translate(x + n * 8 + nudge * 10, y + nudge * 4); g.rotate(r + n * 0.03 + nudge * 0.04);
    g.fillStyle = "rgba(0,0,0,0.45)"; g.fillRect(-118, -78, 240, 160);                                        // hard shadow
    g.fillStyle = k % 2 ? "#C9B27A" : "#D3BD86"; g.fillRect(-126, -86, 236, 156); g.fillRect(-126, -104, 70, 22);   // body + tab
    g.fillStyle = "#E6DFCC"; g.fillRect(-110, -80, 200, 6);                                                      // sheet peeking out
    g.strokeStyle = "rgba(80,60,30,0.35)"; g.lineWidth = 2; g.strokeRect(-126, -86, 236, 156);
    g.fillStyle = "rgba(120,30,30,0.6)"; g.fillRect(-116, -100, 30, 10); g.restore(); };
  folder(-170, 70, -0.18, 0); folder(-60, 130, 0.12, 1); folder(-200, -90, 0.06, 2);
  // a loose sheet of lined paper
  g.save(); g.translate(70, 40 + Math.sin(t * 0.5) * 2); g.rotate(-0.32 + (F.noise(t * 0.3, 5) - 0.5) * 0.04); g.fillStyle = "rgba(0,0,0,0.4)"; g.fillRect(-56, -70, 120, 156);
  g.fillStyle = "#DCD5C3"; g.fillRect(-64, -78, 120, 156); g.strokeStyle = "rgba(60,70,90,0.35)"; g.lineWidth = 1.5;
  for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(-54, -58 + k * 15); g.lineTo(46 - (k % 3) * 18, -58 + k * 15); g.stroke(); } g.restore();
  // old round desk clock, the second hand stepping
  const cx = 210, cy = -110, sec = Math.floor(t), tick = F.clamp((t - sec) * 8);
  g.fillStyle = "rgba(0,0,0,0.5)"; g.beginPath(); g.arc(cx + 10, cy + 12, 78, 0, TAU); g.fill();
  F.circle(g, cx, cy, 78, "#6B5A3C"); F.circle(g, cx, cy, 66, "#D9D0B8");
  for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; g.strokeStyle = "#2A241A"; g.lineWidth = k % 3 ? 2 : 5; g.beginPath(); g.moveTo(cx + Math.cos(a) * 52, cy + Math.sin(a) * 52); g.lineTo(cx + Math.cos(a) * 62, cy + Math.sin(a) * 62); g.stroke(); }
  const hand = (a, L, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a - Math.PI / 2) * L, cy + Math.sin(a - Math.PI / 2) * L); g.stroke(); };
  hand(((11 + 4 / 60) / 12) * TAU + t * 0.0001, 34, 6, "#1C1710"); hand((4 / 60) * TAU + t * 0.0017, 50, 4, "#1C1710");
  hand(((sec + tick) % 60) / 60 * TAU, 56, 2, C.red); F.circle(g, cx, cy, 5, "#1C1710");
  g.strokeStyle = "rgba(255,255,255,0.25)"; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, 58, -2.4, -1.6); g.stroke();   // glass glint
  // small gooseneck desk lamp, its warm pool across the papers
  const fl = 0.9 + 0.1 * F.noise(t * 3, 8), lx = 110, ly = 150;
  glow(g, lx - 30, ly - 40, 260, LAMP, 0.32 * fl);
  g.fillStyle = "#1F2321"; F.rrect(g, 212, 148, 84, 64, 12); g.fill(); g.fillStyle = "#353A37"; F.rrect(g, 220, 156, 68, 48, 8); g.fill();   // weighted base
  g.strokeStyle = "#2B2E2C"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(254, 180);
  for (let k = 1; k <= 12; k++) { const u = k / 12, px = F.lerp(254, lx + 34, u), py = F.lerp(180, ly - 24, u) - Math.sin(u * Math.PI) * 70; g.lineTo(px, py); } g.stroke();   // gooseneck
  g.strokeStyle = "rgba(160,170,165,0.35)"; g.lineWidth = 2; for (let k = 1; k < 12; k++) { const u = k / 12, px = F.lerp(254, lx + 34, u), py = F.lerp(180, ly - 24, u) - Math.sin(u * Math.PI) * 70; g.beginPath(); g.arc(px, py, 4, 0, TAU); g.stroke(); }
  g.save(); g.translate(lx, ly); g.rotate(0.65);                                   // the cone shade, open end toward the papers
  g.fillStyle = "#262A28"; g.beginPath(); g.moveTo(-14, -48); g.lineTo(14, -48); g.lineTo(44, 26); g.lineTo(-44, 26); g.closePath(); g.fill();
  g.fillStyle = "rgba(200,210,205,0.25)"; g.fillRect(-10, -46, 6, 60);
  g.fillStyle = F.rgba("#FFE6B8", 0.95 * fl); g.beginPath(); g.ellipse(0, 26, 44, 12, 0, 0, TAU); g.fill(); g.restore();
  glow(g, lx - 14, ly + 18, 110, LAMP, 0.8 * fl);
});
