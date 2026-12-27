/* ch03-business prop "check": a paper bank check for $100,000, written by hand. The amount and the signature write themselves;
   the payee line stays an empty dashed box with a question mark: there is no company to put there. Unbranded.
   Contract: film_catalog.PROP_API["ch03-business"] — (g, p, t, api), centred on 0,0 inside about 700 × 700 px. */
F.prop("ch03-business", "check", (g, p, t, api) => {
  const { C } = api, E = F.ease, INK = "#1D3C6E", PAPER = "#F3EEDC", up = E.back(F.seg(p, 0, 0.4)), wr = F.seg(p, 0.3, 0.75), sg = F.seg(p, 0.6, 1);
  api.shadow(g, 600, 130, 0, 14);
  g.save(); g.translate(0, -90); g.rotate(-0.045 + Math.sin(t * 1.1) * 0.006); g.scale(up * 0.92, up * 0.92);
  F.rrect(g, -318, -158, 636, 316, 10); g.fillStyle = PAPER; g.fill(); g.save(); F.rrect(g, -318, -158, 636, 316, 10); g.clip();
  for (let k = 0; k < 26; k++) { const pts = []; for (let i = 0; i <= 32; i++) pts.push([-318 + i * 20, -158 + k * 14 + Math.sin(i * 0.55 + k * 0.7) * 5]); F.stroke(g, pts, "rgba(62,128,112,0.16)", 2.5); }
  g.fillStyle = "#2F6B5D"; g.fillRect(-318, -158, 636, 16); g.restore();
  F.rrect(g, -304, -130, 608, 274, 6); g.strokeStyle = "rgba(47,107,93,0.55)"; g.lineWidth = 3; g.stroke();
  const txt = (s, x, y, size, col, o = {}) => F.text(g, s, x, y, { family: "Inter", size, weight: 700, color: col, align: "left", keep: true, free: true, stroke: "rgba(0,0,0,0)", lw: 1, ...o });
  // the bank's little building, top left; the date, top right
  g.fillStyle = "#2F6B5D"; F.poly(g, [[-286, -92], [-256, -114], [-226, -92]]); g.fill(); for (let k = 0; k < 4; k++) g.fillRect(-280 + k * 14.5, -88, 7, 20); g.fillRect(-286, -66, 60, 6);
  F.stroke(g, [[-206, -98], [-90, -98]], "rgba(47,107,93,0.6)", 7); F.stroke(g, [[-206, -80], [-126, -80]], "rgba(47,107,93,0.4)", 6);
  txt("DATE", 128, -78, 17, "#5C6B62"); F.stroke(g, [[180, -74], [288, -74]], "#5C6B62", 2); txt("1998", 200, -82, 34, INK, { family: "Playfair Display", style: "italic" });
  // the payee: nobody
  const bl = 0.5 + 0.5 * Math.sin(t * 5);
  txt("PAY TO", -286, -18, 19, "#5C6B62"); g.save(); g.setLineDash([12, 9]); g.lineDashOffset = -t * 26; F.rrect(g, -198, -50, 268, 52, 8); g.fillStyle = F.rgba(C.bord, 0.08 + 0.1 * bl); g.fill(); g.strokeStyle = C.bord; g.lineWidth = 4; g.stroke(); g.restore();
  txt("?", -64, -9, 46, C.bord, { family: "Playfair Display", weight: 900, align: "center" });
  // the amount
  F.rrect(g, 84, -52, 208, 58, 6); g.fillStyle = "#FFFFFF"; g.fill(); g.strokeStyle = "#2F6B5D"; g.lineWidth = 3; g.stroke();
  g.save(); g.beginPath(); g.rect(84, -60, 208 * wr, 74); g.clip(); txt("$100,000", 188, -9, 42, INK, { family: "Playfair Display", weight: 900, align: "center" }); g.restore();
  F.stroke(g, [[-286, 54], [288, 54]], "#5C6B62", 2);
  const words = []; for (let i = 0; i <= 80; i++) { const u = i / 80; words.push([-276 + u * 400, 40 + Math.sin(i * 1.15) * (5 + 6 * F.noise(i * 0.35, 4)) - 3]); } F.stroke(g, words, INK, 4, wr, { smooth: true });
  // the signature, with its pen
  F.stroke(g, [[60, 116], [288, 116]], "#5C6B62", 2); F.stroke(g, [[-286, 116], [-60, 116]], "#5C6B62", 2);
  const sig = [[76, 108], [96, 66], [106, 112], [124, 86], [138, 110], [152, 90], [166, 108], [184, 62], [192, 110], [212, 92], [228, 108], [276, 98]];
  F.stroke(g, sig, INK, 5, sg, { smooth: true });
  const m = F.along(sig, sg), bob = sg >= 1 ? Math.sin(t * 1.6) * 5 : 0, nx = m[0] + (sg >= 1 ? 8 : 0), ny = m[1] + bob;
  g.save(); g.translate(nx, ny); g.rotate(0.62); F.poly(g, [[0, 0], [-10, -30], [10, -30]]); g.fillStyle = C.gilt; g.fill(); F.rrect(g, -13, -168, 26, 140, 8); g.fillStyle = C.ink; g.fill(); g.fillStyle = C.gilt; g.fillRect(-13, -92, 26, 8); g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(-8, -162, 4, 66); g.restore();
  g.restore();
});
