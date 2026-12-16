/* ch05-history prop "lighthouse": a 19th-century stone lighthouse on a rock, its beam sweeping the sky.
   Engraved like the kit's plates: outlines etch in first (p 0 to 0.55), then the hatching floods in. */
F.prop("ch05-history", "lighthouse", (g, p, t, api) => {
  const { C, ink, hatch, cross, solid } = api, e1 = F.seg(p, 0, 0.55), e2 = F.seg(p, 0.35, 1);
  // the rock and the sea line
  const rock = [[-400, 330], [-300, 250], [-200, 230], [-120, 190], [120, 190], [210, 225], [320, 260], [400, 330]];
  ink(g, rock, e1, 3.5);
  ink(g, [[-430, 340], [430, 340]], e1, 2.5);
  for (let k = 0; k < 4; k++) ink(g, [[-420 + k * 60, 360 + k * 14], [-300 + k * 60, 360 + k * 14]], F.seg(e1, 0.4 + k * 0.1, 1), 1.6, C.ink, k + 3);
  cross(g, (c) => { c.moveTo(rock[0][0], rock[0][1]); rock.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); }, e2, { gap: 8 });
  // the keeper's cottage at the foot
  const cot = [[150, 190], [150, 120], [205, 85], [260, 120], [260, 190]];
  solid(g, (c) => { c.moveTo(150, 190); cot.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); }, e1);
  ink(g, cot, e1, 2.5);
  hatch(g, (c) => c.rect(205, 120, 55, 70), e2, { gap: 7 });
  // the tapering tower, shaded on its right half
  const tower = (c) => { c.moveTo(-70, 190); c.lineTo(-45, -200); c.lineTo(45, -200); c.lineTo(70, 190); c.closePath(); };
  solid(g, tower, e1);
  ink(g, [[-70, 190], [-45, -200], [45, -200], [70, 190]], e1, 3.5);
  hatch(g, (c) => { c.moveTo(0, 190); c.lineTo(0, -200); c.lineTo(45, -200); c.lineTo(70, 190); c.closePath(); }, e2, { gap: 7, ang: -1.2 });
  for (let k = 1; k < 6; k++) { const y = 190 - k * 65, w = 70 - 25 * (k * 65) / 390; ink(g, [[-w, y], [w, y]], F.seg(e1, 0.2 + k * 0.08, 1), 1.6); }
  ink(g, [[-8, 40], [8, 40], [8, 0], [-8, 0], [-8, 40]], F.seg(e1, 0.6, 1), 2);   // a window
  // gallery rail, lamp room and dome
  ink(g, [[-75, -200], [75, -200]], e1, 4);
  ink(g, [[-75, -230], [75, -230]], F.seg(e1, 0.5, 1), 2);
  for (let k = 0; k <= 6; k++) ink(g, [[-75 + k * 25, -200], [-75 + k * 25, -230]], F.seg(e1, 0.55, 1), 1.6);
  ink(g, [[-40, -230], [-40, -300], [40, -300], [40, -230]], F.seg(e1, 0.5, 1), 3);
  for (const x of [-13, 13]) ink(g, [[x, -230], [x, -300]], F.seg(e1, 0.65, 1), 1.6);
  ink(g, F.arcPts(0, -300, 44, Math.PI, Math.PI * 2, 30), F.seg(e1, 0.6, 1), 3);
  ink(g, [[0, -344], [0, -372]], F.seg(e1, 0.7, 1), 2.5);
  // the lamp and its sweeping beam: two engraved rays fanning out, slowly turning
  const lit = F.seg(p, 0.7, 1);
  if (lit > 0) {
    const a = Math.sin(t * 0.6) * 0.5, len = 400;
    g.save(); g.globalAlpha *= lit;
    for (const s of [-1, 1]) {
      const d = a + (s < 0 ? Math.PI : 0), x1 = Math.cos(d - 0.12) * len * s, y1 = -265 + Math.sin(d - 0.12) * 60, x2 = Math.cos(d + 0.12) * len * s, y2 = -265 + Math.sin(d + 0.12) * 60 - 70;
      hatch(g, (c) => { c.moveTo(0, -265); c.lineTo(x1, y1); c.lineTo(x2, y2); c.closePath(); }, 1, { gap: 11, ang: 0.15, a: 0.35, lw: 1.2 });
    }
    F.circle(g, 0, -265, 14, F.rgba(C.brass, 0.9));
    g.restore();
  }
});
