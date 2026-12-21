/* ch06-food prop "reaction-bubble": a Maillard reaction cluster as one riso silhouette. A big central bubble
   bonded to smaller ones: round amino-acid balls and a hexagonal sugar ring, joined by thick bond sticks,
   with little four-point sparkles flying off where new compounds form. All subpaths wind clockwise so they fill.
   Contract: film_catalog.PROP_API["ch06-food"] — (api) => ({ path(c, r), skin, flesh }). */
F.prop("ch06-food", "reaction-bubble", (api) => ({
  skin: "#F08A3C",
  flesh: "#FFE6A8",
  path(c, r) {
    const TAU = api.TAU;
    // [x, y, size, kind]: 0 = amino-acid ball, 1 = sugar ring (hexagon)
    const balls = [[0, 0.05, 0.42, 0], [-0.64, -0.42, 0.28, 1], [0.62, -0.5, 0.3, 0], [0.7, 0.42, 0.22, 0],
      [-0.58, 0.55, 0.27, 0], [0.04, 0.9, 0.17, 0], [-0.02, -0.92, 0.17, 1]];
    // bond sticks from the centre bubble out to each partner (clockwise quads)
    for (let k = 1; k < balls.length; k++) {
      // the stick runs edge to edge (just tucked under each rim) so the print outline reads as bubble, bond, bubble
      const [x, y, s] = balls[k], a = Math.atan2(y - 0.05, x), dx = Math.cos(a), dy = Math.sin(a), w = 0.075, nx = -dy * w, ny = dx * w;
      const x0 = dx * 0.38, y0 = 0.05 + dy * 0.38, x1 = x - dx * (s - 0.03), y1 = y - dy * (s - 0.03);
      const p = [[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]].map(([u, v]) => [u * r, v * r]);
      // order the corners so the quad winds clockwise on screen
      const cw = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[1][1] - p[0][1]) * (p[2][0] - p[0][0]) > 0;
      const q = cw ? p : p.slice().reverse();
      c.moveTo(q[0][0], q[0][1]); for (let j = 1; j < 4; j++) c.lineTo(q[j][0], q[j][1]); c.closePath();
    }
    // a second bond joining two outer partners: the "joining" moment
    c.moveTo(r * 0.62, -r * 0.23); c.lineTo(r * 0.73, -r * 0.23); c.lineTo(r * 0.75, r * 0.23); c.lineTo(r * 0.64, r * 0.23); c.closePath();
    // the bubbles themselves
    for (const [x, y, s, kind] of balls) {
      if (kind === 1) {
        for (let j = 0; j <= 6; j++) { const a = -Math.PI / 2 + j / 6 * TAU, px = (x + Math.cos(a) * s * 1.08) * r, py = (y + Math.sin(a) * s * 1.08) * r; j ? c.lineTo(px, py) : c.moveTo(px, py); }
        c.closePath();
      } else { c.moveTo((x + s) * r, y * r); c.arc(x * r, y * r, s * r, 0, TAU); c.closePath(); }
    }
    // sparkles: four-point stars where compounds form
    for (const [x, y, s] of [[0.98, -0.92, 0.15], [-1.02, 0.08, 0.12], [1.0, 0.88, 0.11], [-0.42, -1.0, 0.09]]) {
      const pts = []; for (let j = 0; j < 8; j++) { const a = -Math.PI / 2 + j / 8 * TAU, d = j % 2 ? s * 0.28 : s; pts.push([(x + Math.cos(a) * d) * r, (y + Math.sin(a) * d) * r]); }
      c.moveTo(pts[0][0], pts[0][1]); for (let j = 1; j < 8; j++) c.lineTo(pts[j][0], pts[j][1]); c.closePath();
    }
  },
}));
