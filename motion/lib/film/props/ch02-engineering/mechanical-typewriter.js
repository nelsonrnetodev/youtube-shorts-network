/* ch02-engineering prop "mechanical-typewriter": a classic manual typewriter taken apart along its drive line —
   escapement ratchet, the boxy shell, stepped QWERTY key rows, the semicircle typebar basket and the carriage
   with its platen. One key at a time goes down, its typebar swings to the strike point, the ratchet clicks one
   tooth and the carriage steps one letter. Escapement comes first so "ratchet clicks" lands on it.
   Contract: film_catalog.PROP_API["ch02-engineering"]. */
F.prop("ch02-engineering", "mechanical-typewriter", (api) => {
  const { C, F, TAU, box, prism, disc, line3 } = api;
  const BEAT = 1.1;                                                         // one keystroke every 1.1 s
  const stroke = (t) => { const p = t / BEAT, k = Math.floor(p), f = p - k; return { k, f, hit: Math.sin(Math.PI * F.clamp(f / 0.5)) }; };
  const step = (t) => { const { k, f } = stroke(t); return k + F.smooth(F.clamp((f - 0.35) / 0.2)); };   // ratchet / carriage advance
  const rot = (poly, cx, cy, a) => poly.map(([px, py]) => [cx + (px - cx) * Math.cos(a) - (py - cy) * Math.sin(a), cy + (px - cx) * Math.sin(a) + (py - cy) * Math.cos(a)]);
  const fill = (st, def) => (st.xray ? st.style : { fill: st.hl || st.fail ? st.base : def });
  return { parts: [
    { name: "Escapement", kind: "gear", draw(g, x, y, t, st) {
      const T = 14, a0 = (step(t) / T) * TAU, saw = [];                    // saw-toothed escape wheel, one tooth per letter
      for (let k = 0; k < T; k++) { const a = a0 + (k / T) * TAU, b = a0 + ((k + 0.92) / T) * TAU;
        saw.push([x - 40 + Math.cos(a) * 96, y + 10 + Math.sin(a) * 96], [x - 40 + Math.cos(b) * 74, y + 10 + Math.sin(b) * 74]); }
      box(g, x - 200, y + 100, -40, x + 200, y + 120, 40, { fill: "#D3D7DE", lw: 1.6 });           // bridge plate
      prism(g, saw, -16, 16, fill(st, C.motion));
      prism(g, disc(x - 40, y + 10, 22), -28, 28, { fill: "#9EA6B2" });
      const rock = (stroke(t).hit - 0.5) * 0.22;                           // the rocking dog lets one tooth past
      prism(g, rot([[x - 20, y - 112], [x + 170, y - 112], [x + 170, y - 92], [x - 20, y - 92]], x + 90, y - 102, rock), -12, 12, { fill: "#AEB6C4" });
      prism(g, rot([[x - 6, y - 96], [x + 10, y - 96], [x + 2, y - 70]], x + 90, y - 102, rock), -12, 12, { fill: C.safe });
      prism(g, rot([[x + 40, y - 96], [x + 56, y - 96], [x + 48, y - 74]], x + 90, y - 102, rock), -12, 12, { fill: C.safe });
      prism(g, disc(x + 90, y - 102, 12), -18, 18, { fill: "#9EA6B2" });
      line3(g, [x + 170, y - 102, 0], [x + 190, y + 100, 0], C.ink2, 4);  // link to the universal bar
    } },
    { name: "Shell", kind: "tank", draw(g, x, y, t, st) {
      const prof = [[x - 200, y + 110], [x + 200, y + 110], [x + 200, y - 60], [x + 130, y - 120], [x - 40, y - 120], [x - 200, y - 10]];
      prism(g, prof, -120, 120, fill(st, "#3E434B"));                       // the boxy body seen from the side, extruded
      if (!st.xray) {
        box(g, x - 150, y - 46, -124, x + 60, y - 30, -120, { fill: "#C9CED6", lw: 1.4 });            // chrome trim
        prism(g, disc(x + 150, y + 30, 20), -126, -120, { fill: "#AEB6C4" });                        // margin knob
        box(g, x - 180, y + 110, -110, x - 140, y + 126, -70, { fill: C.ink, flat: true }); box(g, x + 140, y + 110, -110, x + 180, y + 126, -70, { fill: C.ink, flat: true });
      }
    } },
    { name: "Keys", kind: "panel", draw(g, x, y, t, st) {
      const { k: n, hit } = stroke(t), active = (n * 7) % 30;
      box(g, x - 200, y + 70, -110, x + 200, y + 90, 110, { fill: "#4A4F57", lw: 1.6 });           // key-lever bed
      for (let r = 3; r >= 0; r--) for (let c = 0; c < 10 - (r === 3 ? 3 : 0); c++) {
        const id = r * 10 + c, px = x - 170 + c * 37 + r * 9, pz = -80 + (3 - r) * 50, down = id === active ? hit * 14 : 0, py = y + 10 - (3 - r) * 18 + down;
        line3(g, [px, py, pz], [px, y + 70, pz], C.ink2, 2.5);              // the key stem
        prism(g, disc(px, py, 14, 16), pz - 6, pz + 6, { fill: id === active && hit > 0.1 ? C.load : st.xray ? "#F7F4EC" : st.hl ? st.base : "#F2EEE4", lw: 1.8 });
        F.circle(g, ...api.P(px, py, pz - 7).slice(0, 2), 9, null, C.ink2, 1.4);                // chrome key ring
      }
      if (!st.xray) box(g, x - 120, y + 52, -110, x + 120, y + 64, -96, { fill: "#C9CED6", lw: 1.4 });  // space bar
    } },
    { name: "Typebars", kind: "rod", draw(g, x, y, t, st) {
      const { k: n, hit } = stroke(t), N = 15, active = (n * 4) % N, strike = [x, y - 110, -60];
      for (let k = 0; k < N; k++) { const a = Math.PI * (0.08 + (k / (N - 1)) * 0.84);
        box(g, x + Math.cos(a) * 180 - 7, y + 64, Math.sin(a) * 110 - 7, x + Math.cos(a) * 180 + 7, y + 80, Math.sin(a) * 110 + 7, { fill: "#AEB6C4", lw: 1.2 }); }
      for (let k = 0; k < N; k++) {                                         // the basket: bars lie fanned on the segment
        const a = Math.PI * (0.08 + (k / (N - 1)) * 0.84), pv = [x + Math.cos(a) * 180, y + 64, Math.sin(a) * 110];
        const rest = [F.lerp(pv[0], x, 0.62), y + 40, F.lerp(pv[2], -60, 0.62)], sw = k === active ? hit : 0;
        const tip = [F.lerp(rest[0], strike[0], sw), F.lerp(rest[1], strike[1], sw), F.lerp(rest[2], strike[2], sw)];
        line3(g, pv, tip, k === active && sw > 0.05 ? C.motion : st.hl ? st.base : C.ink2, k === active ? 8 : 6);
        box(g, tip[0] - 11, tip[1] - 11, tip[2] - 7, tip[0] + 11, tip[1] + 11, tip[2] + 7, { fill: k === active && sw > 0.05 ? C.load : "#C9CED6", lw: 1.4 });   // the slug
      }
      box(g, x - 34, y - 126, -66, x + 34, y - 112, -54, { fill: "#9EA6B2", lw: 1.4 });               // type guide at the strike point
    } },
    { name: "Carriage", kind: "wheel", draw(g, x, y, t, st) {
      const L = 9, s = step(t) % L, dz = -s * 20 + 80;                     // steps one letter, then returns
      box(g, x - 50, y + 70, -200, x + 50, y + 84, 200, { fill: "#C4CAD3" });                         // carriage rail
      for (let k = -9; k <= 9; k++) box(g, x + 40, y + 60, k * 20 + dz - 4, x + 52, y + 70, k * 20 + dz + 4, { fill: "#9EA6B2", lw: 1 });  // rack
      box(g, x - 6, y - 150, dz - 140, x + 6, y - 30, dz + 140, { fill: "#FBF9F4", lw: 1.6 });       // the sheet of paper
      for (let k = 0; k < Math.floor(step(t)) % L; k++) box(g, x - 8, y - 92, dz + 120 - k * 20, x - 6, y - 80, dz + 108 - k * 20, { fill: C.ink, flat: true }); // typed letters
      prism(g, disc(x, y, 50, 30), dz - 150, dz + 150, fill(st, "#2F3338"));                          // the platen
      for (const e of [-1, 1]) prism(g, disc(x, y, 62, 24), dz + e * 150 - 10, dz + e * 150 + 10, { fill: "#AEB6C4" });
      prism(g, disc(x, y, 14), dz - 180, dz + 180, { fill: "#9EA6B2" });
      box(g, x - 120, y - 70, dz + 140, x - 50, y - 58, dz + 150, { fill: "#C9CED6" });              // return lever
    } },
  ] };
});
