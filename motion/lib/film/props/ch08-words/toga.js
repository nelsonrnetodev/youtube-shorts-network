/* ch08-words prop "toga": a simple standing figure in a Roman toga, in one pencil line — the cloth thrown over
   the left shoulder, the right arm bare, the long curved edge (sinus) sweeping across the body under the right
   arm, soft folds down to the hem, two small gleam stars for the chalk-whitened wool (toga candida).
   Contract (film_catalog.PROP_API["ch08-words"]): (api) => [[x, y], ...], one continuous line within about ±500 px.
   The contract gives no time, so the "gleam" is drawn as marks; the kit animates the pencil travelling the line. */
F.prop("ch08-words", "toga", (api) => {
  const pts = [[-300, 400], [-130, 400]];
  const bez = (c1, c2, p3, n = 28) => { const p0 = pts[pts.length - 1];
    for (let k = 1; k <= n; k++) { const u = k / n, v = 1 - u;
      pts.push([v * v * v * p0[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * p3[1]]); } };
  const star = (cx, cy, r) => { const p0 = pts[pts.length - 1]; pts.push([cx, cy + r]);
    for (let k = 0; k <= 8; k++) { const a = Math.PI / 2 + (k / 8) * Math.PI * 2, rr = k % 2 ? r * 0.3 : r; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    pts.push([p0[0], p0[1]]); };
  bez([-175, 250], [-190, -60], [-140, -205]);                    // left edge of the toga up to the draped shoulder
  star(-215, -262, 26);                                            // a chalk gleam off the white wool
  bez([-110, -245], [-70, -258], [-36, -262], 12);                 // over the shoulder to the neck
  for (let k = 0; k <= 40; k++) { const a = Math.PI * 0.62 + (k / 40) * Math.PI * 1.76; pts.push([Math.cos(a) * 62, -325 + Math.sin(a) * 62]); }   // the head
  pts.push([36, -262]);
  bez([70, -258], [105, -240], [122, -208], 12);                   // right shoulder, bare
  star(205, -285, 32);
  bez([150, -150], [165, -60], [168, 20]);                         // the bare right arm
  for (let k = 0; k <= 16; k++) { const a = (k / 16) * Math.PI * 2; pts.push([150 + Math.cos(a) * 20, 38 + Math.sin(a) * 22]); }   // hand
  bez([138, -40], [122, -110], [100, -150]);                       // inside of the arm up to the armpit
  bez([120, -60], [140, 40], [138, 120]);                          // under the arm, down the right side to the hip
  bez([60, 170], [-40, 60], [-80, -80]);                           // the curved edge (sinus) sweeping up across the body
  bez([-95, -130], [-110, -170], [-118, -195], 10);
  bez([-120, -40], [-80, 200], [-60, 390]);                        // first long fold to the hem
  bez([-30, 396], [0, 398], [20, 392], 10);
  bez([30, 280], [50, 200], [40, 120], 20);                        // a fold rising into the curved edge
  bez([60, 200], [90, 300], [96, 396], 20);
  bez([110, 398], [130, 398], [148, 394], 8);                      // the hem
  bez([150, 300], [145, 200], [138, 120], 16);                     // right edge back up to the hip
  bez([150, 220], [160, 330], [150, 396], 16);
  pts.push([170, 400], [300, 400]);                                // feet on the ground line
  return pts;
});
