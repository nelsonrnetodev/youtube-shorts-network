/* ch08-words prop "coin-purse": an old drawstring leather purse in one pencil line. Coins peek out of its
   ruffled mouth, one jingles up out of it, and a few have scattered on the ground beside it (paid in money,
   not salt). Contract: film_catalog.PROP_API["ch08-words"] — ONE continuous line, 200 to 900 points. */
F.prop("ch08-words", "coin-purse", (api) => {
  const pts = [];
  const to = (x, y) => pts.push([x, y]);
  const bez = (a, b, c, d, n = 16) => { for (let k = 1; k <= n; k++) { const u = k / n, v = 1 - u;
    to(v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0], v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1]); } };
  /** a coin: a full turn of an ellipse from angle a0 (rx = ry for a coin seen face-on), then an inner rim */
  const coin = (cx, cy, rx, ry, a0, rim = true) => {
    for (let k = 0; k <= 36; k++) { const a = a0 + (k / 36) * Math.PI * 2; to(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry); }
    if (rim) { for (let k = 0; k <= 30; k++) { const a = a0 + (k / 30) * Math.PI * 2; to(cx + Math.cos(a) * rx * 0.72, cy + Math.sin(a) * ry * 0.72); }
      to(cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry); }
  };
  const ground = (x0, x1, y = 262) => { for (let x = x0; x <= x1; x += 24) to(x, y + Math.sin(x * 0.05) * 4); };
  // the ground, then up the purse's left side, bulging like a full bag
  ground(-480, 200);
  bez([200, 262], [100, 248], [-100, 248], [-190, 256], 10);                    // the purse's rounded bottom
  bez([-190, 256], [-290, 190], [-260, 10], [-72, -82], 20);
  // the drawstring pulled tight: two wraps round the neck, a bow and its two tails
  for (let k = 0; k < 2; k++) { to(70, -80 + k * 20); to(-70, -72 + k * 20); }
  to(72, -48);
  bez([72, -48], [170, -110], [200, -10], [92, -40], 14);                         // bow loop
  bez([92, -40], [150, 0], [150, 50], [176, 90], 10);                             // tail with a knot
  coin(176, 98, 9, 9, -Math.PI / 2, false);
  bez([176, 90], [140, 40], [110, -30], [76, -92], 10);
  // the ruffled mouth flaring above the string, coins peeking out of it
  bez([76, -92], [110, -120], [150, -140], [150, -170], 8);
  to(120, -158); to(96, -176);
  coin(50, -220, 56, 56, 0.6);                                                    // a coin standing up in the mouth
  // one coin jingling up and out, with its little arc of motion
  bez([88, -170], [130, -260], [190, -300], [228, -296], 10);
  coin(262, -300, 36, 36, Math.PI);
  bez([226, -300], [250, -344], [300, -344], [320, -320], 8);
  bez([320, -320], [300, -344], [250, -344], [226, -300], 8);
  bez([226, -300], [180, -280], [120, -240], [30, -162], 10);
  coin(-62, -178, 56, 20, 0.2, false);                                            // a second coin lying in the mouth, seen edge-on
  to(-6, -170); to(-6, -160); bez([-6, -160], [-40, -150], [-90, -152], [-118, -166], 6);   // its thickness
  to(-140, -178); to(-152, -160);
  bez([-152, -160], [-140, -130], [-100, -110], [-76, -92], 8);
  // back across the gathered neck, then down the right side to the ground
  to(72, -86);
  bez([72, -86], [260, 10], [290, 190], [190, 262], 20);
  // a leather crease up the belly of the bag (the pencil goes up and comes back down it)
  bez([190, 262], [150, 220], [120, 170], [118, 110], 8);
  bez([118, 110], [124, 170], [156, 222], [196, 262], 8);
  ground(196, 260);
  // coins scattered on the ground: one lying flat, one on its edge, rolling away
  coin(330, 248, 62, 18, Math.PI);
  ground(270, 400);
  coin(452, 206, 52, 52, Math.PI / 2 + 0.3);
  ground(456, 500);
  return pts;
});
