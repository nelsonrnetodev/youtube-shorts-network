/* ch02-engineering prop "escapement-mechanism": a typewriter escapement on its own — saw-toothed escape
   wheel (the ratchets), the rocking dogs on their lever, the pinion and rack, the mainspring drum that pulls the
   carriage, and the carriage itself. Every keystroke rocks the dogs, one tooth clicks past, the carriage steps
   one letter space. Contract: film_catalog.PROP_API["ch02-engineering"]. */
F.prop("ch02-engineering", "escapement-mechanism", (api) => {
  const { C, F, TAU, box, prism, disc, gearPoly, line3 } = api;
  const BEAT = 1.1, T = 14;
  const stroke = (t) => { const p = t / BEAT, k = Math.floor(p), f = p - k; return { k, f, hit: Math.sin(Math.PI * F.clamp(f / 0.5)) }; };
  const step = (t) => { const { k, f } = stroke(t); return k + F.smooth(F.clamp((f - 0.35) / 0.2)); };
  const rot = (poly, cx, cy, a) => poly.map(([px, py]) => [cx + (px - cx) * Math.cos(a) - (py - cy) * Math.sin(a), cy + (px - cx) * Math.sin(a) + (py - cy) * Math.cos(a)]);
  const fill = (st, def) => (st.xray ? st.style : { fill: st.hl || st.fail ? st.base : def });
  const saw = (cx, cy, R, r, a0) => { const out = [];
    for (let k = 0; k < T; k++) { const a = a0 + (k / T) * TAU, b = a0 + ((k + 0.92) / T) * TAU; out.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R], [cx + Math.cos(b) * r, cy + Math.sin(b) * r]); }
    return out; };
  return { parts: [
    { name: "Ratchets", kind: "gear", draw(g, x, y, t, st) {
      const a0 = (step(t) / T) * TAU, click = Math.max(0, 1 - Math.abs(stroke(t).f - 0.45) * 8);
      box(g, x - 200, y + 104, -40, x + 200, y + 122, 40, { fill: "#D3D7DE", lw: 1.6 });
      prism(g, saw(x - 60, y, 110, 84, a0), -18, 18, fill(st, C.motion));            // escape wheel
      prism(g, saw(x - 60, y, 110, 84, a0), 22, 34, { fill: "#C9D4E0", lw: 1.6 });   // second ratchet behind it
      prism(g, disc(x - 60, y, 24), -40, 40, { fill: "#9EA6B2" });
      prism(g, rot([[x + 40, y - 18], [x + 170, y - 40], [x + 170, y - 24], [x + 50, y - 4]], x + 170, y - 32, -click * 0.25), -10, 10, { fill: C.safe });   // spring pawl
      prism(g, disc(x + 170, y - 32, 10), -16, 16, { fill: "#9EA6B2" });
      if (click > 0) F.circle(g, ...api.P(x + 44, y - 10, -20).slice(0, 2), 10 + click * 26, null, F.rgba(C.load, click), 3);   // the click
    } },
    { name: "Levers", kind: "rod", draw(g, x, y, t, st) {
      const hit = stroke(t).hit, rock = (hit - 0.5) * 0.24;
      const bar = rot([[x - 190, y - 12], [x + 120, y - 12], [x + 120, y + 12], [x - 190, y + 12]], x + 120, y, rock);
      prism(g, bar, -14, 14, fill(st, "#BFC6D0"));                                    // the rocker that carries the dogs
      for (const [dx, up] of [[-150, 1], [-90, -1]]) prism(g, rot([[x + dx - 10, y + up * 12], [x + dx + 10, y + up * 12], [x + dx, y + up * 44]], x + 120, y, rock), -14, 14, { fill: C.safe });
      prism(g, disc(x + 120, y, 16), -22, 22, { fill: "#9EA6B2" });
      const ky = y - 110 + hit * 30;                                                  // the universal bar pushed by every typebar
      box(g, x - 200, ky - 8, -30, x + 40, ky + 8, 30, { fill: hit > 0.2 ? C.load : "#AEB6C4" });
      line3(g, [x - 20, ky + 8, 0], [x - 20, y - 12, 0], C.ink2, 4);
    } },
    { name: "Rack", kind: "rod", draw(g, x, y, t, st) {
      const s = step(t) % 9, dx = s * 22 - 90;
      prism(g, gearPoly(x - 90, y - 60, 46, 10, (step(t) / 10) * TAU), -16, 16, { fill: C.motion });   // pinion on the escape-wheel shaft
      prism(g, disc(x - 90, y - 60, 12), -24, 24, { fill: "#9EA6B2" });
      const teeth = []; for (let k = 0; k <= 17; k++) teeth.push([x - 200 + dx + k * 22, y + 2], [x - 189 + dx + k * 22, y - 14]);
      prism(g, [...teeth, [x + 174 + dx, y + 30], [x - 200 + dx, y + 30]], -14, 14, fill(st, "#BFC6D0"));
    } },
    { name: "Mainspring", kind: "coil", draw(g, x, y, t, st) {
      prism(g, disc(x - 80, y, 90, 36), -22, 22, fill(st, "#D9A441"));
      const pts = []; for (let k = 0; k <= 80; k++) { const a = k * 0.32 + step(t) * 0.12, r = 14 + k * 0.85; pts.push(api.P(x - 80 + Math.cos(a) * r, y + Math.sin(a) * r, -24).slice(0, 2)); }
      F.stroke(g, pts, C.ink2, 2.4);                                                  // the coiled spring under tension
      const dx = (step(t) % 9) * 22;
      line3(g, [x - 80, y - 90, 0], [x + 60 + dx, y - 90, 0], C.ink, 3);             // draw band to the carriage
      box(g, x + 50 + dx, y - 104, -14, x + 80 + dx, y - 76, 14, { fill: "#9EA6B2" });
    } },
    { name: "Carriage", kind: "wheel", draw(g, x, y, t, st) {
      const dz = -(step(t) % 9) * 22 + 90;
      box(g, x - 50, y + 64, -200, x + 50, y + 80, 200, { fill: "#C4CAD3" });
      box(g, x - 6, y - 140, dz - 130, x + 6, y - 30, dz + 130, { fill: "#FBF9F4", lw: 1.6 });
      for (let k = 0; k < Math.floor(step(t)) % 9; k++) box(g, x - 8, y - 92, dz + 110 - k * 22, x - 6, y - 80, dz + 98 - k * 22, { fill: C.ink, flat: true });
      prism(g, disc(x, y, 48, 30), dz - 150, dz + 150, fill(st, "#2F3338"));         // platen riding on the carriage
      for (const e of [-1, 1]) prism(g, disc(x, y, 60, 24), dz + e * 150 - 10, dz + e * 150 + 10, { fill: "#AEB6C4" });
      line3(g, [x + 60, y + 50, -180], [x + 60, y + 50, 180], C.motion, 3, [10, 10]); // the one-letter step, marked
    } },
  ] };
});
