/* ch02-engineering prop "pendulum-clock": the works of a pendulum clock. A weight on a cord turns the gears, the anchor
   rocks with the pendulum and catches one tooth of the escape wheel at a time: every catch flashes, that is the tick.
   All parts share one swing, so the wheel only moves while the anchor lets it.
   Contract: film_catalog.PROP_API["ch02-engineering"]. */
F.prop("ch02-engineering", "pendulum-clock", (api) => {
  const { C, F, TAU, box, prism, disc, gearPoly, line3 } = api, SWING = 2, T = 12, STEEL = "#AEB6C4", BRASS = "#D9A441";
  const ang = (t) => Math.sin((t / SWING) * TAU) * 0.2;                          // the pendulum: one swing each way in SWING seconds
  const half = (t) => t / (SWING / 2), beat = (t) => { const p = half(t) + 0.5, k = Math.floor(p); return { k, f: p - k }; };
  const step = (t) => { const { k, f } = beat(t); return k + F.smooth(F.clamp((f - 0.02) / 0.16)); };       // the wheel jumps, then waits
  const flash = (t) => Math.max(0, 1 - Math.abs(beat(t).f - 0.2) * 7);
  const fill = (st, def) => (st.xray ? st.style : { fill: st.hl || st.fail ? st.base : def });
  const rot = (poly, cx, cy, a) => poly.map(([px, py]) => [cx + (px - cx) * Math.cos(a) - (py - cy) * Math.sin(a), cy + (px - cx) * Math.sin(a) + (py - cy) * Math.cos(a)]);
  const saw = (cx, cy, R, r, a0) => { const out = []; for (let k = 0; k < T; k++) { const a = a0 + (k / T) * TAU, b = a + (0.72 / T) * TAU; out.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R], [cx + Math.cos(b) * r, cy + Math.sin(b) * r]); } return out; };
  return { parts: [
    { name: "Escapement", kind: "gear", draw(g, x, y, t, st) {                  // the escape wheel and, over it, the anchor that catches it
      const f = flash(t), side = beat(t).k % 2 ? 1 : -1, wy = y + 46, cy = y - 132, a = ang(t) * 0.75;
      prism(g, saw(x, wy, 112, 82, (step(t) / T / 2) * TAU), -11, 11, fill(st, BRASS)); prism(g, disc(x, wy, 20), -32, 32, { fill: STEEL });
      prism(g, rot([[x - 124, cy + 118], [x - 126, cy + 44], [x - 34, cy - 20], [x + 34, cy - 20], [x + 126, cy + 44], [x + 124, cy + 118], [x + 88, cy + 96], [x + 94, cy + 56], [x + 24, cy + 14], [x - 24, cy + 14], [x - 94, cy + 56], [x - 88, cy + 96]], x, cy, a), -15, 15, st.xray ? st.style : { fill: C.safe });
      prism(g, disc(x, cy, 16), -34, 34, { fill: STEEL });
      if (f > 0) { const q = api.P(x + side * 104, cy + 106, -20); F.circle(g, q[0], q[1], 16 + (1 - f) * 52, null, F.rgba(C.fail, f), 8); F.circle(g, q[0], q[1], 11 * f, C.fail); }   // the tick
    } },
    { name: "Gears", kind: "gear", draw(g, x, y, t, st) {
      const s = step(t) / T / 2 * TAU;
      prism(g, gearPoly(x + 34, y + 6, 92, 26, -s * 0.5), -10, 10, fill(st, BRASS)); prism(g, disc(x + 34, y + 6, 16), -30, 30, { fill: STEEL });
      prism(g, gearPoly(x - 96, y - 34, 52, 14, s * 0.9 + 0.1), -10, 10, fill(st, C.motion)); prism(g, disc(x - 96, y - 34, 11), -26, 26, { fill: STEEL });
    } },
    { name: "Pendulum", kind: "rod", draw(g, x, y, t, st) {
      const a = -ang(t), top = y - 150, L = 262;
      prism(g, rot([[x - 5, top], [x + 5, top], [x + 5, top + L], [x - 5, top + L]], x, top, a), -5, 5, { fill: STEEL });
      const [bx, by] = rot([[x, top + L]], x, top, a)[0]; prism(g, disc(bx, by, 50, 30), -12, 12, fill(st, BRASS)); prism(g, disc(bx, by, 26, 24), -15, -12, { fill: "#F0C566" });
    } },
    { name: "Weight", kind: "tank", draw(g, x, y, t, st) {
      const d = (step(t) * 3) % 60;                                             // sinks one notch per tick
      prism(g, disc(x, y - 128, 36, 24), -20, 20, { fill: C.motion }); line3(g, [x + 34, y - 128, 0], [x + 34, y - 30 + d, 0], C.ink, 4);
      box(g, x + 4, y - 30 + d, -28, x + 64, y + 78 + d, 28, fill(st, C.load)); box(g, x + 22, y - 44 + d, -10, x + 46, y - 30 + d, 10, { fill: STEEL });
    } },
  ] };
});
