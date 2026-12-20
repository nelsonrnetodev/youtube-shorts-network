/* ch05-history prop "berlin-wall": a run of Berlin Wall slabs with the rounded pipe along the top, a border
   checkpoint with a striped barrier arm on its post and a small guard booth, and a crowd gathering at the foot
   of the wall. Engraved like the kit's plates: outlines etch in first (p 0 to 0.55), then the hatching floods
   in; at the end of the etching the barrier lifts and more people arrive. */
F.prop("ch05-history", "berlin-wall", (g, p, t, api) => {
  const { C, ink, hatch, cross, solid } = api, e1 = F.seg(p, 0, 0.55), e2 = F.seg(p, 0.35, 1), GY = 250;
  // the ground and the strip of the border, cross-hatched in front of the wall
  ink(g, [[-400, GY], [400, GY]], e1, 3.5);
  cross(g, (c) => c.rect(-400, GY, 800, 60), e2, { gap: 10, a: 0.45 });
  // the slabs, each with its seam and a shaded right edge
  const W0 = -390, W1 = 40, TOP = -60, n = 6, sw = (W1 - W0) / n;
  solid(g, (c) => c.rect(W0, TOP, W1 - W0, GY - TOP), e1);
  for (let k = 0; k < n; k++) { const x = W0 + k * sw, e = F.seg(e1, k * 0.06, 0.6 + k * 0.06);
    ink(g, [[x, GY], [x, TOP], [x + sw, TOP], [x + sw, GY]], e, 3, C.ink, k + 2);
    hatch(g, (c) => c.rect(x + sw * 0.72, TOP, sw * 0.28, GY - TOP), e2, { gap: 6, ang: 1.57, a: 0.6 });
    ink(g, [[x + 12, GY - 20], [x + sw - 14, GY - 26]], F.seg(e1, 0.5, 1), 1.4, C.ink, k + 9); }        // weathering at the foot
  // the rounded pipe along the top: two long lines, round end caps, hatched underside
  ink(g, [[W0 - 6, TOP - 34], [W1 + 6, TOP - 34]], e1, 3); ink(g, [[W0 - 6, TOP + 2], [W1 + 6, TOP + 2]], e1, 3);
  for (const x of [W0 - 6, W1 + 6]) ink(g, F.arcPts(x, TOP - 16, 18, -Math.PI / 2, Math.PI / 2, 16).map(([px, py]) => [x + (px - x) * (x < 0 ? -1 : 1), py]), F.seg(e1, 0.4, 1), 2.5);
  hatch(g, (c) => c.rect(W0 - 6, TOP - 14, W1 - W0 + 12, 16), e2, { gap: 5, ang: 0, a: 0.7, lw: 1.3 });
  // the checkpoint: barrier post, counterweight and the striped arm that lifts
  const px = 110, py = GY - 110, lift = F.smooth(F.seg(p, 0.78, 1)) * 1.15, L = 250, a = -lift;
  ink(g, [[px - 14, GY], [px - 14, py - 10], [px + 14, py - 10], [px + 14, GY]], F.seg(e1, 0.3, 0.8), 3);
  cross(g, (c) => c.rect(px, py - 10, 14, GY - py + 10), e2, { gap: 6 });
  const arm = (u) => [px + Math.cos(a) * u, py + Math.sin(a) * u], nx = -Math.sin(a) * 9, ny = Math.cos(a) * 9;
  const armIn = F.seg(e1, 0.45, 1);
  ink(g, [[arm(-40)[0] - nx, arm(-40)[1] - ny], [arm(L)[0] - nx, arm(L)[1] - ny], [arm(L)[0] + nx, arm(L)[1] + ny], [arm(-40)[0] + nx, arm(-40)[1] + ny], [arm(-40)[0] - nx, arm(-40)[1] - ny]], armIn, 2.5);
  for (let k = 0; k < 5; k++) { const u0 = 10 + k * 48, u1 = u0 + 24, q = [arm(u0), arm(u1)];   // red stripes on the arm
    hatch(g, (c) => { c.moveTo(q[0][0] - nx, q[0][1] - ny); c.lineTo(q[1][0] - nx, q[1][1] - ny); c.lineTo(q[1][0] + nx, q[1][1] + ny); c.lineTo(q[0][0] + nx, q[0][1] + ny); c.closePath(); },
      e2, { gap: 3.5, ang: a + 1.2, col: C.red, a: 0.9, lw: 1.6 }); }
  F.circle(g, arm(-30)[0], arm(-30)[1], 13 * armIn, C.ink);                                             // counterweight
  F.circle(g, px, py, 6 * armIn, C.parch);
  // the guard booth: a small box with a pitched roof, a window and a shaded side
  const bx = 250, bw = 100, bh = 160;
  solid(g, (c) => c.rect(bx, GY - bh, bw, bh), e1);
  ink(g, [[bx, GY], [bx, GY - bh], [bx + bw, GY - bh], [bx + bw, GY]], F.seg(e1, 0.2, 0.7), 3);
  ink(g, [[bx - 16, GY - bh], [bx + bw / 2, GY - bh - 40], [bx + bw + 16, GY - bh], [bx - 16, GY - bh]], F.seg(e1, 0.3, 0.8), 3);
  ink(g, [[bx + 16, GY - bh + 26], [bx + 64, GY - bh + 26], [bx + 64, GY - bh + 70], [bx + 16, GY - bh + 70], [bx + 16, GY - bh + 26]], F.seg(e1, 0.5, 1), 2);
  ink(g, [[bx + 40, GY - bh + 26], [bx + 40, GY - bh + 70]], F.seg(e1, 0.6, 1), 1.4);
  hatch(g, (c) => c.rect(bx + bw * 0.7, GY - bh, bw * 0.3, bh), e2, { gap: 6, ang: 1.57 });
  hatch(g, (c) => { c.moveTo(bx - 16, GY - bh); c.lineTo(bx + bw / 2, GY - bh - 40); c.lineTo(bx + bw + 16, GY - bh); c.closePath(); }, e2, { gap: 5, ang: -0.5 });
  // the crowd gathering at the foot of the wall (more arrive as the plate finishes)
  const many = 6 + Math.round(F.seg(p, 0.6, 1) * 10);
  F.each(16, 11, (i, ra, rb, rc) => { if (i >= many) return;
    const x = -360 + i * 44 + (ra - 0.5) * 24, y = GY + 34 + (i % 3) * 10, h = 92 + rb * 34, bob = Math.sin(t * 2 + i) * 2, e = F.seg(p, 0.15 + i * 0.03, 0.5 + i * 0.03);
    const body = [[x - 15, y], [x - 11, y - h + 22 + bob], [x + 11, y - h + 22 + bob], [x + 15, y]];
    solid(g, (c) => { c.moveTo(x - 15, y); body.forEach(([bx2, by2]) => c.lineTo(bx2, by2)); c.closePath(); }, e);
    ink(g, F.arcPts(x, y - h + 8 + bob, 13, 0, Math.PI * 2, 20), e, 2.2, C.ink, i + 20); ink(g, body, e, 2.2, C.ink, i + 30);
    hatch(g, (c) => { c.moveTo(x - 15, y); body.forEach(([bx2, by2]) => c.lineTo(bx2, by2)); c.closePath(); }, F.seg(p, 0.4, 1), { gap: 5 });
    if (rc > 0.6) ink(g, [[x + 10, y - h + 34 + bob], [x + 26, y - h - 6 + bob]], e, 2.2, C.ink, i + 40); });   // a raised arm
});
