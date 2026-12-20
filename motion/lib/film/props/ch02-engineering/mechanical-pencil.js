/* ch02-engineering prop "mechanical-pencil": a mechanical pencil laid along the depth axis and taken apart
   down its drive line — push button with clip, the barrel (solid grip, clear lower barrel, cone tip), the lead
   tube with its leads, and the clutch: three jaws in a ring that open as the button goes down, push the lead one
   step forward, and close on it again. Order is Button, Shell, Lead, Clutch so a 3-step shot lands on
   button -> lead -> clutch. Contract: film_catalog.PROP_API["ch02-engineering"]. */
F.prop("ch02-engineering", "mechanical-pencil", (api) => {
  const { C, F, TAU, box, prism, disc, line3 } = api;
  const CYC = 2.4;
  const phase = (t) => { const p = t / CYC, k = Math.floor(p), f = p - k, press = Math.sin(Math.PI * F.clamp(f / 0.6));
    return { k, f, press, open: F.clamp((press - 0.35) / 0.5), adv: (k % 5) + F.smooth(F.clamp((f - 0.15) / 0.3)) }; };
  const fill = (st, def) => (st.xray ? st.style : { fill: st.hl || st.fail ? st.base : def });
  const wedge = (cx, cy, r0, r1, a0, a1) => { const out = []; for (let k = 0; k <= 6; k++) { const a = F.lerp(a0, a1, k / 6); out.push([cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]); }
    for (let k = 6; k >= 0; k--) { const a = F.lerp(a0, a1, k / 6); out.push([cx + Math.cos(a) * r0, cy + Math.sin(a) * r0]); } return out; };
  return { parts: [
    { name: "Button", kind: "valve", draw(g, x, y, t, st) {
      const d = phase(t).press * 26;
      prism(g, disc(x, y, 34, 28), 60 - d, 140 - d, fill(st, "#C9CED6"));                           // the push cap (far end)
      prism(g, disc(x, y, 26, 24), -40, 60 - d, { fill: "#F2EEE4", lw: 1.8 });                       // eraser under the cap
      prism(g, disc(x, y, 44, 30), -200, -30, { fill: "#2F4A7A" });                                  // top of the barrel
      box(g, x + 30, y - 52, -170, x + 44, y - 40, 40, { fill: "#C9CED6" });                         // pocket clip
      box(g, x + 30, y - 52, 30, x + 44, y - 28, 44, { fill: "#C9CED6" });
      if (d > 4) line3(g, [x, y - 60, 200], [x, y - 60, 160 - d], C.motion, 5);                      // the push
    } },
    { name: "Shell", kind: "block", draw(g, x, y, t, st) {
      prism(g, disc(x, y, 46, 30), 40, 200, fill(st, "#2F4A7A"));                                   // solid upper barrel
      prism(g, disc(x, y, 7, 12), -190, 40, { fill: "#C9CED6", lw: 1.4 });                          // the lead tube seen through the clear barrel
      line3(g, [x, y, -220], [x, y, 40], C.ink, 3);
      prism(g, disc(x, y, 44, 30), -150, 40, { xray: true, fill: "#C8D3E6" });                     // clear lower barrel
      if (!st.xray) for (let z = 160; z >= 60; z -= 24) prism(g, disc(x, y, 49, 30), z, z + 8, { fill: "#24395F", lw: 1.4 });   // grip rings
      for (let k = 0; k < 5; k++) prism(g, disc(x, y, F.lerp(44, 12, k / 4), 24), -159 - k * 9, -150 - k * 9, { fill: "#AEB6C4", lw: 1.6 });   // cone tip
      prism(g, disc(x, y, 6, 12), -224, -195, { fill: "#9EA6B2", lw: 1.4 });                        // lead sleeve
    } },
    { name: "Lead", kind: "rod", draw(g, x, y, t, st) {
      const a = phase(t).adv * 14;
      for (const [dx, dy, dz] of [[-12, -6, 60], [10, -10, 110], [0, 12, 30]])
        prism(g, disc(x + dx, y + dy, 5, 10), -60 + dz, 190, { fill: "#3B3E44", lw: 1.2 });            // spare leads
      prism(g, disc(x, y, 6, 12), -200 - a, 40 - a, fill(st, "#3B3E44"));                           // the working lead, advancing
      prism(g, disc(x, y, 30, 26), -140, 200, { xray: true, fill: "#C8D3E6" });                    // the lead reservoir tube
      line3(g, [x + 44, y + 40, -120], [x + 44, y + 40, -200], C.motion, 3, [8, 8]);
    } },
    { name: "Clutch mechanism", kind: "valve", draw(g, x, y, t, st) {
      const { open, adv } = phase(t), r = open * 16, a = adv * 14, slide = open * 44;
      prism(g, disc(x, y, 6, 12), -220 - a, 200 - a, { fill: "#3B3E44", lw: 1.4 });               // the lead through the jaws
      const pts = []; for (let k = 40; k >= 0; k--) { const q = (k / 40) * 10 * TAU; pts.push(api.P(x + Math.cos(q) * 30, y + Math.sin(q) * 30, 200 - k * (2.2 - open * 0.8)).slice(0, 2)); }
      F.stroke(g, pts, C.ink2, 2.2);                                                                 // return spring
      prism(g, disc(x, y, 20, 20), 60 - slide, 200, { fill: "#BFC6D0", lw: 1.6 });                // the chuck tube from the button
      for (let k = 0; k < 3; k++) { const m = -Math.PI / 2 + (k / 3) * TAU, dx = Math.cos(m) * r, dy = Math.sin(m) * r;
        prism(g, wedge(x + dx, y + dy, 8, 30, m - 0.95, m + 0.95), -100 - slide, 60 - slide, { fill: st.hl || st.fail ? st.base : C.safe }); }   // three jaws
      prism(g, disc(x, y, 40, 30), -110, -70, fill(st, "#D9A441"));                                // clutch ring that squeezes them shut
    } },
  ] };
});
