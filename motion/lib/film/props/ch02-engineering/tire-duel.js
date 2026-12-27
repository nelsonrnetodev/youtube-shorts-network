/* ch02-engineering prop "tire-duel": six small models for one story, hard tire (blue) against softer tire (teal). The part
   a shot names decides which one stands on the drafting paper: two bikes, the two contact patches, the smooth road, the
   rough road, the kick climbing the bike, and the rider who soaks it up. Side elevations on a true axonometric plane, each
   on its own slab of road. The last part paints, over the kit's connector stubs. Unbranded. */
F.prop("ch02-engineering", "tire-duel", (api) => {
  const { C, F, P, FONT, box, prism } = api, TAU = Math.PI * 2;
  const HARD = C.safe, SOFT = C.motion, STEEL = "#AEB6C4", RUB = "#2F343E";
  /** draw in the x-y plane at depth z, around (x0, y0) */
  const plane = (g, x0, y0, z, fn) => { const o = P(x0, y0, z), a = P(x0 + 1, y0, z), b = P(x0, y0 + 1, z); g.save(); g.transform(a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1], o[0], o[1]); g.lineCap = g.lineJoin = "round"; fn(); g.restore(); };
  const ln = (g, pts, col, lw) => { g.beginPath(); pts.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); };
  const tube = (g, pts, col, lw) => { ln(g, pts, C.ink, lw + 3.5); ln(g, pts, col, lw); };
  /** a wheel of radius R standing on y = R; sq flattens its foot; col = the tire's colour */
  const wheel = (g, R, sq, rot, col) => {
    const lim = R - sq, ring = (r, d) => { g.beginPath(); for (let k = 0; k <= 72; k++) { const a = k / 72 * TAU, y = Math.sin(a) * r, x = Math.cos(a) * r, over = Math.max(0, y - (lim - d)); g.lineTo(x + Math.sign(x) * over * 0.7, y - over); } g.closePath(); };
    const w = R * 0.17; ring(R, 0); g.fillStyle = C.ink; g.fill(); ring(R - R * 0.02, R * 0.02); g.fillStyle = col; g.fill();
    g.beginPath(); g.arc(0, 0, R - w, 0, TAU); g.fillStyle = STEEL; g.fill(); g.strokeStyle = C.ink; g.lineWidth = Math.max(1.6, R * 0.014); g.stroke();
    g.beginPath(); g.arc(0, 0, R - w * 1.6, 0, TAU); g.fillStyle = C.paper; g.fill(); g.stroke();
    for (let k = 0; k < 14; k++) { const a = rot + k / 14 * TAU; ln(g, [[Math.cos(a + 0.25) * R * 0.07, Math.sin(a + 0.25) * R * 0.07], [Math.cos(a) * (R - w * 1.6), Math.sin(a) * (R - w * 1.6)]], C.ink2, Math.max(1.2, R * 0.012)); }
    F.circle(g, 0, 0, R * 0.09, STEEL, C.ink, Math.max(1.6, R * 0.014));
  };
  const RH = [-85, 0], FH = [88, 0], BB = [-18, 6], ST = [-42, -92], HT = [62, -98], HB = [68, -72];
  /** a bike and rider, wheels 60, standing on y = 60. o: col, sq, rot, rider (colour), ghost (dashed rider), bike (colour), dy */
  const bike = (g, t, o) => {
    const fr = o.bike || "#E9E6DF", rot = o.rot, jig = o.jig || 0, jx = Math.sin(t * 37) * jig, jy = Math.cos(t * 43) * jig;
    for (const h of [RH, FH]) { g.save(); g.translate(h[0], h[1]); wheel(g, 60, o.sq, rot, o.col); g.restore(); }
    const ca = rot * 0.6, foot = (a) => [BB[0] + Math.cos(a) * 24, BB[1] + Math.sin(a) * 24], hip = [-40 + jx, -124 + jy], sh = [30 + jx * 1.5, -190 + jy * 1.5];
    const leg = (a) => { const f = foot(a), dx = f[0] - hip[0], dy = f[1] - hip[1], L = Math.hypot(dx, dy), s = 74, k = Math.sqrt(Math.max(0, s * s - L * L / 4)); return [hip, [(hip[0] + f[0]) / 2 + dy / L * k, (hip[1] + f[1]) / 2 - dx / L * k], f]; };
    const body = (fn) => { fn(leg(ca + Math.PI), 17); fn([hip, sh], 28); fn(leg(ca), 17); fn([sh, [54 + jx, -150 + jy], [82, -118]], 13); };
    if (!o.ghost && o.rider) { const L = leg(ca + Math.PI); tube(g, L, F.shade(o.rider, -0.22), 17); }
    tube(g, [ST, BB, RH, [-40, -80], HT], fr, 7); tube(g, [HT, HB, BB], fr, 7); tube(g, [HT, HB, FH], fr, 7); tube(g, [[-44, -100], ST], STEEL, 5);
    ln(g, [[-66, -106], [-22, -106]], C.ink, 11); ln(g, [HT, [60, -114], [84, -116], [90, -104]], C.ink, 6);
    F.circle(g, BB[0], BB[1], 13, STEEL, C.ink, 2); ln(g, [foot(ca), BB, foot(ca + Math.PI)], C.ink, 5);
    const head = [52 + jx * 2, -222 + jy * 2];
    if (o.ghost) { g.save(); g.setLineDash([9, 9]); g.lineDashOffset = -t * 22; body((p, w) => ln(g, p, o.ghost, 5)); g.beginPath(); g.arc(head[0], head[1], 21, 0, TAU); g.strokeStyle = o.ghost; g.lineWidth = 5; g.stroke(); g.restore(); return; }
    if (!o.rider) return;
    tube(g, [hip, sh], o.rider, 30); tube(g, leg(ca), o.rider, 17); tube(g, [sh, [54 + jx, -150 + jy], [82, -118]], o.rider, 13);
    F.circle(g, head[0], head[1], 20, "#E8C39E", C.ink, 2.5); g.beginPath(); g.arc(head[0] - 1, head[1] - 4, 22, Math.PI * 0.95, TAU * 0.98); g.closePath(); g.fillStyle = o.rider; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 2.5; g.stroke();
  };
  const slab = (g, x, y, w, d, t, v) => { box(g, x - w, y, -d, x + w, y + 22, d, { fill: "#8D939D", lw: 2 });
    for (let k = 0; k < 5; k++) { const L = 2 * w, q = (((k * L / 5 - t * v) % L) + L) % L - w, a = P(x + q, y, -d * 0.55), b = P(x + Math.min(w, q + L * 0.1), y, -d * 0.55); ln(g, [a, b], "#FFFFFF", 5); } };
  const word = (g, s, x, y, col, size = 34) => F.text(g, s, x, y, { family: FONT.d, size, weight: 700, color: col, align: "center" });
  const speed = (g, x, y, n, h, L, t, col) => { for (let k = 0; k < n; k++) { const u = (t * (1.3 + (k % 3) * 0.3) + k * 0.37) % 1, X = x - u * 190; ln(g, [[X, y + k * h], [X - L * (1 - u), y + k * h]], F.rgba(col, 0.9 * (1 - u)), 5); } };
  /** height of the cobbles at x */
  const stones = (x) => { const w = 74, id = Math.floor(x / w), u = (x / w - id) * 2 - 1; return (14 + 26 * F.noise(id * 3.1, 7)) * Math.sqrt(Math.max(0, 1 - u * u * 0.96)); };

  const V = {
    // two bikes, one lane each, wheel to wheel
    "two bikes"(g, x, y, t) {
      [[-120, HARD, 2, "HARD", 0], [180, SOFT, 8, "SOFTER", 2.2]].forEach(([dy, col, sq, tx, ph]) => { const s = 0.96, lead = Math.sin(t * 1.1 + ph) * 16, by = y + dy + 40;
        slab(g, x, by + 60 * s, 290, 60, t, 260);
        plane(g, x + lead + 14, by, -10, () => { g.scale(s, s); speed(g, -150, -120, 5, 34, 80, t, col); bike(g, t, { col, sq, rot: t * 6, rider: col }); });
        plane(g, x - 222, by - 150, -10, () => word(g, tx, 0, 0, col, 40)); });
    },
    // the foot of each tire, side by side: how much of it lies on the road
    "the squash"(g, x, y, t) {
      const R = 138, G = y + 120; slab(g, x, G, 310, 110, 0, 0);
      [[-152, HARD, 3, "HARD"], [152, SOFT, 19, "SOFTER"]].forEach(([dx, col, sq, tx]) => { const s = sq + Math.sin(t * 2.4) * sq * 0.18, half = Math.sqrt(R * R - (R - s) ** 2) + s * 0.7;
        const pts = Array.from({ length: 30 }, (_, k) => { const a = k / 30 * TAU; return P(x + dx + Math.cos(a) * half * 1.12, G - 1, Math.sin(a) * 44); });
        g.beginPath(); pts.forEach((p) => g.lineTo(p[0], p[1])); g.closePath(); g.fillStyle = C.load; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 3; g.stroke();
        plane(g, x + dx, G - R + s, 26, () => wheel(g, R, s, 0.2, F.shade(col, -0.35)));
        plane(g, x + dx, G - R + s, -26, () => { wheel(g, R, s, 0.2, col);
          ln(g, [[-half, R - s + 3], [half, R - s + 3]], C.load, 10); word(g, tx, 0, -R - 26, col, 40); }); });
    },
    // nothing under the wheels but smooth road
    "smooth road"(g, x, y, t) {
      const s = 1.62; slab(g, x, y + 150, 330, 90, t, 420);
      plane(g, x + 14, y + 150 - 60 * s, -10, () => { g.scale(s, s); speed(g, -128, -190, 8, 30, 90, t, HARD); bike(g, t, { col: HARD, sq: 1.5, rot: t * 8, rider: HARD }); });
    },
    // you: the last soft thing on the bike (drawn large: the closing shot looks from far away)
    "something soft"(g, x, y, t, st) {
      const s = st.xray ? 1.6 : 3.1, dy = st.xray ? 150 : 330, j = st.xray ? 0 : 2.2, k = (o) => ((t * 1.4 + o) % 1);
      slab(g, x, y + dy, 205 * s, 55 * s, t, 200);
      plane(g, x, y + dy - 60 * s + Math.sin(t * 30) * (st.xray ? 3 : 2), -10, () => { g.scale(s, s);
        bike(g, t, st.xray ? { col: HARD, sq: 1.5, rot: t * 5, ghost: C.load } : { col: HARD, sq: 1.5, rot: t * 5, rider: C.load, jig: j });
        if (!st.xray) for (let m = 0; m < 3; m++) for (const sd of [-1, 1]) { const q = k(m / 3), r = 78 + q * 60; g.beginPath(); g.arc(4, -160, r, sd < 0 ? Math.PI * 0.86 : -Math.PI * 0.22, sd < 0 ? Math.PI * 1.22 : Math.PI * 0.14); g.strokeStyle = F.rgba(C.fail, 1 - q); g.lineWidth = 6; g.stroke(); }
        else word(g, "?", 14, -140 + Math.sin(t * 4) * 5, C.load, 92); });
    },
    // the hard wheel hopping over cobbles
    "real road"(g, x, y, t) {
      const R = 168, G = y + 150, off = t * 190; let top = 1e9, hit = 0;
      for (let d = -R * 0.8; d <= R * 0.8; d += 4) { const v = -stones(d + off) - Math.sqrt(R * R - d * d); if (v < top) { top = v; hit = d; } }
      const poly = []; for (let d = -310; d <= 310; d += 9) poly.push([x + d, G - stones(d + off)]); poly.push([x + 310, G + 40], [x - 310, G + 40]);
      prism(g, poly, -70, 70, { fill: "#8D939D", lw: 1.6 });
      const cy = G + top;
      plane(g, x, cy, 24, () => wheel(g, R, 0, t * 1.13, F.shade(HARD, -0.35))); plane(g, x, cy, -40, () => wheel(g, R, 0, t * 1.13, HARD));
      plane(g, x + hit, G - stones(hit + off), -74, () => { for (let k = 0; k < 7; k++) { const a = -Math.PI * (0.06 + k * 0.147), r = 30 + 14 * Math.sin(t * 24 + k * 2); ln(g, [[Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a) * (r + 26), Math.sin(a) * (r + 26)]], k % 2 ? C.fail : C.load, 7); } });
      plane(g, x, cy, -76, () => { for (const [dx, h] of [[-46, 0.1], [0, 0.45], [46, 0.75]]) { const q = (t * 1.8 + h) % 1; const yy = -30 - q * 70; g.globalAlpha = 1 - q; ln(g, [[dx - 18, yy + 18], [dx, yy], [dx + 18, yy + 18]], C.fail, 9); } g.globalAlpha = 1; });
    },
    // the kick runs up through wheel, frame and saddle
    "the kick"(g, x, y, t) {
      const s = 1.62, G = y + 160, off = t * 150, poly = []; for (let d = -330; d <= 330; d += 9) poly.push([x + d, G - stones(d + off) * 0.55]); poly.push([x + 330, G + 34], [x - 330, G + 34]);
      prism(g, poly, -60, 60, { fill: "#8D939D", lw: 1.6 });
      plane(g, x + 6, G - 66 * s - Math.abs(Math.sin(t * 9)) * 7, -10, () => { g.scale(s, s); bike(g, t, { col: HARD, sq: 0.5, rot: t * 4, rider: F.mix(C.paper, C.ink2, 0.55), jig: 0.8 });
        const A = [[88, 60], FH, HB, HT, [82, -116], [54, -150], [30, -190]], B = [[-85, 60], RH, [-40, -80], [-44, -106], [-40, -124], [0, -160]];
        for (const p of [A, B]) { ln(g, p.slice(0, 5), F.rgba(C.fail, 0.35), 15); for (let k = 0; k < 4; k++) { const [px, py] = F.along(p, (t * 0.75 + k / 4) % 1); F.circle(g, px, py, 14, F.rgba(C.fail, 0.35)); F.circle(g, px, py, 8, C.fail, "#FFFFFF", 2.5); } } });
    },
  };
  const names = Object.keys(V), held = [];
  return { solo: true, parts: names.map((name, k) => ({ name, kind: "block", draw(g, x, y, t, st) {
    held[k] = [x, y, st]; if (k !== names.length - 1 || held.filter(Boolean).length < names.length) return;
    const z = Math.abs(g.getTransform().a) || 1, on = Math.max(0, held.findIndex((h) => h[2].hl)), [hx, hy, hs] = held[on];
    g.save(); g.fillStyle = C.paper; g.fillRect(-1700, -2600, 3400, 4200); g.strokeStyle = C.grid; g.lineWidth = 1 / z;
    for (let v = -1680; v <= 1680; v += 48) { g.beginPath(); g.moveTo(v, -2600); g.lineTo(v, 1600); g.stroke(); } for (let v = -2592; v <= 1600; v += 48) { g.beginPath(); g.moveTo(-1700, v); g.lineTo(1700, v); g.stroke(); }
    V[names[on]](g, hx, hy, t, hs); g.restore();
  } })) };
});
