/* ch10-psychology prop "hard-puzzle": a jigsaw standing up with one hole left, and a last piece of the wrong shape that tries, turns,
   bumps and never goes in. */
F.prop("ch10-psychology", "hard-puzzle", (g, t, api) => {
  const { C } = api, A = 19, cols = ["#7DB9FF", "#6FD6B0", "#FF9F7A", "#B79CF0", C.rose, "#7DB9FF", "#FF9F7A", "#6FD6B0", "#B79CF0"];
  g.lineJoin = g.lineCap = "round"; g.strokeStyle = C.ink;
  // one side of a piece, with a knob out (1), in (-1) or flat (0)
  const side = (n, L) => { g.lineTo(L * 0.36, 0); if (n) g.bezierCurveTo(L * 0.26, -n * L * 0.3, L * 0.74, -n * L * 0.3, L * 0.64, 0); g.lineTo(L, 0); };
  const piece = (x, y, L, e, col) => { g.save(); g.translate(x - L / 2, y - L / 2); g.beginPath(); g.moveTo(0, 0);
    for (let k = 0; k < 4; k++) { side(e[k], L); g.translate(L, 0); g.rotate(Math.PI / 2); }
    g.closePath(); g.restore(); g.fillStyle = col; g.fill(); g.stroke(); };
  g.lineWidth = 3.4; g.fillStyle = "#FFFFFF"; F.rrect(g, -34, -63, 68, 64, 5); g.fill(); g.stroke();
  // eight pieces in place: [top, right, bottom, left]
  const h = (r, c) => ((r + c) % 2 ? 1 : -1), v = (r, c) => ((r * 2 + c) % 2 ? 1 : -1);
  g.lineWidth = 2.2;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { if (r === 1 && c === 2) continue;
    piece((c - 1) * A, -31 + (r - 1) * A, A, [r ? -v(r - 1, c) : 0, c < 2 ? h(r, c) : 0, r < 2 ? v(r, c) : 0, c ? -h(r, c - 1) : 0], cols[r * 3 + c]); }
  // the last piece: comes, does not fit, shakes, goes back, tries another way round
  const u = (t % 2.4) / 2.4, turn = Math.floor(t / 2.4), near = u < 0.35 ? F.smooth(u / 0.35) : u < 0.65 ? 1 : 1 - F.smooth((u - 0.65) / 0.35), bump = u > 0.35 && u < 0.65 ? Math.sin(u * 90) * 2 : 0;
  g.save(); g.translate(F.lerp(37, 24, near) + bump, F.lerp(-54, -33, near)); g.rotate(turn * 1.2 + 0.35 + (1 - near) * 0.5); g.lineWidth = 3;
  const s = (x0, y0) => { piece(x0, y0, A * 1.2, [1, 1, 1, 1], "#4C7BD9"); }; s(0, 0); g.restore();
  if (u > 0.35 && u < 0.65) { g.lineWidth = 2.6; g.strokeStyle = C.rose; for (let k = 0; k < 4; k++) { const a = -0.9 + k * 0.6; g.beginPath(); g.moveTo(26 + Math.cos(a) * 19, -33 + Math.sin(a) * 19); g.lineTo(26 + Math.cos(a) * 26, -33 + Math.sin(a) * 26); g.stroke(); } }
});
