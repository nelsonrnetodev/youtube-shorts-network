/* ch02-engineering prop "seatbelt-assembly": a seat belt from the retractor to the occupant, in four parts. The housing is
   cut open: a reel of coiled webbing with its flat spring, a pinion on the reel, and the pretensioner (rack, piston,
   gas charge) under it. One 4 s cycle: the belt hangs loose, the crash sensor fires, gas throws the piston up, the
   rack spins the reel and the strap snaps flat onto the crash dummy's chest; then it resets. The kit staggers parts
   (x -70/+70, 300 apart); org() cancels that, so all is drawn in one set of coordinates. Unbranded. */
F.prop("ch02-engineering", "seatbelt-assembly", (api) => {
  const { C, F, E, P, TAU, prism, box, disc, gearPoly } = api;
  const HOT = "#FF5A2A", STEEL = "#C9CED6", DARK = "#5B616B", SLATE = "#46536B", TAN = "#E9C99A";
  const cyc = (t) => ((t / 4) % 1 + 1) % 1, FIRE = 0.3;
  const pull = (t) => { const p = cyc(t); return p < FIRE ? 0 : p < 0.8 ? E.out3(F.seg(p, FIRE, FIRE + 0.045)) : 1 - E.io2(F.seg(p, 0.8, 0.96)); };
  const bang = (t) => F.env(cyc(t), FIRE, FIRE + 0.2, 0.01, 0.15);
  const Y0 = [-1100, -800, -500, -200];
  /** the machine's origin seen from part k; a snapped part must not tear the housing apart, so only `explode` moves it */
  const org = (k, x, y, st) => [x + (k % 2 ? -70 : 70), (st.fail || st.snapped ? Y0[k] : y) - (k - 1.5) * 300];
  const path = (g, pts, close = true) => { g.beginPath(); pts.forEach((p, k) => { const q = P(p[0], p[1], p[2] || 0); k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); if (close) g.closePath(); };
  const paint = (g, fill, stroke, lw = 2.6) => { if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = g.lineCap = "round"; g.stroke(); } };
  const curve = (pts, n = 3) => { for (let k = 0; k < n; k++) pts = [pts[0], ...pts.slice(1).flatMap((q, i) => [0.25, 0.75].map((u) => [F.lerp(pts[i][0], q[0], u), F.lerp(pts[i][1], q[1], u)])), pts[pts.length - 1]]; return pts; };
  const at = (pts, ox, oy, z) => pts.map((p) => [ox + p[0], oy + p[1], z]);
  /** webbing: a flat strap swept along a path, its stitches sliding by `run`; it turns amber under load */
  const strap = (g, pts, zw, load, run, hl) => {
    const col = F.mix(hl ? "#5C6F96" : SLATE, C.load, load);
    for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k], up = Math.abs(b[0] - a[0]) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1);
      path(g, [[...a, -zw], [...b, -zw], [...b, zw], [...a, zw]]); const c = F.shade(col, 0.16 * up); paint(g, c, c, 1.5); }
    for (const z of [zw, -zw]) { path(g, pts.map((p) => [...p, z]), false); paint(g, null, C.ink, z < 0 ? 12 : 3); if (z < 0) paint(g, null, col, 7); }
    path(g, pts.map((p) => [...p, 0]), false); g.save(); g.setLineDash([16, 18]); g.lineDashOffset = -run; paint(g, null, "rgba(255,255,255,0.75)", 3.5); g.restore();
  };
  const outline = (r, m) => [...Array.from({ length: 21 }, (_, k) => { const a = Math.PI + (k / 20) * Math.PI; return [60 + Math.cos(a) * r, -50 + Math.sin(a) * r]; }), [60 + r, 540 - m], [60 - r, 540 - m]];
  const PIN = 56, SX = 60, SY = -50, RX = SX - PIN - 10;           // pinion radius, reel centre, rack line

  const housing = (g, ox, oy, st, front) => {
    const wall = st.hl ? C.load : C.face, O = outline(196, 0), I = outline(176, 20);
    if (!front) {
      prism(g, at(O, ox, oy).map((p) => [p[0], p[1]]), -84, 92, { fill: wall });               // left and top skin
      path(g, at(I, ox, oy, 92)); paint(g, "#D9D4C8", C.ink2, 2);
      g.save(); path(g, at(I, ox, oy, -84)); g.clip(); path(g, at(I, ox, oy, -84)); paint(g, "#CDC8BC");
      path(g, at(I, ox, oy, 92)); paint(g, "#E3DFD5", C.ink2, 2.4);                            // the back wall inside
      path(g, [[ox - 116, oy + 520, -84], [ox + 236, oy + 520, -84], [ox + 236, oy + 520, 92], [ox - 116, oy + 520, 92]]); paint(g, "#BDB8AD", C.ink2, 2); g.restore();
    } else {
      const o = at(O, ox, oy, -86), i = at(I, ox, oy, -86); path(g, [...o, o[0], i[0], ...i.slice().reverse()]); paint(g, wall);
      path(g, o); paint(g, null, C.ink, 3.4); path(g, i); paint(g, null, C.ink, 2.6);
      for (const [a, b] of [[-122, 526], [242, 526], [-126, -40], [246, -40]]) { const q = P(ox + a + (a > 0 ? 4 : -4), oy + b, -87); F.circle(g, q[0], q[1], 6, DARK, C.ink, 1.6); }
    }
  };
  const reel = (g, ox, oy, t, st) => {
    const w = pull(t), th = w * 1.9, cx = ox + SX, cy = oy + SY, R = 128 + 10 * w;
    prism(g, disc(cx, cy, 160, 40), 52, 62, { fill: STEEL });
    prism(g, disc(cx, cy, R, 40), -36, 52, { fill: F.mix(SLATE, C.load, w * 0.8) });          // the coiled webbing
    for (let k = 1; k < 5; k++) { path(g, disc(cx, cy, R - k * 7, 40).map((p) => [...p, -37])); paint(g, null, "rgba(255,255,255,0.45)", 2.4); }
    path(g, disc(cx, cy, R - 34, 40).map((p) => [...p, -37])); paint(g, st.hl ? F.mix(C.load, "#FFFFFF", 0.55) : "#F2EFE8", C.ink, 2.6);
    // the flat return spring: inner end turns with the reel, outer end stays put, so it winds closer
    const sp = Array.from({ length: 121 }, (_, k) => { const u = k / 120, a = -th * (1 - u) * -1 + u * TAU * 3.6, r = 34 + u * 56; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, -40]; });
    path(g, sp, false); paint(g, null, C.ink, 9); paint(g, null, "#D9A441", 5.5);
  };
  const tensioner = (g, ox, oy, t, st) => {
    const w = pull(t), b = bang(t), th = w * 1.9, up = PIN * th, x = ox + RX, pt = oy + 400 - up, tube = st.hl ? C.load : C.safe;
    // the cut tube: back, gas, piston, then its two walls
    path(g, [[x - 44, oy + 170, -50], [x + 44, oy + 170, -50], [x + 44, oy + 500, -50], [x - 44, oy + 500, -50]]); paint(g, "#39404C", C.ink);
    if (w > 0.01) { path(g, [[x - 42, pt + 30, -52], [x + 42, pt + 30, -52], [x + 42, oy + 462, -52], [x - 42, oy + 462, -52]]); const h = Math.max(b, 0.35 * w);
      paint(g, F.mix("#F5C98A", HOT, h));
      F.each(16, 5, (i, a, c, d) => { const u = (t * (1.2 + c) + a) % 1, q = P(x - 32 + d * 64, F.lerp(oy + 456, pt + 36, u), -53); F.circle(g, q[0], q[1], 5 + c * 8, F.rgba("#FFF3C4", 0.75 * w * (1 - u * 0.6))); }); }
    box(g, x - 40, pt, -66, x + 40, pt + 30, -40, { fill: STEEL });
    // the rack rides up on the piston and turns the pinion
    const teeth = [[x - 12, pt], [x - 12, pt - 420]]; for (let y = -420; y < -8; y += 24) teeth.push([x + 2, pt + y], [x + 14, pt + y + 6], [x + 14, pt + y + 14], [x + 2, pt + y + 20]);
    prism(g, teeth, -74, -50, { fill: "#E4E7EC" });
    prism(g, gearPoly(ox + SX, oy + SY, PIN, 12, th + 0.1), -76, -50, { fill: C.motion }); prism(g, disc(ox + SX, oy + SY, 18, 18), -86, -60, { fill: DARK });
    for (const s of [-1, 1]) box(g, x + s * 52 - 9, oy + 170, -68, x + s * 52 + 9, oy + 500, -44, { fill: tube });
    // gas charge at the bottom, wired to the crash sensor
    box(g, x - 62, oy + 462, -74, x + 62, oy + 508, -40, { fill: b > 0.1 ? HOT : C.fail });
    path(g, [[x + 62, oy + 486, -74], [ox + 150, oy + 486, -74], [ox + 150, oy + 400, -74]], false); paint(g, null, C.ink, 9); paint(g, null, b > 0.05 ? "#FFE08A" : DARK, 5);
    box(g, ox + 100, oy + 316, -80, ox + 204, oy + 400, -40, { fill: STEEL }); const q = P(ox + 152 - 26 * w, oy + 358, -81);
    path(g, [[ox + 112, oy + 332, -81], [ox + 192, oy + 332, -81], [ox + 192, oy + 384, -81], [ox + 112, oy + 384, -81]]); paint(g, "#39404C"); F.circle(g, q[0], q[1], 17, w > 0.05 ? HOT : "#E4E7EC", C.ink, 2.4);
    if (b > 0.02) { const c = P(x, oy + 440, -70); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + 0.2; F.stroke(g, [[c[0] + Math.cos(a) * 66, c[1] + Math.sin(a) * 60], [c[0] + Math.cos(a) * (80 + 50 * b), c[1] + Math.sin(a) * (74 + 50 * b)]], F.rgba(HOT, b), 8); } }
    if (w > 0.02 && cyc(t) < 0.8) { const a0 = P(x - 78, oy + 330, -70), y1 = a0[1] - 150 * w; F.stroke(g, [[a0[0], a0[1]], [a0[0], y1]], HOT, 9); F.stroke(g, [[a0[0] - 18, y1 + 22], [a0[0], y1], [a0[0] + 18, y1 + 22]], HOT, 9); }
  };
  const occupant = (g, ox, oy, t, st, ry) => {
    const w = pull(t), run = w * 240, sway = (1 - w) * Math.sin(t * 2.6) * 7, lean = -20 * F.env(cyc(t), FIRE, FIRE + 0.16, 0.05, 0.1), dx = ox + lean;
    // the seat, then a plain crash dummy facing left
    prism(g, [[84, -610], [128, -600], [104, -268], [58, -268]].map(([a, b]) => [ox + a, oy + b]), -84, 84, { fill: "#9EA6B2" });
    box(g, ox - 330, oy - 284, -96, ox + 128, oy - 252, 96, { fill: "#9EA6B2" });
    prism(g, curve([[-40, -590], [40, -600], [72, -560], [62, -290], [-96, -290], [-112, -420], [-86, -548], [-40, -590]], 2).slice(1).map(([a, b]) => [dx + a, oy + b]), -70, 70, { fill: TAN });
    box(g, ox - 320, oy - 352, -66, ox + 50, oy - 288, 66, { fill: TAN });
    box(g, dx - 26, oy - 628, -22, dx + 22, oy - 588, 22, { fill: DARK });
    prism(g, disc(dx - 6, oy - 672, 54, 30), -44, 44, { fill: TAN }); const h = P(dx - 6, oy - 672, -45);   // plain test marker, no face
    for (const k of [0, 1]) { g.beginPath(); g.moveTo(h[0], h[1]); g.arc(h[0], h[1], 21, k * Math.PI, k * Math.PI + Math.PI / 2); g.closePath(); g.fillStyle = C.ink; g.fill(); } F.circle(g, h[0], h[1], 21, null, C.ink, 2.4);
    // the belt: loose it bows off the chest, tight it lies flat on it
    const TIGHT = [[190, -650], [90, -628], [20, -612], [-52, -598], [-100, -548], [-122, -430], [-112, -352]], LOOSE = [[190, -650], [110, -596], [20, -640], [-120, -668], [-262, -560], [-262, -424], [-112, -352]];
    const line = curve(TIGHT.map((p, k) => { const m = k > 0 && k < 6 ? 1 : 0; return [F.lerp(LOOSE[k][0] + sway * m, p[0] + lean * (k > 2 ? 1 : 0.4) * m, w), F.lerp(LOOSE[k][1], p[1], w)]; }), 3).map(([a, b]) => [ox + a, oy + b]);
    if (w > 0.4 && cyc(t) < 0.8) { path(g, at(curve(LOOSE), ox, oy, -34), false); g.save(); g.setLineDash([12, 14]); paint(g, null, F.rgba(C.fail, 0.7), 4); g.restore(); }   // where the slack was
    strap(g, [[ox + 190, ry + SY], [ox + 190, oy - 650]], 34, w, run, st.hl);                  // up the pillar from the reel
    strap(g, line, 34, w, -run, st.hl);
    box(g, ox + 150, oy - 676, -52, ox + 212, oy - 642, 52, { fill: DARK });                  // the guide loop at the shoulder
    box(g, ox - 142, oy - 366, -52, ox - 86, oy - 330, 48, { fill: STEEL }); box(g, ox - 128, oy - 360, -58, ox - 100, oy - 338, -52, { fill: C.fail });   // buckle
    if (w > 0.1 && cyc(t) < 0.62) for (const [a, b] of [[-300, -560], [-318, -486], [-300, -412]]) { const s = P(ox + a, oy + b, -34), e = P(ox + a + 74 * w, oy + b, -34);      // the snap, towards the chest
      F.stroke(g, [[s[0], s[1]], [e[0], e[1]]], HOT, 9); F.stroke(g, [[e[0] - 18, e[1] - 18], [e[0], e[1]], [e[0] - 18, e[1] + 18]], HOT, 9); }
  };
  // every part notes its place; the last one paints the machine back to front, over the kit's connector stubs
  const held = [], names = [["belt", "rod"], ["retractor spring", "coil"], ["shell", "block"], ["pretensioner", "valve"]];
  return { parts: names.map(([name, kind], k) => ({ name, kind, draw(g, x, y, t, st) {
    held[k] = [x, y, st]; if (k < 3 || held.filter(Boolean).length < 4) return;
    const snapped = held.some((h) => h[2].fail), o = held.map((h, j) => org(j, h[0], h[1], { fail: snapped })), apart = Math.abs(o[3][1] - o[1][1]) > 4;
    housing(g, ...o[2], held[2][2], false); if (apart) housing(g, ...o[2], held[2][2], true);
    reel(g, ...o[1], t, held[1][2]); occupant(g, ...o[0], t, held[0][2], o[1][1]);
    tensioner(g, ...o[3], t, held[3][2]); if (!apart) housing(g, ...o[2], held[2][2], true);
  } })) };
});
