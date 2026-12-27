/* ch01-space prop "lean-january": why the north is cold while Earth is nearest. The Sun glows in from the left, the real
   Earth stands to its right with its axis leaning 23.4 degrees to the right, so the north pole points away from the Sun
   and sits in the dark. Rays stream in from the left; the axis swings from upright into its lean once.
   Contract: film_catalog.PROP_API["ch01-space"] — (g, r, t, api), centred on 0,0; the glow of the Sun runs out of the circle. */
F.prop("ch01-space", "lean-january", (g, r, t, api) => {
  const { C, FONT } = api, TAU = Math.PI * 2, LEAN = 0.409, small = r < 90;
  const R = r * 0.58, ex = r * 0.16, sx = -r * 1.44, sr = r * 0.6;
  // the Sun, mostly out of the picture
  const sg = g.createRadialGradient(sx, 0, sr * 0.6, sx, 0, sr * 2.3);
  sg.addColorStop(0, F.rgba("#FFC861", 0.55)); sg.addColorStop(1, F.rgba("#FF8A2A", 0)); F.circle(g, sx, 0, sr * 2.3, sg);
  api.sphere(g, "sun", sx, 0, sr, t);
  // sunlight: straight, level rays that stop at the day side
  for (let k = -4; k <= 4; k++) {
    const y = k * R * 0.23, x1 = ex - Math.sqrt(R * R - y * y) - r * 0.03, x0 = sx + Math.sqrt(Math.max(0, sr * sr - y * y)) + r * 0.05;
    F.stroke(g, [[x0, y], [x1, y]], F.rgba(C.amber, 0.28), Math.max(1, r * 0.007));
    for (let q = 0; q < 2; q++) { const u = (t * 0.55 + q / 2 + F.noise(k * 3.3, 1) * 0.5 + 1) % 1, a = F.lerp(x0, x1, u), b = Math.min(x1, a + r * 0.11); F.stroke(g, [[a, y], [b, y]], F.rgba(C.amber, Math.min(1, (1 - u) * 4)), Math.max(1.4, r * 0.016)); }
  }
  api.sphere(g, "earth", ex, 0, R, t);
  // night: everything right of the pole-to-pole edge of light
  g.save(); g.beginPath(); g.arc(ex, 0, R * 1.005, 0, TAU); g.clip();
  const ng = g.createLinearGradient(ex - R * 0.12, 0, ex + R * 0.2, 0); ng.addColorStop(0, "rgba(3,6,20,0)"); ng.addColorStop(1, "rgba(3,6,20,0.84)");
  g.fillStyle = ng; g.fillRect(ex - R, -R, 2 * R, 2 * R); g.restore();
  if (small) return;
  // the axis: a dashed upright for comparison, then the real one, leaning away
  const ux = Math.sin(LEAN), uy = -Math.cos(LEAN), at = (d) => [ex + ux * d, uy * d];
  g.save(); g.setLineDash([r * 0.03, r * 0.035]); F.stroke(g, [[ex, -R * 1.52], [ex, -R * 1.02]], F.rgba(C.cream, 0.55), r * 0.01); g.restore();
  F.stroke(g, [at(R * 0.98), at(R * 1.5)], C.cyan, r * 0.026); F.stroke(g, [at(-R * 1.0), at(-R * 1.3)], C.cyan, r * 0.026);
  g.beginPath(); g.arc(ex, 0, R * 1.36, -Math.PI / 2, -Math.PI / 2 + LEAN); g.strokeStyle = C.amber; g.lineWidth = r * 0.022; g.stroke();
  const p = at(R * 0.985), ph = (t * 0.8) % 1; F.circle(g, p[0], p[1], r * 0.03, C.cyan); F.circle(g, p[0], p[1], r * (0.03 + ph * 0.13), null, F.rgba(C.cyan, 1 - ph), r * 0.012);
  // an arrow on the pole: which way the north points
  const e = at(R * 1.62), n = [-uy, ux], w = r * 0.05; F.poly(g, [[e[0] + ux * w, e[1] + uy * w], [e[0] - ux * w + n[0] * w, e[1] - uy * w + n[1] * w], [e[0] - ux * w - n[0] * w, e[1] - uy * w - n[1] * w]]); g.fillStyle = C.cyan; g.fill();
  F.text(g, "NORTH", e[0] + r * 0.09, e[1] + r * 0.03, { family: FONT.d, size: r * 0.12, weight: 700, color: C.cyan, align: "left" });
});
