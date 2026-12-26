/* ch02-engineering prop "gas-stove-burner": one gas burner standing in its hob, the body cut open, in four parts:
   flame ring (the thin perforated ring that steadies the flames, under the cap), shell (the bowl), mixing tube and gas
   jet. Amber gas shoots from the jet, teal air is dragged in at the open mouth, both mix on the way up the tube, spread
   in the bowl and burn blue at the ports; a row of pin holes keeps small steady flames at the root of each big one.
   The kit staggers parts (x -70/+70, 300 apart); the last part paints them all in one set of coordinates. Unbranded. */
F.prop("ch02-engineering", "gas-stove-burner", (api) => {
  const { C, F, P, TAU, prism, disc } = api;
  const GAS = C.load, AIR = C.motion, STEEL = "#C9CED6", IRON = "#5B616B", BRASS = "#D9A441", BODY = "#D3D7DE", Y0 = [-1100, -800, -500, -200];
  const R = 225, PORT = -1226, PIN = -1194, N = 20;
  const path = (g, pts, close = true) => { g.beginPath(); pts.forEach((p, k) => { const q = P(p[0], p[1], p[2] || 0); k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); if (close) g.closePath(); };
  const paint = (g, fill, stroke, lw = 2.6) => { if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = g.lineCap = "round"; g.stroke(); } };
  const ring = (r, y, a0 = 0, a1 = TAU, n = 40) => Array.from({ length: n + 1 }, (_, k) => { const a = F.lerp(a0, a1, k / n); return [Math.cos(a) * r, y, Math.sin(a) * r]; });
  const near = (a) => P(Math.cos(a), 0, Math.sin(a))[2];                       // below 0 = the side that faces the viewer
  const frac = (v) => ((v % 1) + 1) % 1;
  /** a point at u (0..1) along a list of points */
  const along = (pts, u) => { const v = F.clamp(u) * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(v)); return [0, 1].map((j) => F.lerp(pts[k][j], pts[k + 1][j], v - k)); };
  const curve = (pts, n = 3) => { for (let k = 0; k < n; k++) pts = [pts[0], ...pts.slice(1).flatMap((q, i) => [0.25, 0.75].map((u) => [F.lerp(pts[i][0], q[0], u), F.lerp(pts[i][1], q[1], u)])), pts[pts.length - 1]]; return pts; };
  const dot = (g, x, y, r, col, a = 1) => { const q = P(x, y, 0); F.circle(g, q[0], q[1], r, F.rgba(col, a), F.rgba(C.ink, a * 0.75), 1.6); };
  /** a turned body, prof = [[r, y], ...]; half = only its far half, with the cut wall on the section plane */
  const turned = (g, dy, prof, col, half, wall) => {
    const n = half ? 22 : 40, sp = half ? Math.PI : TAU, st = [];
    for (let k = 0; k < n; k++) { const a = (k / n) * sp, b = ((k + 1) / n) * sp, m = (a + b) / 2; if (half || near(m) < 0.1) st.push([a, b, near(m), P(Math.cos(m), 0, Math.sin(m))[0]]); }
    st.sort((p, q) => q[2] - p[2]);
    for (const ink of [1, 0]) st.forEach(([a, b, , nx]) => {
      path(g, [...prof.map(([r, y]) => [Math.cos(a) * r, y + dy, Math.sin(a) * r]), ...prof.slice().reverse().map(([r, y]) => [Math.cos(b) * r, y + dy, Math.sin(b) * r])]);
      const c = F.shade(col, half ? -0.24 + 0.16 * nx : 0.16 - 0.4 * Math.abs(nx + 0.35)); paint(g, ink ? C.ink : c, ink ? C.ink : c, ink ? 5.5 : 1.4); });
    if (half) for (const s of [-1, 1]) { path(g, [...prof.map(([r, y]) => [s * r, y + dy]), ...prof.slice().reverse().map(([r, y]) => [s * (r - 17), y + dy])]); paint(g, wall, C.ink, 3); }
  };

  // ---- flames: a big one at every port, a small steady one at every pin hole
  const tongue = (g, a, r, y, h, lean, w, sway, alpha) => {
    const b = P(Math.cos(a) * r, y, Math.sin(a) * r), e = P(Math.cos(a) * (r + lean), y - h, Math.sin(a) * (r + lean)); e[0] += sway;
    const m = P(Math.cos(a) * (r + lean * 0.8), y - h * 0.3, Math.sin(a) * (r + lean * 0.8));
    for (const [k, col] of [[1, F.rgba(C.safe, 0.82 * alpha)], [0.62, F.rgba("#7FB4FF", 0.95 * alpha)], [0.32, F.rgba("#F2F9FF", 0.95 * alpha)]]) {
      const tx = F.lerp(b[0], e[0], k), ty = F.lerp(b[1], e[1], k), mx = F.lerp(b[0], m[0], k), my = F.lerp(b[1], m[1], k), hw = w * (0.35 + 0.65 * k);
      g.beginPath(); g.moveTo(b[0] - hw * 0.4, b[1]); g.bezierCurveTo(mx - hw * 1.35, my, tx - hw * 0.35, F.lerp(my, ty, 0.55), tx, ty); g.bezierCurveTo(tx + hw * 0.35, F.lerp(my, ty, 0.55), mx + hw * 1.35, my, b[0] + hw * 0.4, b[1]); g.closePath();
      g.fillStyle = col; g.fill(); if (k === 1) { g.strokeStyle = F.rgba("#1F3C9C", 0.9 * alpha); g.lineWidth = 2; g.stroke(); }
    }
  };
  const flames = (g, dy, t, front, alpha) => {
    if (alpha < 0.02) return;
    const A = Array.from({ length: N }, (_, k) => (k + 0.5) / N * TAU).filter((a) => (near(a) < 0) === front).sort((a, b) => near(b) - near(a));
    A.forEach((a) => { const s = a * 7.3, h = 104 + 9 * Math.sin(t * 5.2 + s) + 6 * Math.sin(t * 11 + s * 2.1);
      tongue(g, a, R, PORT + dy, h, 46, 17, 3.5 * Math.sin(t * 6.1 + s * 1.7), alpha);
      for (const d of [-0.25, 0.25]) tongue(g, a + d * TAU / N, R, PIN + dy, 21, 11, 5.5, 0, alpha); });
  };
  const flameRing = (g, dy, st) => {
    turned(g, dy, [[R, -1256], [R, -1172]], st.hl ? GAS : "#E3E7EC");
    for (const y of [-1250, -1178]) { path(g, ring(R + 1, y + dy).filter((p) => near(Math.atan2(p[2], p[0])) < 0.02).sort((p, q) => P(...p)[0] - P(...q)[0]), false); paint(g, null, F.rgba(C.ink, 0.5), 2); }
    const hole = (a, y, w, h) => { path(g, Array.from({ length: 14 }, (_, k) => { const u = k / 14 * TAU, b = a + Math.cos(u) * w / R; return [Math.cos(b) * R, y + dy + Math.sin(u) * h, Math.sin(b) * R]; })); paint(g, "#23262C", C.ink, 1.4); };
    for (let k = 0; k < N; k++) { const a = (k + 0.5) / N * TAU; if (near(a) > -0.08) continue; hole(a, PORT, 14, 15); for (const d of [-0.25, 0.25]) hole(a + d * TAU / N, PIN, 4.5, 4.5); }
  };
  const cap = (g, dy) => {
    turned(g, dy, [[206, -1284], [214, -1276], [214, -1256]], IRON);
    path(g, ring(206, -1284 + dy)); paint(g, "#747B87", C.ink, 3); path(g, ring(160, -1287 + dy)); paint(g, "#838A96", F.rgba(C.ink, 0.45), 2);
  };

  // ---- the hob the burner stands in: its far half, and the pan supports
  const hob = (g, dy, a) => {
    if (a < 0.02) return; g.save(); g.globalAlpha = a;
    path(g, [[-440, -1040 + dy, 0], [440, -1040 + dy, 0], [440, -1040 + dy, 330], [-440, -1040 + dy, 330]]); paint(g, "#EEF0F3", C.ink, 3);
    path(g, [[-440, -1040 + dy], [440, -1040 + dy], [440, -1018 + dy], [-440, -1018 + dy]]); paint(g, "#AEB6C4", C.ink, 3);
    for (const [cx, cz] of [[0.35, 0.94], [-0.75, 0.66], [1, 0.05], [-1, 0.05]]) {   // iron fingers a pan would rest on
      const q = (r, y) => [cx * r, y + dy, cz * r], bar = [q(400, -1040), q(400, -1372), q(268, -1372)].map((p) => [p[0], p[1], Math.min(p[2], 318)]);
      path(g, bar, false); paint(g, null, C.ink, 27); paint(g, null, IRON, 20); }
    g.restore();
  };

  // ---- what flows: gas amber, air teal
  const bowl = [[225, -1172], [225, -1060], [205, -985], [150, -905], [88, -862], [88, -800]];
  const tube = [[70, -808], [68, -690], [54, -590], [54, -540], [70, -470], [122, -392]];
  const inside = (g, dy, prof, col) => { const p = prof.map(([r, y]) => [r - 17, y + dy]); path(g, [...p, ...p.slice().reverse().map(([x, y]) => [-x, y])]); paint(g, col); };
  const mixture = (g, dy, t, part) => {
    const n = part === "tube" ? 30 : 44;
    for (let i = 0; i < n; i++) {           // odd = air, even = gas: apart at the bottom, side by side at the top
      const gas = i % 2 === 0, s = i % 4 < 2 ? -1 : 1, h = F.lerp(0.25, 1, frac(i * 0.618)), u = frac(t * 0.3 + i / n), col = gas ? GAS : AIR;
      if (part === "tube") { const m = F.smooth(F.clamp(u * 1.6)), lane = F.lerp(gas ? s * 7 : s * 33, s * h * 40, m) + Math.sin(u * 11 + i * 1.9) * 9 * m;
        dot(g, lane * (u < 0.15 && !gas ? F.lerp(1.9, 1, u / 0.15) : 1), F.lerp(-400, -808, u) + dy, 8.5, col); }
      else { const q = along(curve([[s * h * 40, -806], [s * h * 50, -900], [s * h * 130, -1000], [s * h * 190, -1180]], 2), u); dot(g, q[0], q[1] + dy, 9, col); }
    }
  };
  const jetStream = (g, y0, y1, w0, w1, a0) => { const p = P(0, y0, 0), q = P(0, y1, 0), gr = g.createLinearGradient(p[0], p[1], q[0], q[1]);
    gr.addColorStop(0, F.rgba(GAS, a0)); gr.addColorStop(1, F.rgba(GAS, 0.15)); path(g, [[-w0, y0], [w0, y0], [w1, y1], [-w1, y1]]); paint(g, gr); };
  const airArrows = (g, dy, t, a) => {
    if (a < 0.02) return;
    for (const s of [-1, 1]) for (const pts of [[[250, -262], [170, -290], [98, -318], [66, -384]]]) {
      const c = curve(pts.map(([x, y]) => [s * x, y + dy])), e = c[c.length - 1], b = c[c.length - 5], q = P(e[0], e[1], 0), o = P(b[0], b[1], 0), an = Math.atan2(q[1] - o[1], q[0] - o[0]);
      path(g, c, false); paint(g, null, F.rgba(AIR, a), 13); g.save(); g.setLineDash([10, 26]); g.lineDashOffset = -t * 80; paint(g, null, F.rgba("#FFFFFF", 0.85 * a), 5); g.restore();
      g.beginPath(); for (const [r, d] of [[24, 0], [26, 2.3], [26, -2.3]]) g.lineTo(q[0] + Math.cos(an + d) * r, q[1] + Math.sin(an + d) * r); g.closePath(); g.fillStyle = F.rgba(AIR, a); g.fill();
    }
  };
  const gasJet = (g, dy, t, st) => {
    const col = st.hl ? "#F6D9A0" : BRASS, pipe = curve([[0, -165], [0, -78], [0, -62], [16, -62], [90, -62], [430, -62]], 3).map(([x, y]) => [x, y + dy]);
    path(g, pipe, false); g.lineCap = "butt"; paint(g, null, C.ink, 66); paint(g, null, st.hl ? C.load : STEEL, 59); paint(g, null, C.ink, 37); paint(g, null, "#FBE6BD", 32);
    const prof = [[13, -272], [34, -238], [34, -222], [56, -222], [56, -178], [42, -178], [42, -140]];
    turned(g, dy, prof, BRASS, true, col);
    path(g, [...prof.map(([r, y]) => [r, y + dy]), ...prof.slice().reverse().map(([r, y]) => [-r, y + dy])]); paint(g, col, C.ink, 3);
    path(g, [[-17, -138], [-17, -212], [-5, -246], [-5, -272], [5, -272], [5, -246], [17, -212], [17, -138]].map(([x, y]) => [x, y + dy])); paint(g, "#FBE6BD", C.ink, 2);
    for (let k = 0; k < 11; k++) { const q = along(pipe.slice().reverse(), frac(t * 0.22 + k / 11)); dot(g, q[0], q[1], 7.5, GAS); }
    for (let k = 0; k < 3; k++) dot(g, 0, F.lerp(-150, -225, frac(t * 0.9 + k / 3)) + dy, 7, GAS);
    prism(g, disc(300, -62 + dy, 62, 32), -92, -34, { fill: IRON }); prism(g, [[291, -118 + dy], [309, -118 + dy], [309, -6 + dy], [291, -6 + dy]], -112, -92, { fill: "#8E96A3" });   // the knob
  };

  const held = [], names = [["flame ring", "block"], ["shell", "tank"], ["mixing tube", "rod"], ["gas jet", "valve"]];
  return { parts: names.map(([name, kind], k) => ({ name, kind, draw(g, x, y, t, st) {
    held[k] = [y, st]; if (k < 3 || held.filter(Boolean).length < 4) return;
    const snap = held.some((h) => h[1].fail), dy = held.map((h, j) => (snap ? 0 : h[0] - Y0[j])), ex = F.clamp(dy[3] / 202), S = held.map((h) => h[1]);
    // the kit's drive line and stubs do not belong to a burner: rub them out
    path(g, [[0, held[0][0] - 10], [0, held[3][0] + 10]], false); paint(g, null, C.paper, 54); held.forEach((h, j) => { path(g, [[0, h[0]], [j % 2 ? 70 : -70, h[0]]], false); paint(g, null, C.paper, 9); });
    hob(g, dy[1], 1 - ex);
    gasJet(g, dy[3], t, S[3]);
    turned(g, dy[2], tube, BODY, true, S[2].hl ? C.load : "#F7F4EC"); inside(g, dy[2], tube, "rgba(255,255,255,0.45)");
    jetStream(g, -274 + dy[3], -620 + dy[2], 5, 30, 0.95); airArrows(g, dy[2], t, 1 - ex);
    for (let j = 0; j < 4; j++) dot(g, 0, F.lerp(-284 + dy[3], -400 + dy[2], frac(t * 1.1 + j / 4)), 7, GAS);
    mixture(g, dy[2], t, "tube");
    turned(g, dy[1], bowl, BODY, true, S[1].hl ? C.load : "#F7F4EC"); inside(g, dy[1], bowl, "rgba(255,255,255,0.45)"); mixture(g, dy[1], t, "bowl");
    const up = dy[0] - ex * 110;
    flames(g, dy[0], t, false, 1 - ex); flameRing(g, dy[0], S[0]);
    { path(g, ring(R, -1256 + dy[0])); paint(g, "#EEF0F3", C.ink, 3); path(g, ring(R - 14, -1256 + dy[0])); paint(g, "#8C929C", C.ink, 2.4); }
    cap(g, up); flames(g, dy[0], t, true, 1 - ex);
  } })) };
});
