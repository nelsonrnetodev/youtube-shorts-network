/* ch03-business prop "search-computer": a beige late-nineties tube computer running a bare search page: a search box, a word being typed
   and results dropping in, best one first. No name on the page.
   Contract: film_catalog.PROP_API["ch03-business"] — (g, p, t, api), centred on 0,0 inside about 700 × 700 px. */
F.prop("ch03-business", "search-computer", (g, p, t, api) => {
  const { C } = api, E = F.ease, up = E.back(F.seg(p, 0, 0.4)), on = F.seg(p, 0.3, 0.45), CASE = "#E4DAC1", DK = "#BBAE8E";
  const box = (x, y, w, h, col, r = 0) => { F.rrect(g, x, y, w, h, r); g.fillStyle = col; g.fill(); };
  api.shadow(g, 520, 120, 0, 14);
  g.save(); g.translate(0, 60); g.scale(1, up); g.translate(0, -60);
  // base unit, monitor, keyboard, mouse
  box(-215, -60, 430, 74, CASE, 8); box(-215, 2, 430, 12, DK, 6); box(70, -44, 124, 8, DK, 3); box(70, -28, 124, 8, DK, 3); F.circle(g, -186, -24, 8, F.noise(Math.floor(t * 7), 2) > 0.4 ? "#7CF0A8" : "#3D7A56"); box(-160, -30, 90, 12, DK, 3);
  box(-90, -84, 180, 26, DK, 6); box(-232, -430, 464, 352, CASE, 24); box(-232, -100, 464, 22, DK, 12); box(-206, -406, 412, 290, C.ink, 18);
  F.circle(g, 190, -94, 7, "#7CF0A8"); box(-206, 30, 340, 46, CASE, 8); box(-206, 66, 340, 10, DK, 5); for (let r = 0; r < 2; r++) for (let k = 0; k < 14; k++) box(-196 + k * 23, 37 + r * 15, 18, 10, DK, 2);
  F.stroke(g, [[190, 34], [196, 10], [180, -10]], DK, 5, 1, { smooth: true }); F.rrect(g, 166, 32, 48, 44, 20); g.fillStyle = CASE; g.fill(); F.stroke(g, [[190, 34], [190, 50]], DK, 3);
  // the page
  g.save(); F.rrect(g, -196, -396, 392, 270, 14); g.clip(); g.fillStyle = F.mix("#16201D", "#FBFAF5", on); g.fillRect(-196, -396, 392, 270);
  if (on > 0.5) {
    const cyc = (t * 0.32) % 1, ty = F.seg(cyc, 0.02, 0.3), hit = F.seg(cyc, 0.36, 0.42);
    F.rrect(g, -164, -366, 262, 44, 8); g.fillStyle = "#FFFFFF"; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 4; g.stroke();
    const n = Math.floor(ty * 9); for (let k = 0; k < n; k++) box(-150 + k * 19, -350, 13, 13, C.ink, 3); if (Math.sin(t * 8) > 0) box(-148 + n * 19, -355, 4, 22, C.bord);
    box(110, -366 + hit * (1 - hit) * 16, 58, 44, C.jade, 8); F.circle(g, 135, -347, 9, null, "#FFFFFF", 5); F.stroke(g, [[142, -340], [151, -331]], "#FFFFFF", 6);
    for (let k = 0; k < 4; k++) { const q = E.out3(F.seg(cyc, 0.42 + k * 0.05, 0.54 + k * 0.05)); if (q <= 0) continue; const y = -294 + k * 42 + (1 - q) * 30; g.globalAlpha = q; box(-164, y, [230, 190, 210, 160][k], 11, k ? "#3E62B8" : C.bord, 4); box(-164, y + 17, [318, 300, 280, 310][k], 7, "#C9C4B6", 3); g.globalAlpha = 1; }
  }
  g.fillStyle = "rgba(255,255,255,0.10)"; F.poly(g, [[-196, -396], [-40, -396], [-120, -126], [-196, -126]]); g.fill(); g.restore();
  g.restore();
});
