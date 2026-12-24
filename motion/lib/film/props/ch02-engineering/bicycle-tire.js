/* ch02-engineering prop "bicycle-tire": a slice of a bicycle wheel standing on the road, cut across so its round
   profile faces us: rim, air chamber, woven casing and rubber tread, with the rest of the tire curving away behind.
   It rolls (tread blocks and road markings run back together) while it leans from side to side, so the round profile
   rolls too: the flat amber contact patch slides around the tread and grows and shrinks with the load. The kit staggers
   parts (x -70/+70, 300 apart); the origins cancel that so all is drawn in one set of coordinates. Unbranded. */
F.prop("ch02-engineering", "bicycle-tire", (api) => {
  const { C, F, P, box } = api, TAU = Math.PI * 2;
  const CX = -10, CY = 120, RO = 236, RR = 1050, YC = CY + RO - RR, Z0 = -90, SPAN = 0.4, DP = 0.034;   // tube centre, tire radius, wheel radius
  const AIR = F.mix(C.motion, "#FFFFFF", 0.72), RUBBER = "#454B57", SKIN = "#D9B27A", STEEL = "#C9CED6";
  const lean = (t) => Math.sin(t * 1.25) * 0.3, load = (t) => 20 + 9 * Math.sin(t * 2.1 + 1);      // sideways lean, squash in units
  const path = (g, pts, close = true) => { g.beginPath(); pts.forEach((p, k) => { const q = P(p[0], p[1], p[2]); k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); if (close) g.closePath(); };
  const paint = (g, fill, stroke, lw = 2.6) => { if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = g.lineCap = "round"; g.stroke(); } };
  const A = 2.3, N = 40;                                             // the tire reaches ±A radians round the tube from its lowest point
  /** the tire's arc at radius r: it leans with the wheel, and flattens where it meets the road (depth d inside the tread) */
  const arc = (r, d, t, a = A, n = N) => { const th = lean(t), sh = CX + th * RO, G = CY + RO - load(t);
    return Array.from({ length: n + 1 }, (_, k) => { const q = F.lerp(-a, a, k / n), y = CY + Math.cos(q + th) * r, lim = G - d, x = sh + Math.sin(q + th) * r;
      const deep = Math.max(0, y - lim); return [x + Math.sign(Math.sin(q + th)) * deep * 0.5 * Math.min(1, Math.abs(Math.sin(q + th)) * 3), y - deep]; }); };
  const wheel = (pts, t) => { const th = lean(t), sh = CX + th * RO, c = Math.cos(th), s = Math.sin(th); return pts.map(([x, y]) => [sh + x * c + y * s, CY - x * s + y * c]); };   // rim points, about the tube centre
  const back = (p, ox, oy, f) => [ox + p[0], oy + YC + (p[1] - YC) * Math.cos(f), Z0 + (p[1] - YC) * Math.sin(f)];
  /** sweep a profile back along the wheel, far slices first; col(i, slice) paints each facet */
  const sweep = (g, prof, ox, oy, run, col, closed) => {
    const fs = [0], fr = run - Math.floor(run); for (let k = 0; (k + fr) * DP < SPAN; k++) if ((k + fr) * DP > 0.002) fs.push((k + fr) * DP); fs.push(SPAN);
    path(g, prof.map((p) => back(p, ox, oy, SPAN)), closed); paint(g, null, C.ink, 5);
    const n = closed ? prof.length : prof.length - 1;
    for (let s = fs.length - 2; s >= 0; s--) { const id = Math.round(fs[s + 1] / DP - fr) - Math.floor(run);
      for (let i = 0; i < n; i++) { const a = prof[i], b = prof[(i + 1) % prof.length], q = [back(a, ox, oy, fs[s]), back(b, ox, oy, fs[s]), back(b, ox, oy, fs[s + 1]), back(a, ox, oy, fs[s + 1])], v = q.map((p) => P(p[0], p[1], p[2]));
        if ((v[1][0] - v[0][0]) * (v[2][1] - v[0][1]) - (v[1][1] - v[0][1]) * (v[2][0] - v[0][0]) < 0) continue;
        const nx = (b[1] - a[1]), L = Math.hypot(nx, b[0] - a[0]) || 1, c = F.shade(col(i, id), -0.12 + 0.2 * ((a[0] - b[0]) / L)); path(g, q); paint(g, c, c, 1.4); } }
  };
  // a deep-section rim whose hooks grip the tire's beads (listed the same way round as the tire's arc)
  const RIM = [[-172, -122], [-172, -168], [-70, -176], [-44, -210], [44, -210], [70, -176], [172, -168], [172, -122], [202, -122], [202, -196], [122, -262], [46, -390], [26, -476], [-26, -476], [-46, -390], [-122, -262], [-202, -196], [-202, -122]];
  const face = (g, pts, ox, oy, fill, lw = 3) => { path(g, pts.map((p) => [ox + p[0], oy + p[1], Z0 - 1])); paint(g, fill, C.ink, lw); };

  const road = (g, ox, oy, t) => {
    const G = oy + CY + RO - load(t), z1 = 480;
    box(g, ox - 330, G, -180, ox + 420, G + 24, z1, { fill: "#B9BDC4" });
    // chips in the asphalt run back at the speed of the tread
    F.each(46, 12, (i, a, b, c) => { const z = -176 + ((b * 630 + t * 150) % 630), x = ox - 320 + a * 715; path(g, [[x, G - 1, z], [x + 10 + c * 14, G - 1, z], [x + 8 + c * 14, G - 1, z + 14], [x + 2, G - 1, z + 14]]); paint(g, i % 3 ? "#8D939D" : "#E4E7EC"); });
    for (let k = 0; k < 4; k++) { const z = -178 + ((k * 164 + t * 150) % 656), z2 = Math.min(z1, z + 90); path(g, [[ox - 300, G - 1, z], [ox - 270, G - 1, z], [ox - 270, G - 1, z2], [ox - 300, G - 1, z2]]); paint(g, "#FFFFFF"); }
  };
  const patch = (g, ox, oy, t, hot) => {        // where rubber meets road: an oval that slides and breathes
    const d = load(t), G = oy + CY + RO - d, x = ox + CX + lean(t) * RO, w = Math.sqrt(RO * RO - (RO - d) ** 2), n = 36, k = 0.5 + 0.5 * Math.sin(t * 4);
    for (const [m, col] of [[1.55 + 0.12 * k, F.rgba(C.load, 0.35)], [1.22, C.load]]) { path(g, Array.from({ length: n }, (_, j) => { const a = j / n * TAU; return [x + Math.cos(a) * w * m, G - 2, -60 + Math.sin(a) * 130 * m]; })); paint(g, col, m < 1.3 ? C.ink : null, 2.4); }
  };
  const paintAll = (g, t, o, S) => {
    const run = (t * 150) / RR / DP, tread = S[3].hl ? C.load : RUBBER, apart = Math.abs(o[3][1] - o[0][1]) > 4;
    road(g, o[3][0], o[3][1], t); patch(g, o[3][0], o[3][1], t);
    // the tire curving away: smooth tan sidewall, tread blocks round the crown
    const outer = arc(RO, 0, t);
    sweep(g, outer, ...o[3], run, (i, id) => { const m = Math.abs(i + 0.5 - N / 2); if (m > 12.5) return S[2].hl ? "#E3BE86" : SKIN; const g1 = Math.floor((i + 40) / 3) % 2; return m > 11.5 ? RUBBER : (((id + g1) % 2) + 2) % 2 ? "#5E6675" : "#2F343E"; });
    if (!apart) sweep(g, wheel(RIM, t), ...o[0], 0, () => (S[0].hl ? C.load : STEEL), true);
    // section face, from the road up: tread, casing, air
    const ring = (r0, d0, r1, d1, a) => [...arc(r0, d0, t, a), ...arc(r1, d1, t, a).reverse()];
    const tr = arc(RO, 0, t), inn = arc(RO - 20, 26, t).map((p, k) => { const m = F.clamp((Math.abs(k - N / 2) - 9) / 6); return [F.lerp(p[0], tr[k][0], m * 0.55), F.lerp(p[1], tr[k][1], m * 0.55)]; });
    face(g, [...tr, ...inn.reverse()], ...o[3], tread);
    const [ax, ay] = o[1], chamber = [...arc(RO - 48, 56, t), ...wheel([[160, -124], [172, -168], [70, -176], [44, -210], [-44, -210], [-70, -176], [-172, -168], [-160, -124]], t)];
    face(g, ring(RO - 22, 28, RO - 46, 54, A), ...o[2], S[2].hl ? C.load : SKIN);
    for (let k = 1; k < 46; k++) { const u = -A + (2 * A * k) / 46, a = arc(RO - 25, 31, t, Math.abs(u), 1)[u < 0 ? 0 : 1], b = arc(RO - 43, 51, t, Math.abs(u + 0.05), 1)[u + 0.05 < 0 ? 0 : 1];      // the cords
      path(g, [[o[2][0] + a[0], o[2][1] + a[1], Z0 - 2], [o[2][0] + b[0], o[2][1] + b[1], Z0 - 2]], false); paint(g, null, "rgba(38,41,46,0.55)", 3); }
    face(g, chamber, ax, ay, S[1].hl ? F.mix(C.load, "#FFFFFF", 0.4) : AIR);
    // the air: beads drifting in the chamber, arrows pressing outward on the wall
    const th = lean(t), sx = ax + CX + th * RO;
    F.each(22, 8, (i, a, b, c) => { const q = a * TAU + t * (0.25 + c * 0.3), r = Math.sqrt(b) * 118, p = P(sx + Math.cos(q) * r, ay + CY + Math.sin(q) * r - 8 + Math.sin(t * 3 + i) * 6, Z0 - 2); F.circle(g, p[0], p[1], 6 + c * 5, F.rgba("#FFFFFF", 0.9), C.motion, 2); });
    for (let k = 0; k < 7; k++) { const q = -1.75 + k * 0.583, r = 128 + 8 * Math.sin(t * 4), e = r + 34, D = (rr, w = 0) => { const y = Math.min(CY + Math.cos(q + w) * rr, CY + RO - load(t) - 66), p = P(sx + Math.sin(q + w) * rr, ay + y, Z0 - 2); return [p[0], p[1]]; };
      F.stroke(g, [D(r), D(e)], C.motion, 7); F.stroke(g, [D(e - 15, -0.09), D(e), D(e - 15, 0.09)], C.motion, 7); }
    if (apart) sweep(g, wheel(RIM, t), ...o[0], 0, () => (S[0].hl ? C.load : STEEL), true);
    // the rim closes the ring; a spoke pulls on it
    const sp = wheel([[-7, -470], [-7, -620], [7, -620], [7, -470]], t); face(g, sp, ...o[0], "#AEB6C4", 2.4);
    face(g, wheel(RIM, t), ...o[0], S[0].hl ? C.load : STEEL); face(g, wheel([[-15, -474], [-15, -506], [15, -506], [15, -474]], t), ...o[0], C.safe, 2.4);
  };
  // every part notes its place; the last one paints the wheel back to front, over the kit's connector stubs
  const held = [], names = [["rim", "rod"], ["air", "tank"], ["casing", "wheel"], ["tread", "block"]];
  return { parts: names.map(([name, kind], k) => ({ name, kind, draw(g, x, y, t, st) {
    held[k] = [x + (k % 2 ? -70 : 70), y - (k - 1.5) * 300, st]; if (k === 3 && held.filter(Boolean).length === 4) paintAll(g, t, held.map((h) => [h[0], h[1]]), held.map((h) => h[2]));
  } })) };
});
