/* ch06-food prop "apple-bowl": your fruit bowl with sound apples in it, and the bad one lifted out of the pile
   along a dashed arc (thrown out). Contract: film_catalog.PROP_API["ch06-food"], with the optional cut(). */
F.prop("ch06-food", "apple-bowl", (api) => {
  const { C, TAU } = api, BAD = "#B06A38", DARK = "#6B3A22";
  const apple = (c, x, y, r) => {
    c.moveTo(x, y - r * 0.74);
    c.bezierCurveTo(x + r * 0.3, y - r * 1.04, x + r * 1.04, y - r * 0.98, x + r * 1.02, y - r * 0.16);
    c.bezierCurveTo(x + r, y + r * 0.56, x + r * 0.58, y + r * 1.04, x + r * 0.24, y + r * 0.98);
    c.quadraticCurveTo(x, y + r * 0.88, x - r * 0.24, y + r * 0.98);
    c.bezierCurveTo(x - r * 0.58, y + r * 1.04, x - r, y + r * 0.56, x - r * 1.02, y - r * 0.16);
    c.bezierCurveTo(x - r * 1.04, y - r * 0.98, x - r * 0.3, y - r * 1.04, x, y - r * 0.74); c.closePath();
  };
  /** one printed apple; age 0 = fresh, 1 = the bad one */
  const print = (g, x, y, r, age, t) => {
    const lw = Math.max(4, r * 0.035);
    g.save(); g.lineCap = g.lineJoin = "round";
    g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = F.rgba(C.grape, 0.22); g.beginPath(); apple(g, x + 7, y + 5, r); g.fill(); g.restore();
    g.fillStyle = F.mix(C.tomato, "#D98A3D", age * 0.55); g.beginPath(); apple(g, x, y, r); g.fill();
    g.save(); g.clip();
    g.fillStyle = F.rgba(C.grape, 0.2); for (let j = -8; j < 9; j++) for (let i = 0; i < 9; i++) F.circle(g, x + r * (0.05 + i * 0.12 + (j % 2) * 0.06), y + j * r * 0.12, r * 0.026, F.rgba(C.grape, 0.28));
    if (age > 0) { const q = r * 0.55 * age; F.circle(g, x + r * 0.35, y + r * 0.22, q, BAD); F.circle(g, x + r * 0.4, y + r * 0.26, q * 0.62, DARK);
      for (let k = 0; k < 9; k++) { const a = k * 2.4; F.circle(g, x + r * 0.38 + Math.cos(a) * q * (0.3 + k * 0.06), y + r * 0.24 + Math.sin(a) * q * (0.3 + k * 0.06), r * 0.022, "#E9C79A"); } }
    g.globalAlpha = 0.7; g.fillStyle = "#FFF8E7"; g.beginPath(); g.ellipse(x - r * 0.5, y - r * 0.4, r * 0.11, r * 0.26, 0.4, 0, TAU); g.fill();
    g.restore();
    g.strokeStyle = C.grape; g.lineWidth = lw; g.beginPath(); apple(g, x, y, r); g.stroke();
    g.strokeStyle = "#6B4023"; g.lineWidth = lw * 1.8; g.beginPath(); g.moveTo(x, y - r * 0.72); g.quadraticCurveTo(x, y - r * 0.95, x + r * 0.1, y - r * 1.1); g.stroke();
    g.beginPath(); g.moveTo(x + r * 0.06, y - r * 0.88); g.quadraticCurveTo(x + r * 0.32, y - r * 1.26, x + r * 0.6, y - r * 1.0); g.quadraticCurveTo(x + r * 0.34, y - r * 0.78, x + r * 0.06, y - r * 0.88); g.closePath();
    g.fillStyle = F.mix("#4FB06D", "#A9924A", age); g.fill(); g.strokeStyle = C.grape; g.lineWidth = lw * 0.8; g.stroke();
    g.restore();
  };
  /** something you cannot see: dashed wisps that drift from (x0, y) to x1 */
  const wisps = (g, x0, x1, y, h, t, n = 4) => {
    g.save(); g.lineCap = "round"; g.setLineDash([16, 15]); g.lineDashOffset = -t * 90;
    for (let k = 0; k < n; k++) { const yy = y + (k - (n - 1) / 2) * h, p = [];
      for (let i = 0; i <= 14; i++) { const u = i / 14; p.push([x0 + (x1 - x0) * u, yy + Math.sin(u * 7 + k * 1.4 - t * 3) * h * 0.26]); }
      g.beginPath(); F.spline(g, p, false, 0.5); g.strokeStyle = F.rgba(C.grape, 0.85); g.lineWidth = 9; g.stroke(); }
    g.restore();
  };
  const bowl = (c, r) => { c.moveTo(-r * 1.15, 0); c.lineTo(r * 1.15, 0); c.bezierCurveTo(r * 1.08, r * 0.7, r * 0.6, r * 0.9, r * 0.34, r * 0.9); c.lineTo(-r * 0.34, r * 0.9); c.bezierCurveTo(-r * 0.6, r * 0.9, -r * 1.08, r * 0.7, -r * 1.15, 0); c.closePath(); };
  return {
    skin: C.mint, flesh: "#FFFFFF", path: bowl,
    cut(g, r, t, part, open) {
      const s = 0.68; g.save(); g.scale(s, s); g.translate(0, r * 0.35);
      for (const [x, y] of [[-0.42, -0.5], [0.3, -0.56], [-0.8, -0.16], [-0.12, -0.2], [0.72, -0.18]]) print(g, r * x, r * y, r * 0.36, 0, t);
      g.fillStyle = C.mint; g.beginPath(); bowl(g, r); g.fill();
      g.save(); g.clip(); for (let j = 0; j < 9; j++) for (let i = 0; i < 12; i++) F.circle(g, r * (0.1 + i * 0.1 + (j % 2) * 0.05), r * (0.06 + j * 0.1), r * 0.022, F.rgba(C.grape, 0.3)); g.restore();
      g.lineJoin = "round"; g.strokeStyle = C.grape; g.lineWidth = 8; g.beginPath(); bowl(g, r); g.stroke();
      F.stroke(g, [[-r * 0.98, r * 0.2], [r * 0.98, r * 0.2]], "#FFFFFF", 12, 1, { cap: "round" });
      const u = Math.min(1, open), bx = r * 0.5 * u, by = -r * (0.5 + 1.05 * u) + Math.sin(t * 2.4) * 8;
      g.save(); g.setLineDash([14, 16]); g.lineCap = "round"; g.strokeStyle = C.grape; g.lineWidth = 8; g.beginPath(); g.moveTo(r * 0.02, -r * 0.8); g.quadraticCurveTo(r * 0.05, -r * 1.2, bx, by); g.stroke(); g.restore();
      g.save(); g.translate(bx, by); g.rotate(0.25 * u); print(g, 0, 0, r * 0.42, 1, t); g.restore();
      g.restore();
    },
  };
});
