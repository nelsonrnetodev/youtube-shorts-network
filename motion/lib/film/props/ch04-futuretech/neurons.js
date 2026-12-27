/* ch04-futuretech prop "neurons": a round lab dish seen from above at an angle, brain cells spread over its floor and
   joined to their neighbours by threads. */
F.prop("ch04-futuretech", "neurons", (P, R, ring, api) => {
  const cells = [], RD = 270;
  for (const [r, y, n] of [[RD, 70, 190], [RD, 20, 190], [RD + 8, 20, 190], [RD - 10, 70, 150]]) ring(n, (a) => [Math.cos(a) * r, y, Math.sin(a) * r]);
  for (let k = 0; k < 44; k++) { const a = k * 2.39996, r = Math.sqrt((k + 0.5) / 44) * (RD - 36); cells.push([Math.cos(a) * r, 52 - R() * 34, Math.sin(a) * r]); }
  cells.forEach(([x, y, z], i) => {
    for (let k = 0; k < 15; k++) { const a = R() * api.TAU, b = Math.acos(2 * R() - 1), q = 11; P.push([x + q * Math.sin(b) * Math.cos(a), y + q * Math.cos(b), z + q * Math.sin(b) * Math.sin(a)]); }
    const near = cells.map((c, j) => [Math.hypot(c[0] - x, c[2] - z), j]).filter(([d, j]) => j > i).sort((a, b) => a[0] - b[0]).slice(0, 2);
    for (const [d, j] of near) { const c = cells[j], n = Math.min(26, Math.round(d / 4)), lift = 26 + R() * 30; for (let k = 1; k < n; k++) { const u = k / n; P.push([x + (c[0] - x) * u + (R() - 0.5) * 3, y + (c[1] - y) * u - Math.sin(u * Math.PI) * lift, z + (c[2] - z) * u]); } }
  });
});
