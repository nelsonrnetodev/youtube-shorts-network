/* ch06-food prop "ethylene-gas": the molecule itself, two dark carbon balls held by a double bond with four small
   pale hydrogens (C2H4), giving off dashed wisps like the ones that left the bad apple.
   Contract: film_catalog.PROP_API["ch06-food"], with the optional extra(). */
F.prop("ch06-food", "ethylene-gas", (api) => {
  const { C, TAU } = api;
  const H = [[-0.92, -0.62], [-0.92, 0.62], [0.92, -0.62], [0.92, 0.62]], CX = 0.44;
  const ball = (g, x, y, q, col, r) => {
    g.save(); g.globalCompositeOperation = "multiply"; F.circle(g, x + 7, y + 5, q, F.rgba(C.grape, 0.22)); g.restore();
    F.circle(g, x, y, q, col, C.grape, 7);
    g.save(); g.beginPath(); g.arc(x, y, q * 0.95, 0, TAU); g.clip();
    for (let j = -8; j < 9; j++) for (let i = 0; i < 9; i++) F.circle(g, x + q * (0.1 + i * 0.12 + (j % 2) * 0.06), y + j * q * 0.12, r * 0.013, F.rgba(C.grape, 0.35));
    g.restore(); g.fillStyle = "rgba(255,248,231,0.8)"; g.beginPath(); g.ellipse(x - q * 0.4, y - q * 0.42, q * 0.13, q * 0.26, 0.5, 0, TAU); g.fill();
  };
  return {
    skin: C.mint, flesh: "#FFFFFF",
    path(c, r) { c.moveTo(-r * 0.3, 0); c.arc(-r * 0.36, 0, r * 0.06, 0, TAU); c.closePath(); },
    extra(g, r, t) {
      g.save(); g.lineCap = "round"; g.rotate(Math.sin(t * 1.1) * 0.12);
      g.setLineDash([16, 15]); g.lineDashOffset = -t * 90;
      g.scale(0.88, 0.88);
      for (const k of [0, 2, 3, 5]) { const a = k / 6 * TAU + 0.5, p = []; for (let i = 0; i <= 10; i++) { const u = i / 10, d = r * (1.12 + u * 0.42), b = a + Math.sin(u * 6 - t * 3 + k) * 0.06; p.push([Math.cos(b) * d, Math.sin(b) * d]); }
        g.beginPath(); F.spline(g, p, false, 0.5); g.strokeStyle = F.rgba(C.grape, 0.85); g.lineWidth = 9; g.stroke(); }
      g.setLineDash([]);
      const bond = (x0, y0, x1, y1, w) => { F.stroke(g, [[x0, y0], [x1, y1]], C.grape, w + 12); F.stroke(g, [[x0, y0], [x1, y1]], C.mustard, w); };
      bond(-r * CX, -r * 0.13, r * CX, -r * 0.13, 22); bond(-r * CX, r * 0.13, r * CX, r * 0.13, 22);
      const w = (k) => Math.sin(t * 5 + k * 1.7) * r * 0.025;
      H.forEach(([x, y], k) => bond(Math.sign(x) * r * CX, 0, x * r + w(k), y * r - w(k), 20));
      H.forEach(([x, y], k) => ball(g, x * r + w(k), y * r - w(k), r * 0.2, "#FFFFFF", r));
      ball(g, -r * CX, 0, r * 0.34, C.mint, r); ball(g, r * CX, 0, r * 0.34, C.mint, r);
      g.restore();
    },
  };
});
