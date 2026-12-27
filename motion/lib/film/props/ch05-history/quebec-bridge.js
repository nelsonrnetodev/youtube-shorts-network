/* ch05-history prop "quebec-bridge": the half-built cantilever bridge: a stone pier in the river, a tall main post on it, the
   anchor arm running back to the shore and the truss arm reaching out over the water to nothing, a travelling crane at
   its tip and small workers on the deck. No cables. One lower member near the pier is bowed, in red. */
F.prop("ch05-history", "quebec-bridge", (g, p, t, api) => {
  const { C, ink, hatch, solid } = api, e1 = F.seg(p, 0, 0.55), e2 = F.seg(p, 0.35, 1), PX = -90, N = 15;
  // the river first, behind the pier
  for (let k = 0; k < 7; k++) ink(g, Array.from({ length: 21 }, (_, j) => [-480 + j * 48, 262 + k * 21 + Math.sin(j * 1.2 + k * 2 + t * 0.9) * 5]), F.seg(p, k * 0.04, 0.45 + k * 0.05), 1.9, C.ink, 60 + k);
  // the two chords: high over the pier, thin at the free end
  const xs = Array.from({ length: N + 1 }, (_, i) => i <= 6 ? F.lerp(-450, PX, i / 6) : F.lerp(PX, 285, (i - 6) / 9));
  const h = (x) => { const u = x < PX ? (PX - x) / 360 : (x - PX) / 375; return Math.pow(F.clamp(1 - u), 1.5); };
  const top = (x) => -62 - 218 * h(x), bot = (x) => 34 + 96 * h(x), deck = 18, T = xs.map((x) => [x, top(x)]), B = xs.map((x) => [x, bot(x)]);
  const face = (c) => { c.moveTo(T[0][0], T[0][1]); T.forEach(([x, y]) => c.lineTo(x, y)); [...B].reverse().forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); };
  solid(g, face, e1);
  for (const d of [0, 11]) { ink(g, T.map(([x, y]) => [x, y + d]), F.seg(e1, 0, 0.7), d ? 2.4 : 5, C.ink, 3 + d); ink(g, B.map(([x, y]) => [x, y - d]), F.seg(e1, 0.05, 0.75), d ? 2.4 : 5, C.ink, 5 + d); }
  // posts and crossed diagonals: a truss, panel by panel
  for (let i = 0; i <= N; i++) { const e = F.seg(e1, 0.1 + i * 0.035, 0.45 + i * 0.035); ink(g, [T[i], B[i]], e, i === 6 ? 7 : 3.4, C.ink, 20 + i); if (i === 6) for (const d of [-13, 13]) ink(g, [[PX + d, T[6][1] + 4], [PX + d * 1.7, B[6][1]]], e, 4, C.ink, 90 + d);
    if (i < N) { const lo = i < 6; ink(g, lo ? [B[i], T[i + 1]] : [T[i], B[i + 1]], e, 2.6, C.ink, 40 + i); ink(g, lo ? [T[i], B[i + 1]] : [B[i], T[i + 1]], F.seg(e2, 0.05 + i * 0.03, 0.4 + i * 0.03), 1.4, F.rgba(C.ink, 0.7), 70 + i); } }
  hatch(g, (c) => { B.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); [...B].reverse().forEach(([x, y]) => c.lineTo(x, y - 12)); c.closePath(); }, e2, { gap: 5, ang: 1.2, a: 0.8 });
  ink(g, [[-450, deck], [292, deck]], F.seg(e1, 0.2, 0.9), 4.5, C.ink, 11); ink(g, [[-450, deck + 9], [292, deck + 9]], F.seg(e1, 0.25, 0.95), 1.8, C.ink, 12);
  // the stone pier, coursed, shaded on the right
  const pier = [[PX - 62, 132], [PX + 62, 132], [PX + 82, 322], [PX - 82, 322]];
  solid(g, (c) => F.poly(c, pier), e1); ink(g, [...pier, pier[0]], e1, 4.5, C.ink, 13); ink(g, [[PX - 72, 132], [PX + 72, 132]], e1, 7, C.ink, 14);
  for (let k = 1; k < 6; k++) { const y = 132 + k * 32, w = 62 + 20 * k * 32 / 190; ink(g, [[PX - w, y], [PX + w, y]], F.seg(e1, 0.3 + k * 0.08, 0.7 + k * 0.05), 1.6, C.ink, 15 + k); for (let q = -1; q <= 1; q++) ink(g, [[PX + q * 40 + (k % 2) * 18 - 8, y - 32], [PX + q * 40 + (k % 2) * 18 - 8, y]], F.seg(e2, 0.1, 0.6), 1.3, C.ink, 30 + k * 3 + q); }
  hatch(g, (c) => { c.moveTo(PX + 14, 132); c.lineTo(PX + 62, 132); c.lineTo(PX + 82, 322); c.lineTo(PX + 14, 322); c.closePath(); }, e2, { gap: 6, ang: 1.5 });
  // the travelling crane at the free end, its hook over open water
  const s = Math.sin(t * 0.9) * 5, e3 = F.seg(p, 0.25, 0.7), cr = [[208, -62], [222, -168], [262, -168], [276, -62]];
  ink(g, cr, e3, 3.6, C.ink, 101); ink(g, [[208, -62], [262, -168]], e3, 1.8, C.ink, 102); ink(g, [[222, -168], [276, -62]], e3, 1.8, C.ink, 103);
  ink(g, [[212, -168], [338, -186]], e3, 4, C.ink, 104); ink(g, [[242, -168], [246, -205], [338, -186]], e3, 1.8, C.ink, 105);
  ink(g, [[330, -184], [330 + s, -70]], F.seg(e3, 0.5, 1), 2, C.ink, 106); ink(g, [[312 + s, -64], [350 + s, -64]], F.seg(e3, 0.6, 1), 6, C.ink, 107);
  // the workers, small on so much steel
  F.each(8, 31, (i, a, b) => { const x = [-262, -212, -172, 6, 48, 104, 152, 190][i] + a * 8, e = F.seg(p, 0.45 + i * 0.03, 0.65 + i * 0.03), y = deck - 3, lift = Math.sin(t * 2.2 + i * 2) * 2;
    if (e <= 0) return; g.save(); g.globalAlpha *= e; F.circle(g, x, y - 33, 6.2, C.ink); g.strokeStyle = C.ink; g.lineCap = "round"; g.lineWidth = 8; g.beginPath(); g.moveTo(x, y - 24); g.lineTo(x, y - 12); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x - 5, y); g.moveTo(x, y - 12); g.lineTo(x + 5, y); g.moveTo(x, y - 22); g.lineTo(x + (b > 0.5 ? 11 : -11), y - 14 + lift); g.stroke(); g.restore(); });
  // the bowed member
  const bend = F.seg(p, 0.7, 1), a0 = B[3], b0 = B[5], q = [];
  if (bend > 0) { for (let k = 0; k <= 24; k++) { const u = k / 24; q.push([F.lerp(a0[0], b0[0], u), F.lerp(a0[1], b0[1], u) + Math.sin(u * Math.PI) * 30 * F.smooth(bend)]); } ink(g, q, 1, 9, C.red, 108); }
});
