/* ch06-food prop "slashed-fig": a purple fig with a fresh knife cut, red seedy flesh showing in the gash, and dashed
   wisps (something you cannot see) leaving the wound. Contract: film_catalog.PROP_API["ch06-food"], with cut(). */
F.prop("ch06-food", "slashed-fig", (api) => {
  const { C, TAU } = api;
  const fig = (c, r) => { c.moveTo(-r * 0.1, -r * 1.16); c.lineTo(r * 0.1, -r * 1.16); c.bezierCurveTo(r * 0.16, -r * 0.6, r * 0.98, -r * 0.34, r * 0.94, r * 0.3); c.bezierCurveTo(r * 0.9, r * 0.82, r * 0.4, r * 1.0, 0, r * 0.98); c.bezierCurveTo(-r * 0.4, r * 1.0, -r * 0.9, r * 0.82, -r * 0.94, r * 0.3); c.bezierCurveTo(-r * 0.98, -r * 0.34, -r * 0.16, -r * 0.6, -r * 0.1, -r * 1.16); c.closePath(); };
  const gash = (c, r, k) => { c.moveTo(-r * 0.56, r * 0.44); c.quadraticCurveTo(-r * 0.12, r * (0.12 - 0.34 * k), r * 0.56, -r * 0.1); c.quadraticCurveTo(r * 0.16, r * (0.12 + 0.5 * k), -r * 0.56, r * 0.44); c.closePath(); };
  const draw = (g, r, t, k) => {
    g.save(); g.lineJoin = g.lineCap = "round";
    g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = F.rgba(C.grape, 0.22); g.translate(7, 5); g.beginPath(); fig(g, r); g.fill(); g.restore();
    g.fillStyle = "#7B4BA0"; g.beginPath(); fig(g, r); g.fill();
    g.save(); g.clip();
    for (let j = -11; j < 11; j++) for (let i = 0; i < 10; i++) F.circle(g, r * (0.05 + i * 0.1 + (j % 2) * 0.05), j * r * 0.1, r * 0.022, F.rgba(C.grape, 0.45));
    for (const x of [-0.7, -0.4, 0.4, 0.7]) F.stroke(g, [[0, -r * 1.0], [r * x * 0.7, -r * 0.1], [r * x, r * 0.5], [r * x * 0.4, r * 0.95]], F.rgba("#C9A6E0", 0.55), 6, 1, { smooth: true });
    g.restore();
    g.fillStyle = "#6FA35A"; g.beginPath(); g.moveTo(-r * 0.1, -r * 1.12); g.lineTo(-r * 0.06, -r * 1.36); g.lineTo(r * 0.12, -r * 1.34); g.lineTo(r * 0.1, -r * 1.12); g.closePath(); g.fill();
    g.strokeStyle = C.grape; g.lineWidth = 7; g.stroke(); g.beginPath(); fig(g, r); g.stroke();
    g.fillStyle = "#FFE3D0"; g.beginPath(); gash(g, r, k); g.fill(); g.stroke();
    g.save(); g.clip(); g.fillStyle = "#E2475B"; g.beginPath(); gash(g, r * 0.86, k * 0.92); g.fill();
    for (let i = 0; i < 34; i++) { const u = (i % 17) / 17, x = -0.44 + 0.9 * u, y = 0.34 - 0.42 * u + ((i * 7) % 5 - 2) * 0.035; F.circle(g, r * x, r * y, r * 0.02, "#FFE9A8"); }
    g.restore();
    g.setLineDash([16, 15]); g.lineDashOffset = -t * 90; g.strokeStyle = F.rgba(C.grape, 0.9); g.lineWidth = 9;
    for (let m = 0; m < 4; m++) { const p = []; for (let i = 0; i <= 12; i++) { const u = i / 12; p.push([r * (-0.2 + m * 0.2 + u * 0.95), r * (0.1 - m * 0.06 - u * 0.95) + Math.sin(u * 7 + m - t * 3) * r * 0.05]); } g.beginPath(); F.spline(g, p, false, 0.5); g.stroke(); }
    g.restore();
  };
  return { skin: "#7B4BA0", flesh: "#E2475B", path: fig, extra: (g, r, t) => draw(g, r, t, 1), cut: (g, r, t, part, open) => { g.save(); g.scale(0.82, 0.82); draw(g, r, t, Math.min(1, open)); g.restore(); } };
});
