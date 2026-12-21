/* ch03-business prop "hotdog": the food-court combo as paper-cut craft on the walnut table: a hot dog in a
   split bun with a zigzag mustard line, beside a striped paper soda cup with lid and straw. It drops in,
   bounces once, and thin steam curls rise from the sausage. */
F.prop("ch03-business", "hotdog", (g, p, t, api) => {
  const { C, shadow } = api, q = F.seg(p, 0, 0.7);
  // fall (ease-in) for the first 70%, then one small bounce that settles
  const h = q < 0.7 ? 1 - (q / 0.7) ** 2 : 0.12 * Math.sin(Math.PI * (q - 0.7) / 0.3);
  const lift = F.clamp(h), dy = -h * 380, sq = q >= 0.7 && q < 0.8 ? 1 - 0.06 * Math.sin(Math.PI * (q - 0.7) / 0.1) : 1;
  // the soda cup, set a little behind and right
  g.save(); g.translate(220, -40);
  g.save(); g.translate(0, 60); shadow(g, 170, 60, lift, 20); g.restore();
  g.translate(0, dy * 0.9); g.scale(1, sq);
  const cup = (c) => { c.beginPath(); c.moveTo(-82, -210); c.lineTo(82, -210); c.lineTo(62, 60); c.lineTo(-62, 60); c.closePath(); };
  cup(g); g.fillStyle = C.ivory; g.fill();
  g.save(); cup(g); g.clip(); g.fillStyle = C.bord; for (let k = -4; k <= 4; k++) { g.beginPath(); g.moveTo(k * 46 - 14, -220); g.lineTo(k * 46 + 14, -220); g.lineTo(k * 38 + 12, 70); g.lineTo(k * 38 - 12, 70); g.closePath(); g.fill(); }
  g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(30, -220, 60, 290); g.restore();   // lamp from the left, shade on the right
  g.fillStyle = C.ivory2; F.rrect(g, -92, -232, 184, 30, 12); g.fill();          // lid
  g.fillStyle = C.ink; F.rrect(g, -92, -208, 184, 6, 3); g.fill();
  g.save(); g.translate(18, -232); g.rotate(0.22); g.fillStyle = C.bord; F.rrect(g, -9, -130, 18, 136, 6); g.fill(); g.fillStyle = C.ivory; g.fillRect(-9, -100, 18, 14); g.fillRect(-9, -64, 18, 14); g.restore();
  g.restore();
  // the hot dog, in front and left, turned a touch
  g.save(); g.translate(-80, 70);
  shadow(g, 420, 120, lift, 50);
  g.translate(0, dy); g.rotate(-0.12); g.scale(1, sq);
  g.fillStyle = "#C98A45"; F.rrect(g, -200, -10, 400, 76, 38); g.fill();          // bun, back half
  g.fillStyle = "#A8562F"; F.rrect(g, -232, -40, 464, 62, 31); g.fill();          // sausage, ends showing
  g.fillStyle = "rgba(255,255,255,0.22)"; F.rrect(g, -214, -34, 428, 14, 7); g.fill();
  g.fillStyle = "#E0A35A"; F.rrect(g, -205, 6, 410, 74, 37); g.fill();            // bun, front half
  g.fillStyle = "rgba(0,0,0,0.16)"; F.rrect(g, -205, 50, 410, 30, 15); g.fill();
  g.fillStyle = "rgba(255,240,210,0.35)"; F.rrect(g, -180, 14, 300, 12, 6); g.fill();
  // mustard zigzag along the sausage
  const mz = []; for (let k = 0; k <= 16; k++) mz.push([-190 + k * 23.75, -10 + (k % 2 ? -14 : 12)]);
  F.stroke(g, mz, "#F2C230", 10, F.seg(p, 0.75, 1), { cap: "round", smooth: true });
  g.restore();
  // steam curls rising off the sausage once it has landed
  const st = F.seg(p, 0.75, 1);
  if (st > 0) for (let k = 0; k < 3; k++) {
    const ph = (t * 0.45 + k / 3) % 1, x0 = -170 + k * 90, pts = [];
    for (let j = 0; j <= 10; j++) { const u = j / 10; pts.push([x0 + Math.sin(u * 7 + t * 2 + k) * 18 * u, 20 - ph * 120 - u * 170]); }
    F.stroke(g, pts, F.rgba(C.ivory, 0.5 * st * Math.sin(Math.PI * ph)), 7, 1, { cap: "round", smooth: true });
  }
});
