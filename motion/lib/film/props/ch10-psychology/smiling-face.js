/* ch10-psychology prop "smiling-face": a round butter-yellow head with a big friendly smile. The smile draws itself
   first and holds; once a cycle the head stumbles: it tips over, the mouth drops into a wobbly frown, then it beams again.
   Contract: film_catalog.PROP_API["ch10-psychology"] — (g, t, api), standing on y = 0, about 70 × 60 px. */
F.prop("ch10-psychology", "smiling-face", (g, t, api) => {
  const { C } = api, E = F.ease, c = ((t / 5) % 1 + 1) % 1, R = 31;
  const trip = F.seg(c, 0.66, 0.71) * (1 - F.seg(c, 0.82, 0.9));                       // 0 = beaming, 1 = stumbling
  const grin = t < 5 ? E.out3(F.seg(t, 0.15, 0.8)) : 1, hop = Math.abs(Math.sin(t * 2.4)) * 1.6 * (1 - trip);
  const tilt = trip * (0.42 + 0.06 * Math.sin(t * 22)) + Math.sin(t * 1.7) * 0.05;
  g.save(); g.lineCap = g.lineJoin = "round"; g.strokeStyle = C.ink;
  g.translate(trip * 5, -R - 1 - hop); g.rotate(tilt);
  F.circle(g, 0, 0, R, "#FFD84D", C.ink, 5);
  g.beginPath(); g.ellipse(-13, -19, 7, 4, -0.7, 0, Math.PI * 2); g.fillStyle = "rgba(255,255,255,0.75)"; g.fill();
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 20, 5, 5.5, 3.8, 0, 0, Math.PI * 2); g.fillStyle = F.rgba("#FF7F9C", 0.75 * (1 - 0.6 * trip)); g.fill(); }
  // eyes: tall ovals that blink; wide open in the stumble, with worried brows
  const blink = Math.sin(t * 1.3 + 1) > 0.975 ? 0.15 : 1;
  for (const s of [-1, 1]) {
    g.beginPath(); g.ellipse(s * 10, -7, 3.7 + trip, (5.6 + trip) * blink, 0, 0, Math.PI * 2); g.fillStyle = C.ink; g.fill();
    if (blink === 1) F.circle(g, s * 10 - 1.1, -9.2, 1.5, "#FFFFFF");
    if (trip > 0.05) { g.globalAlpha = trip; g.lineWidth = 3; g.beginPath(); g.moveTo(s * 15, -16); g.lineTo(s * 7, -20); g.stroke(); g.globalAlpha = 1; }
  }
  if (trip < 0.5) {   // the wide open smile, teeth showing
    const w = 19 * grin * (1 - trip), d = 17 * grin * (1 - trip * 1.6);
    const lips = () => { g.beginPath(); g.moveTo(-w, 3); g.quadraticCurveTo(0, 3 + d * 0.5, w, 3); g.bezierCurveTo(w * 0.8, 3 + d * 1.5, -w * 0.8, 3 + d * 1.5, -w, 3); g.closePath(); };
    lips(); g.fillStyle = "#8E2440"; g.fill(); g.save(); g.clip();
    g.fillStyle = "#FFFFFF"; g.fillRect(-20, 1, 40, d * 0.55 + 2); g.beginPath(); g.ellipse(0, 5 + d * 1.1, 8, 4.5, 0, 0, Math.PI * 2); g.fillStyle = "#FF8FA8"; g.fill(); g.restore();
    lips(); g.lineWidth = 3.4; g.stroke();
  } else {            // the wobbly frown
    const k = F.seg(trip, 0.5, 1); g.lineWidth = 4; g.beginPath(); g.moveTo(-12, 16);
    g.bezierCurveTo(-6, 16 - 11 * k, -2, 11 - 5 * k, 2, 12 - 3 * k); g.quadraticCurveTo(8, 12 - 2 * k, 12, 17); g.stroke();
  }
  g.restore();
  if (trip > 0.1) { g.save(); g.globalAlpha = trip; g.strokeStyle = C.ink; g.lineWidth = 3; g.lineCap = "round";   // stumble marks beside the head
    for (const [x, y, a] of [[-36, -48, -0.6], [-40, -36, -0.2], [-39, -24, 0.2]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(a) * 8, y + Math.sin(a) * 8); g.stroke(); } g.restore(); }
});
