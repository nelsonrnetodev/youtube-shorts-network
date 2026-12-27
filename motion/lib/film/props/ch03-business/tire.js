/* ch03-business prop "tire": a tire cut from dark card with a paper wheel inside; it rolls in and settles.
   When the voice says "wear", crumbs of tread come off. */
F.prop("ch03-business", "tire", (g, p, t, api) => {
  const { C, shadow } = api, q = F.ease.out3(F.seg(p, 0, 0.8)), x = (1 - q) * -520, a = (1 - q) * -5 + Math.sin(t * 0.9) * 0.05, R = 230, D = "#2B2523";
  g.save(); g.translate(x, 0); g.save(); g.translate(0, 235); shadow(g, 330, 60, 0.1, 30); g.restore(); g.rotate(a);
  for (let k = 0; k < 32; k++) { g.save(); g.rotate((k / 32) * Math.PI * 2); g.fillStyle = D; g.fillRect(-15, -R - 16, 30, 34); g.restore(); }   // tread blocks
  F.circle(g, 0, 0, R, D); F.circle(g, 0, 0, R - 26, null, "rgba(255,240,215,0.16)", 5); F.circle(g, 0, 0, 142, C.ivory2 || "#E6D8BE"); F.circle(g, 0, 0, 142, null, "rgba(0,0,0,0.35)", 8);
  for (let k = 0; k < 8; k++) { g.save(); g.rotate((k / 8) * Math.PI * 2); g.fillStyle = C.bord; F.rrect(g, -13, -132, 26, 104, 10); g.fill(); g.restore(); }
  F.circle(g, 0, 0, 40, C.gilt); F.circle(g, 0, 0, 14, D); g.restore();
});
