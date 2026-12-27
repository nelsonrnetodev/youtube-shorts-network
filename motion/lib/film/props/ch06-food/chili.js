/* ch06-food prop "chili": a long red chili with a green cap. Cut open lengthwise it shows its three parts: red flesh, the
   white pith down the middle and the seeds that hang on it. `part=seeds` or `part=pith` lights that part up; the pith is
   the one that glows hot. Contract: film_catalog.PROP_API["ch06-food"], with the optional extra() and cut(). */
F.prop("ch06-food", "chili", (api) => {
  const { C, TAU } = api, E = F.ease;
  const mid = (u, r) => [(-1.12 + 2.3 * u) * r, (-0.42 + 0.95 * u * u - 0.1 * Math.sin(u * 3.1)) * r];          // the curved middle line, cap to tip
  const wide = (u) => 0.4 * Math.pow(Math.sin(Math.PI * Math.min(0.5, 0.2 + u * 1.6)), 0.8) * Math.pow(1 - Math.max(0, (u - 0.18) / 0.82), 0.75);
  const edge = (u, r, k) => { const [x, y] = mid(u, r), [a, b] = mid(u + 0.01, r), d = Math.hypot(a - x, b - y) || 1, w = wide(u) * r * k; return [x - (b - y) / d * w, y + (a - x) / d * w]; };
  const body = (c, r, k, u0 = 0, u1 = 1) => { const N = 36; for (let i = 0; i <= N; i++) { const p = edge(u0 + (u1 - u0) * i / N, r, -k); c[i ? "lineTo" : "moveTo"](p[0], p[1]); } for (let i = N; i >= 0; i--) { const p = edge(u0 + (u1 - u0) * i / N, r, k); c.lineTo(p[0], p[1]); } c.closePath(); };
  const cap = (g, r) => { const [x, y] = mid(0, r); g.save(); g.translate(x, y); g.rotate(0.12); g.fillStyle = "#3E9B57"; g.strokeStyle = C.grape; g.lineWidth = 6; g.lineJoin = "round"; g.beginPath(); g.moveTo(-r * 0.1, -r * 0.3); g.quadraticCurveTo(r * 0.3, -r * 0.34, r * 0.22, -r * 0.1); g.quadraticCurveTo(r * 0.3, r * 0.02, r * 0.2, r * 0.12); g.quadraticCurveTo(r * 0.24, r * 0.34, -r * 0.1, r * 0.3); g.quadraticCurveTo(-r * 0.24, r * 0.06, -r * 0.62, -r * 0.16); g.lineTo(-r * 0.56, -r * 0.3); g.quadraticCurveTo(-r * 0.24, -r * 0.14, -r * 0.1, -r * 0.3); g.closePath(); g.fill(); g.stroke(); g.restore(); };
  return {
    skin: "#E5352B", flesh: "#FF8C7A", path: (c, r) => body(c, r, 1), extra: (g, r) => cap(g, r),
    cut(g, r, t, hl, open) {
      const seeds = /seed/.test(hl), red = /flesh|skin|wall|red/.test(hl) && !/white|pith/.test(hl), pith = /pith|white|rib|inner/.test(hl), pulse = 0.5 + 0.5 * Math.sin(t * 6), k = E.out3(F.clamp(open));
      const fill = (kk, col, u0, u1) => { g.beginPath(); body(g, r, kk, u0, u1); g.fillStyle = col; g.fill(); };
      g.save(); g.lineJoin = "round"; g.save(); g.translate(10, 12); fill(1, F.rgba(C.grape, 0.35)); g.restore(); fill(1, "#E5352B"); g.beginPath(); body(g, r, 1); g.strokeStyle = C.grape; g.lineWidth = 7; g.stroke();
      if (k > 0) {
        fill(0.8 * k, "#FFB3A2", 0.05, 0.94); fill(0.8 * k, F.rgba("#FF6B57", red ? 0.75 + 0.2 * pulse : 0.35), 0.05, 0.94); if (red) { g.beginPath(); body(g, r, 0.9 * k); g.strokeStyle = "#FFE45C"; g.lineWidth = 9 + 4 * pulse; g.stroke(); }
        if (pith) for (let q = 3; q > 0; q--) fill((0.34 + q * 0.13 * (0.7 + 0.3 * pulse)) * k, F.rgba("#FFE45C", 0.26), 0.03, 0.86);      // the heat around it
        fill(0.34 * k, seeds || red ? F.rgba("#FFFFFF", 0.5) : "#FFFFFF", 0.04, 0.84); g.beginPath(); body(g, r, 0.34 * k, 0.04, 0.84); g.strokeStyle = pith ? C.tomato : F.rgba(C.grape, 0.7); g.lineWidth = pith ? 7 : 4; g.stroke();
        for (let i = 0; i < 15; i++) { const u = 0.1 + i * 0.047, sd = i % 2 ? 1 : -1, [x, y] = edge(u, r, sd * 0.52 * k), z = r * 0.066 * (seeds ? 1.25 + 0.2 * Math.sin(t * 7 + i) : 1) * k; g.save(); g.translate(x, y); g.rotate(i); g.beginPath(); g.ellipse(0, 0, z * 1.15, z * 0.85, 0, 0, TAU); g.fillStyle = seeds ? "#FFD93B" : F.rgba("#F6DFA0", pith ? 0.55 : 1); g.fill(); g.strokeStyle = F.rgba(C.grape, pith ? 0.45 : 1); g.lineWidth = 3.5; g.stroke(); g.restore(); }
        if (pith) for (let i = 0; i < 9; i++) { const u = 0.1 + i * 0.085, [x, y] = edge(u, r, -1.02), h = 26 + 22 * Math.sin(t * 5 + i * 1.3); F.stroke(g, [[x, y - 16], [x + 9, y - 16 - h * 0.5], [x - 5, y - 16 - h]], C.tomato, 7, 1, { smooth: true, cap: "round" }); }
      }
      cap(g, r); g.restore();
    },
  };
});
