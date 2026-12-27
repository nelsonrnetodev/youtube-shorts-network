/* ch03-business prop "guidebook": a small red pocket guide in cut paper. When the voice says "star" (or the label does)
   a gilt star is stuck on its cover, otherwise the cover carries a little road. */
F.prop("ch03-business", "guidebook", (g, p, t, api) => {
  const { C, shadow } = api, E = F.ease, s = ((F.data && F.data.shots) || []).filter((q) => t >= q.t0 - 0.3).pop(), ws = (s && s.words) || [], w = ws.find((q) => /^\W*stars?\b/i.test(q.text));
  const year = s ? Number((s.args || []).filter((q) => /^\d{4}$/.test(q)).pop() || 0) : 0, star = w ? F.seg(t, w.start - 0.05, w.start + 0.3) : year >= 1926 || (s && /star/i.test(s.args.join(" "))) ? 1 : 0;   // the first guides had no stars
  const q = E.out3(F.seg(p, 0, 0.7)), RED = "#B3262E";
  g.save(); g.translate(0, (1 - q) * -420); g.rotate(-0.1 + Math.sin(t * 1.1) * 0.012); g.save(); g.translate(14, 210); shadow(g, 330, 70, (1 - q) * 0.8, 20); g.restore();
  g.fillStyle = "#EFE3CB"; F.rrect(g, -142, -204, 310, 424, 10); g.fill(); g.strokeStyle = "rgba(0,0,0,0.18)"; g.lineWidth = 2; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(152 + k * 3, -196); g.lineTo(152 + k * 3, 212); g.stroke(); }
  g.fillStyle = RED; F.rrect(g, -160, -214, 306, 424, 14); g.fill(); g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(-160, -200, 26, 396); g.strokeStyle = "rgba(255,236,200,0.75)"; g.lineWidth = 5; F.rrect(g, -116, -188, 238, 372, 8); g.stroke();
  if (star < 1) { g.save(); g.globalAlpha = 1 - star; F.stroke(g, [[-60, 130], [-10, 60], [30, 0], [-20, -60], [20, -130]], "rgba(255,236,200,0.9)", 26, 1, { smooth: true, cap: "round" }); F.stroke(g, [[-60, 130], [-10, 60], [30, 0], [-20, -60], [20, -130]], RED, 4, 1, { smooth: true }); g.restore(); }
  if (star > 0) { const k = 1 + 1.1 * (1 - E.out3(star)); g.save(); g.scale(k, k); g.rotate(0.1 * Math.sin(t * 1.4)); g.globalAlpha = Math.min(1, star * 2); g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 42 : 98, a = -Math.PI / 2 + i * Math.PI / 5; g[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = C.gilt; g.fill(); g.strokeStyle = "rgba(90,50,0,0.45)"; g.lineWidth = 5; g.stroke(); g.restore(); }
  g.restore();
});
