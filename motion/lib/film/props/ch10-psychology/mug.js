/* ch10-psychology prop "mug": a plain, chunky coffee mug with a big handle and slow steam. When the narration makes it
   yours (yours / got / owning) it hops, a ribbon ties itself round it and a price tag swings out on a string and grows.
   The tag is blank; it only shows a figure while the narration itself speaks it (sellers' $7, big; buyers' $3, small).
   In the date shots it stays plain. Contract: film_catalog.PROP_API["ch10-psychology"] — (g, t, api), standing on y = 0,
   about 70 × 60 px. */
F.prop("ch10-psychology", "mug", (g, t, api) => {
  const { C, FONT } = api, E = F.ease, TAU = Math.PI * 2, BLUE = "#6FB1F2", X = -6, W = 26, TOP = -52, RY = 6.5;
  const shot = ((F.data && F.data.shots) || []).filter((s) => t >= s.t0).pop(), words = (shot && shot.words) || [], kind = shot && shot.kind;
  const at = (re) => { const w = words.find((x) => re.test(String(x.text).toLowerCase())); return w ? w.start : null; };
  const since = (a, d) => (a == null ? 0 : F.seg(t, a, a + d));
  const own0 = kind === "date" ? null : at(/^\W*(yours|got|owning)/), own = since(own0, 0.45), sell = at(/^\W*seven|^\$?7\b/), buy = at(/^\W*buyers/), three = at(/^\W*three|^\$?3\b/);
  const pop = own > 0 ? E.back(own) : 0, hop = own0 == null ? 0 : F.env(t, own0, own0 + 0.5, 0.2, 0.25), big = kind === "date" ? 1 : 1.35;
  const low = since(buy, 0.4), grow = own0 == null ? 0 : F.lerp(0.75 + 0.45 * E.io2(since(own0 + 0.4, 1.4)), 0.84, E.io2(low));
  g.save(); g.scale(big, big); g.lineCap = g.lineJoin = "round"; g.strokeStyle = C.ink;
  g.translate(0, -9 * hop - Math.abs(Math.sin(t * 2.1)) * 1.1); g.rotate(Math.sin(t * 1.7) * 0.02 + hop * 0.07);
  // steam: two soft curls, thinning as they rise
  for (const k of [0, 1]) for (let j = 0; j < 9; j++) { const u = j / 8, y = TOP - 7 - u * 21; const x = X - 7 + k * 14 + Math.sin(u * 5 - t * 2.4 + k * 1.8) * 3.2; F.circle(g, x, y, 2.7 - u * 1.2, F.rgba("#A79DB8", 0.55 * (1 - u * 0.8))); }
  // the handle: one thick ink loop with the glaze inside it
  const loop = () => { g.beginPath(); g.moveTo(X + W - 3, -42); g.bezierCurveTo(X + W + 25, -47, X + W + 25, -9, X + W - 4, -13); };
  loop(); g.lineWidth = 14; g.stroke(); loop(); g.strokeStyle = BLUE; g.lineWidth = 6.6; g.stroke(); g.strokeStyle = C.ink;
  // the body
  const body = () => { g.beginPath(); g.moveTo(X - W, TOP); g.lineTo(X - W + 1, -13); g.quadraticCurveTo(X - W + 2, -1.5, X - W + 13, -0.5); g.quadraticCurveTo(X, 2, X + W - 13, -0.5); g.quadraticCurveTo(X + W - 2, -1.5, X + W - 1, -13); g.lineTo(X + W, TOP); g.closePath(); };
  body(); g.fillStyle = BLUE; g.fill(); g.save(); g.clip();
  g.fillStyle = "rgba(45,42,50,0.13)"; g.beginPath(); g.moveTo(X + 13, TOP); g.quadraticCurveTo(X + 17, -20, X + 6, 4); g.lineTo(X + 40, 4); g.lineTo(X + 40, TOP); g.closePath(); g.fill();
  g.fillStyle = "rgba(255,255,255,0.6)"; F.rrect(g, X - W + 6, TOP + 13, 4.6, 24, 2.3); g.fill();
  if (pop > 0.02) {        // the ribbon runs round the mug from the bow outwards
    g.beginPath(); g.moveTo(X - W * pop, -29); g.quadraticCurveTo(X, -22, X + W * pop, -29); g.lineWidth = 11.5; g.lineCap = "butt"; g.stroke(); g.strokeStyle = C.rose; g.lineWidth = 6.8; g.stroke(); g.strokeStyle = C.ink; g.lineCap = "round"; }
  g.restore(); body(); g.lineWidth = 4.2; g.stroke();
  // the mouth and the coffee
  g.beginPath(); g.ellipse(X, TOP, W, RY, 0, 0, TAU); g.fillStyle = "#D6EAFF"; g.fill(); g.stroke();
  g.beginPath(); g.ellipse(X, TOP + 1.4, W - 5.5, RY - 2.8, 0, 0, TAU); g.fillStyle = "#6B4030"; g.fill();
  if (pop > 0.02) {
    // the tag on its string, swinging from the bow: a wide swing at first, then a gentle one
    const age = Math.max(0, t - own0), a = 0.62 + Math.sin(age * 4.2) * (0.07 + 0.5 * Math.exp(-age * 1.6)), z = grow * E.back(since(own0 + 0.15, 0.4));
    if (z > 0.02) { g.save(); g.translate(X - W + 7, -27); g.rotate(a); g.scale(z, z);
      g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-2, 5, 0, 11); g.stroke();
      g.beginPath(); g.moveTo(-6, 7); g.lineTo(6, 7); g.lineTo(13, 15); g.lineTo(13, 38); g.quadraticCurveTo(13, 41, 10, 41); g.lineTo(-10, 41); g.quadraticCurveTo(-13, 41, -13, 38); g.lineTo(-13, 15); g.closePath();
      g.fillStyle = "#FFF1B5"; g.fill(); g.lineWidth = 3.4; g.stroke(); F.circle(g, 0, 13, 2.3, C.ink);
      const fig = three != null && t >= three ? "$3" : sell != null && t >= sell && !low ? "$7" : "";
      if (fig) { g.save(); g.translate(0, 28.5); g.rotate(-a); F.text(g, fig, 0, 6, { family: FONT.d, size: 19, weight: 800, color: C.ink, align: "center" }); g.restore(); }
      g.restore(); }
    g.save(); g.translate(X, -25.6); g.scale(pop, pop); g.fillStyle = C.rose; g.lineWidth = 3;       // the bow
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(s * 9, 13); g.lineTo(s * 3.5, 12); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(s * 5, -12, s * 17, -10, s * 14, 0); g.bezierCurveTo(s * 13, 7, s * 5, 5, 0, 0); g.closePath(); g.fill(); g.stroke(); }
    F.circle(g, 0, 0, 3.6, "#FF7F9C", C.ink, 2.6); g.restore();
  }
  g.restore();
});
