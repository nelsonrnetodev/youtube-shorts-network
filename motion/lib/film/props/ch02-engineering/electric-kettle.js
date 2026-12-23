/* ch02-engineering prop "electric-kettle": one cutaway kettle in four parts. The front half is sliced away, so the
   water, the coil, the steam tube and the bimetal switch in the base all show at once. One 6 s cycle drives them:
   the coil boils the water, steam runs down the tube, the two-metal strip curls off its contact, the current line
   goes dark, then it cools and closes again. The kit staggers parts (x -70/+70, 300 apart); K() cancels that so
   every part is drawn in the kettle's own coordinates. Unbranded. */
F.prop("ch02-engineering", "electric-kettle", (api) => {
  const { C, F, E, P, TAU, prism, box, line3 } = api;
  const WATER = F.mix(C.motion, "#FFFFFF", 0.55), COPPER = "#E8742C", STEEL = C.safe, HOT = "#FF5A2A";
  const cyc = (t) => ((t / 6 + 0.08) % 1 + 1) % 1;
  const bend = (t) => { const p = cyc(t); return p < 0.4 ? 0 : p < 0.56 ? E.io2((p - 0.4) / 0.16) : p < 0.84 ? 1 : 1 - E.io2(F.seg(p, 0.84, 0.97)); };
  const live = (t) => (bend(t) < 0.04 ? 1 : 0);
  const boil = (t) => { const p = cyc(t); return Math.max(0.12, F.seg(p, 0.05, 0.25) * (1 - F.seg(p, 0.56, 0.78))); };
  const steam = (t) => { const p = cyc(t); return F.seg(p, 0.16, 0.3) * (1 - F.seg(p, 0.64, 0.8)); };
  const K = (k, x, y) => [x + (k % 2 ? -70 : 70), y - (k - 1.5) * 300];     // kettle origin seen from part k
  const LEVEL = -300, L = 330;
  // body and base are turned shapes: [radius, y] from top to bottom
  const BODY = [[186, -470], [206, -430], [232, -340], [254, -220], [268, -80], [272, 60], [264, 180], [250, 240]];
  const BASE = [[262, 262], [284, 290], [286, 560], [278, 574]];
  const path = (g, pts, close = true) => { g.beginPath(); pts.forEach((p, k) => { const q = P(p[0], p[1], p[2] || 0); k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); if (close) g.closePath(); };
  const paint = (g, fill, stroke, lw = 2.4) => { if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = g.lineCap = "round"; g.stroke(); } };
  const curve = (pts, n = 3) => { for (let k = 0; k < n; k++) pts = [pts[0], ...pts.slice(1).flatMap((q, i) => [0.25, 0.75].map((u) => [F.lerp(pts[i][0], q[0], u), F.lerp(pts[i][1], q[1], u)])), pts[pts.length - 1]]; return pts; };
  const ring = (cx, r, y, a0 = 0, a1 = TAU, n = 32) => Array.from({ length: n + 1 }, (_, k) => { const a = F.lerp(a0, a1, k / n); return [cx + Math.cos(a) * r, y, Math.sin(a) * r]; });
  /** the back half of a turned shell, far slices first, then its cut wall on the section plane */
  const shell = (g, ox, oy, prof, col, wall) => {
    const n = 24, st = [];
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI, b = ((k + 1) / n) * Math.PI, m = (a + b) / 2; st.push({ a, b, m, d: P(Math.cos(m), 0, Math.sin(m))[2] }); }
    st.sort((p, q) => q.d - p.d); for (const ink of [1, 0]) st.forEach(({ a, b, m }) => {   // ink first: it stays as the outline
      const c = F.shade(col, -0.2 + 0.2 * Math.sin(m) + 0.06 * Math.cos(m));
      path(g, [...prof.map(([r, y]) => [ox + Math.cos(a) * r, oy + y, Math.sin(a) * r]), ...prof.slice().reverse().map(([r, y]) => [ox + Math.cos(b) * r, oy + y, Math.sin(b) * r])]);
      paint(g, ink ? C.ink : c, ink ? C.ink : c, ink ? 6 : 1.5); });
    for (const s of [-1, 1]) { path(g, [...prof.map(([r, y]) => [ox + s * r, oy + y]), ...prof.slice().reverse().map(([r, y]) => [ox + s * (r - 16), oy + y])]); paint(g, wall, C.ink, 3); }
  };
  const wire = (g, ox, oy, pts, t, on) => {        // the current line: running dashes when live, dead grey when open
    path(g, pts.map((p) => [ox + p[0], oy + p[1], 0]), false); paint(g, null, C.ink, 15); paint(g, null, on ? C.load : "#777D87", 9);
    if (on) { g.save(); g.setLineDash([14, 20]); g.lineDashOffset = -t * 90; paint(g, null, "#FFF3C4", 5); g.restore(); } };
  const puff = (g, x, y, r, a) => { const q = P(x, y, 0); F.circle(g, q[0], q[1], r, F.rgba("#FFFFFF", a), F.rgba(C.ink2, a * 0.55), 1.8); };

  const parts = [
    { name: "water tank", kind: "tank", draw(g, x, y, t, st) {
      const [ox, oy] = K(0, x, y), wall = st.hl ? C.load : "#F7F4EC";
      const spout = [[-226, -120], [-240, -250], [-352, -424], [-412, -404], [-330, -190], [-262, -40]].map(([a, b]) => [ox + a, oy + b]);
      prism(g, spout, -34, 34, { fill: "#E9E5DB" });
      // handle: a thick bar swept through its depth, lighter on the near face
      const H = curve([[196, -420], [330, -440], [412, -380], [420, -220], [392, -60], [262, 20]]);
      for (let z = 30; z >= -30; z -= 6) { path(g, H.map((p) => [ox + p[0], oy + p[1], z]), false); paint(g, null, C.ink, 50); }
      path(g, H.map((p) => [ox + p[0], oy + p[1], -30]), false); paint(g, null, "#5B616B", 42);
      shell(g, ox, oy, BASE, "#CFCBC2", wall);
      path(g, ring(ox, 270, oy + 566, 0, Math.PI)); paint(g, "#BDB8AD", C.ink2, 2);
      shell(g, ox, oy, BODY, "#F1EDE4", wall);
      // water: the half-round surface, then its face on the section plane
      const wr = 224; path(g, ring(ox, wr, oy + LEVEL, 0, Math.PI)); paint(g, F.mix(WATER, "#FFFFFF", 0.35), C.motion, 2.5);
      const inner = [[wr, LEVEL], ...BODY.filter((p) => p[1] > LEVEL).map(([r, b]) => [r - 16, b])];
      path(g, [...inner.map(([r, b]) => [ox + r, oy + b]), ...inner.slice().reverse().map(([r, b]) => [ox - r, oy + b])]); paint(g, F.rgba(WATER, 0.9), null);
      const w = Array.from({ length: 29 }, (_, k) => [ox - wr + k * 16, oy + LEVEL + Math.sin(k * 0.9 + t * 7) * 5 * boil(t)]); path(g, w, false); paint(g, null, C.motion, 5);
      path(g, [[ox - 262, oy + 240], [ox + 262, oy + 240], [ox + 262, oy + 264], [ox - 262, oy + 264]]); paint(g, wall, C.ink, 3);   // floor between water and switch
      // lid and knob close the top
      for (const [r, a, b, c] of [[200, -492, -470, "#D3D7DE"], [44, -530, -494, "#5B616B"]]) {
        const [c0] = [P(ox, 0, 0)[0]], ya = P(ox, oy + a, 0)[1], yb = P(ox, oy + b, 0)[1], ry = r * (P(0, 0, -1)[1] ** 2 + P(1, 0, 0)[1] ** 2) ** 0.5;
        g.beginPath(); g.ellipse(c0, yb, r, ry, 0, 0, Math.PI); g.lineTo(c0 - r, ya); g.ellipse(c0, ya, r, ry, 0, Math.PI, 0, true); g.closePath(); paint(g, F.shade(c, -0.12), C.ink, 2.6);
        g.beginPath(); g.ellipse(c0, ya, r, ry, 0, 0, TAU); paint(g, c, C.ink, 2.6); }
      for (let k = 0; k < 5; k++) { const u = (t * 0.5 + k / 5) % 1; puff(g, ox - 392 - u * 60 + Math.sin(u * 6 + k) * 14, oy - 430 - u * 150, 12 + u * 24, 0.8 * steam(t) * (1 - u)); }
    } },
    { name: "steam pipe", kind: "rod", draw(g, x, y, t, st) {
      const [ox, oy] = K(1, x, y), s = steam(t), px = ox + 120, y0 = oy - 362, y1 = oy + 322;
      path(g, [[px - 30, y0], [px + 30, y0], [px + 30, y1], [px - 30, y1]]); paint(g, st.hl ? C.load : "#C9CED6", C.ink, 3);
      path(g, [[px - 19, y0], [px + 19, y0], [px + 19, y1], [px - 19, y1]]); paint(g, "#4A515D", C.ink, 1.6);
      for (let k = 0; k < 12; k++) { const u = (t * 0.34 + k / 12) % 1; puff(g, px + Math.sin(k * 2.4 + t * 3) * 6, F.lerp(y0 - 8, y1, u), 12, 0.92 * s); }
      for (let k = 0; k < 4; k++) { const u = (t * 0.6 + k / 4) % 1; puff(g, F.lerp(ox - 60 + k * 30, px, u), F.lerp(oy + LEVEL - 20, y0, u), 9 + 4 * u, 0.8 * s * Math.sin(Math.PI * u)); }   // gathering at the mouth
    } },
    { name: "heating element", kind: "coil", draw(g, x, y, t, st) {
      const [ox, oy] = K(2, x, y), on = live(t), b = boil(t), glow = on ? 0.75 + 0.25 * Math.sin(t * 5) : 0;
      wire(g, ox, oy, [[-200, 268], [-200, 160]], t, on); wire(g, ox, oy, [[56, 268], [56, 160]], t, on);
      const N = 150, hel = Array.from({ length: N + 1 }, (_, k) => { const a = (k / N) * TAU * 7; return [ox - 200 + (k / N) * 256, oy + 150 + Math.sin(a) * 46, Math.cos(a) * 40 - 40]; });
      if (glow) { path(g, hel, false); paint(g, null, F.rgba(HOT, 0.22 * glow), 40); }
      path(g, hel, false); paint(g, null, C.ink, 19); paint(g, null, on ? F.mix(C.load, HOT, glow) : st.hl ? "#B98A4A" : "#8C929C", 13);
      F.each(26, 17, (i, a, c, d) => { const u = (t * (0.35 + c * 0.35) + a) % 1; if (d > b + 0.1) return;
        const q = P(ox - 200 + a * 270 + Math.sin(u * 9 + i) * 10, F.lerp(oy + 110, oy + LEVEL + 12, u), 0); F.circle(g, q[0], q[1], (6 + c * 9) * (0.6 + 0.6 * u), "rgba(255,255,255,0.75)", C.motion, 2.2); });
    } },
    { name: "bimetallic strip", kind: "valve", draw(g, x, y, t, st) {
      const [ox, oy] = K(3, x, y), b = bend(t), on = live(t), s = steam(t), fx = ox - 160, fy = oy + 410, th = b * 0.86 + 0.0001;
      wire(g, ox, oy, [[-470, 536], [-160, 536], [-160, 440]], t, on);              // mains in, to the fixed end
      wire(g, ox, oy, [[-200, 268], [-200, 330], [-250, 330], [-250, 500], [-470, 500]], t, on);
      wire(g, ox, oy, [[190, 376], [236, 376], [236, 296], [156, 296]], t, on); wire(g, ox, oy, [[84, 296], [56, 296], [56, 268]], t, on);
      // steam spreading over the strip as it leaves the pipe
      for (let k = 0; k < 9; k++) { const u = (t * 0.7 + k / 9) % 1; puff(g, ox + 120 + (k % 3 - 1.4) * 70 * u, oy + 326 + u * 62, 10 + u * 12, 0.85 * s * (1 - u)); }
      // the strip: constant curvature, two bonded metals; the upper one grows longer, so it curls down
      const at = (u, d) => { const a = th * u; return [fx + (L / th) * Math.sin(a) - d * Math.sin(a), fy + (L / th) * (1 - Math.cos(a)) + d * Math.cos(a)]; };
      const US = Array.from({ length: 25 }, (_, k) => k / 24), Z = 46, line = (d, z) => US.map((u) => [...at(u, d), z]);
      const slab = (d0, d1, col, top) => {
        if (P(Math.cos(th), Math.sin(th), 0)[2] < P(0, 0, 0)[2]) { path(g, [[...at(1, d0), -Z], [...at(1, d1), -Z], [...at(1, d1), Z], [...at(1, d0), Z]]); paint(g, F.shade(col, -0.2), C.ink, 2.4); }
        if (top) { path(g, [...line(d0, -Z), ...line(d0, Z).reverse()]); paint(g, F.shade(col, 0.22), C.ink, 2.4); }
        path(g, [...line(d0, -Z), ...line(d1, -Z).reverse()]); paint(g, col, C.ink, 2.8); };
      if (b > 0.03) { path(g, [[fx, fy, -Z], [fx + L, fy, -Z]], false); g.save(); g.setLineDash([10, 10]); paint(g, null, F.rgba(C.ink, 0.45 * b), 3); g.restore(); }   // where it lay when cold
      slab(17, 34, STEEL, false); slab(0, 17, COPPER, true);
      box(g, fx - 34, fy - 26, -58, fx + 26, fy + 60, 58, { fill: "#5B616B" });      // clamp: the fixed end
      // contact above the free end; it glows while the strip touches it
      const cx = ox + 160, [tx, ty] = at(0.97, 0);
      box(g, cx - 14, oy + 366, -30, cx + 44, oy + 386, 30, { fill: "#AEB6C4" });
      prism(g, api.disc(cx, fy - 13, 13, 16), -30, 30, { fill: on ? C.load : "#777D87" });
      const c0 = P(cx, fy - 6, -46), tp = P(tx, ty, -Z); F.circle(g, tp[0], tp[1], 9, on ? C.load : "#C9CED6", C.ink, 2.4);
      const sp = F.env(cyc(t), 0.405, 0.47, 0.01, 0.04);                             // a small spark as it parts
      if (sp > 0) for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + 0.3; F.stroke(g, [[c0[0] + Math.cos(a) * 12, c0[1] + Math.sin(a) * 12], [c0[0] + Math.cos(a) * (18 + 22 * sp), c0[1] + Math.sin(a) * (18 + 22 * sp)]], C.fail, 4); }
    } },
  ];
  // the kit rules connector stubs between parts, over what is already painted: so each part only notes its place and
  // state, and the last one paints the whole kettle on top of them
  const held = [];
  return { parts: parts.map((q, k) => ({ name: q.name, kind: q.kind, draw(g, x, y, t, st) {
    held[k] = [x, y, st]; if (k === parts.length - 1) parts.forEach((r, j) => held[j] && r.draw(g, held[j][0], held[j][1], t, held[j][2])); } })) };
});
