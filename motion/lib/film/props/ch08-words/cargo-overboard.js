/* ch08-words prop "cargo-overboard": an old one-masted trading ship in rough water, with three crates tumbling off
   its stern into the sea. Contract: film_catalog.PROP_API["ch08-words"] — ONE continuous line, 200 to 900 points. */
F.prop("ch08-words", "cargo-overboard", (api) => {
  const pts = [];
  const to = (x, y) => { const p = pts[pts.length - 1]; if (!p) { pts.push([x, y]); return; } const n = Math.max(1, Math.round(Math.hypot(x - p[0], y - p[1]) / 22)); for (let k = 1; k <= n; k++) pts.push([p[0] + (x - p[0]) * k / n, p[1] + (y - p[1]) * k / n]); };
  const bez = (b, c, d, n = 14) => { const a = pts[pts.length - 1]; for (let k = 1; k <= n; k++) { const u = k / n, v = 1 - u; pts.push([v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0], v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1]]); } };
  const sea = (x0, x1, amp = 22) => { const s = x1 > x0 ? 1 : -1; for (let x = x0; s * (x1 - x) >= 0; x += s * 14) pts.push([x, 170 + Math.sin(x * 0.045) * amp]); };
  /** a crate turned by rot: its four sides, then the two diagonals of its boards */
  const crate = (cx, cy, r, rot) => { const q = (k) => { const a = rot + Math.PI / 4 + k * Math.PI / 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    for (const k of [2, 3, 0, 1, 2, 0, 3, 1]) to(...q(k)); };
  sea(-440, -270);
  sea(-256, 140, 8);                                                  // the waterline along the hull
  bez([190, 130], [215, 40], [225, -40], 8); to(235, -130); to(110, -122); to(108, -50);   // the stern and its raised deck
  to(-70, -34);                                                       // the deck, to the foot of the mast
  to(-70, -400); to(-10, -378); to(-70, -356);                        // the mast and its pennant
  to(-70, -336); to(-230, -322);                                      // the yard, and the square sail full of wind
  bez([-170, -240], [-170, -170], [-226, -104]); bez([-120, -140], [0, -140], [82, -110]); bez([130, -190], [130, -270], [94, -334]);
  to(-70, -336); to(-70, -34);
  to(-250, -50); to(-350, -110); bez([-345, 10], [-310, 110], [-262, 166], 10);            // the bow
  sea(-256, 140, 8); bez([190, 130], [215, 40], [225, -40], 8); to(235, -130);              // back along the hull to the stern
  bez([250, -210], [290, -230], [318, -196], 8); crate(318, -150, 58, 0.35);                // the first crate goes over
  bez([400, -110], [420, -80], [400, -40], 6); crate(368, 14, 58, 0.9);
  bez([330, 90], [320, 100], [330, 130], 5); crate(300, 140, 52, 0.2);                      // the last one is already in the water
  sea(300, 460);
  return pts.map(([x, y]) => [x, y * 0.92 + 42]);   // clear of the label above
});
