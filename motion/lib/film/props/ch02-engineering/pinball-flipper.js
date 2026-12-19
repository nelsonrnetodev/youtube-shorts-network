/* ch02-engineering prop "pinball-flipper": the flipper assembly cut open. Two tapered batons on their pivots, the
   torsion spring coiled tight around the hinge shaft, and the solenoid plunger that yanks the crank. The button
   fires: plunger in, batons swing up, the spring winds (amber = load); released, the spring snaps them back down.
   Contract: film_catalog.PROP_API["ch02-engineering"]. */
F.prop("ch02-engineering", "pinball-flipper", (api) => {
  const { C, F, E, TAU, P, box, prism, disc, line3 } = api;
  // one flip every 2.4 s: fast up, hold while the button is held, faster snap back, a little rebound
  const flip = (t) => {
    const ph = ((t / 2.4) % 1 + 1) % 1;
    if (ph < 0.07) return E.out3(ph / 0.07);
    if (ph < 0.45) return 1;
    if (ph < 0.5) return 1 - E.in2((ph - 0.45) / 0.05);
    return Math.max(0, Math.sin((ph - 0.5) / 0.12 * Math.PI) * 0.12 * (1 - F.seg(ph, 0.5, 0.62)));
  };
  const held = (t) => ((t / 2.4) % 1 + 1) % 1 < 0.45;
  /** tapered baton outline: round hub of radius a at (px, py), round tip of radius b at length L, heading ang */
  const baton = (px, py, ang, L, a, b) => {
    const pts = [], c = Math.cos(ang), s = Math.sin(ang);
    for (let k = 0; k <= 14; k++) { const q = ang + Math.PI / 2 + (k / 14) * Math.PI; pts.push([px + Math.cos(q) * a, py + Math.sin(q) * a]); }
    for (let k = 0; k <= 10; k++) { const q = ang - Math.PI / 2 + (k / 10) * Math.PI; pts.push([px + c * L + Math.cos(q) * b, py + s * L + Math.sin(q) * b]); }
    return pts;
  };
  /** a helix of wire, drawn back half first so it reads as a coil around its axis */
  const coil = (g, pts, col, lw) => {
    const segs = [];
    for (let k = 1; k < pts.length; k++) segs.push([pts[k - 1], pts[k], (P(...pts[k - 1])[2] + P(...pts[k])[2]) / 2]);
    segs.sort((u, v) => v[2] - u[2]);
    const mid = segs.length ? (segs[0][2] + segs[segs.length - 1][2]) / 2 : 0;
    for (const [a, b, d] of segs) line3(g, a, b, d > mid ? F.shade(col, -0.35) : col, d > mid ? lw * 0.8 : lw);
  };
  return { parts: [
    { name: "Baton", kind: "block", draw(g, x, y, t, st) {
      const up = flip(t);
      for (const sx of [-1, 1]) {   // left and right flipper, tips toward the drain gap
        const px = x + sx * 150, py = y - 20, ang = sx < 0 ? F.lerp(0.45, -0.32, up) : Math.PI - F.lerp(0.45, -0.32, up);
        prism(g, baton(px, py, ang, 128, 34, 15), -12, 12, st.xray ? st.style : { fill: C.motion });              // the rubber ring
        prism(g, baton(px, py, ang, 122, 28, 10), -18, 18, st.xray ? st.style : { fill: st.hl ? st.base : C.face });
        prism(g, disc(px, py, 12, 18), 18, 30, { fill: "#9EA6B2" });                                              // pivot shaft
      }
      F.circle(g, ...P(x, y - 120 - up * 40, 0).slice(0, 2), 22, "#C9CED6", C.ink, 2.4);                          // the ball it saves
    } },
    { name: "Spring", kind: "coil", draw(g, x, y, t, st) {
      const up = flip(t), wind = up * 1.1, col = st.xray ? C.faint : C.load;
      prism(g, disc(x, y, 20, 20), -70, 70, { fill: "#9EA6B2" });                                                 // hinge shaft
      box(g, x - 200, y + 70, -30, x - 150, y + 120, 30, { fill: "#C4CAD3" });                                     // fixed post
      const R = 62, turns = 6.5, pts = [];
      for (let k = 0; k <= 130; k++) { const u = k / 130, a = -2.2 + u * turns * TAU + u * wind; pts.push([x + Math.cos(a) * R, y + Math.sin(a) * R, F.lerp(-52, 52, u)]); }
      const s0 = pts[0], s1 = pts[pts.length - 1], ca = -0.5 - wind * 0.9;                                        // the crank turns with the baton
      coil(g, [s0, [x - 175, y + 80, -52]], col, 7);                                                              // fixed leg on the post
      coil(g, pts, col, 7);
      const tip = [x + Math.cos(ca) * 190, y + Math.sin(ca) * 190, 58];
      coil(g, [s1, [x + Math.cos(ca) * 120, y + Math.sin(ca) * 120, 56]], col, 7);                               // moving leg rides the crank
      const arm = [[x, y - 16], [x + 200, y - 10], [x + 200, y + 10], [x, y + 16]].map(([px, py]) => {
        const dx = px - x, dy = py - y; return [x + dx * Math.cos(ca) - dy * Math.sin(ca), y + dx * Math.sin(ca) + dy * Math.cos(ca)]; });
      prism(g, arm, 58, 70, st.xray ? st.style : { fill: st.hl ? st.base : "#BFC6D0" });
      prism(g, disc(tip[0], tip[1], 12, 14), 70, 78, { fill: "#9EA6B2" });
      if (up > 0.6) { const [cx, cy] = P(x, y, 0); F.circle(g, cx, cy, 96 + up * 10, null, F.rgba(C.load, 0.35 * up), 6); }   // stored tension
    } },
    { name: "Plunger mechanism", kind: "rod", draw(g, x, y, t, st) {
      const up = flip(t), on = held(t), pull = up * 70;
      box(g, x - 10, y - 56, -56, x + 170, y + 56, 56, st.xray ? st.style : { fill: st.hl ? st.base : "#C98A3E" });  // solenoid winding
      for (let k = 0; k < 15; k++) line3(g, [x - 4 + k * 12, y - 56, 57], [x - 4 + k * 12, y + 56, 57], "rgba(90,50,20,0.45)", 2);
      for (const ex of [-30, 170]) box(g, x + ex, y - 78, -78, x + ex + 20, y + 78, 78, { fill: "#B9BFC8" });   // steel frame ends
      if (on) line3(g, [x - 10, y - 60, 58], [x + 170, y - 60, 58], C.motion, 6);                                // energised
      box(g, x - 200 + pull, y - 18, -18, x + 20 + pull, y + 18, 18, { fill: "#C9CED6" });                        // plunger
      box(g, x - 214 + pull, y - 30, -24, x - 196 + pull, y + 30, 24, { fill: "#9EA6B2" });                       // clevis to the crank
      line3(g, [x - 205 + pull, y - 30, 0], [x - 205 + pull * 0.6, y - 150, 0], C.ink2, 4);                      // link up to the crank arm
    } },
  ] };
});
