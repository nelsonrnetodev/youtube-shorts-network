/* ch05-history prop "oil-lamp": a 1930s hurricane camp lantern (fuel tank, side tubes, glass globe,
   vented cap, wire bail) with a flickering flame. Outlines etch first, hatching floods in, then it lights. */
F.prop("ch05-history", "oil-lamp", (g, p, t, api) => {
  const { C, ink, hatch, cross, solid } = api, e1 = F.seg(p, 0, 0.55), e2 = F.seg(p, 0.35, 1), lit = F.seg(p, 0.6, 0.9);
  const fl = 0.75 + 0.25 * F.noise(t * 3.1, 0, 7) + 0.08 * Math.sin(t * 11), sway = (F.noise(t * 1.7, 2, 9) - 0.5) * 10;
  // warm glow behind the glass, breathing with the flame
  if (lit > 0) {
    const r = 330 * (0.9 + 0.1 * fl), gr = g.createRadialGradient(0, 40, 0, 0, 40, r);
    gr.addColorStop(0, F.rgba(C.brass, 0.42 * lit * fl)); gr.addColorStop(0.45, F.rgba(C.brass, 0.14 * lit * fl)); gr.addColorStop(1, F.rgba(C.brass, 0));
    g.fillStyle = gr; g.fillRect(-380, -300, 760, 700);
  }
  // ground line and cast shadow
  ink(g, [[-330, 300], [330, 300]], e1, 2.5);
  hatch(g, (c) => c.ellipse(40, 302, 230, 22, 0, 0, Math.PI * 2), e2, { gap: 6, ang: 0.1, a: 0.5 });
  // fuel tank (wide, rounded shoulders), cross-hatched on its shadow side
  const tank = [[-135, 298], [-155, 255], [-150, 215], [-120, 190], [120, 190], [150, 215], [155, 255], [135, 298]];
  solid(g, (c) => F.poly(c, tank), e1);
  ink(g, [...tank, tank[0]], e1, 4, C.ink, 2);
  cross(g, (c) => { c.moveTo(20, 298); c.lineTo(20, 190); c.lineTo(120, 190); c.lineTo(150, 215); c.lineTo(155, 255); c.lineTo(135, 298); c.closePath(); }, e2, { gap: 8 });
  hatch(g, (c) => F.poly(c, tank), e2 * 0.6, { gap: 13, ang: 1.57, a: 0.35 });
  ink(g, [[-150, 240], [150, 240]], F.seg(e1, 0.3, 1), 1.8);
  ink(g, [[150, 228], [178, 222], [178, 210]], F.seg(e1, 0.5, 1), 2.5);   // filler cap
  // burner collar with the wick knob
  const col = [[-80, 190], [-70, 160], [70, 160], [80, 190]];
  solid(g, (c) => F.poly(c, col), e1); ink(g, col, e1, 3);
  hatch(g, (c) => F.poly(c, col), e2, { gap: 6, ang: 1.57 });
  ink(g, [[80, 175], [120, 175]], F.seg(e1, 0.4, 1), 3); F.circle(g, 128, 175, 10 * e1, null, C.ink, 2.5);
  // glass globe: bulging outline, a highlight left unhatched, a faint shade on the right
  const globe = []; for (let k = 0; k <= 40; k++) { const u = k / 40, y = 160 - u * 300, w = 62 + 58 * Math.sin(u * Math.PI); globe.push([w, y]); }
  const gl = globe.map(([x, y]) => [-x, y]), gpath = (c) => { F.poly(c, [...globe, ...gl.slice().reverse()]); };
  ink(g, globe, e1, 3, C.ink, 4); ink(g, gl, e1, 3, C.ink, 5);
  hatch(g, (c) => { gpath(c); }, e2 * 0.5, { gap: 14, ang: -1.3, a: 0.28, lw: 1.2 });
  hatch(g, (c) => { F.poly(c, [...globe.map(([x, y]) => [x, y]), ...globe.map(([x, y]) => [x * 0.55, y]).reverse()]); }, e2, { gap: 7, ang: -1.2, a: 0.6 });
  ink(g, F.arcPts(-55, 10, 70, Math.PI * 0.75, Math.PI * 1.2, 16), F.seg(e1, 0.6, 1), 1.6);   // glint on the glass
  // flame: a teardrop inside the globe, swaying and flickering, wick under it
  ink(g, [[-10, 160], [-10, 140], [10, 140], [10, 160]], F.seg(e1, 0.5, 1), 2);
  if (lit > 0) {
    const h = 95 * fl * lit, top = 135 - h;
    g.save(); g.globalAlpha *= lit;
    const fp = (s) => (c) => { c.moveTo(0, 138); c.bezierCurveTo(-30 * s, 120, -22 * s, 80, sway, top); c.bezierCurveTo(22 * s, 80, 30 * s, 120, 0, 138); c.closePath(); };
    g.beginPath(); fp(1)(g); g.fillStyle = F.rgba(C.brass, 0.75); g.fill();
    g.beginPath(); fp(0.5)(g); g.fillStyle = F.rgba("#F6E7B0", 0.9); g.fill();
    ink(g, [[0, 138], [-26, 115], [-18, 85], [sway, top], [18, 85], [26, 115], [0, 138]], 1, 2.2, C.ink, 6);
    // engraved rays of light through the glass
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + 0.3, r0 = 150, r1 = 180 + 30 * fl; ink(g, [[Math.cos(a) * r0, 60 + Math.sin(a) * r0 * 0.9], [Math.cos(a) * r1, 60 + Math.sin(a) * r1 * 0.9]], lit, 1.4, F.rgba(C.ink, 0.55), k); }
    g.restore();
  }
  // wire guards across the globe
  for (const y of [70, -40]) { const w = 62 + 58 * Math.sin((160 - y) / 300 * Math.PI) + 8; ink(g, [[-w, y], [w, y]], F.seg(e1, 0.5, 1), 2); }
  // side tubes (hurricane frame) from tank shoulders up to the cap
  for (const s of [-1, 1]) ink(g, [[s * 150, 215], [s * 168, 170], [s * 172, -100], [s * 150, -165], [s * 85, -185]], e1, 4.5, C.ink, 7 + s);
  // top cap with vents and a chimney
  const cap = [[-95, -140], [-60, -195], [60, -195], [95, -140]];
  solid(g, (c) => F.poly(c, cap), e1); ink(g, [...cap, cap[0]], e1, 3.5);
  cross(g, (c) => F.poly(c, cap), e2, { gap: 7 });
  const chim = [[-32, -195], [-32, -232], [32, -232], [32, -195]];
  solid(g, (c) => F.poly(c, chim), e1); ink(g, chim, F.seg(e1, 0.3, 1), 3);
  hatch(g, (c) => F.poly(c, chim), e2, { gap: 6, ang: 1.57 });
  ink(g, [[-48, -232], [48, -232], [32, -252], [-32, -252], [-48, -232]], F.seg(e1, 0.4, 1), 3);
  // wire bail handle, swinging a touch
  const b = Math.sin(t * 0.9) * 0.04;
  g.save(); g.rotate(b);
  const bail = []; for (let k = 0; k <= 30; k++) { const a = Math.PI + k / 30 * Math.PI; bail.push([Math.cos(a) * 172, -150 + Math.sin(a) * 160]); }
  ink(g, bail, F.seg(e1, 0.45, 1), 3.5, C.ink, 11);
  ink(g, [[-30, -310], [30, -310]], F.seg(e1, 0.7, 1), 7);
  g.restore();
});
