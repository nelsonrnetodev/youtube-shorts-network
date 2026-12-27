/* ch03-business prop "garage": a cramped wooden garage as a pop-up paper model, its door rolled up. Inside, under one bare
   bulb: a plank desk on trestles with three old tube computers, a tower case, a shelf, boxes and a tangle of wires. The
   screens light up one after the other, data runs across them and beads of light travel along the cables.
   Contract: film_catalog.PROP_API["ch03-business"] — (g, p, t, api), centred on 0,0 inside about 700 × 700 px. */
F.prop("ch03-business", "garage", (g, p, t, api) => {
  const { C } = api, E = F.ease, up = E.back(F.seg(p, 0, 0.55)), light = F.seg(p, 0.4, 0.6);
  const box = (x, y, w, h, col, r = 0) => { g.fillStyle = col; if (r) { F.rrect(g, x, y, w, h, r); g.fill(); } else g.fillRect(x, y, w, h); };
  const poly = (pts, col) => { F.poly(g, pts); g.fillStyle = col; g.fill(); };
  const SIDE = "#C08A55", SIDE2 = "#9A6838", IN = "#7A4E2E", DESK = "#D9A766", CASE = C.ivory2, CASE2 = "#BFB08F";
  g.translate(0, 60); g.scale(0.84, 0.84); g.translate(0, -60);   // the eaves stay in frame when the camera leans in
  api.shadow(g, 600, 120, 0, 12);
  g.save(); g.translate(0, 60); g.scale(1, up); g.translate(0, -60);
  // the front wall: honey-coloured boards under a low gable
  poly([[-290, 60], [-290, -232], [0, -352], [290, -232], [290, 60]], SIDE);
  g.save(); F.poly(g, [[-290, 60], [-290, -232], [0, -352], [290, -232], [290, 60]]); g.clip();
  for (let k = 0; k < 15; k++) { const y = 60 - k * 29; box(-290, y, 580, 3, "rgba(70,40,18,0.5)"); box(-290, y + 3, 580, 3, "rgba(255,226,176,0.22)"); }
  box(248, -360, 42, 420, "rgba(0,0,0,0.14)"); g.restore();
  // roof: two thick paper slopes with a light edge
  poly([[-326, -214], [0, -352], [326, -214], [326, -248], [0, -390], [-326, -248]], C.bord);
  F.stroke(g, [[-324, -248], [0, -390], [324, -248]], F.rgba(C.ivory, 0.35), 5);
  F.stroke(g, [[-300, -222], [0, -348], [300, -222]], "rgba(0,0,0,0.25)", 5);
  // little gable window
  box(-34, -308, 68, 44, C.ivory, 4); box(-28, -302, 56, 32, F.mix("#4A3524", C.lamp, 0.75 * light)); box(-2, -302, 4, 32, C.ivory);

  // the opening: frame, then the lit room behind it
  box(-248, -236, 496, 296, C.ivory, 6);
  g.save(); g.beginPath(); g.rect(-234, -222, 468, 282); g.clip();
  box(-234, -222, 468, 282, IN);
  for (let k = 0; k < 12; k++) { box(-234 + k * 40, -222, 3, 240, "rgba(30,14,6,0.45)"); box(-231 + k * 40, -222, 2, 240, "rgba(255,220,170,0.10)"); }
  poly([[-234, 60], [-234, 26], [234, 26], [234, 60]], "#8D857A"); box(-234, 24, 468, 4, "rgba(0,0,0,0.3)");
  const sway = Math.sin(t * 1.3) * 5, bx = sway, by = -138, lg = g.createRadialGradient(bx, by, 6, bx, by, 300), fl = light * (0.94 + 0.06 * F.noise(t * 5, 3));
  lg.addColorStop(0, F.rgba(C.lamp, 0.75 * fl)); lg.addColorStop(0.35, F.rgba(C.lamp, 0.3 * fl)); lg.addColorStop(1, F.rgba(C.lamp, 0)); g.fillStyle = lg; g.fillRect(-234, -222, 468, 282);
  // shelf with books and a coil of cable on the left, tools hung on the right
  box(-222, -128, 122, 9, DESK); [[-214, 34, C.bord], [-196, 42, C.jade], [-178, 36, C.ivory], [-162, 44, C.gilt]].forEach(([x, h, c]) => box(x, -128 - h, 14, h, c));
  F.circle(g, -122, -144, 13, null, C.ink, 6);
  F.stroke(g, [[124, -166], [124, -122]], DESK, 8); box(108, -176, 32, 15, "#C9CDD0", 3);                               // hammer
  F.stroke(g, [[164, -156], [164, -122]], "#C9CDD0", 8); F.circle(g, 164, -166, 11, null, "#C9CDD0", 7);                  // spanner
  poly([[190, -176], [222, -176], [212, -118], [200, -118]], "#C9CDD0"); box(194, -186, 24, 13, C.bord, 4);               // saw

  // trestle desk
  for (const x of [-176, 176]) { F.stroke(g, [[x, 6], [x - 22, 52]], SIDE2, 10); F.stroke(g, [[x, 6], [x + 22, 52]], SIDE2, 10); }
  // under it: a tower case with blinking lights, and boxes
  box(-116, 12, 62, 42, CASE, 4); box(-108, 20, 32, 5, CASE2); box(-108, 30, 32, 5, CASE2);
  for (let k = 0; k < 2; k++) F.circle(g, -65, 23 + k * 13, 4, light > 0.5 && F.noise(Math.floor(t * 6), k, 5) > 0.4 ? "#7CF0A8" : C.ink);
  box(62, 12, 72, 42, "#B5824A"); box(92, 12, 11, 42, "#E2C48E"); box(62, 12, 72, 5, "rgba(0,0,0,0.2)");
  box(-216, -8, 432, 16, DESK, 3); box(-216, 4, 432, 5, "rgba(60,30,10,0.45)");

  // three tube computers, each switching on in turn, with lines of data running across
  const pc = (x, w, h, seed, a) => {
    const y = -20 - h, on = F.seg(p, a, a + 0.16), k = on <= 0 ? 0 : on < 1 ? on * (0.5 + 0.5 * Math.abs(Math.sin(on * 14))) : 1;
    box(x - w * 0.24, -24, w * 0.48, 10, CASE2); box(x - w * 0.36, -15, w * 0.72, 8, CASE, 3);
    box(x - w / 2, y, w, h, CASE, 9); box(x + w / 2 - 9, y + 8, 9, h - 16, CASE2, 3); box(x - w / 2 + 6, y + 3, w - 12, 4, "rgba(255,255,255,0.55)", 2);
    const sx = x - w / 2 + 11, sy = y + 11, sw = w - 24, sh = h - 30;
    box(sx - 3, sy - 3, sw + 6, sh + 6, C.ink, 8); g.save(); F.rrect(g, sx, sy, sw, sh, 7); g.clip();
    box(sx, sy, sw, sh, F.mix("#16201D", "#11594A", k));
    if (k > 0) { const rows = Math.floor(sh / 12), off = (t * 9) % 12, n0 = Math.floor(t * 9 / 12); g.globalAlpha = k;
      for (let r = 0; r <= rows; r++) { let cx = sx + 7; const id = r + n0;
        for (let m = 0; m < 5 && cx < sx + sw - 8; m++) { const L = 8 + F.noise(id * 3.7, m * 2.3, seed) * 26, slide = r === rows ? off / 12 : 1;
          box(cx, sy + 5 + r * 12 - off, Math.min(L * slide, sx + sw - 7 - cx), 6, m === id % 3 ? C.gilt : "#9BF5C6"); cx += L + 7; } }
      const q = (t * 0.55 + seed * 0.3) % 1, bg = g.createLinearGradient(sx + q * (sw + 60) - 60, 0, sx + q * (sw + 60), 0); bg.addColorStop(0, "rgba(220,255,236,0)"); bg.addColorStop(1, "rgba(220,255,236,0.4)");
      g.fillStyle = bg; g.fillRect(sx + q * (sw + 60) - 60, sy, 60, sh); }
    g.globalAlpha = 1; poly([[sx, sy], [sx + sw * 0.4, sy], [sx + sw * 0.15, sy + sh], [sx, sy + sh]], "rgba(255,255,255,0.10)"); g.restore();
    F.circle(g, x + w / 2 - 20, y + h - 10, 4, k > 0.5 ? "#7CF0A8" : C.bord); box(x - w / 2 + 14, y + h - 12, w * 0.35, 4, CASE2, 2);
  };
  pc(-146, 112, 92, 1, 0.5); pc(146, 112, 92, 2, 0.74); pc(0, 142, 112, 3, 0.62);
  // keyboard and mug
  box(-52, -12, 92, 10, C.ivory, 3); for (let k = 0; k < 8; k++) box(-47 + k * 11, -10, 7, 4, CASE2); box(66, -26, 16, 20, C.bord, 3);

  // wires: looped from machine to machine and down to the floor, with beads of data on them
  const wires = [[[-146, -6], [-150, 34], [-118, 46], [-85, 30]], [[-60, 34], [-26, 52], [8, 26], [0, -4]], [[0, -4], [30, 50], [104, 56], [146, -6]], [[146, -6], [166, 34], [206, 28], [230, 48]], [[-200, 50], [-120, 60], [-20, 40], [60, 54]]];
  wires.forEach((w, k) => { const q = F.seg(p, 0.35 + k * 0.06, 0.7 + k * 0.06), pts = w.map(([x, y], j) => [x, y + (j === 1 || j === 2 ? Math.sin(t * 1.1 + k + j) * 1.5 : 0)]);
    F.stroke(g, pts, k % 2 ? C.bord2 : C.ink, 6, q, { smooth: true });
    if (p > 0.85 && k < 4) for (let m = 0; m < 2; m++) { const [x, y] = F.along(pts, (t * 0.45 + m / 2 + k * 0.2) % 1); F.circle(g, x, y, 9, F.rgba("#7CF0A8", 0.3)); F.circle(g, x, y, 4.5, "#D6FFE6"); } });
  // the bare bulb on its cord
  F.stroke(g, [[0, -230], [bx, by - 16]], C.ink, 4); box(bx - 7, by - 24, 14, 14, C.gilt2, 3); F.circle(g, bx, by, 26, F.rgba(C.lamp, 0.35 * fl)); F.circle(g, bx, by, 13, F.mix("#8A7658", "#FFF4D8", fl));
  g.restore();

  // the door, rolled up under the lintel: two ribbed panels still showing
  for (let k = 0; k < 2; k++) { box(-238, -226 + k * 19, 476, 18, k ? C.ivory2 : C.ivory, 3); box(-238, -211 + k * 19, 476, 3, "rgba(0,0,0,0.22)"); for (let j = 1; j < 6; j++) box(-238 + j * 79, -224 + k * 19, 3, 13, "rgba(0,0,0,0.14)"); }
  box(-22, -190, 44, 7, C.gilt, 3);
  g.restore();
});
