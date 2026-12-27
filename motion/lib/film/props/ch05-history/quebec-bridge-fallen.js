/* ch05-history prop "quebec-bridge-fallen": the same cantilever arm as "quebec-bridge" coming down: the truss drops off the
   stone pier while the plate etches (p 0.86 to 1, late, so it goes down as the words say it) and stays as a tangle of bent steel in the river. Nobody is drawn on it. */
F.prop("ch05-history", "quebec-bridge-fallen", (g, p, t, api) => {
  const { C, ink, hatch, solid } = api, e1 = F.seg(p, 0, 0.4), e2 = F.seg(p, 0.35, 1), PX = -90, N = 15, R = F.rng(1907);
  const xs = Array.from({ length: N + 1 }, (_, i) => i <= 6 ? F.lerp(-450, PX, i / 6) : F.lerp(PX, 285, (i - 6) / 9));
  const h = (x) => { const u = x < PX ? (PX - x) / 360 : (x - PX) / 375; return Math.pow(F.clamp(1 - u), 1.5); };
  // every joint has its place in the bridge and its place in the wreck; the arm goes first, the shore end last
  const joint = (x, y, i, up) => { const j1 = R(), j2 = R(), j3 = R(), f = F.seg(p, 0.86 + (N - i) * 0.0025 + j3 * 0.01, 0.95 + (N - i) * 0.0025 + j3 * 0.01), k = f * f, near = Math.abs(x - PX) < 90;
    const wx = x + (j1 - 0.5) * 78 + (x > PX ? 26 : -8), wy = (up ? 150 : 258) + (j2 - 0.5) * (up ? 130 : 46) + (near && up ? 30 : 0); return [F.lerp(x, wx, k), F.lerp(y, wy, k)]; };
  const T = xs.map((x, i) => joint(x, -62 - 218 * h(x), i, true)), B = xs.map((x, i) => joint(x, 34 + 96 * h(x), i, false)), down = F.seg(p, 0.9, 1);
  // the pier stands: drawn behind the wreck
  const pier = [[PX - 62, 132], [PX + 62, 132], [PX + 82, 322], [PX - 82, 322]];
  solid(g, (c) => F.poly(c, pier), e1 * 2); ink(g, [...pier, pier[0]], e1, 4.5, C.ink, 13); ink(g, [[PX - 72, 132], [PX + 72, 132]], e1, 7, C.ink, 14);
  for (let k = 1; k < 6; k++) { const y = 132 + k * 32, w = 62 + 20 * k * 32 / 190; ink(g, [[PX - w, y], [PX + w, y]], e1, 1.6, C.ink, 15 + k); }
  hatch(g, (c) => { c.moveTo(PX + 14, 132); c.lineTo(PX + 62, 132); c.lineTo(PX + 82, 322); c.lineTo(PX + 14, 322); c.closePath(); }, e2, { gap: 6, ang: 1.5 });
  // where it stood a moment ago: a dotted memory of the arm
  if (down > 0) F.stroke(g, xs.map((x) => [x, -62 - 218 * h(x)]), F.rgba(C.red, 0.85 * down), 4, 1, { dash: [6, 16] });
  if (down > 0) F.stroke(g, xs.map((x) => [x, 34 + 96 * h(x)]), F.rgba(C.red, 0.6 * down), 3, 1, { dash: [6, 16] });
  // the truss itself: chords, posts, diagonals, now going every way
  for (const d of [0, 10]) { ink(g, T.map(([x, y]) => [x, y + d]), e1, d ? 2.4 : 5.5, C.ink, 3 + d); ink(g, B.map(([x, y]) => [x, y - d]), e1, d ? 2.4 : 5.5, C.ink, 5 + d); }
  for (let i = 0; i <= N; i++) { ink(g, [T[i], B[i]], e1, i === 6 ? 7 : 4, C.ink, 20 + i); if (i < N) { ink(g, i < 6 ? [B[i], T[i + 1]] : [T[i], B[i + 1]], e1, 3, C.ink, 40 + i); ink(g, i < 6 ? [T[i], B[i + 1]] : [B[i], T[i + 1]], e1, 1.8, F.rgba(C.ink, 0.8), 70 + i); } }
  // loose members sticking out of the heap
  if (down > 0) F.each(9, 77, (i, a, b, c) => { const x = -380 + i * 80 + a * 30, y = 240 - b * 40, L = 70 + c * 90, r = -0.5 - a * 2; ink(g, [[x, y], [x + Math.cos(r) * L, y + Math.sin(r) * L]], F.seg(down, 0.3, 1), 5, C.ink, 110 + i); });
  // the river takes the lower part of it, and the rings spread
  for (let k = 0; k < 7; k++) { const y = 262 + k * 21; ink(g, Array.from({ length: 21 }, (_, j) => [-480 + j * 48, y + Math.sin(j * 1.2 + k * 2 + t * 0.9) * (5 + down * 4)]), F.seg(p, 0, 0.35), 1.9, C.ink, 60 + k); }
  for (let k = 0; k < 4; k++) { const q = F.clamp(down * 1.3 - k * 0.2); if (q > 0) ink(g, F.arcPts(130, 300, 60 + k * 62 * q + q * 40, 0, F.TAU, 50).map(([x, y]) => [x, 300 + (y - 300) * 0.2]), 1, 2.4, F.rgba(C.ink, 0.75 - k * 0.15), 120 + k); }
});
