/* ch09-horror prop "note": a yellowed scrap of paper, crumpled, that slowly opens out in the beam. The sheet is a mesh of
   creased facets, so the ink rides the folds: a time, 3:12 a.m., drawn as pen strokes, then lines of cramped
   handwriting (scribble, not legible) that bleed in as the paper flattens. Rough edges, damp stains, a thumb smear.
   Contract (film_catalog.PROP_API["ch09-horror"]): (g, t, o, api), centred on 0,0, about 700 × 500 px. The kit passes the
   film's clock: the paper opens over the first two thirds of the `closer` shot, then keeps breathing. */
F.prop("ch09-horror", "note", (g, t, o, api) => {
  const { C } = api, NX = 9, NY = 7, HW = 320, HH = 236, TAU = Math.PI * 2;
  const shot = ((F.data && F.data.shots) || []).filter((s) => s.kind === "closer" && t >= s.t0 - 1).pop(), t0 = shot ? shot.t0 : 4, dur = shot ? shot.t1 - shot.t0 : 9;
  const open = F.smooth(F.clamp((t - t0 - dur * 0.1) / (dur * 0.5))) * 0.93 + 0.07 * F.noise(t * 0.5, 3), fold = 1 - open, rnd = (i, j, s) => F.noise(i * 7.31 + 0.5, j * 5.17 + 0.5, s) * 2 - 1;
  // the mesh: jittered corners, pulled together and pushed out of plane while the paper is still a ball
  const V = [];
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
    const u = i / NX * 2 - 1, v = j / NY * 2 - 1, edge = i === 0 || j === 0 || i === NX || j === NY, amp = edge ? 13 : 24, br = 1 + 0.02 * Math.sin(t * 0.9 + i + j) * open;
    const pull = 1 - 0.46 * fold * (0.55 + 0.45 * (u * u + v * v) / 2), round = 1 - 0.2 * fold * u * u * v * v;
    V.push([u * HW * pull * round * br + rnd(i, j, 1) * amp * (1 + fold * 1.3), v * HH * pull * round * br + rnd(i, j, 2) * amp * (1 + fold * 1.3), rnd(i, j, 3) * (0.42 + fold * 0.9)]); }
  const at = (i, j) => V[j * (NX + 1) + i];
  /** a point of the flat sheet (x -300..300, y -220..220) carried onto the creased one */
  const map = (x, y) => { const a = F.clamp((x / HW + 1) / 2, 0, 0.999) * NX, b = F.clamp((y / HH + 1) / 2, 0, 0.999) * NY, i = Math.floor(a), j = Math.floor(b), p = a - i, q = b - j, A = at(i, j), B = at(i + 1, j), D = at(i, j + 1), E = at(i + 1, j + 1);
    return [0, 1].map((k) => F.lerp(F.lerp(A[k], B[k], p), F.lerp(D[k], E[k], p), q)); };
  // torn outline: the border corners joined by a ragged line
  const rim = []; for (let i = 0; i < NX; i++) rim.push(at(i, 0)); for (let j = 0; j < NY; j++) rim.push(at(NX, j)); for (let i = NX; i > 0; i--) rim.push(at(i, NY)); for (let j = NY; j > 0; j--) rim.push(at(0, j));
  const edge = []; rim.forEach((a, k) => { const b = rim[(k + 1) % rim.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; for (let m = 0; m < 6; m++) { const u = m / 6, w = (F.noise(k * 6 + m, 9) - 0.5) * 11; edge.push([F.lerp(a[0], b[0], u) - (b[1] - a[1]) / L * w, F.lerp(a[1], b[1], u) + (b[0] - a[0]) / L * w]); } });
  const outline = () => { g.beginPath(); edge.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };
  outline(); g.fillStyle = "#CDB67F"; g.fill(); g.shadowColor = "transparent";
  g.save(); outline(); g.clip();
  // facets, each lit by its own tilt under the lamp
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const A = at(i, j), B = at(i + 1, j), D = at(i, j + 1), E = at(i + 1, j + 1);
    for (const T of (i + j) % 2 ? [[A, B, D], [B, E, D]] : [[A, B, E], [A, E, D]]) {
      const [p, q, r] = T, tilt = (q[2] - p[2]) * 0.55 + (r[2] - p[2]) * 0.65, k = F.clamp(tilt * 0.34, -0.42, 0.34), c = F.shade("#D3BD88", k);
      g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineTo(r[0], r[1]); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = c; g.lineWidth = 1.5; g.stroke(); } }
  // creases: a dark valley with a pale ridge beside it
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) for (const [di, dj] of [[1, 0], [0, 1], [1, 1]]) { if (i + di > NX || j + dj > NY || F.noise(i * 3 + di, j * 3 + dj, 6) < 0.42 - fold * 0.3) continue; const a = at(i, j), b = at(i + di, j + dj);
    F.stroke(g, [[a[0], a[1]], [b[0], b[1]]], `rgba(70,46,18,${0.2 + fold * 0.3})`, 2.4); F.stroke(g, [[a[0] + 2, a[1] + 3], [b[0] + 2, b[1] + 3]], "rgba(255,244,212,0.3)", 2); }
  // damp stains and a browned border
  F.each(5, 21, (i, a, b, c) => { const [x, y] = map((a - 0.5) * 560, (b - 0.5) * 400), r = 40 + c * 80, s = g.createRadialGradient(x, y, r * 0.2, x, y, r); s.addColorStop(0, "rgba(110,74,28,0.16)"); s.addColorStop(0.86, "rgba(110,74,28,0.24)"); s.addColorStop(1, "rgba(110,74,28,0)"); g.fillStyle = s; g.fillRect(x - r, y - r, 2 * r, 2 * r); });
  outline(); g.strokeStyle = "rgba(96,62,22,0.4)"; g.lineWidth = 30; g.stroke();
  // ink: every stroke is bent by the creases and trembles very slightly; show = how much of it has come through
  const show = F.clamp((open - 0.2) / 0.6), sh = (k) => (F.noise(t * 0.7, k, 4) - 0.5) * 5;
  const pen = (pts, lw, a, p = 1, seed = 0) => { const q = F.part(pts, p).map(([x, y]) => map(x + sh(seed + y * 0.02), y + sh(seed + 5 + x * 0.02))); if (p <= 0) return;
    F.stroke(g, q, F.rgba("#2A1B3A", a * 0.22), lw * 2.6, 1, { smooth: true }); F.stroke(g, q, F.rgba(C.ink, a), lw, 1, { smooth: true }); };
  const arc = (x, y, rx, ry, a0, a1) => Array.from({ length: 17 }, (_, k) => { const a = F.lerp(a0, a1, k / 16) * TAU; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
  const dark = 0.55 + 0.4 * show;
  pen([...arc(-205, -140, 33, 29, -0.42, 0.22), ...arc(-205, -78, 38, 34, -0.22, 0.42)], 11, dark, 1, 1);                        // 3
  F.circle(g, ...map(-138, -128), 8, F.rgba(C.ink, dark)); F.circle(g, ...map(-140, -72), 8, F.rgba(C.ink, dark));                 // :
  pen([[-104, -138], [-76, -168], [-78, -110], [-82, -44]], 11, dark, 1, 2);                                                       // 1
  pen([...arc(-6, -134, 33, 34, -0.46, 0.08), [6, -92], [-40, -46], [-10, -52], [36, -46]], 11, dark, 1, 3);                       // 2
  pen([...arc(100, -66, 17, 17, -0.05, -1.0), [119, -84], [118, -56], [128, -46]], 6, dark, 1, 4); F.circle(g, ...map(144, -47), 5, F.rgba(C.ink, dark));     // a.
  pen([[164, -84], [165, -46], [167, -70], [181, -84], [190, -70], [190, -46], [193, -70], [206, -84], [215, -70], [217, -46]], 6, dark, 1, 5); F.circle(g, ...map(234, -47), 5, F.rgba(C.ink, dark));   // m.
  // four lines of cramped handwriting, broken into words, appearing one after the other
  for (let l = 0; l < 4; l++) { const y = 18 + l * 52, end = [250, 270, 225, 60][l]; let x = -262, w = 0;
    while (x < end) { const len = 46 + F.noise(w, l, 12) * 74, x1 = Math.min(end + 14, x + len), p = F.clamp(show * 5.2 - l - (x + 262) / 540), n = Math.round((x1 - x) / 1.6), pts = [];
      for (let k = 0; k <= n; k++) { const a = k * 0.62 + F.noise(k * 0.1, w, 15) * 3, h = F.noise(Math.floor(a / TAU) * 1.7, w + l * 3, 13), s = Math.sin(a), tall = h > 0.72 && s < 0 ? 2.7 : h < 0.2 && s > 0 ? 2.4 : 1;   // loops, with tall and hanging letters
        pts.push([x + (x1 - x) * k / n + Math.cos(a) * (3 + h * 4) - s * 2, y + s * 7.5 * tall]); }
      pen(pts, 3.6, 0.85 * Math.min(1, p * 1.5), p, w + l * 5); x = x1 + 22; w++; } }
  // the smear a thumb left across the wet ink
  for (let k = 0; k < 9; k++) { const y = -96 + k * 9; F.stroke(g, [map(20 + k * 5, y), map(150 + F.noise(k, 8) * 90, y + 20)], F.rgba(C.ink, 0.075), 13); }
  F.each(9, 33, (i, a, b, c) => F.circle(g, ...map(-280 + a * 560, -190 + b * 390), 2 + c * 5, F.rgba(C.ink, 0.5)));
  g.restore();
  outline(); g.strokeStyle = "rgba(255,240,205,0.35)"; g.lineWidth = 2; g.stroke();
});
