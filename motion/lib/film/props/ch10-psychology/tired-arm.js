/* ch10-psychology prop "tired-arm": a cartoon arm making a muscle: it pumps up, holds, trembles, then the forearm sinks and the
   muscle goes flat, and it tries again. Drops of sweat fly off while it holds. */
F.prop("ch10-psychology", "tired-arm", (g, t, api) => {
  const { C } = api, u = (t % 3) / 3, k = u < 0.16 ? F.smooth(u / 0.16) : u < 0.55 ? 1 : 1 - F.smooth(F.clamp((u - 0.55) / 0.25)), shake = u > 0.28 && u < 0.6 ? Math.sin(t * 46) * 1.1 : 0, skin = "#FFB59A";
  g.lineJoin = g.lineCap = "round"; g.strokeStyle = C.ink; g.save(); g.scale(0.8, 0.8); g.translate(-7, 0);   // the whole arm stays in the frame when the camera swings
  const ex = 17, ey = -9, a = F.lerp(-0.9, -1.72, k), L = 33, hx = ex + Math.cos(a) * L + shake, hy = ey + Math.sin(a) * L, b = F.lerp(1, 15, k);
  // forearm, from the elbow to the fist
  const limb = (w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(ex, ey); g.lineTo(hx, hy); g.stroke(); };
  limb(20, C.ink); limb(12.5, skin); g.strokeStyle = C.ink;
  // upper arm with the muscle standing up from it
  g.fillStyle = skin; g.lineWidth = 3.8; g.beginPath(); g.moveTo(-32, -19); g.bezierCurveTo(-22, -19, -22, -19 - b, -9, -19 - b); g.bezierCurveTo(4, -19 - b, 3, -18, 12, -18); g.quadraticCurveTo(27, -18, 27, -8); g.quadraticCurveTo(26, 0, 14, -0.5); g.lineTo(-32, -1); g.closePath(); g.fill(); g.stroke();
  limb(12.5, skin); g.strokeStyle = C.ink;
  // the fist, with folded fingers
  g.save(); g.translate(hx, hy); g.rotate(a + Math.PI / 2); g.fillStyle = skin; g.lineWidth = 3.8; F.rrect(g, -11, -15, 22, 19, 8); g.fill(); g.stroke(); g.lineWidth = 2.2; for (const x of [-4.5, 0.5, 5.5]) { g.beginPath(); g.moveTo(x, -14); g.lineTo(x, -7); g.stroke(); } g.restore();
  g.fillStyle = C.rose; g.lineWidth = 3.8; F.rrect(g, -40, -24, 14, 27, 5); g.fill(); g.stroke();   // the sleeve
  if (k > 0.7) { g.lineWidth = 2.4; g.beginPath(); g.arc(-9, -19 - b * 0.35, 7, -2.5, -0.7); g.stroke(); }
  // sweat, only while it holds
  if (u > 0.2 && u < 0.75) for (let i = 0; i < 3; i++) { const q = ((u - 0.2) * 4 + i / 3) % 1, x = -22 + i * 13 - q * 8 * (1 - i), y = -40 - Math.sin(q * Math.PI) * 13 + q * 6; g.fillStyle = "#4C9BE8"; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, y - 6); g.quadraticCurveTo(x + 5, y + 3, x, y + 4); g.quadraticCurveTo(x - 5, y + 3, x, y - 6); g.fill(); g.stroke(); }
  g.restore();
});
