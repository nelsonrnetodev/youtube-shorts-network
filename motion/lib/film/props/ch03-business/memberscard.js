/* ch03-business prop "memberscard": a plastic membership card as paper-cut craft: ivory card with a red band,
   a gold star and a blank name strip. It slides in from the right edge spinning flat, settles with a
   slight tilt, and a gold glint keeps passing over the star. */
F.prop("ch03-business", "memberscard", (g, p, t, api) => {
  const { C, shadow } = api, q = F.seg(p, 0, 0.75), e = 1 - (1 - q) ** 3;
  const x = (1 - e) * 720, rot = -0.1 - (1 - e) * 2.8, lift = 0.15 * (1 - e);
  g.save(); g.translate(x, -20); g.rotate(rot);
  shadow(g, 460, 290, lift, 26);
  const body = (c) => F.rrect(c, -230, -145, 460, 290, 26);
  body(g); g.fillStyle = C.ivory; g.fill();
  g.save(); body(g); g.clip();
  g.fillStyle = C.bord; g.fillRect(-240, -150, 480, 110);                     // red band
  g.fillStyle = C.bord2; g.fillRect(-240, -46, 480, 8);
  g.fillStyle = "rgba(0,0,0,0.10)"; g.fillRect(-240, 100, 480, 50);           // lamp falls from the top-left
  g.restore();
  // gold chip and the blank name strip
  g.fillStyle = C.gilt; F.rrect(g, -190, -10, 74, 56, 10); g.fill();
  g.strokeStyle = C.gilt2; g.lineWidth = 3; g.beginPath(); g.moveTo(-190, 18); g.lineTo(-116, 18); g.moveTo(-153, -10); g.lineTo(-153, 46); g.stroke();
  g.fillStyle = C.ivory2; F.rrect(g, -190, 72, 300, 40, 8); g.fill();
  g.fillStyle = "rgba(30,26,23,0.25)"; g.fillRect(-176, 90, 220, 4);
  // the gold star on the band, with a glint sweeping across it
  const star = (c) => { c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 26 : 62; c.lineTo(150 + Math.cos(a) * r, -48 + Math.sin(a) * r); } c.closePath(); };
  star(g); g.fillStyle = C.gilt; g.fill(); g.strokeStyle = C.gilt2; g.lineWidth = 4; g.stroke();
  const gx = 60 + ((t * 0.5) % 1) * 200;
  g.save(); star(g); g.clip(); g.fillStyle = "rgba(255,248,220,0.75)"; g.beginPath(); g.moveTo(gx - 14, -120); g.lineTo(gx + 14, -120); g.lineTo(gx - 26, 30); g.lineTo(gx - 54, 30); g.closePath(); g.fill(); g.restore();
  // a thin bevel so it reads as plastic
  g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 3; F.rrect(g, -222, -137, 444, 274, 20); g.stroke();
  g.restore();
});
