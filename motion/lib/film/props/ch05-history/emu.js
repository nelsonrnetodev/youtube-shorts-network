/* ch05-history prop "emu": three engraved emus with shaggy cross-hatched plumage, long necks and long legs.
   Outlines etch first (p 0 to 0.55), hatching floods in, then (p 0.55 to 1) the group splits and the birds
   run off in different directions, legs cycling with t. */
F.prop("ch05-history", "emu", (g, p, t, api) => {
  const { C, ink, hatch, cross, solid } = api, e1 = F.seg(p, 0, 0.55), e2 = F.seg(p, 0.3, 1);
  const sp = F.seg(p, 0.55, 1), split = sp * sp * (3 - 2 * sp), run = F.clamp(sp * 3);
  // ground line with short scrub strokes
  ink(g, [[-380, 345], [380, 345]], e1, 2.5);
  for (let k = 0; k < 9; k++) { const x = -350 + k * 85; ink(g, [[x, 345], [x + 10, 327], [x + 18, 345]], F.seg(e1, 0.3 + k * 0.05, 1), 1.4, C.ink, k); }
  const bird = (x0, y0, sc, dir, ph, seed) => {
    const bob = -Math.abs(Math.sin(ph)) * 10 * run;
    hatch(g, (c) => c.ellipse(x0, y0 + 4, 95 * sc, 12 * sc, 0, 0, Math.PI * 2), e2, { gap: 5, ang: 0.1, a: 0.45 });
    g.save(); g.translate(x0, y0 + bob); g.scale(dir * sc, sc);
    // legs (behind the body): hip, backward ankle, foot with three toes; they swing when running
    for (const [hx, o] of [[-10, 0], [22, Math.PI]]) {
      const a = ph + o, fx = hx + 30 + Math.sin(a) * 70 * run, fy = -Math.max(0, Math.cos(a)) * 40 * run, kx = (hx + fx) / 2 - 30, ky = -95 - Math.max(0, Math.cos(a)) * 15 * run;
      ink(g, [[hx, -175], [kx, ky], [fx, fy]], e1, 5, C.ink, seed + hx);
      for (const d of [-0.4, 0, 0.4]) ink(g, [[fx, fy], [fx + Math.cos(d) * 26, fy + Math.sin(d) * 8]], F.seg(e1, 0.5, 1), 2.2);
    }
    // shaggy body: an egg drooping to the tail, its lower rim frayed into plumage
    const body = []; for (let k = 0; k <= 44; k++) { const a = k / 44 * Math.PI * 2, low = Math.sin(a) > 0 ? 1 : 0, sh = low * (8 + 14 * F.noise(k * 1.3, seed)) * (k % 2 ? 1 : 0.3);
      body.push([Math.cos(a) * (114 + (Math.cos(a) < 0 ? 14 : 0)), -225 + Math.sin(a) * (low ? 48 + sh : 84) + (Math.cos(a) < 0 ? 20 * (-Math.cos(a)) : 0)]); }
    const bp = (c) => F.poly(c, body);
    solid(g, bp, e1);
    ink(g, body, e1, 3, C.ink, seed);
    hatch(g, bp, e2, { gap: 6, ang: 1.15, a: 0.8 });   // plumage sweeping down and back
    g.save(); g.beginPath(); bp(g); g.clip(); hatch(g, (c) => c.rect(-140, -230, 280, 80), F.seg(e2, 0.3, 1), { gap: 9, ang: -0.5, a: 0.45 }); g.restore();   // darker lower half, inside the body
    for (let k = 0; k < 18; k++) { const x = -124 + k * 14, y = -180 + Math.sin(k * 1.7) * 6; ink(g, [[x, y - 34], [x - 9, y + 14 + (k % 3) * 9]], F.seg(e1, 0.4 + k * 0.03, 1), 1.6, C.ink, seed + k); }   // hanging shag
    // long S-curved neck with a hatched shadow side, small head, beak and eye
    const nf = [[78, -280], [104, -330], [100, -390], [114, -440]], nb = [[58, -285], [86, -330], [82, -392], [98, -438]];
    solid(g, (c) => F.poly(c, [...nf, ...nb.slice().reverse()]), e1);
    ink(g, nf, e1, 2.8, C.ink, seed + 3); ink(g, nb, e1, 2.8, C.ink, seed + 4);
    hatch(g, (c) => F.poly(c, [...nf, ...nb.slice().reverse()]), e2, { gap: 5, ang: -1.35, a: 0.5, lw: 1.2 });
    const head = F.arcPts(114, -448, 19, 0, Math.PI * 2, 24).map(([x, y]) => [x, -448 + (y + 448) * 0.75]);
    solid(g, (c) => F.poly(c, head), e1); ink(g, head, F.seg(e1, 0.3, 1), 2.8, C.ink, seed + 5);
    ink(g, [[130, -452], [156, -446], [131, -442]], F.seg(e1, 0.45, 1), 2.4);
    F.circle(g, 118, -452, 3.2 * F.seg(e1, 0.6, 1), C.ink);
    g.restore();
  };
  // three birds: start bunched, then scatter (back one up-left, front pair to either side)
  const ph = t * 9;
  bird(F.lerp(20, -90, split), F.lerp(255, 185, split), 0.78, -1, ph + 1.3, 31);
  bird(F.lerp(-70, -205, split), 338, 1.0, -1, ph, 11);
  bird(F.lerp(80, 205, split), 342, 0.96, 1, ph + 2.1, 21);
  // dust kicked up behind the runners
  if (run > 0) for (let k = 0; k < 6; k++) { const s = k % 2 ? 1 : -1, x = s * (120 + split * 200) - s * (40 + k * 12), r = 10 + k * 4; ink(g, F.arcPts(x, 335 - k * 3, r * run, Math.PI, Math.PI * 2, 10), run * 0.8, 1.4, F.rgba(C.ink, 0.5), k); }
});
