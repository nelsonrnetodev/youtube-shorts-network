/* ch02-engineering prop "drawbridge-pulley": a flanged pulley carried on the lifting arm of a drawbridge, in four parts:
   cable (with the sheave at the top), tower, counterweight, and the pulley on the bridge arm. The cable runs from the
   counterweight over the sheave, down under the pulley and up to its anchor, so as the counterweight sinks the arm
   rises and the pulley rolls up its cable. The front flange has a wedge cut out that shows the cable held in the
   groove; `explode` slides the flanges off the drum. One 7 s cycle: lift, hold, lower. The kit staggers parts (x -70/+70,
   300 apart): each part notes its place and the last one paints everything in one set of coordinates. Unbranded. */
F.prop("ch02-engineering", "drawbridge-pulley", (api) => {
  const { C, F, E, P, TAU, prism, box, disc } = api;
  const STEEL = "#C9CED6", DARK = "#5B616B", FL = "#5E7FD6", STONE = "#D8D2C6", R0 = 92, RC = 107, RF = 190, RISE = 130;
  const up = (t) => { const p = ((t / 7 + 0.02) % 1 + 1) % 1; return E.io2(F.seg(p, 0.02, 0.46)) - E.io2(F.seg(p, 0.54, 0.98)); };
  const Y0 = [-1100, -800, -500, -200], H = [620, 75], D = [-155, -1060];     // arm hinge, top sheave
  const path = (g, pts, close = true) => { g.beginPath(); pts.forEach((p, k) => { const q = P(p[0], p[1], p[2] || 0); k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); if (close) g.closePath(); };
  const paint = (g, fill, stroke, lw = 2.6) => { if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = g.lineCap = "round"; g.stroke(); } };
  const arc = (cx, cy, r, a0, a1, n = 28) => Array.from({ length: n + 1 }, (_, k) => { const a = F.lerp(a0, a1, k / n); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  /** a laid steel cable along pts; its strands slide by `run` */
  const cable = (g, pts, z, run, hl) => {
    path(g, pts.map((p) => [p[0], p[1], z]), false); g.save(); g.lineJoin = "round"; g.lineCap = "butt";
    for (const [c, w] of [[C.ink, 28], [hl ? C.load : "#F1F2F4", 20]]) { g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
    g.setLineDash([5, 15]); g.lineDashOffset = -run; g.strokeStyle = "rgba(38,41,46,0.6)"; g.lineWidth = 19; g.stroke(); g.restore(); };
  const holes = (g, cx, cy, z, rot) => { for (let k = 0; k < 6; k++) { const a = rot + (k / 6) * TAU; path(g, disc(cx + Math.cos(a) * 62, cy + Math.sin(a) * 62, 17, 16).map((p) => [...p, z])); paint(g, k ? "#3D4657" : C.motion, C.ink, 2); } };

  const tower = (g, dy, st, in_) => {
    const c = st.hl ? C.load : STONE;
    box(g, 300, -1200 + dy, 60, 356, 235, 120, { fill: c });
    for (const y of [-700, -330]) box(g, 295, y + dy * 0.5, 54, 361, y + 22 + dy * 0.5, 126, { fill: DARK, lw: 1.8 });
    prism(g, [[300, -960 + dy], [300, -900 + dy], [130, -1200 + dy], [170, -1200 + dy]], 78, 102, { fill: c });      // brace
    box(g, -270 + in_, -1262 + dy, -50, 392, -1200 + dy, 124, { fill: c });
  };
  const sheave = (g, ox, oy, rot) => {                                       // the wheel at the top
    prism(g, disc(ox, oy, 136, 36), 22, 34, { fill: STEEL }); prism(g, disc(ox, oy, R0, 30), -22, 22, { fill: "#AEB6C4" });
    return () => { prism(g, disc(ox, oy, 136, 36), -34, -22, { fill: STEEL }); for (let k = 0; k < 5; k++) { const a = rot + (k / 5) * TAU; path(g, disc(ox + Math.cos(a) * 82, oy + Math.sin(a) * 82, 20, 16).map((p) => [...p, -35])); paint(g, "#7C8594", C.ink, 2); }
      box(g, ox - 17, oy - 150, -48, ox + 17, oy + 20, -36, { fill: DARK }); prism(g, disc(ox, oy, 22, 18), -60, -46, { fill: STEEL }); };
  };
  const weight = (g, x, y, st) => {
    const c = st.hl ? C.load : "#8B93A0"; box(g, x - 13, y - 118, -13, x + 13, y - 88, 13, { fill: DARK });
    for (let k = 2; k >= 0; k--) box(g, x - 80, y - 90 + k * 60, -62, x + 80, y - 32 + k * 60, 62, { fill: c });
  };
  /** the lifting arm: a deck girder turned by ph about its hinge on the stone pier */
  const arm = (g, dy, ph) => {
    const R = (x, y) => [H[0] + (x - H[0]) * Math.cos(ph) - (y - H[1]) * Math.sin(ph), H[1] + dy + (x - H[0]) * Math.sin(ph) + (y - H[1]) * Math.cos(ph)];
    // river and the two banks
    path(g, [[-760, 235 + dy, -190], [820, 235 + dy, -190], [820, 235 + dy, 190], [-760, 235 + dy, 190]]); paint(g, F.mix(C.motion, "#FFFFFF", 0.72), C.motion, 2);
    for (let k = 0; k < 9; k++) { const x = -440 + (k * 137) % 900, z = -160 + (k * 83) % 300; path(g, [[x, 234 + dy, z], [x + 60, 234 + dy, z]], false); paint(g, null, "#FFFFFF", 4); }
    box(g, -620, 140 + dy, -110, -345, 235 + dy, 130, { fill: STONE }); box(g, 560, 150 + dy, -110, 790, 235 + dy, 130, { fill: STONE });
    const q = [R(-350, 75), R(620, 75), R(620, 138), R(-350, 118)]; prism(g, q, -78, 78, { fill: "#B98A5A" });
    for (let k = 0; k < 16; k++) { const a = R(-330 + k * 60, 74); path(g, [[...a, -78], [...a, 78]], false); paint(g, null, "rgba(38,41,46,0.5)", 2); }                 // deck planks
    for (let k = 0; k < 8; k++) { const x = -320 + k * 116; path(g, [[...R(x, 112), -79], [...R(x + 58, 84), -79], [...R(x + 116, 118), -79]], false); paint(g, null, C.ink, 9); paint(g, null, STEEL, 5); }   // truss
    prism(g, disc(H[0], H[1] + 28 + dy, 34, 24), -96, -78, { fill: DARK }); prism(g, disc(H[0], H[1] + 28 + dy, 12, 16), -104, -94, { fill: STEEL });
    return R;
  };
  const pulley = (g, c, foot, rot, st, ex, wrap, legs) => {
    const [cx, cy] = c, s = ex * 210, fc = st.hl ? C.load : FL, face = F.mix(fc, "#FFFFFF", 0.28);
    const leg = (z0, z1) => prism(g, [[cx - 24, cy - 26], [cx + 24, cy - 26], [foot[0] + 34, foot[1]], [foot[0] - 34, foot[1]]], z0, z1, { fill: DARK });
    leg(66 + s, 82 + s);
    prism(g, disc(cx, cy, RF, 48), 38 + s, 60 + s, { fill: fc });                                             // back flange
    path(g, disc(cx, cy, RF - 16, 48).map((p) => [...p, 37 + s])); paint(g, null, "rgba(38,41,46,0.35)", 2);
    if (ex > 0.02) prism(g, disc(cx, cy, 24, 18), 38, 40 + s, { fill: STEEL });
    prism(g, disc(cx, cy, R0, 40), -38, 38, { fill: STEEL }); holes(g, cx, cy, -39, rot);                      // the drum
    legs(); wrap();
    prism(g, disc(cx, cy, 24, 18), -96 - s, -38, { fill: STEEL });                                           // the axle
    // front flange, with a wedge broken out so the cable shows in its groove
    const a0 = 0.8 * Math.PI, a1 = 2.2 * Math.PI, zf = -60 - s, full = ex > 0.5, big = full ? disc(cx, cy, RF, 48) : [...arc(cx, cy, RF, a0, a1, 40), ...arc(cx, cy, 40, a1, a0, 20)];
    if (st.xray) prism(g, disc(cx, cy, RF, 48), zf, zf + 22, { xray: true, fill: FL });
    else {
      prism(g, big, zf, zf + 22, { fill: fc }); path(g, full ? disc(cx, cy, RF - 30, 48).map((p) => [...p, zf - 1]) : [...arc(cx, cy, RF - 30, a0 + 0.02, a1 - 0.02, 40), ...arc(cx, cy, 46, a1 - 0.08, a0 + 0.08, 20)].map((p) => [...p, zf - 1])); paint(g, face, C.ink2, 2);
      const gone = (a, m0) => { const m = ((a - a0) % TAU + TAU) % TAU; return !full && (m > a1 - a0 - m0 || m < m0); };
      for (let k = 0; k < 14; k++) { const a = rot + (k / 14) * TAU; if (gone(a, 0.06)) continue; const q = P(cx + Math.cos(a) * (RF - 15), cy + Math.sin(a) * (RF - 15), zf - 2); F.circle(g, q[0], q[1], 6.5, STEEL, C.ink, 1.8); }
      for (let k = 0; k < 6; k++) { const a = rot + (k / 6) * TAU; if (gone(a, 0.2)) continue; path(g, disc(cx + Math.cos(a) * 100, cy + Math.sin(a) * 100, 26, 18).map((p) => [...p, zf - 2])); paint(g, k ? "#3D4657" : C.motion, C.ink, 2.4); }
    }
    leg(-84 - s, -68 - s); prism(g, disc(cx, cy, 30, 6), -102 - s, -84 - s, { fill: STEEL }); prism(g, disc(cx, cy, 13, 14), -110 - s, -102 - s, { fill: DARK });
  };

  const held = [], names = [["cable", "rod"], ["tower", "tank"], ["counterweight", "block"], ["pulley on bridge arm", "wheel"]];
  return { parts: names.map(([name, kind], k) => ({ name, kind, draw(g, x, y, t, st) {
    held[k] = [y, st]; if (k < 3 || held.filter(Boolean).length < 4) return;
    const snap = held.some((h) => h[1].fail), dy = held.map((h, j) => (snap ? 0 : h[0] - Y0[j])), S = held.map((h) => h[1]), ex = E.io2(F.clamp(dy[3] / 202)), hc = S[0].hl;
    path(g, [[0, held[0][0] - 10, 0], [0, held[3][0] + 10, 0]], false); paint(g, null, C.paper, 54); held.forEach((h, j) => { path(g, [[0, h[0], 0], [j % 2 ? 70 : -70, h[0], 0]], false); paint(g, null, C.paper, 9); });   // rub out the kit's drive line
    const h = up(t) * RISE, ph = Math.asin(h / 550), rot = h / RC, ax = 201, top = -1200 + dy[1], dr = [D[0] + ex * 70, D[1] + dy[0]], run = 2 * h;
    tower(g, dy[1], S[1], ex * 70);
    const R = arm(g, dy[3], ph), c = R(70, -135), foot = R(70, 78), wx = dr[0] - RC, wy = -800 + run + dy[2] * 0.4;
    const x0 = dr[0] + RC, u = 142 / (c[1] - dr[1]), mid = [F.lerp(x0, c[0] - RC, u), dr[1] + 142];   // where the cable clears the sheave
    const front = sheave(g, dr[0], dr[1], -run / RC);
    cable(g, [[wx, wy - 112], ...arc(dr[0], dr[1], RC, -Math.PI, 0, 28)], -6, run * -1, hc); cable(g, [mid, [x0, dr[1]]], -14, run - 142, hc); front(); weight(g, wx, wy, S[2]);
    pulley(g, c, foot, rot, S[3], ex, () => cable(g, arc(c[0], c[1], RC, Math.PI, 0, 28), -18, -run / 2, hc), () => { cable(g, [[c[0] - RC, c[1]], mid], -14, run, hc); cable(g, [[ax, top], [c[0] + RC, c[1]]], -14, 0, hc); });
    box(g, ax - 26, top - 4, -40, ax + 26, top + 26, 20, { fill: DARK });
    // which way it goes: the arm and the counterweight trade height
    const v = up(t + 0.05) - up(t - 0.05), m = F.clamp(Math.abs(v) * 25), s = Math.sign(v);
    if (m > 0.05) for (const [px, py, d] of [[wx - 130, wy, s], [-400, 40 + dy[3] - h, -s]]) { const q = P(px, py, -60), a = F.rgba(C.motion, m); F.stroke(g, [[q[0], q[1] - d * 48], [q[0], q[1] + d * 48]], a, 11); F.stroke(g, [[q[0] - 24, q[1] + d * 22], [q[0], q[1] + d * 48], [q[0] + 24, q[1] + d * 22]], a, 11); }
  } })) };
});
