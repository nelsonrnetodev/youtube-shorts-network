/* ch05-history prop "telegram-desk": an office desk of 1907, seen from the front: a telegram form lying on it beside a brass
   telegraph key, a shaded lamp over it and an empty chair behind. */
F.prop("ch05-history", "telegram-desk", (g, p, t, api) => {
  const { C, ink, hatch, cross, solid } = api, e1 = F.seg(p, 0, 0.55), e2 = F.seg(p, 0.35, 1), box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
  // the empty chair behind the desk
  const back = [[-62, 60], [-78, -150], [-50, -186], [50, -186], [78, -150], [62, 60]];
  ink(g, back, e1, 4, C.ink, 2); ink(g, [[-52, 60], [-64, -140], [-42, -168], [42, -168], [64, -140], [52, 60]], e1, 2.2, C.ink, 3);
  for (const x of [-30, 0, 30]) ink(g, [[x * 1.15, -166], [x, 60]], F.seg(e1, 0.3, 0.9), 3, C.ink, 40 + x); hatch(g, (c) => c.rect(-60, -184, 120, 18), e2, { gap: 5, ang: 1.2 });
  // the desk: a top in perspective, a front with drawers
  const top = [[-270, 40], [270, 40], [325, 190], [-325, 190]];
  solid(g, (c) => F.poly(c, top), e1 * 2); ink(g, [...top, top[0]], e1, 5, C.ink, 10); hatch(g, (c) => F.poly(c, top), e2, { gap: 15, ang: 0.02, a: 0.35 });
  const front = box(-325, 190, 650, 170); solid(g, (c) => F.poly(c, front), e1 * 2); ink(g, front, e1, 5, C.ink, 11); ink(g, [[-325, 204], [325, 204]], e1, 2, C.ink, 12);
  for (const x of [-300, 110]) { const d = box(x, 222, 190, 112); ink(g, d, F.seg(e1, 0.3, 0.9), 3, C.ink, 313 + x); cross(g, (c) => F.poly(c, d), e2, { gap: 9, a: 0.55 }); F.circle(g, x + 95, 278, 11 * F.seg(p, 0.5, 0.8), C.brass, C.ink, 3); }
  hatch(g, (c) => c.rect(-108, 206, 216, 154), e2, { gap: 6, ang: 1.57, a: 0.85 });
  // the telegram: the brightest thing in the room
  const night = F.rgb(C.parch)[1] < 110, form = [[-128, 74], [72, 74], [92, 172], [-150, 172]], dark = night ? C.parch : C.ink;
  g.save(); g.globalAlpha *= F.clamp(e1 * 2); g.fillStyle = night ? C.ink : "#FFFFFF"; g.beginPath(); F.poly(g, form); g.fill(); g.restore();
  ink(g, [...form, form[0]], e1, 4, C.red, 20); ink(g, [[-122, 92], [70, 92]], F.seg(p, 0.35, 0.6), 7, C.red, 21);
  for (let k = 0; k < 3; k++) { const y = 114 + k * 18; ink(g, [[-126 - k * 4, y], [(k === 2 ? 0 : 62) + k * 4, y]], F.seg(p, 0.45 + k * 0.08, 0.7 + k * 0.08), 4.5, dark, 22 + k); }
  // the telegraph key, silent now
  const kx = 188, ky = 142; ink(g, box(kx - 66, ky, 132, 18), e1, 4, C.ink, 30); hatch(g, (c) => c.rect(kx - 66, ky, 132, 18), e2, { gap: 5, ang: 1 });
  ink(g, [[kx - 52, ky - 22], [kx + 58, ky - 34]], e1, 8, C.brass, 31); ink(g, [[kx + 2, ky], [kx + 2, ky - 44]], e1, 6, C.brass, 32); F.circle(g, kx - 50, ky - 34, 15 * e1, C.brass, C.ink, 3); ink(g, [[kx + 56, ky - 32], [kx + 56, ky]], e1, 4, C.brass, 33);
  // the lamp and the light it throws on the form
  const lx = -212; ink(g, box(lx - 40, 112, 80, 14), e1, 4, C.ink, 80); ink(g, [[lx, 112], [lx, -90], [lx + 40, -132], [lx + 96, -112]], e1, 6, C.brass, 41);
  const shade = [[lx + 62, -112], [lx + 132, -112], [lx + 176, -44], [lx + 20, -44]]; solid(g, (c) => F.poly(c, shade), e1 * 2); ink(g, [...shade, shade[0]], e1, 4.5, C.ink, 42); hatch(g, (c) => F.poly(c, shade), e2, { gap: 7, ang: 1.3 });
  const lit = F.seg(p, 0.6, 1) * (0.9 + 0.1 * Math.sin(t * 1.7));
  if (lit > 0) hatch(g, (c) => { c.moveTo(lx + 24, -42); c.lineTo(lx + 172, -42); c.lineTo(96, 172); c.lineTo(-156, 172); c.closePath(); }, lit, { gap: 17, ang: 1.1, a: 0.3, lw: 2, col: C.brass });
});
