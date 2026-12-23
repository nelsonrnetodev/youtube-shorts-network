/* ch03-business prop "jetliner": a generic 1970s twin-engine jet airliner as an ivory paper model with gilt edges,
   lying on the table seen from above, nose up and to the right. It unfolds from the fuselage: wings, engines, tail.
   No airline name, logo or livery. */
F.prop("ch03-business", "jetliner", (g, p, t, api) => {
  const { C } = api, out = F.ease.out3, tilt = 0.6 + Math.sin(t * 0.8) * 0.012;
  const wing = out(F.seg(p, 0.12, 0.6)), eng = out(F.seg(p, 0.4, 0.72)), tail = out(F.seg(p, 0.55, 0.95));
  // outlines, nose towards -y; right-hand side, mirrored for the left
  const poly = (pts) => { g.beginPath(); pts.forEach((q, k) => (k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); };
  const WING = [[20, -72], [256, 84], [262, 122], [112, 82], [20, 92]];
  const STAB = [[8, 172], [112, 232], [114, 262], [8, 236]];
  const body = () => {
    g.beginPath(); g.moveTo(0, -284); g.bezierCurveTo(26, -276, 38, -236, 38, -196); g.lineTo(38, 110);
    g.bezierCurveTo(38, 180, 16, 240, 0, 282); g.bezierCurveTo(-16, 240, -38, 180, -38, 110); g.lineTo(-38, -196);
    g.bezierCurveTo(-38, -236, -26, -276, 0, -284); g.closePath();
  };
  const nacelle = () => F.rrect(g, 80, -78, 44, 122, 18);
  const sides = (k, fn) => { if (k > 0.02) for (const s of [-1, 1]) { g.save(); g.scale(s * k, 1); fn(s); g.restore(); } };
  const edge = (w = 5) => { g.strokeStyle = C.gilt; g.lineWidth = w; g.lineJoin = "round"; g.stroke(); };

  g.save(); g.rotate(tilt);
  // the model's own shadow on the walnut, always falling down and to the right of the table
  const c = Math.cos(tilt), n = Math.sin(tilt);
  for (const [d, a] of [[26, 0.16], [18, 0.2], [10, 0.24]]) {
    g.save(); g.translate(d * 0.6 * c + d * n, -d * 0.6 * n + d * c); g.fillStyle = `rgba(0,0,0,${a})`;
    sides(wing, () => { poly(WING); g.fill(); }); sides(eng * wing, () => { nacelle(); g.fill(); });
    sides(tail, () => { poly(STAB); g.fill(); }); body(); g.fill(); g.restore();
  }
  // engines hang under the wings: only the front with its dark intake, and the tail pipe, show past them
  sides(wing, () => {
    g.save(); g.translate(0, (1 - eng) * 70);
    F.rrect(g, 90, 30, 24, 66, 8); g.fillStyle = C.ink; g.fill();
    nacelle(); g.fillStyle = C.ivory2; g.fill(); edge(4);
    F.rrect(g, 84, -78, 36, 15, 7); g.fillStyle = C.ink; g.fill();
    g.restore();
  });
  // swept wings, the far one a shade darker so the two folds read
  sides(wing, (s) => {
    poly(WING); g.fillStyle = s < 0 ? C.ivory : C.ivory2; g.fill(); edge();
    F.stroke(g, [[44, 68], [112, 62], [248, 104]], F.rgba(C.gilt2, 0.7), 3);          // flap line
  });
  sides(tail, (s) => { poly(STAB); g.fillStyle = s < 0 ? C.ivory : C.ivory2; g.fill(); edge(); });

  // one long rounded fuselage, lit from the left
  body();
  const bg = g.createLinearGradient(-38, 0, 38, 0);
  bg.addColorStop(0, C.ivory2); bg.addColorStop(0.35, "#FFFAF0"); bg.addColorStop(0.7, C.ivory); bg.addColorStop(1, "#C9BA9C");
  g.fillStyle = bg; g.fill(); edge();
  // flight-deck glass, then a row of windows down each side
  g.beginPath(); g.moveTo(-22, -236); g.quadraticCurveTo(0, -264, 22, -236); g.lineTo(18, -220); g.quadraticCurveTo(0, -238, -18, -220); g.closePath();
  g.fillStyle = C.ink; g.fill();
  g.fillStyle = C.ink;
  for (const x of [-29, 21]) for (let k = 0; k < 15; k++) { F.rrect(g, x, -188 + k * 20, 8, 11, 3); g.fill(); }

  // the tail fin stands up on the spine and leans with its shadow
  if (tail > 0.02) {
    const lean = 34 * tail;
    poly([[4, 160], [lean + 14, 262], [lean + 14, 292], [4, 268]]); g.fillStyle = "rgba(0,0,0,0.28)"; g.fill();
    poly([[-3, 150], [lean, 246], [lean, 282], [-3, 262]]); g.fillStyle = "#D3C4A4"; g.fill(); edge(4);
  }
  g.restore();
});
