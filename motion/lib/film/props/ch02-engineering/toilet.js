/* ch02-engineering prop "toilet": a gravity flush toilet in three layers. The tank (cut open, its water level
   falling and refilling), the valve mechanism (handle lever, chain, flapper on the flush valve seat, float on the
   fill valve) and the ceramic shell (bowl in side profile, its trapway siphon shown on the section face).
   One 6 s flush cycle drives all three: flapper opens, the tank drains into the bowl, flapper drops, tank refills.
   Contract: film_catalog.PROP_API["ch02-engineering"]. */
F.prop("ch02-engineering", "toilet", (api) => {
  const { C, F, E, P, box, prism, line3 } = api;
  const WATER = F.mix(C.motion, "#FFFFFF", 0.55);
  const cyc = (t) => ((t / 6) % 1 + 1) % 1;
  const open = (t) => { const p = cyc(t); return p < 0.05 ? E.out3(p / 0.05) : p < 0.4 ? 1 : p < 0.46 ? 1 - E.in2((p - 0.4) / 0.06) : 0; };
  const level = (t) => { const p = cyc(t); return p < 0.04 ? 1 : p < 0.42 ? F.lerp(1, 0.15, E.io2((p - 0.04) / 0.38)) : p < 0.46 ? 0.15 : F.lerp(0.15, 1, E.out2(F.seg(p, 0.46, 0.95))); };
  const fill = (st, def) => (st.xray ? st.style : { fill: st.hl ? (st.fail ? C.load : st.base) : def });
  const rot = (pts, cx, cy, a) => pts.map(([px, py]) => [cx + (px - cx) * Math.cos(a) - (py - cy) * Math.sin(a), cy + (px - cx) * Math.sin(a) + (py - cy) * Math.cos(a)]);
  const smooth = (pts, n = 2) => { for (let k = 0; k < n; k++) pts = pts.flatMap((p, i) => { const q = pts[(i + 1) % pts.length];
    return [[p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25], [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]]; }); return pts; };
  /** a flat shape drawn on a face of the model at depth z (the section face of the cutaway) */
  const face = (g, pts, z, fillCol, stroke, lw = 2.4) => { g.beginPath(); pts.forEach(([px, py], k) => { const q = P(px, py, z); k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath();
    if (fillCol) { g.fillStyle = fillCol; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
  /** water moving along a path: dashes that travel while `on` */
  const flow = (g, path, t, on, z) => { if (on <= 0.02) return; for (let k = 1; k < path.length; k++) {
    const a = path[k - 1], b = path[k], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let s = ((t * 160) % 40); s < L; s += 40) { const u0 = s / L, u1 = Math.min(1, (s + 16) / L);
      line3(g, [F.lerp(a[0], b[0], u0), F.lerp(a[1], b[1], u0), z], [F.lerp(a[0], b[0], u1), F.lerp(a[1], b[1], u1), z], F.rgba(C.motion, on), 7); } } };
  return { parts: [
    { name: "Tank", kind: "tank", draw(g, x, y, t, st) {
      const lv = level(t), wy = F.lerp(y + 100, y - 100, lv), shell = fill(st, C.face);
      box(g, x - 190, y - 120, 76, x + 190, y + 120, 90, shell);                    // back wall (-z faces us: the front is cut away)
      box(g, x - 190, y + 108, -90, x + 190, y + 124, 90, shell);                   // floor of the tank
      if (!st.xray) box(g, x - 176, wy, -76, x + 176, y + 108, 76, { fill: WATER, alpha: 0.85 });
      line3(g, [x - 176, wy, -77], [x + 176, wy, -77], C.motion, 4);                 // the water line
      for (const sx of [-1, 1]) box(g, x + sx * 183 - 7, y - 120, -90, x + sx * 183 + 7, y + 124, 90, shell);
      box(g, x - 204, y - 142, -100, x + 204, y - 120, 100, { fill: "#E2DED4" });    // lid
      const ha = -open(t) * 0.5;                                                     // the handle you press
      prism(g, rot([[x - 170, y - 96], [x - 110, y - 96], [x - 110, y - 82], [x - 170, y - 82]], x - 170, y - 89, ha), -100, -90, { fill: C.safe });
    } },
    { name: "Mechanism", kind: "valve", draw(g, x, y, t, st) {
      const op = open(t), lv = level(t), on = st.xray ? "#C9CED6" : null;
      box(g, x - 70, y + 86, -55, x + 70, y + 110, 55, { fill: on || "#C9CED6" });                 // flush valve seat
      box(g, x - 34, y + 110, -34, x + 34, y + 150, 34, { fill: on || "#BFC6D0" });                // outlet into the bowl
      box(g, x + 92, y - 120, -10, x + 112, y + 86, 10, { fill: on || "#D3D7DE" });                // overflow tube
      // fill valve and its float, riding the water level
      box(g, x - 175, y - 110, -12, x - 155, y + 110, 12, { fill: on || "#D3D7DE" });
      const fy = F.lerp(y + 70, y - 80, lv);
      box(g, x - 205, fy - 22, -30, x - 125, fy + 22, 30, fill(st, C.load));
      if (cyc(t) > 0.46 && cyc(t) < 0.95) flow(g, [[x - 165, y - 104], [x - 165, y + 100]], t, 0.8, -14);
      // lever arm, chain and the flapper that lifts off the seat
      const la = -op * 0.22, lever = rot([[x - 190, y - 140], [x + 60, y - 140], [x + 60, y - 126], [x - 190, y - 126]], x - 190, y - 133, la);
      prism(g, lever, -8, 8, { fill: "#AEB6C4" });
      const fa = op * 1.05, hx = x + 80, hy = y + 84;
      const flap = rot([[hx - 140, hy - 16], [hx, hy - 16], [hx, hy], [hx - 140, hy]], hx, hy, fa);
      const end = rot([[hx - 130, hy - 16]], hx, hy, fa)[0];
      line3(g, [lever[1][0] - 12, lever[1][1] + 10, 0], [end[0], end[1], 0], C.ink2, 3, [6, 5]);   // chain
      prism(g, flap, -48, 48, fill(st, C.safe));
      flow(g, [[x, y + 70], [x, y + 150]], t, op, 0);                                               // water rushing through
    } },
    { name: "Shell", kind: "block", draw(g, x, y, t, st) {
      const p = cyc(t), rush = F.env(p, 0.04, 0.5, 0.06, 0.12), ox = x, oy = y;
      const body = smooth([[-196, -92], [128, -92], [150, -50], [120, 20], [96, 70], [120, 130], [-90, 130], [-60, 70], [-120, 20], [-190, -40]]).map(([px, py]) => [ox + px, oy + py]);
      prism(g, body, -90, 90, fill(st, C.face));
      box(g, x - 200, y - 104, -96, x + 130, y - 92, 96, { fill: "#F2EFE8" });                    // seat and lid
      prism(g, api.disc(x + 112, y - 112, 12, 14), -60, 60, { fill: "#9EA6B2" });               // hinge
      if (st.xray) return;
      // the section face: bowl cavity, its standing water and the trapway siphon behind the weir
      const cav = smooth([[-176, -90], [104, -90], [70, -30], [10, 20], [-60, 30], [-130, -20]]).map(([px, py]) => [ox + px, oy + py]);
      face(g, cav, -91, "#E9E5DB", C.ink, 2.4);
      const wl = F.lerp(-6, -32, rush);                                                              // the bowl fills, then the siphon pulls it down
      g.save(); face(g, cav, -91, null, null); g.clip(); face(g, [[x - 200, y + wl], [x + 140, y + wl], [x + 140, y + 60], [x - 200, y + 60]], -92, WATER, null); g.restore();
      const trap = [[x - 40, y + 30], [x + 10, y + 56], [x + 60, y + 24], [x + 76, y - 6], [x + 92, y + 30], [x + 70, y + 92], [x + 30, y + 130]];
      for (let k = 1; k < trap.length; k++) line3(g, [...trap[k - 1], -92], [...trap[k], -92], C.ink2, 16);
      for (let k = 1; k < trap.length; k++) line3(g, [...trap[k - 1], -93], [...trap[k], -93], WATER, 9);
      flow(g, trap, t, rush, -94);
      flow(g, [[x + 100, y - 86], [x + 40, y - 40], [x - 10, y + 10]], t, rush, -94);                // rim water pouring in from the tank
    } },
  ] };
});
