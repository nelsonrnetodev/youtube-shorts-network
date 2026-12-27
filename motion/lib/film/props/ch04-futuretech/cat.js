/* ch04-futuretech prop "cat": a cat's head seen from the front: two pointed ears, big eyes with slit pupils, nose, mouth and
   long whiskers. The face bulges towards the viewer; the cloud is built once and the kit's camera turns it. */
F.prop("ch04-futuretech", "cat", (P, R, ring, api) => {
  const bulge = (x, y) => -90 * Math.max(0, 1 - (x / 235) ** 2 - ((y - 40) / 215) ** 2);   // the near side is negative z
  const path = (pts, step, w = 0, lift = 0) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(c - a, d - b) / step));
    for (let k = 0; k < n; k++) for (let m = -w; m <= w; m++) { const x = a + (c - a) * k / n, y = b + (d - b) * k / n + m * 5; P.push([x, y, bulge(x, y) + lift]); } } };
  // the outline: right half from the crown to the chin, mirrored
  const half = [[0, -118], [45, -122], [88, -136], [128, -205], [178, -290], [198, -200], [208, -100], [222, -20], [226, 40], [212, 105], [172, 165], [115, 205], [55, 226], [0, 232]];
  for (const m of [1, -1]) {
    for (const q of [1, 0.975, 0.95]) path(half.map(([x, y]) => [x * q * m, y * q]), 6);
    path([[118, -150], [168, -240], [184, -140]].map(([x, y]) => [x * m, y]), 7);   // inner ear
    for (let k = 0; k < 90; k++) { const u = R(), v = R() * (1 - u); P.push([m * (122 + u * 46 + v * 58), -146 - u * 88 + v * 8, 4]); }
    // eye: an almond, filled, with the dark slit left empty
    const ex = 94 * m, ey = 10, A = 62, B = 40;
    for (let k = 0; k < 90; k++) { const a = k / 90 * api.TAU, c = Math.cos(a), s = Math.sin(a), x = ex + A * c, y = ey + B * s * Math.pow(Math.abs(s), 0.35) - c * m * 9; for (const o of [0, 5]) P.push([x, y + (s > 0 ? o : -o), bulge(x, y) - 6]); }
    for (let i = -9; i <= 9; i++) for (let j = -6; j <= 6; j++) { const u = i / 9.5, v = j / 6.5; if (Math.abs(v) > 1 - u * u || Math.abs(u) < 0.2 * (1 - v * v) + 0.06) continue; const x = ex + u * A * 0.94, y = ey + v * B * 0.92 - u * m * 9; P.push([x, y, bulge(x, y) - 6]); }
    // mouth and whiskers
    path([[0, 128], [10, 146], [32, 156], [56, 150], [70, 136]].map(([x, y]) => [x * m, y]), 4, 1, -6);
    for (const [y0, y1] of [[96, 58], [110, 106], [124, 154]]) for (let k = 0; k <= 48; k++) { const u = k / 48; P.push([m * (96 + u * 214), y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * -10, bulge(96, y0) * (1 - u) - 14]); }
    for (let k = 0; k < 3; k++) path([[(k * 34) * m, -108], [(k * 30) * m, -62 + k * 6]], 6);   // tabby stripes on the forehead
  }
  for (let j = 0; j <= 7; j++) for (let i = -(7 - j); i <= 7 - j; i++) P.push([i * 4, 88 + j * 4.2, bulge(0, 90) - 12]);   // nose
  path([[0, 118], [0, 130]], 3, 0, -8);
  for (const p of P) for (let i = 0; i < 3; i++) p[i] *= 0.8;   // a little smaller than the box, so the swinging camera never cuts an ear
});
