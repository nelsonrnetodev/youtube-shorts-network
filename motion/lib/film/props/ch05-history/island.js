/* ch05-history prop "island": a warship pretending to be an island. The hull is drawn first; as the plate etches, rocks are
   painted on its side and trees close over the deck until only the bow and one mast tip give it away. */
F.prop("ch05-history", "island", (g, p, t, api) => {
  const { C, ink, hatch, solid } = api, E = F.ease, e1 = F.seg(p, 0, 0.4), grow = F.seg(p, 0.25, 1), bob = Math.sin(t * 0.8) * 4;
  g.save(); g.translate(0, bob + 60);
  const hull = [[-370, 40], [370, 16], [300, 150], [-320, 150], [-370, 40]]; solid(g, (c) => F.poly(c, hull), e1 * 2); ink(g, hull, e1, 5);
  for (let k = 0; k < 7; k++) { const x = -270 + k * 88, r = F.seg(grow, k * 0.06, 0.4 + k * 0.06); ink(g, [[x - 44, 148], [x - 26, 88 + (k % 3) * 14], [x + 4, 66 + (k % 2) * 20], [x + 34, 100], [x + 48, 148]], r, 3.5); }   // painted rocks
  hatch(g, (c) => F.poly(c, hull), grow, { gap: 13, ang: 1.1, a: 0.5 });
  ink(g, [[20, 20], [20, -330]], e1, 5); ink(g, [[-20, -280], [60, -280]], e1, 4);
  const blob = (x, y, r, k) => { const z = E.back(F.seg(grow, k * 0.045, 0.3 + k * 0.045)); if (z <= 0.02) return; const pts = []; for (let i = 0; i <= 26; i++) { const a = (i / 26) * Math.PI * 2, q = r * z * (1 + 0.13 * Math.sin(a * 6 + k)); pts.push([x + Math.cos(a) * q + Math.sin(t * 1.3 + k) * 3, y + Math.sin(a) * q * 0.82]); }
    solid(g, (c) => F.poly(c, pts), 1); ink(g, pts, 1, 4, C.ink, k + 1); hatch(g, (c) => F.poly(c, pts), z, { gap: 10, ang: 0.5 + (k % 3) * 0.5, a: 0.6 }); };
  [[-290, -10, 66], [-190, -60, 86], [-80, -120, 98], [40, -140, 104], [150, -90, 92], [240, -40, 76], [-240, 20, 60], [-120, -10, 84], [0, -30, 92], [110, -8, 84], [210, 16, 62]].forEach(([x, y, r], k) => blob(x, y, r, k));
  const palm = (x, y, h, k) => { const z = E.out3(F.seg(grow, 0.45 + k * 0.08, 0.8 + k * 0.08)); if (z <= 0) return; const tx = x + 26 * z, ty = y - h * z; ink(g, [[x, y], [x + 8, y - h * 0.5 * z], [tx, ty]], 1, 9); for (let i = 0; i < 6; i++) { const a = -Math.PI * (0.02 + i * 0.192) + Math.sin(t * 1.5 + i) * 0.05; ink(g, [[tx, ty], [tx + Math.cos(a) * 52 * z, ty + Math.sin(a) * 46 * z - 8], [tx + Math.cos(a) * 94 * z, ty + Math.sin(a) * 50 * z + 26]], 1, 6); } };
  palm(-170, -110, 150, 0); palm(110, -150, 170, 1); palm(-20, -190, 120, 2);
  g.restore(); for (let k = 0; k < 6; k++) ink(g, Array.from({ length: 19 }, (_, j) => [-450 + j * 50, 232 + k * 24 + Math.sin(j * 1.1 + k * 2 + t * 0.9) * 7]), F.seg(p, k * 0.05, 0.5 + k * 0.05), 2);
});
