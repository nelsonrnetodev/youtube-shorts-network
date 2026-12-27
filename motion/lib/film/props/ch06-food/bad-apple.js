/* ch06-food prop "bad-apple": one apple with a brown soft patch, printed in riso ink. Drawn small (a bowl
   full of them) it is a sound apple; drawn large it is the bad one.
   Contract: film_catalog.PROP_API["ch06-food"], with the optional extra(). */
F.prop("ch06-food", "bad-apple", (api) => {
  const { C, TAU } = api, BROWN = "#8A5230", DARK = "#5E3320";
  const apple = (c, r) => {
    c.moveTo(0, -r * 0.74);
    c.bezierCurveTo(r * 0.3, -r * 1.04, r * 1.04, -r * 0.98, r * 1.02, -r * 0.16);
    c.bezierCurveTo(r * 1.0, r * 0.56, r * 0.58, r * 1.04, r * 0.24, r * 0.98);
    c.quadraticCurveTo(0, r * 0.88, -r * 0.24, r * 0.98);
    c.bezierCurveTo(-r * 0.58, r * 1.04, -r * 1.0, r * 0.56, -r * 1.02, -r * 0.16);
    c.bezierCurveTo(-r * 1.04, -r * 0.98, -r * 0.3, -r * 1.04, 0, -r * 0.74);
    c.closePath();
  };
  const blob = (g, x, y, r, seed, col, t) => {
    const p = []; for (let k = 0; k < 11; k++) { const a = k / 11 * TAU, q = r * (0.82 + 0.3 * F.noise(k * 1.3, seed) + 0.015 * Math.sin(t * 2 + k)); p.push([x + Math.cos(a) * q * 1.08, y + Math.sin(a) * q]); }
    g.beginPath(); F.spline(g, p, true, 0.5); g.fillStyle = col; g.fill();
  };
  return {
    skin: C.tomato, flesh: "#FFE9C9", path: apple,
    extra(g, r, t) {
      const bad = r > 150, lw = Math.max(3, r * 0.027);
      g.save(); g.lineCap = g.lineJoin = "round"; g.strokeStyle = C.grape;
      if (bad) {
        g.save(); g.beginPath(); apple(g, r * 0.985); g.clip();
        blob(g, r * 0.42, r * 0.2, r * 0.5, 5, "#B56B3A", t);
        blob(g, r * 0.44, r * 0.22, r * 0.38, 9, BROWN, t);
        blob(g, r * 0.47, r * 0.24, r * 0.2, 3, DARK, t);
        for (let k = 0; k < 14; k++) { const a = k * 2.4, d = r * (0.1 + 0.021 * k); F.circle(g, r * 0.44 + Math.cos(a) * d, r * 0.22 + Math.sin(a) * d, r * (0.014 + 0.007 * (k % 3)), k % 2 ? "#E9C79A" : "#D9A066"); }
        for (const [x, y, q] of [[-0.3, 0.5, 0.06], [-0.1, 0.72, 0.045], [-0.52, 0.22, 0.04]]) F.circle(g, r * x, r * y, r * q, BROWN);
        g.restore();
        g.lineWidth = lw; g.beginPath(); apple(g, r); g.stroke();
      }
      g.lineWidth = lw * 2.2; g.strokeStyle = "#6B4023"; g.beginPath(); g.moveTo(0, -r * 0.72); g.quadraticCurveTo(r * 0.02, -r * 0.98, r * 0.12, -r * 1.12); g.stroke();
      g.save(); g.translate(r * 0.07, -r * 0.9); g.rotate(bad ? 0.5 + Math.sin(t * 1.6) * 0.05 : -0.2);
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * 0.26, -r * 0.3, r * 0.56, -r * 0.06); g.quadraticCurveTo(r * 0.28, r * 0.14, 0, 0); g.closePath();
      g.fillStyle = bad ? "#A9924A" : "#4FB06D"; g.fill(); g.strokeStyle = C.grape; g.lineWidth = lw * 0.8; g.stroke(); g.restore();
      g.restore();
    },
  };
});
