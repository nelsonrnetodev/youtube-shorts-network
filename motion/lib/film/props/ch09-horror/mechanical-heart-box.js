/* ch09-horror prop "mechanical-heart-box": a small rusted metal box bedded in a broken-open plaster wall. Three meshing
   gears turn inside it over a dull red light that beats twice, like a heart; copper tubes run out of it into the cracks
   as arteries would, and a tiny brass pendulum hangs from it in the hollow of the wall, in step with the beat.
   Contract (film_catalog.PROP_API["ch09-horror"]): (g, t, o, api), centred on 0,0, about 700 × 500 px. */
F.prop("ch09-horror", "mechanical-heart-box", (g, t, o, api) => {
  const { C } = api, TAU = Math.PI * 2, RED = F.rgb(C.red), PER = 1.6;
  // "I stop the pendulum ... I let go. It ticks again.": the works stand still for as long as the words say so
  const st = F.data.shots.find((q) => /stop the pendulum/i.test(q.text)), h0 = st ? F.cue(st, "stop") + 0.35 : 1e9, h1 = st ? F.cue(st, "go.", F.cue(st, "again", st.t1)) : 1e9, held = t > h0 && t < h1;
  const born = F.data.shots.find((q) => /date scratched/i.test(q.text)), cut = born ? F.seg(t, F.cue(born, "date") - 0.1, F.cue(born, "date") + 0.9) : 0;
  if (held) t = h0; else if (t >= h1) t -= h1 - h0;
  const u = (t / PER) % 1, thump = (a, w) => Math.exp(-(((u - a) / w) ** 2)), beat = held ? 0 : F.clamp(thump(0.12, 0.06) + 0.7 * thump(0.34, 0.07) + thump(1.12, 0.06));
  const box = (x, y, w, h, col, r = 0) => { g.fillStyle = col; F.rrect(g, x, y, w, h, r); g.fill(); };
  const ragged = (rx, ry, cx, cy, amp, seed, n = 56) => Array.from({ length: n }, (_, k) => { const a = k / n * TAU, c = Math.cos(a), s = Math.sin(a), q = (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** -0.2, j = 1 + (F.noise(k * 0.9, seed) - 0.5) * amp; return [cx + c * rx * q * j, cy + s * ry * q * j]; });
  g.translate(0, -60); g.scale(0.7, 0.7);   // whole in the beam at the closer's tightest push
  // the slab of old plaster, lit from above
  const slab = ragged(325, 232, 0, 0, 0.1, 4), pl = g.createLinearGradient(0, -240, 0, 240); pl.addColorStop(0, "#C9BDA2"); pl.addColorStop(1, "#8F8570");
  g.shadowColor = "transparent"; g.fillStyle = "#A2977D"; g.fillRect(-1300, -1500, 2600, 3000);   // the wall itself, far past the frame
  F.each(60, 77, (i, a, b, c) => { const x = (a - 0.5) * 2000, y = (b - 0.5) * 2600, r = 90 + c * 220, w = g.createRadialGradient(x, y, 4, x, y, r); w.addColorStop(0, i % 3 ? "rgba(84,62,36,0.22)" : "rgba(232,222,196,0.22)"); w.addColorStop(1, "rgba(84,62,36,0)"); g.fillStyle = w; g.fillRect(x - r, y - r, 2 * r, 2 * r); });
  if (cut > 0) { g.save(); g.translate(0, 330); g.rotate(-0.05); for (const [d, col, w] of [[3, "rgba(255,246,220,0.55)", 5], [0, "#2B1A10", 6]]) F.text(g, F.typed("OCT 14", cut), d, d, { family: api.FONT.d, size: 110, weight: 700, color: col, align: "center", ls: 8, free: true }); g.restore(); }
  g.save();
  F.each(9, 31, (i, a, b, c) => { const x = (a - 0.5) * 640, y = (b - 0.5) * 460, r = 40 + c * 70, s = g.createRadialGradient(x, y, 4, x, y, r); s.addColorStop(0, "rgba(84,62,36,0.28)"); s.addColorStop(1, "rgba(84,62,36,0)"); g.fillStyle = s; g.fillRect(x - r, y - r, 2 * r, 2 * r); });
  // cracks running out from the hole
  for (const [x, y, dx, dy, s] of [[-240, -150, -80, -70, 1], [240, -170, 80, -50, 2], [-225, 100, -100, 60, 3], [180, 170, 120, 50, 4], [-120, 200, -70, 45, 5], [250, 30, 90, 10, 6]]) {
    const pts = Array.from({ length: 8 }, (_, k) => [x + dx * k / 7 + (F.noise(k, s) - 0.5) * 26, y + dy * k / 7 + (F.noise(k, s + 9) - 0.5) * 26]);
    F.stroke(g, pts.map(([a, b]) => [a + 2, b + 3]), "rgba(255,246,220,0.4)", 3); F.stroke(g, pts, "#2B2115", 4); }
  g.restore();
  // the hole: a pale broken lip, then the dark hollow with the laths of the wall across it
  const hole = [...ragged(236, 166, 0, -76, 0.09, 7, 60)].filter(([x, y]) => y < 70 || Math.abs(x) > 130), pit = ragged(150, 150, 0, 82, 0.1, 12, 44);
  const holes = (d, col) => { for (const h of [hole, pit]) { F.poly(g, h.map(([x, y]) => [x, y + d])); g.fillStyle = col; g.fill(); } };
  g.save(); F.poly(g, slab); g.clip(); g.lineJoin = "round"; for (const h of [hole, pit]) { F.poly(g, h); g.strokeStyle = "#E4D9BF"; g.lineWidth = 15; g.stroke(); } holes(0, "#1A130C");
  F.poly(g, pit); g.clip(); for (let k = 0; k < 5; k++) { box(-170, 84 + k * 34, 340, 23, k % 2 ? "#4A3420" : "#543C25"); box(-170, 84 + k * 34, 340, 3, "rgba(255,220,160,0.16)"); }
  const dk = g.createLinearGradient(0, 60, 0, 150); dk.addColorStop(0, "rgba(8,5,3,0.85)"); dk.addColorStop(1, "rgba(8,5,3,0.1)"); g.fillStyle = dk; g.fillRect(-170, 60, 340, 180); g.restore();

  // copper tubes: out of the flanks of the box and into the plaster, swelling a little on each beat
  const tube = (pts, w) => { const k = w + beat * 2; F.stroke(g, pts.map(([x, y]) => [x + 4, y + 8]), "rgba(0,0,0,0.45)", k + 3, 1, { smooth: true }); F.stroke(g, pts, "#6B3517", k + 3, 1, { smooth: true }); F.stroke(g, pts, "#C2733C", k - 3, 1, { smooth: true }); F.stroke(g, pts.map(([x, y]) => [x - 1, y - k * 0.22]), "rgba(255,222,178,0.7)", 3, 1, { smooth: true });
    const [ex, ey] = pts[pts.length - 1]; F.circle(g, ex, ey, k * 0.85, "#2B1A0E", "#8A4A24", 4); };
  tube([[-190, -150], [-236, -160], [-262, -120], [-256, -70], [-290, -44]], 17); tube([[-190, -10], [-226, 0], [-236, 44], [-222, 88], [-262, 122]], 14);
  tube([[190, -140], [232, -146], [250, -186], [288, -196]], 14); tube([[190, -60], [240, -60], [262, -20], [246, 36], [280, 74]], 17); tube([[190, 10], [214, 20], [218, 70], [204, 110], [232, 150]], 12);

  // the pendulum in the hollow, hung from the underside of the box
  const sw = held ? 0 : Math.cos(t / PER * TAU) * 0.36; g.save(); g.translate(0, 58);
  g.save(); g.translate(8, 10); g.rotate(sw); F.stroke(g, [[0, 0], [0, 122]], "rgba(0,0,0,0.4)", 8); F.circle(g, 0, 132, 32, "rgba(0,0,0,0.4)"); g.restore();
  g.rotate(sw); F.stroke(g, [[0, 0], [0, 122]], "#E3C07A", 7); const bob = g.createRadialGradient(-10, 120, 3, 0, 132, 34); bob.addColorStop(0, "#FFF0C2"); bob.addColorStop(0.45, "#D9A94E"); bob.addColorStop(1, "#7A5320");
  F.circle(g, 0, 132, 32, bob, "#5A3B14", 3); F.circle(g, 0, 132, 19, null, "rgba(90,58,18,0.6)", 3); g.restore();

  // the box: rusted frame, riveted, with a deep well
  const X = -200, Y = -236, BW = 400, BH = 296, ru = g.createLinearGradient(X, Y, X + BW, Y + BH); ru.addColorStop(0, "#C0693A"); ru.addColorStop(0.45, "#8F4825"); ru.addColorStop(1, "#5E2D17");
  box(X + 6, Y + 12, BW, BH, "rgba(0,0,0,0.5)", 16); box(X, Y, BW, BH, ru, 14);
  g.save(); F.rrect(g, X, Y, BW, BH, 14); g.clip();
  F.each(70, 17, (i, a, b, c) => { const side = i % 4, x = side < 2 ? X + a * BW : side === 2 ? X + a * 34 : X + BW - a * 34, y = side === 0 ? Y + b * 34 : side === 1 ? Y + BH - b * 34 : Y + b * BH; g.fillStyle = ["rgba(58,24,12,0.5)", "rgba(226,132,66,0.5)", "rgba(120,112,98,0.45)"][i % 3]; g.beginPath(); g.ellipse(x, y, 4 + c * 13, 3 + a * 8, b * 3, 0, TAU); g.fill(); });
  g.restore(); F.rrect(g, X + 2, Y + 2, BW - 4, BH - 4, 13); g.strokeStyle = "rgba(255,206,150,0.45)"; g.lineWidth = 3; g.stroke();
  for (const x of [X + 16, 0, X + BW - 16]) for (const y of [Y + 15, Y + BH - 15]) { F.circle(g, x + 1, y + 3, 8, "rgba(0,0,0,0.5)"); F.circle(g, x, y, 7.5, "#A9703F"); F.circle(g, x - 2, y - 2, 3, "#F0C795"); }
  const ix = X + 30, iy = Y + 30, iw = BW - 60, ih = BH - 60; box(ix, iy, iw, ih, "#21130C", 6);
  g.save(); F.rrect(g, ix, iy, iw, ih, 6); g.clip();
  // the light that beats behind the gears
  const hx = -66, hy = -88, gl = g.createRadialGradient(hx, hy, 4, hx, hy, 210), k = 0.38 + 0.62 * beat; gl.addColorStop(0, `rgba(255,150,110,${k})`); gl.addColorStop(0.3, F.rgba(RED, 0.8 * k)); gl.addColorStop(1, F.rgba(RED, 0.06)); g.fillStyle = gl; g.fillRect(ix, iy, iw, ih);
  /** a spoked gear: n teeth, pitch radius r, turned by a */
  const gear = (x, y, n, r, a, hi, lo) => { const path = () => { g.beginPath(); for (let i = 0; i < n; i++) for (const [d, q] of [[-0.29, -8], [-0.15, 8], [0.15, 8], [0.29, -8]]) { const an = a + (i + d) / n * TAU; g.lineTo(Math.cos(an) * (r + q), Math.sin(an) * (r + q)); } g.closePath();
      for (let s = 0; s < 5; s++) { const b = a + s / 5 * TAU, r1 = r * 0.72, r0 = r * 0.34; g.moveTo(Math.cos(b + 0.16) * r1, Math.sin(b + 0.16) * r1); g.arc(0, 0, r1, b + 0.16, b + 1.1); g.arc(0, 0, r0, b + 0.95, b + 0.31, true); g.closePath(); } };
    g.save(); g.translate(x + 5, y + 9); path(); g.fillStyle = "rgba(0,0,0,0.5)"; g.fill("evenodd"); g.translate(-5, -9);
    const m = g.createLinearGradient(-r, -r, r, r); m.addColorStop(0, hi); m.addColorStop(1, lo); path(); g.fillStyle = m; g.fill("evenodd"); g.strokeStyle = "rgba(255,232,180,0.4)"; g.lineWidth = 2; g.stroke();
    F.circle(g, 0, 0, r * 0.2, "#3A2412", hi, 4); F.circle(g, -1, -1, r * 0.08, "#FFE7B0"); g.restore(); };
  // the three mesh: each one's angle follows from the one before it
  const mesh = (th, a, na, nb) => th + Math.PI - (0.5 - (th - a) * na / TAU) * TAU / nb;
  const a1 = t * 0.32, t2 = 0.14, a2 = mesh(t2, a1, 20, 14), x2 = hx + Math.cos(t2) * 153, y2 = hy + Math.sin(t2) * 153, t3 = -1.5, a3 = mesh(t3, a2, 14, 8), x3 = x2 + Math.cos(t3) * 99, y3 = y2 + Math.sin(t3) * 99;
  gear(x3, y3, 8, 36, a3, "#E9C887", "#8A6A38"); gear(hx, hy, 20, 90, a1, "#E8B862", "#7D5420"); gear(x2, y2, 14, 63, a2, "#CFA06A", "#6E4322");
  // shade thrown into the well by its own top and left edge
  const s1 = g.createLinearGradient(0, iy, 0, iy + 34); s1.addColorStop(0, "rgba(0,0,0,0.6)"); s1.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = s1; g.fillRect(ix, iy, iw, 34);
  g.restore(); F.rrect(g, ix, iy, iw, ih, 6); g.strokeStyle = "#3B1C0E"; g.lineWidth = 5; g.stroke(); F.stroke(g, [[ix + 6, iy + ih + 3], [ix + iw - 6, iy + ih + 3]], "rgba(255,200,140,0.5)", 3);
  // the bracket the pendulum hangs from, and the red spill over the rust
  box(-20, 44, 40, 22, "#9C6236", 5); F.circle(g, 0, 58, 7, "#F0C795", "#3B1C0E", 3);
  api.glow(g, hx, hy, 260, RED.map((v) => v / 255), 0.1 + 0.22 * beat);
});
