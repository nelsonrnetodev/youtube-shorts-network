/* ch02-engineering prop "ballpoint-pen": a retractable ballpoint standing on a sheet of paper, its barrel cut open, in
   four parts: clicker, shell, ink (refill and spring) and ball tip. A drafting detail circle magnifies the tip: the
   ball turns in its socket, picks up paste from the reservoir above and lays a line on the paper. One 8 s cycle: the
   pen writes, clicks shut (ball and ink stop together), clicks open. The kit staggers parts (x -70/+70, 300 apart);
   every part notes its place and the last one paints the whole pen in one set of coordinates. Unbranded. */
F.prop("ch02-engineering", "ballpoint-pen", (api) => {
  const { C, F, E, P, TAU } = api;
  const INK = "#2438A0", STEEL = "#C9CED6", DARK = "#5B616B", BLUE = "#3F66C9", BRASS = "#D9A441", CY = 8;
  const cyc = (t) => ((t / CY) % 1 + 1) % 1;
  const out = (t) => { const p = cyc(t); return p < 0.5 ? E.out3(F.seg(p, 0.03, 0.07)) : 1 - E.out3(F.seg(p, 0.86, 0.9)); };   // 1 = tip out
  const push = (t) => Math.max(F.env(cyc(t), 0.0, 0.09, 0.03, 0.04), F.env(cyc(t), 0.83, 0.92, 0.03, 0.04));                 // the thumb
  const dist = (t) => (Math.floor(t / CY) + E.io2(F.seg(cyc(t), 0.1, 0.82))) * 900;                                          // paper that has passed
  const rolling = (t) => F.env(cyc(t), 0.1, 0.82, 0.05, 0.05);
  const Y0 = [-1100, -800, -500, -200], TOP = [25, -1270], U = [-0.1676, 0.9858], N = [0.9858, 0.1676];
  const paint = (g, fill, stroke, lw = 2.6) => { if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = g.lineCap = "round"; g.stroke(); } };
  const flat = (g, pts, close = true) => { g.beginPath(); pts.forEach((q, k) => (k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); if (close) g.closePath(); };
  const path = (g, pts, close) => flat(g, pts.map((p) => P(...p)), close);
  /** a point of the pen: s along its axis from the top, r out at angle a (a 0..PI = the far half) */
  const at = (o, s, r, a) => { const c = Math.cos(a) * r; return [TOP[0] + o[0] + U[0] * s + N[0] * c, TOP[1] + o[1] + U[1] * s + N[1] * c, Math.sin(a) * r]; };
  const ring = (o, s, r, a0 = 0, a1 = TAU, n = 24) => Array.from({ length: n + 1 }, (_, k) => at(o, s, r, F.lerp(a0, a1, k / n)));
  /** a turned body, prof = [[s, r], ...]; half = only its far half, with the cut wall on the section plane */
  const turned = (g, o, prof, col, half, wall) => {
    const n = half ? 14 : 28, O = P(0, 0, 0), st = [];
    for (let k = 0; k < n; k++) { const a = (k / n) * (half ? Math.PI : TAU), b = ((k + 1) / n) * (half ? Math.PI : TAU), m = (a + b) / 2, q = P(Math.cos(m) * N[0], Math.cos(m) * N[1], Math.sin(m));
      if (half || q[2] - O[2] < 0.12) st.push([a, b, q[2] - O[2], q[0] - O[0]]); }
    st.sort((p, q) => q[2] - p[2]);
    for (const ink of [1, 0]) st.forEach(([a, b, , nx]) => { path(g, [...prof.map(([s, r]) => at(o, s, r, a)), ...prof.slice().reverse().map(([s, r]) => at(o, s, r, b))]);
      const c = F.shade(col, half ? -0.3 + 0.18 * nx : 0.22 - 0.42 * Math.abs(nx + 0.35)); paint(g, ink ? C.ink : c, ink ? C.ink : c, ink ? 5 : 1.2); });
    if (half) for (const a of [0, Math.PI]) { path(g, [...prof.map(([s, r]) => at(o, s, r, a)), ...prof.slice().reverse().map(([s, r]) => at(o, s, Math.max(2, r - 13), a))]); paint(g, wall, C.ink, 2.6); }
    else { path(g, ring(o, prof[0][0], prof[0][1])); paint(g, F.shade(col, 0.25), C.ink, 2.2); }
  };

  const shell = (g, o, st) => {
    const col = BLUE, wall = st.hl ? C.load : F.mix(BLUE, "#FFFFFF", 0.62);
    turned(g, o, [[985, 60], [1010, 56], [1140, 26], [1192, 18]], STEEL, true, st.hl ? C.load : "#EEF0F3");
    turned(g, o, [[240, 62], [760, 62], [775, 67], [970, 67], [985, 60]], col, true, wall);
    turned(g, o, [[98, 60], [112, 62], [240, 62]], st.hl ? C.load : col);
    turned(g, o, [[74, 48], [80, 56], [98, 58]], STEEL);
    // the pocket clip, standing off the barrel on the right
    const c = [[90, 56], [84, 96], [110, 112], [440, 112], [470, 100], [440, 92], [125, 92], [116, 56]].map(([s, r]) => at(o, s, r, 0));
    path(g, c.map((p) => [p[0], p[1], 12])); paint(g, DARK, C.ink, 2.4); path(g, c.map((p) => [p[0], p[1], -12])); paint(g, st.hl ? C.load : STEEL, C.ink, 2.8);
  };
  const clicker = (g, o, t, st) => {
    const d = 34 * out(t) * 0.6 + 26 * push(t), col = st.hl ? C.load : C.motion;
    turned(g, o, [[150 + d, 24], [270 + d, 24], [276 + d, 36], [318 + d, 36]], col);
    for (let k = 0; k < 5; k++) { const a = Math.PI + (k + 0.5) / 5 * Math.PI + out(t) * 0.6; if (Math.sin(a) < -0.1) { path(g, [at(o, 318 + d, 36, a - 0.28), at(o, 336 + d, 36, a), at(o, 318 + d, 36, a + 0.28)]); paint(g, col, C.ink, 2); } }   // cam teeth
    if (o[1] < -20) turned(g, o, [[60 + d, 22], [150 + d, 22]], col);
    return () => turned(g, o, [[d - 6, 20], [d, 30], [78 + (o[1] < -20 ? d : 0), 30]], st.hl ? C.load : STEEL);
  };
  const refill = (g, o, t, st) => {
    const d = 44 * (out(t) - 1), run = dist(t) * 0.5;
    turned(g, o, [[340 + d, 25], [1050 + d, 25]], st.hl ? F.mix(C.load, "#FFFFFF", 0.35) : "#EDF0F5");
    path(g, [at(o, 400 + d, 18, Math.PI), at(o, 400 + d, 18, 0), at(o, 1050 + d, 18, 0), at(o, 1050 + d, 18, Math.PI)].map((p) => [p[0], p[1], -26])); paint(g, INK, C.ink, 1.8);
    for (let k = 0; k < 9; k++) { const u = ((k / 9 + run / 640) % 1 + 1) % 1, q = P(...at(o, 415 + d + u * 610, (k % 3 - 1) * 9, 0).map((v, j) => (j === 2 ? -27 : v))); F.circle(g, q[0], q[1], 4, "rgba(190,205,255,0.85)"); }   // the paste creeping down
    const S = Array.from({ length: 97 }, (_, k) => at(o, F.lerp(900 + d, 1046, k / 96), 38, (k / 96) * TAU * 6)); path(g, S, false); paint(g, null, C.ink, 9); paint(g, null, STEEL, 5.5);   // return spring
  };
  const nib = (g, o, t, st) => {
    const d = 44 * (out(t) - 1); turned(g, o, [[1050 + d, 21], [1110 + d, 19], [1205 + d, 10], [1222 + d, 8]], st.hl ? C.load : BRASS);
    const q = P(...at(o, 1226 + d, 0, 0)); F.circle(g, q[0], q[1], 9, "#E4E7EC", C.ink, 2.4); return q;
  };
  const sheet = (g, t, a) => {
    const y = -50, x = TOP[0] + U[0] * 1230, run = dist(t) * 0.25; g.save(); g.globalAlpha = a;
    path(g, [[-560, y, -190], [250, y, -190], [250, y, 190], [-560, y, 190]]); paint(g, "#FFFDF6", C.ink, 2.6);
    for (const z of [-130, -65, 65, 130]) { path(g, [[-556, y, z], [246, y, z]], false); paint(g, null, "rgba(60,99,219,0.28)", 2); }
    path(g, [[x, y, 0], [-545, y, 0]], false); paint(g, null, INK, 8);                                    // the line it has written
    for (let k = 0; k < 4; k++) { const u = ((k / 4 + run / 380) % 1 + 1) % 1; path(g, [[x - 10 - u * 340, y, -165], [x - 34 - u * 340, y, -165]], false); paint(g, null, C.motion, 5); }
    g.restore();
  };
  /** the detail circle: a flat section through the socket, ball radius 62, centred on the ball */
  const detail = (g, o, t, st, tip) => {
    const R = 204, c = P(80 + o[0], -226 + o[1], -80), B = 62, th = dist(t) / B, up = 52 * (1 - out(t)), on = rolling(t), by = 46, bx = -4, x = -dist(t);
    const L = Math.hypot(tip[0] - c[0], tip[1] - c[1]), an = Math.atan2(tip[1] - c[1], tip[0] - c[0]), w = Math.acos(F.clamp((R - 20) / L, -1, 1));
    F.circle(g, tip[0], tip[1], 21, null, C.ink, 3);
    for (const s of [-1, 1]) F.stroke(g, [[tip[0] + Math.cos(an + s * w) * 20, tip[1] + Math.sin(an + s * w) * 20], [c[0] + Math.cos(an + s * w) * R, c[1] + Math.sin(an + s * w) * R]], C.ink, 3);
    g.save(); g.translate(c[0], c[1]); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fillStyle = "#E3ECF3"; g.fill(); g.save(); g.clip(); g.translate(bx, by);
    // paper sliding left under the ball, the fresh line on it
    g.fillStyle = "#FFFDF6"; g.fillRect(-260, B, 520, 200); F.stroke(g, [[-260, B], [260, B]], C.ink, 3);
    for (let k = 0; k < 11; k++) { const q = (((k * 48 + x) % 528) + 528) % 528 - 264; F.stroke(g, [[q, B + 22 + (k % 3) * 20], [q + 20, B + 22 + (k % 3) * 20]], "#CFC6B2", 4); }
    flat(g, [[-260, B - 11], [-22, B - 11], [6, B], [-260, B]]); paint(g, INK, C.ink, 1.8);
    g.translate(0, -up); g.rotate(0.17);
    // paste in the reservoir and around the ball, the ball, then the metal socket that grips it below its middle
    flat(g, [[-34, -330], [34, -330], [34, -104], [68, -40], [72, 20], [-72, 20], [-68, -40], [-34, -104]]); paint(g, INK);
    for (let k = 0; k < 8; k++) { const u = ((k / 8 - x / 520) % 1 + 1) % 1; F.circle(g, (k % 3 - 1) * 17, -236 + u * 160, 5, "rgba(190,205,255,0.9)"); }
    g.save(); g.rotate(-0.17);
    for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, B, th + k * TAU / 6, th + (k + 1) * TAU / 6); g.closePath(); g.fillStyle = k % 2 ? "#F4F6F9" : "#97A1AF"; g.fill(); }
    const hi = g.createRadialGradient(-22, -26, 4, 0, 0, B); hi.addColorStop(0, "rgba(255,255,255,0.75)"); hi.addColorStop(0.5, "rgba(255,255,255,0)"); hi.addColorStop(1, "rgba(30,36,48,0.35)"); F.circle(g, 0, 0, B, hi, C.ink, 3);
    g.beginPath(); g.arc(0, 0, B - 1, -1.9, 1.38); g.strokeStyle = INK; g.lineWidth = 11; g.lineCap = "butt"; g.stroke();         // the wet side, on its way down to the paper
    g.restore();
    for (const s of [-1, 1]) { const arc = Array.from({ length: 10 }, (_, k) => { const a = F.lerp(0.52, -0.62, k / 9); return [s * Math.cos(a) * 71, Math.sin(a) * 71]; });
      flat(g, [[s * 78, 40], ...arc, [s * 34, -104], [s * 34, -330], [s * 190, -330], [s * 150, -150]]); paint(g, BRASS, C.ink, 3.4);
      g.save(); g.clip(); for (let k = 0; k < 16; k++) F.stroke(g, [[s * 20, -330 + k * 30], [s * 200, -420 + k * 30]], "rgba(38,41,46,0.28)", 2); g.restore(); }
    g.rotate(-0.17);
    if (on > 0.02) { const a0 = -2.5, a1 = 0.1, q = [Math.cos(a1) * 36, Math.sin(a1) * 36], col = F.rgba(C.motion, on); F.stroke(g, F.arcPts(0, 0, 36, a0, a1, 20), col, 9); F.stroke(g, [[q[0] - 15, q[1] - 8], [q[0], q[1] + 7], [q[0] + 13, q[1] - 10]], col, 9); }
    g.restore();
    F.circle(g, 0, 0, R, null, C.ink, 13); F.circle(g, 0, 0, R, null, st.hl ? C.load : "#F7F4EC", 7); g.restore();
  };
  const held = [], names = [["clicker", "valve"], ["shell", "tank"], ["ink", "rod"], ["ball tip", "block"]];
  return { parts: names.map(([name, kind], k) => ({ name, kind, draw(g, x, y, t, st) {
    held[k] = [y, st]; if (k < 3 || held.filter(Boolean).length < 4) return;
    const snap = held.some((h) => h[1].fail), dy = held.map((h, j) => (snap ? 0 : h[0] - Y0[j])), ex = F.clamp(dy[3] / 202), S = held.map((h) => h[1]);
    // the kit's drive line and stubs do not belong to a pen: rub them out
    path(g, [[0, held[0][0] - 10, 0], [0, held[3][0] + 10, 0]], false); paint(g, null, C.paper, 54); held.forEach((h, j) => { path(g, [[0, h[0], 0], [j % 2 ? 70 : -70, h[0], 0]], false); paint(g, null, C.paper, 9); });
    const o = [[0, dy[0]], [ex * 150, dy[1]], [-ex * 40, dy[2]], [-ex * 60, dy[3]]];
    sheet(g, t, 1 - ex); shell(g, o[1], S[1]); refill(g, o[2], t, S[2]); const cap = clicker(g, o[0], t, S[0]); if (ex < 0.02) turned(g, o[1], [[98, 60], [112, 62], [240, 62]], S[1].hl ? C.load : BLUE), turned(g, o[1], [[74, 48], [80, 56], [98, 58]], STEEL);
    cap(); const tip = nib(g, o[3], t, S[3]); detail(g, [ex * 10, dy[3] + ex * 190], t, S[3], tip);
  } })) };
});
