/* ch06-food prop "bird": a small round songbird in riso ink, pecking. For stories about who eats what.
   Contract: film_catalog.PROP_API["ch06-food"], with the optional extra(). */
F.prop("ch06-food", "bird", (api) => {
  const { C, TAU } = api;
  return {
    skin: "#3FA7D6", flesh: "#FFE8C7",
    path(c, r) { c.moveTo(-r * 1.25, r * 0.02); c.lineTo(-r * 0.72, -r * 0.1); c.bezierCurveTo(-r * 0.4, -r * 0.5, r * 0.02, -r * 0.5, r * 0.14, -r * 0.62); c.bezierCurveTo(r * 0.3, -r * 1.06, r * 0.98, -r * 0.98, r * 0.98, -r * 0.42); c.bezierCurveTo(r * 1.02, r * 0.3, r * 0.5, r * 0.82, -r * 0.08, r * 0.76); c.bezierCurveTo(-r * 0.6, r * 0.72, -r * 0.78, r * 0.42, -r * 0.86, r * 0.2); c.lineTo(-r * 1.3, r * 0.26); c.closePath(); },
    extra(g, r, t) {
      g.save(); g.lineJoin = g.lineCap = "round"; g.strokeStyle = C.grape; g.lineWidth = 6;
      g.fillStyle = "#FFE8C7"; g.beginPath(); g.moveTo(r * 0.92, -r * 0.18); g.bezierCurveTo(r * 0.92, r * 0.36, r * 0.44, r * 0.76, -r * 0.04, r * 0.7); g.bezierCurveTo(r * 0.3, r * 0.5, r * 0.44, r * 0.1, r * 0.92, -r * 0.18); g.fill();
      g.fillStyle = C.mustard; g.beginPath(); g.moveTo(r * 0.95, -r * 0.58); g.lineTo(r * 1.34, -r * 0.44); g.lineTo(r * 0.96, -r * 0.32); g.closePath(); g.fill(); g.stroke();
      // the chili it is eating
      g.save(); g.translate(r * 1.2, -r * 0.42); g.rotate(1.5 + Math.sin(t * 5) * 0.12); g.fillStyle = C.tomato; g.beginPath(); g.moveTo(0, -r * 0.1); g.bezierCurveTo(r * 0.3, -r * 0.16, r * 0.46, r * 0.02, r * 0.56, r * 0.2); g.bezierCurveTo(r * 0.3, r * 0.16, r * 0.12, r * 0.14, 0, r * 0.09); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = "#2F8F4E"; g.lineWidth = 12; g.beginPath(); g.moveTo(0, 0); g.lineTo(-r * 0.12, -r * 0.03); g.stroke(); g.restore();
      const f = Math.sin(t * 7) * 0.12; g.save(); g.translate(r * 0.1, -r * 0.1); g.rotate(f); g.fillStyle = "#2B7FB0"; g.beginPath(); g.moveTo(0, -r * 0.1); g.bezierCurveTo(-r * 0.1, r * 0.4, -r * 0.6, r * 0.44, -r * 0.88, r * 0.26); g.bezierCurveTo(-r * 0.6, r * 0.04, -r * 0.4, -r * 0.24, 0, -r * 0.1); g.closePath(); g.fill(); g.stroke(); g.restore();
      const b = (t % 2.6) < 0.12 ? 0.15 : 1; g.fillStyle = "#FFFFFF"; g.beginPath(); g.ellipse(r * 0.62, -r * 0.55, r * 0.13, r * 0.13 * b, 0, 0, TAU); g.fill(); g.stroke(); F.circle(g, r * 0.65, -r * 0.55, r * 0.06 * b, C.grape);
      for (const x of [-0.1, 0.22]) { g.beginPath(); g.moveTo(r * x, r * 0.76); g.lineTo(r * x + 4, r * 1.06); g.moveTo(r * x - 16, r * 1.1); g.lineTo(r * x + 4, r * 1.06); g.lineTo(r * x + 26, r * 1.1); g.stroke(); }
      g.restore();
    },
  };
});
