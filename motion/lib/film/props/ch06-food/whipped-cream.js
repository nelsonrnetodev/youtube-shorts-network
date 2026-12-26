/* ch06-food prop "whipped-cream": white cream as one riso silhouette, from a smooth runny pool (k 0) to a piped mound of
   soft fluted folds twisting up to a curled peak (k 1). How stiff it is follows the shot and its words (F.data): a finished mound in
   the hook, thickening while air and fat go in, pool beside mound in the size shot (r 220 / r 260), lumpy when whipped too
   long. In the reveal the bowl holds small mounds (r 80) and the low-fat one on the rim (r 220) is a flat, dripping puddle.
   Contract: film_catalog.PROP_API["ch06-food"] — (api) => ({ path(c, r), skin, flesh }). */
F.prop("ch06-food", "whipped-cream", (api) => {
  const { TAU } = api, E = F.ease;
  // the left side from the foot up, and the tip: [mound, pool], in units of r; the right side is its mirror
  const SIDE = [[[-1.0, 0.5], [-1.2, 0.62]], [[-0.74, -0.14], [-0.8, 0.36]], [[-0.36, -0.68], [-0.4, 0.27]]], TIP = [[0.44, -1.06], [0.1, 0.24]], FLUTES = 5;
  const state = (r) => {
    const t = F.now || 0, s = ((F.data && F.data.shots) || []).filter((q) => t >= q.t0).pop();
    if (!s) return { k: 1 };
    const w = (re, def) => { const m = (s.words || []).find((x) => re.test(String(x.text).toLowerCase())); return m ? m.start : def; };
    if (s.kind === "reveal") return r > 150 ? { puddle: "rim" } : { k: 1 };
    if (s.kind === "puff") return r < 240 ? { puddle: "flat" } : { k: 0.3 + 0.7 * E.io2(F.seg(t, s.t0 + 0.2, F.lerp(s.t0, s.t1, 0.55))), wide: 0.9 };
    if (s.kind !== "inside") return { k: 1 };
    const part = String((s.kv && s.kv.part) || "");
    if (/butter/.test(part)) { const a = w(/stick/, F.lerp(s.t0, s.t1, 0.45)), u = E.io2(F.seg(t, a, a + 2)); return { k: 1 - 0.26 * u, lump: u, wide: 1.12 }; }
    if (/air/.test(part)) return { k: 0.55 + 0.25 * E.io2(F.seg(t, s.t0 + 0.4, w(/tiny/, s.t1 - 1))), wide: 1.12 };
    return { k: 0.8 + 0.2 * E.io2(F.seg(t, w(/joins/, s.t0 + 1), w(/network/, s.t1 - 1))), wide: 1.12 };
  };
  /** runny cream: a wide, smooth dome; on the rim it also sends drips down */
  const puddle = (c, r, rim) => {
    const t = F.now || 0, q = (x, y) => [x * r, y * r], W = rim ? 1.45 : 2.8, b = rim ? -0.05 : 0.95, top = (rim ? -0.88 : -1.45) + 0.03 * Math.sin(t * 2.4);
    const C = (a, e, p) => c.bezierCurveTo(...q(...a), ...q(...e), ...q(...p));
    c.moveTo(...q(-W, b - 0.16)); C([-W * 0.86, b - 0.5], [-W * 0.5, top], [0, top]); C([W * 0.5, top], [W * 0.86, b - 0.5], [W, b - 0.16]); C([W * 1.05, b], [W * 0.95, b], [W * 0.88, b]);
    if (rim) for (const [x, len, k] of [[0.95, 0.75, 0], [0.12, 1.15, 1], [-0.7, 0.6, 2]]) {          // drips, right to left, slowly growing and shrinking
      const h = b + len * (0.86 + 0.14 * Math.sin(t * 1.3 + k * 2)), v = 0.15;
      C([x + v + 0.12, b], [x + v, b + 0.04], [x + v, b + 0.18]); c.lineTo(...q(x + v, h)); C([x + v * 1.25, h + 0.26], [x - v * 1.25, h + 0.26], [x - v, h]); c.lineTo(...q(x - v, b + 0.18)); C([x - v, b + 0.04], [x - v - 0.12, b], [x - v - 0.16, b]); }
    c.lineTo(...q(-W * 0.88, b)); C([-W * 0.95, b], [-W * 1.05, b], [-W, b - 0.16]); c.closePath();
  };
  return {
    skin: "#FFFFFF",
    flesh: "#FFFDF8",
    path(c, r) {
      const S = state(r); if (S.puddle) { puddle(c, r, S.puddle === "rim"); return; }
      const t = F.now || 0, k = S.k, lump = S.lump || 0, sway = 0.02 * Math.sin(t * 2.1), fold = F.seg(k, 0.3, 1), wide = S.wide || 1;
      const m = ([a, b], sx = 1) => { const y = F.lerp(b[1], a[1], k); return [(sx * F.lerp(b[0], a[0], k) * wide + sway * (0.8 - y)) * r, y * r]; };
      const A = SIDE.map((p) => m(p)), B = SIDE.map((p) => m(p, -1)), tip = m(TIP), u = (0.1 + 0.08 * k) * r, wob = (i) => 1 + lump * 0.9 * Math.sin(i * 2.7 + 1);
      c.moveTo(...A[0]);
      for (let i = 0; i < 2; i++) { const p = A[i], q = A[i + 1], b = u * wob(i); c.bezierCurveTo(p[0] - b * (i ? 0.7 : 0.9), p[1] - b * 1.6, q[0] - b * 1.1, q[1] + b * 0.9, q[0], q[1]); }
      // the peak: up the left side, over, and hooked down to the right; when it is over-whipped the hook is gone
      const h = A[2][1] - tip[1], hook = fold * (1 - lump), a = A[2], b = B[2];
      c.bezierCurveTo(a[0] + 0.06 * r, a[1] - h * 0.75, tip[0] - 0.42 * r, tip[1] - 0.4 * r * hook, tip[0], tip[1]);
      c.bezierCurveTo(tip[0] - 0.26 * r * hook, tip[1] - 0.08 * r * hook, b[0] - 0.3 * r * hook, b[1] - h * 0.4, b[0], b[1]);
      for (let i = 2; i > 0; i--) { const p = B[i], q = B[i - 1], b2 = u * wob(i + 3); c.bezierCurveTo(p[0] + b2 * 1.1, p[1] + b2 * 0.9, q[0] + b2 * (i > 1 ? 0.7 : 0.9), q[1] - b2 * 1.6, q[0], q[1]); }
      // the foot: one scallop for every flute of the piping nozzle, almost straight while the cream is runny
      const foot = (v) => [F.lerp(B[0][0], A[0][0], v), B[0][1] + (0.05 + 0.13 * k) * r * Math.sin(Math.PI * v)], ds = (0.1 + 0.16 * k) * r;
      for (let i = 0; i < FLUTES; i++) { const p = foot(i / FLUTES), q = foot((i + 1) / FLUTES), e = i ? 0 : 0.1 * r, f = i < FLUTES - 1 ? 0 : 0.1 * r;
        c.bezierCurveTo(p[0] + e, p[1] + ds, q[0] - f, q[1] + ds, q[0], q[1]); }
      c.closePath();
      // the grooves, twisting up to the peak: each runs out and back along itself, so it prints but does not fill
      if (fold > 0.05) for (let i = 1; i < FLUTES; i++) {
        const p = foot(i / FLUTES), x = p[0], end = [tip[0] - (0.34 - 0.03 * i) * r, tip[1] + (0.02 + 0.1 * (FLUTES - i)) * r], c1 = [x + 0.3 * r, 0.1 * r], c2 = [x * 0.35 - 0.12 * r, -0.4 * r];
        const n = 16, len = fold * (1 - 0.45 * lump) * (i % 2 ? 0.8 : 0.93), pts = Array.from({ length: n + 1 }, (_, j) => { const v = j / n * len, w = 1 - v; return [0, 1].map((d) => w * w * w * p[d] + 3 * w * w * v * c1[d] + 3 * w * v * v * c2[d] + v * v * v * end[d]); });
        c.moveTo(...p); pts.slice(1).forEach((q) => c.lineTo(...q)); pts.slice(0, -1).reverse().forEach((q) => c.lineTo(...q)); }
      if (lump > 0.02) F.each(9, 23, (i, x, y, z) => { const R = (0.07 + 0.07 * z) * r * lump, px = (x - 0.5) * 1.7 * r, py = (0.05 + y * 0.68) * r; c.moveTo(px + R, py); c.arc(px, py, R, 0, TAU); c.closePath(); });   // grains of butter
    },
  };
});
