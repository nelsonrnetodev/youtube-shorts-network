/* ch10-psychology prop "wheel": a pastel lab wheel of fortune with no stand so it fills its box: a fat wooden rim studded with marks
   for 0-100, ten bold wedges, a big white ball riding the rim and a bold pointer on top. Every 6 s it spins fast,
   slows to a stop, and the wedge under the pointer pops out with a burst. Contract: film_catalog.PROP_API["ch10-psychology"]. */
F.prop("ch10-psychology", "wheel", (g, t, api) => {
  // no stand: the whole box goes to the wheel. Rim sits on y = 0, about 70 px wide; the pointer rides above it
  const { C } = api, TAU = Math.PI * 2, R = 31, CY = -R - 2, N = 10, wA = TAU / N, RW = R - 7;
  const CYC = 6, SPIN = 3.6, n = Math.floor(t / CYC), tau = t - n * CYC, D = 6 * Math.PI + TAU * 0.37;
  const u = Math.min(1, tau / SPIN), th = n * D + D * (1 - (1 - u) ** 3), speed = u < 1 ? 3 * (1 - u) ** 2 : 0;
  const pop = u >= 1 ? Math.sin(Math.min(1, (tau - SPIN) / 0.5) * Math.PI) : 0, held = u >= 1;
  const cols = ["#FF8FAB", "#7DB9FF", "#FFD84D", "#6FD6B0", "#FF9F7A", "#FF8FAB", "#7DB9FF", "#FFD84D", "#6FD6B0", "#B79CF0"];
  g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = C.ink;
  // a fat wooden rim with a thick ink outline
  F.circle(g, 0, CY, R, "#D9A066", C.ink, 6);
  // bold wedges, turning, split by ink spokes
  for (let k = 0; k < N; k++) { const a0 = th + k * wA; g.fillStyle = cols[k]; g.beginPath(); g.moveTo(0, CY); g.arc(0, CY, RW, a0, a0 + wA); g.closePath(); g.fill(); }
  g.lineWidth = 2.5;
  for (let k = 0; k < N; k++) { const a = th + k * wA; g.beginPath(); g.moveTo(0, CY); g.lineTo(Math.cos(a) * RW, CY + Math.sin(a) * RW); g.stroke(); }
  g.lineWidth = 3; g.beginPath(); g.arc(0, CY, RW, 0, TAU); g.stroke();
  // the 0-100 scale: twenty studs on the rim, every other one bigger
  for (let k = 0; k < 20; k++) { const a = th + k / 20 * TAU, rr = R - 3.5; F.circle(g, Math.cos(a) * rr, CY + Math.sin(a) * rr, k % 2 ? 1.3 : 2.2, C.ink); }
  // the wedge under the pointer pops out once the wheel has stopped, and stays lit while it rests
  if (held) {
    const k = Math.floor((((-Math.PI / 2 - th) % TAU) + TAU) % TAU / wA), a0 = th + k * wA, rr = RW + pop * 8;
    g.fillStyle = F.mix(cols[k], "#FFFFFF", 0.4); g.lineWidth = 4; g.beginPath(); g.moveTo(0, CY); g.arc(0, CY, rr, a0, a0 + wA); g.closePath(); g.fill(); g.stroke();
  }
  // hub and the ball riding the rim track (it lags the wheel a little while spinning)
  F.circle(g, 0, CY, 6.5, C.ink); F.circle(g, -2, CY - 2, 2, "#FFFFFF");
  const ba = th * 0.82 + 1.1;
  F.circle(g, Math.cos(ba) * (RW - 6), CY + Math.sin(ba) * (RW - 6), 5.5, "#FFFFFF", C.ink, 3);
  // a big pointer on top, its tip biting into the wedges, flicking as they tick past
  const flick = speed > 0 ? Math.sin(th * N) * 0.25 * Math.min(1, speed) : 0;
  g.save(); g.translate(0, CY - R - 2); g.rotate(flick);
  g.fillStyle = C.rose; g.lineWidth = 5; g.beginPath(); g.moveTo(-13, -9); g.lineTo(13, -9); g.lineTo(0, 15); g.closePath(); g.fill(); g.stroke();
  F.circle(g, 0, -5, 3.5, "#FFFFFF");
  g.restore();
  // a burst around the pointer when the number lands
  if (pop > 0) { g.strokeStyle = F.rgba(C.ink, pop); g.lineWidth = 4;
    for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.5, r0 = 20 + pop * 2, r1 = 27 + pop * 7; g.beginPath(); g.moveTo(Math.cos(a) * r0, CY - R - 2 + Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, CY - R - 2 + Math.sin(a) * r1); g.stroke(); } }
});
