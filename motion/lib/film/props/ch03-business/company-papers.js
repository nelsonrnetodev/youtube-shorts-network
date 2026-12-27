/* ch03-business prop "company-papers": the sheet that turns a project into a company. Lines of text fill in, two people sign
   and a round seal comes down and stays, with a ribbon. Unbranded, no name on it.
   Contract: film_catalog.PROP_API["ch03-business"] — (g, p, t, api), centred on 0,0 inside about 700 × 700 px. */
F.prop("ch03-business", "company-papers", (g, p, t, api) => {
  const { C } = api, E = F.ease, up = E.back(F.seg(p, 0, 0.35)), fill = F.seg(p, 0.2, 0.65), seal = F.seg(p, 0.7, 0.9), INK = "#1D3C6E";
  api.shadow(g, 420, 120, 0, 14);
  g.save(); g.translate(0, -150); g.scale(up, up);
  g.save(); g.rotate(0.07); g.fillStyle = C.ivory2; g.fillRect(-190, -235, 380, 470); g.restore(); g.save(); g.rotate(-0.03 + Math.sin(t * 1.2) * 0.005);
  g.fillStyle = C.ivory; g.fillRect(-195, -240, 390, 480); g.strokeStyle = C.gilt; g.lineWidth = 5; g.strokeRect(-179, -224, 358, 448); g.lineWidth = 2; g.strokeRect(-169, -214, 338, 428);
  F.text(g, "NEW COMPANY", 0, -152, { family: "Playfair Display", size: 42, weight: 900, color: C.ink, align: "center", keep: true, free: true, stroke: "rgba(0,0,0,0)", lw: 1 });
  F.stroke(g, [[-80, -128], [80, -128]], C.gilt, 4);
  for (let k = 0; k < 7; k++) { const q = F.clamp(fill * 7 - k), w = [280, 262, 290, 240, 276, 288, 170][k]; F.stroke(g, [[-145, -94 + k * 24], [-145 + w * q, -94 + k * 24]], "rgba(60,48,36,0.5)", 7); }
  // two signatures, one after the other
  [[-140, 0], [16, 0.22]].forEach(([x, d], k) => { F.stroke(g, [[x, 122], [x + 124, 122]], "rgba(60,48,36,0.6)", 2.5); const s = Array.from({ length: 13 }, (_, i) => [x + 6 + i * 9.4, 112 - (i % 2 ? 30 : 2) * (0.35 + F.noise(i * 1.7, k * 5 + 2) * 0.9)]); F.stroke(g, s, INK, 4.5, F.seg(p, 0.35 + d, 0.6 + d), { smooth: true }); });
  // the seal comes down
  if (seal > 0) { const z = F.lerp(2.4, 1, E.out3(seal)); g.save(); g.translate(96, 176); g.globalAlpha = Math.min(1, seal * 2); g.scale(z, z); g.rotate(-0.12);
    g.fillStyle = C.bord; F.poly(g, [[-30, 20], [-46, 98], [-22, 82], [-4, 100], [2, 30]]); g.fill(); F.poly(g, [[30, 20], [46, 98], [22, 82], [4, 100], [-2, 30]]); g.fill();
    g.beginPath(); for (let k = 0; k < 48; k++) { const a = k / 48 * Math.PI * 2, r = k % 2 ? 58 : 66; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = C.gilt; g.fill();
    F.circle(g, 0, 0, 46, null, C.gilt2, 4); F.stroke(g, [[-22, 0], [-6, 18], [26, -20]], C.ink, 10);
    const q = (t * 0.5) % 1; g.beginPath(); g.arc(0, 0, 54, q * 6.28, q * 6.28 + 0.9); g.strokeStyle = "rgba(255,255,255,0.65)"; g.lineWidth = 6; g.stroke(); g.restore(); }
  g.restore(); g.restore();
});
