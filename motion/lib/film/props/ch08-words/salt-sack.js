/* ch08-words prop "salt-sack": an open burlap sack of salt in one pencil line (salarium, salary). Its rim is
   rolled down in a stitched fold, a heap of salt crystals rises out of its mouth, the coarse cloth is hatched
   along its side, and a few crystals have spilled into a little pile on the ground.
   Contract: film_catalog.PROP_API["ch08-words"] — ONE continuous line, 200 to 900 points. */
F.prop("ch08-words", "salt-sack", (api) => {
  const pts = [];
  const to = (x, y) => pts.push([x, y]);
  const bezPts = (a, b, c, d, n = 16) => Array.from({ length: n }, (_, j) => { const u = (j + 1) / n, v = 1 - u;
    return [v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0], v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1]]; });
  const bez = (a, b, c, d, n) => bezPts(a, b, c, d, n).forEach(([x, y]) => to(x, y));
  /** a salt crystal: a little cube seen corner-on (corners doubled so the pencil keeps them sharp) */
  const crystal = (cx, cy, s) => { for (const [dx, dy] of [[0, -1], [1, -0.45], [1, 0.55], [0, 1], [-1, 0.55], [-1, -0.45], [0, -1], [0, 0.1], [1, -0.45], [0, 0.1], [0, 1], [-1, 0.55], [-1, -0.45]]) { to(cx + dx * s, cy + dy * s); to(cx + dx * s, cy + dy * s); } };
  const ground = (x0, x1, y = 262) => { for (let x = x0; x <= x1; x += 24) to(x, y + Math.sin(x * 0.05) * 4); };
  // the ground runs under the sack; the pencil comes back along the sack's flat bottom
  ground(-480, 222);
  bez([222, 260], [100, 250], [-100, 250], [-222, 256], 12);
  // up the bulging left side, hatching the coarse cloth on the way (the shadow side)
  bezPts([-222, 256], [-300, 140], [-236, -40], [-200, -118], 30).forEach(([x, y], j) => {
    to(x, y); if (j > 7 && j < 25 && j % 3 === 0) { to(x + 38, y + 10); to(x + 4, y - 6); } });
  // the rolled-down rim: its lower edge, then its upper edge stitched in a zigzag weave
  bez([-200, -118], [-100, -76], [100, -76], [200, -118], 14);
  to(206, -160);
  for (let k = 0; k <= 16; k++) { const x = 206 - (k / 16) * 412, y = -160 + 30 * (1 - (x / 206) ** 2); to(x, y + (k % 2) * 20); }
  // the heap of salt crowning the open mouth, crystals tumbling on its slopes
  const heap = [...bezPts([-206, -160], [-170, -240], [-80, -292], [0, -294], 14), ...bezPts([0, -294], [80, -292], [170, -240], [206, -160], 14)];
  heap.forEach(([x, y], j) => { to(x, y - (j % 2) * 10); if (j % 4 === 2 && j < 27) crystal(x, y - 20, 15 + (j % 3) * 3); });   // lumpy, grainy slope
  // down the right side to the ground
  to(200, -118);
  bez([200, -118], [240, -40], [300, 140], [222, 258], 24);
  // salt spilled on the ground: a little pile of crystals
  ground(222, 250);
  bez([250, 262], [280, 240], [300, 220], [330, 214], 6);
  [[300, 232, 11], [332, 204, 13], [362, 222, 11], [386, 244, 10], [272, 250, 8]].forEach(([x, y, s]) => crystal(x, y, s));
  bez([272, 250], [340, 236], [400, 240], [430, 262], 8);
  ground(430, 500);
  return pts;
});
