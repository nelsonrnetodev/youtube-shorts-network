/* ch02-engineering prop "mechanical-pencil-lead": the thin graphite rods and what moves them — a spare-lead
   bundle, the lead tube, the clutch jaws gripping the working lead, and the tip sleeve the lead creeps out of,
   one step each time the jaws open and close. Contract: film_catalog.PROP_API["ch02-engineering"]. */
F.prop("ch02-engineering", "mechanical-pencil-lead", (api) => {
  const { C, F, TAU, prism, disc, line3 } = api;
  const CYC = 2.4;
  const phase = (t) => { const p = t / CYC, k = Math.floor(p), f = p - k, press = Math.sin(Math.PI * F.clamp(f / 0.6));
    return { open: F.clamp((press - 0.35) / 0.5), adv: (k % 5) + F.smooth(F.clamp((f - 0.15) / 0.3)) }; };
  const fill = (st, def) => (st.xray ? st.style : { fill: st.hl || st.fail ? st.base : def });
  const lead = (g, x, y, z0, z1, st) => prism(g, disc(x, y, 6, 12), z0, z1, fill(st, "#3B3E44"));
  return { parts: [
    { name: "Lead rods", kind: "rod", draw(g, x, y, t, st) {
      for (let k = 5; k >= 0; k--) { const a = (k / 6) * TAU, r = k ? 18 : 0;   // a bundle of spare leads
        lead(g, x + Math.cos(a) * r, y + Math.sin(a) * r, -190 + k * 6, 190 - k * 10, st);
        prism(g, disc(x + Math.cos(a) * r, y + Math.sin(a) * r, 6, 12), 190 - k * 10, 192 - k * 10, { fill: "#6B7079", lw: 1 }); }
    } },
    { name: "Lead tube", kind: "tank", draw(g, x, y, t, st) {
      const a = phase(t).adv * 14;
      lead(g, x, y, -60 + a, 200, st);
      prism(g, disc(x, y, 26, 26), -200, 200, { xray: true, fill: "#C8D3E6" });
      lead(g, x - 8, y + 6, -190, -40, st); lead(g, x + 9, y - 4, -170, -70, st);
    } },
    { name: "Clutch", kind: "valve", draw(g, x, y, t, st) {
      const { open, adv } = phase(t), a = adv * 14, r = open * 14;
      lead(g, x, y, -200 + a, 200, st);
      for (let k = 0; k < 3; k++) { const m = -Math.PI / 2 + (k / 3) * TAU, dx = Math.cos(m) * (10 + r), dy = Math.sin(m) * (10 + r);
        prism(g, disc(x + dx, y + dy, 12, 14), -110 + open * 30, 40 + open * 30, { fill: C.safe }); }
      prism(g, disc(x, y, 36, 28), 50, 90, { fill: "#D9A441" });
      if (open > 0.1) line3(g, [x + 50, y, -40], [x + 50, y, 40], C.motion, 4);
    } },
    { name: "Tip", kind: "block", draw(g, x, y, t, st) {
      const a = (phase(t).adv) * 14;
      for (let k = 4; k >= 0; k--) prism(g, disc(x, y, F.lerp(40, 12, k / 4), 24), -120 + k * 30, -90 + k * 30, { fill: "#AEB6C4", lw: 1.6 });
      lead(g, x, y, -200, 60 + a, st);                                          // the lead creeping out of the sleeve
      prism(g, disc(x, y, 12, 16), 30, 60, { fill: "#9EA6B2", lw: 1.4 });
      F.circle(g, ...api.P(x, y, 70 + a).slice(0, 2), 8, null, C.motion, 3);
    } },
  ] };
});
