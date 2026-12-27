/* ch03-business prop "name-bar": the answer typed into a search box, letter by letter, on a wooden stand, then the button is pressed.
   Plain lettering of the channel, no logo.
   Contract: film_catalog.PROP_API["ch03-business"] — (g, p, t, api), centred on 0,0 inside about 700 × 700 px. */
F.prop("ch03-business", "name-bar", (g, p, t, api) => {
  const { C } = api, E = F.ease, up = E.back(F.seg(p, 0, 0.4)), name = "Google", n = Math.ceil(F.seg(p, 0.35, 0.9) * name.length), ring = (t * 0.7) % 1;
  api.shadow(g, 460, 120, 0, 12);
  g.save(); g.translate(0, 60); g.scale(up, up); g.translate(0, -60);
  g.fillStyle = "#7A4E2E"; F.poly(g, [[-190, 60], [-150, -20], [150, -20], [190, 60]]); g.fill(); g.fillStyle = "#9A6838"; g.fillRect(-190, 50, 380, 14); g.fillStyle = "#7A4E2E"; g.fillRect(-22, -70, 44, 60);
  g.translate(0, -170 + Math.sin(t * 1.4) * 4);
  F.rrect(g, -262 - ring * 24, -100 - ring * 24, 524 + ring * 48, 200 + ring * 48, 60); g.strokeStyle = F.rgba(C.gilt, 0.7 * (1 - ring)); g.lineWidth = 6; g.stroke();
  F.rrect(g, -262, -100, 524, 200, 50); g.fillStyle = C.ivory; g.fill(); g.strokeStyle = C.gilt; g.lineWidth = 8; g.stroke();
  F.text(g, name.slice(0, n), -226, 36, { family: "Playfair Display", size: 104, weight: 900, color: C.ink, align: "left", keep: true, free: true, stroke: "rgba(0,0,0,0)", lw: 1 });
  const w = F.measure(g, name.slice(0, n), { family: "Playfair Display", size: 104, weight: 900 }); if (Math.sin(t * 7) > -0.2) { g.fillStyle = C.bord; g.fillRect(-220 + w, -46, 7, 92); }
  F.circle(g, 192, 0, 46, C.bord); F.circle(g, 186, -6, 16, null, C.ivory, 8); F.stroke(g, [[198, 6], [212, 20]], C.ivory, 10);
  g.restore();
});
