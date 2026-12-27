/* ch05-history — "Engraved Chronicle" (docs/production/art-direction/ch05-history.md)
 * History is told as a living copperplate chronicle: each beat is an engraving that etches
 * itself line by line on parchment, then the hatching floods in like ink. Archival paper
 * (telex strips, typed sheets, registry stamps) arrives on top of the engravings, and a brass
 * loupe inspects the detail that matters. Cuts roll the scroll down to the next plate. The
 * film ends on a broadsheet that holds every plate of the story.
 */
(function () {
  const F = window.F, E = F.ease, W = F.W, H = F.H, TAU = F.TAU;
  // the channel's own colours, then this channel's other looks (P-43: films rotate them)
  const C = F.palette({ parch: "#E8DCC2", parch2: "#D9C9A6", ink: "#2E2418", red: "#8C1C13", brass: "#B8860B", dust: "#5C5346" }, {
    cyanotype: { parch: "#1B4470", parch2: "#153659", ink: "#EAF2FA", red: "#FFB347", brass: "#E8C468", dust: "#B7CCE2" },
    sanguine: { parch: "#F1D3BE", parch2: "#E3BC9F", ink: "#6E2114", red: "#1F4E5F", brass: "#B5651D", dust: "#8E5646" },
    scraper: { parch: "#1D1A16", parch2: "#2A261F", ink: "#F0E6CF", red: "#E0523C", brass: "#D9A441", dust: "#A89C86" },
    sage: { parch: "#CBD5B8", parch2: "#B6C3A0", ink: "#1F3024", red: "#A3341F", brass: "#9A7B1C", dust: "#4F6152" },
  });
  const PLATE = F.shade(C.parch, 0.1);   // the page under a drawn shape
  const CARD = F.shade(C.parch, F.rgb(C.parch)[1] < 110 ? -0.32 : 0.35);   // slips, ribbons and the lens: lighter paper, or darker on a dark page
  const FONT = { d: "Libre Baskerville", t: "Special Elite" };
  const CY = 800;

  // ---------------------------------------------------------------- paper
  const parchTex = () => F.texture("parch", 540, 960, (g, w, h) => {
    const img = g.createImageData(w, h), tint = F.rgb(C.parch);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const n = F.fbm(x / 90, y / 90, 2, 4), f = F.fbm(x / 3, y / 40, 5, 2), k = (y * w + x) * 4, v = 0.95 + n * 0.05 + f * 0.035;
      img.data[k] = tint[0] * v; img.data[k + 1] = tint[1] * v; img.data[k + 2] = tint[2] * v; img.data[k + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  });
  const paper = (g, t, o = {}) => {
    g.drawImage(parchTex(), 0, 0, W, H);
    // foxing stains and a ruled chronicle margin
    F.each(9, 31, (i, a, b, c) => { const gr = g.createRadialGradient(a * W, b * H, 0, a * W, b * H, 60 + c * 140); gr.addColorStop(0, "rgba(120,80,30,0.10)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); });
    g.strokeStyle = F.rgba(C.red, 0.35); g.lineWidth = 2; g.beginPath(); g.moveTo(92, 0); g.lineTo(92, H); g.moveTo(100, 0); g.lineTo(100, H); g.stroke();
    if (o.page != null) F.text(g, `— ${["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"][o.page % 12]} —`, W / 2, 250, { family: FONT.d, size: 30, weight: 400, style: "italic", color: F.rgba(C.ink, 0.6), align: "center" });
  };
  const vign = (g) => F.vignette(g, 0.42, F.mix(C.parch, "#000000", 0.75), 0.5);
  /** the engraved plate: double rule, corner ornaments and a sky of fine horizontal lines */
  const frame = (g, t, p, o = {}) => {
    const x0 = 120, y0 = o.y0 || 300, x1 = W - 120, y1 = o.y1 || 1330;
    g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, (y1 - y0) * F.clamp(p * 1.3)); g.clip();
    for (let y = y0 + 8; y < y1; y += 7) { g.strokeStyle = F.rgba(C.ink, 0.13 + 0.1 * F.noise(y * 0.01, 2)); g.lineWidth = 1.3; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); }
    g.restore();
    const r = [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]];
    ink(g, r, p, 4, C.ink, 21); ink(g, [[x0 - 14, y0 - 14], [x1 + 14, y0 - 14], [x1 + 14, y1 + 14], [x0 - 14, y1 + 14], [x0 - 14, y0 - 14]], p, 1.6, C.ink, 22);
    for (const [cx, cy] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) { const a = F.seg(p, 0.7, 1); if (a > 0) { F.circle(g, cx, cy, 16 * a, C.parch, C.ink, 3); F.circle(g, cx, cy, 6 * a, C.red); } }
  };
  /** knock the sky out under a shape so the engraving reads as solid */
  const solid = (g, path, a = 1) => { if (a <= 0) return; g.save(); g.globalAlpha *= F.clamp(a); g.fillStyle = PLATE; g.beginPath(); path(g); g.fill(); g.restore(); };
  const SIZE = { submarine: 0.6, warship: 0.66, fleet: 0.66, map: 0.66, plane: 0.68, island: 0.82, torpedo: 0.62, trajectory: 0.66, burn: 0.8, ship: 0.85, crowd: 0.85, tower: 0.95, gear: 0.95 };

  // ---------------------------------------------------------------- engraving primitives
  const ink = (g, pts, p, lw = 3, col = C.ink, seed = 1) => F.stroke(g, F.wobble(pts, 1.6, seed), col, lw, p, { cap: "round" });
  const ring = (cx, cy, r, a0 = 0, a1 = TAU, n = 90) => F.arcPts(cx, cy, r, a0, a1, n);
  /** parallel hatching inside clip(), revealed by a sweep p; dense where shade(x, y) is high */
  const hatch = (g, clip, p, o = {}) => {
    if (p <= 0) return;
    const ang = o.ang == null ? -0.8 : o.ang, gap = o.gap || 9, R = o.r || 520, col = o.col || C.ink;
    g.save(); g.beginPath(); clip(g); g.clip();
    g.rotate(ang); g.strokeStyle = F.rgba(col, o.a || 0.75); g.lineWidth = o.lw || 1.6;
    const n = Math.floor(R * 2 / gap);
    for (let k = 0; k < n * p; k++) {
      const y = -R + k * gap; g.beginPath();
      for (let x = -R; x <= R; x += 30) { const yy = y + Math.sin(x * 0.02 + k) * 1.2; x === -R ? g.moveTo(x, yy) : g.lineTo(x, yy); }
      g.stroke();
    }
    g.restore();
  };
  const cross = (g, clip, p, o = {}) => { hatch(g, clip, p, o); hatch(g, clip, F.seg(p, 0.3, 1), { ...o, ang: (o.ang == null ? -0.8 : o.ang) + 1.5, gap: (o.gap || 9) * 1.4, a: 0.5 }); };

  // ---------------------------------------------------------------- the plates (local coords, about ±450)
  const PLATES = {};
  PLATES.orbiter = (g, p, t) => {
    const e1 = F.seg(p, 0, 0.5), e2 = F.seg(p, 0.35, 1);
    solid(g, (c) => { c.rect(-90, -110, 180, 220); c.moveTo(90, -30); c.lineTo(420, -70); c.lineTo(420, 50); c.lineTo(90, 30); c.closePath(); }, F.seg(p, 0.25, 0.55));
    // body
    ink(g, [[-90, -110], [90, -110], [90, 110], [-90, 110], [-90, -110]], e1, 4, C.ink, 2);
    cross(g, (c) => c.rect(-90, -110, 180, 220), e2, { gap: 10 });
    // solar wing with cell grid
    ink(g, [[90, -30], [420, -70], [420, 50], [90, 30]], e1, 3, C.ink, 3);
    for (let k = 1; k < 6; k++) { const x = 90 + k * 55; ink(g, [[x, -30 - k * 6.7], [x, 30 + k * 3.3]], F.seg(p, 0.2 + k * 0.05, 0.5 + k * 0.05), 1.6); }
    hatch(g, (c) => { c.moveTo(90, -30); c.lineTo(420, -70); c.lineTo(420, 50); c.lineTo(90, 30); c.closePath(); }, e2, { ang: 0.2, gap: 12, a: 0.5 });
    // dish
    ink(g, ring(-170, -150, 110, Math.PI * 0.6, Math.PI * 1.9), e1, 4, C.ink, 4);
    ink(g, [[-170, -150], [-60, -60]], e1, 3); ink(g, [[0, 110], [0, 190], [-40, 230], [40, 230]], e1, 3);
  };
  PLATES.mars = (g, p, t, o = {}) => {
    const r = o.r || 330, e1 = F.seg(p, 0, 0.45), e2 = F.seg(p, 0.3, 1);
    solid(g, (c) => c.arc(0, 0, r, 0, TAU), e1 * 2 - 0.5);
    ink(g, ring(0, 0, r), e1, 4, C.ink, 5);
    // shadow side: cross-hatch masked to a crescent
    cross(g, (c) => { c.arc(0, 0, r, 0, TAU); }, e2 * 0.35, { gap: 8, ang: -0.6 });
    g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip();
    hatch(g, (c) => { c.arc(r * 0.45, r * 0.25, r * 0.95, 0, TAU); }, e2, { gap: 7, ang: -0.6, a: 0.85 });
    g.restore();
    F.each(9, 41, (i, a, b, c) => { const ang = a * TAU, d = Math.sqrt(b) * r * 0.8; ink(g, ring(Math.cos(ang) * d, Math.sin(ang) * d, 12 + c * 34, 0, TAU, 30), F.seg(p, 0.4 + i * 0.05, 0.7 + i * 0.05), 2); });
  };
  PLATES.trajectory = (g, p, t, o = {}) => {
    const e1 = F.seg(p, 0, 0.4);
    solid(g, (c) => c.arc(-330, 300, 80, 0, TAU)); ink(g, ring(-330, 300, 80), e1, 4); hatch(g, (c) => c.arc(-330, 300, 80, 0, TAU), F.seg(p, 0.2, 0.6), { gap: 7 });
    F.text(g, "Earth", -330, 430, { family: FONT.d, size: 34, weight: 400, style: "italic", color: C.ink, align: "center", alpha: e1 });
    g.save(); g.translate(300, -300); g.scale(0.36, 0.36); PLATES.mars(g, F.seg(p, 0.15, 0.7), t); g.restore();
    F.text(g, "Mars", 300, -150, { family: FONT.d, size: 34, weight: 400, style: "italic", color: C.ink, align: "center", alpha: e1 });
    const arc = []; for (let k = 0; k <= 80; k++) { const u = k / 80; arc.push([F.lerp(-330, 300, u) + Math.sin(u * Math.PI) * 260, F.lerp(300, -300, u) + Math.sin(u * Math.PI) * 120]); }
    ink(g, arc, F.seg(p, 0.3, 0.8), 2.4, C.ink, 7);
    const fly = o.fly == null ? F.seg(p, 0.4, 1) : o.fly, [cx, cy] = F.along(arc, fly);
    if (fly > 0) { g.save(); g.translate(cx, cy); g.scale(0.16, 0.16); PLATES.orbiter(g, 1, t); g.restore(); }
    // dated waypoints along the path
    for (let k = 1; k < 9; k++) { const [x, y] = F.along(arc, k / 9); if (k / 9 < fly) F.circle(g, x, y, 5, C.red); }
  };
  PLATES.burn = (g, p, t) => {
    g.save(); g.translate(0, 900); PLATES.mars(g, p, t, { r: 800 }); g.restore();
    const e = F.seg(p, 0.3, 1), cx = -120 + e * 160, cy = -40 + e * 90;
    g.save(); g.translate(cx, cy); g.rotate(0.5); g.scale(0.36, 0.36); PLATES.orbiter(g, 1, t); g.restore();
    // flame streaks: engraved lines trailing behind
    F.each(26, 8, (i, a, b, c) => { const L = 120 + a * 340, off = (b - 0.5) * 120;
      ink(g, [[cx + 40 + off * 0.3, cy + off], [cx + 40 + L, cy + off - L * 0.55]], F.seg(e, c * 0.4, 0.6 + c * 0.4), 2 + c * 2, i % 4 ? C.ink : C.red, i); });
    F.each(30, 9, (i, a, b) => { const k = (a + t * 0.6) % 1; F.circle(g, cx + 60 + k * 420, cy - k * 260 + (b - 0.5) * 140, 3 + (1 - k) * 4, F.rgba(i % 3 ? C.ink : C.red, (1 - k) * e)); });
  };
  PLATES.ship = (g, p) => {
    const e1 = F.seg(p, 0, 0.5), e2 = F.seg(p, 0.3, 1);
    const hull = [[-380, 60], [380, 60], [300, 180], [-300, 180], [-380, 60]]; ink(g, hull, e1, 4); cross(g, (c) => F.poly(c, hull), e2, { gap: 9 });
    for (const x of [-180, 30, 230]) { ink(g, [[x, 60], [x, -360]], e1, 4); const sail = [[x - 130, -320], [x + 130, -320], [x + 150, 0], [x - 150, 0]]; ink(g, [...sail, sail[0]], e1, 3); hatch(g, (c) => F.poly(c, sail), e2 * 0.6, { gap: 14, ang: 1.4, a: 0.4 }); }
    for (let k = 0; k < 7; k++) ink(g, [[-450, 220 + k * 22], [450, 220 + k * 22]].map(([x, y], j) => [x, y + Math.sin(j * 3 + k) * 6]), F.seg(p, 0.2 + k * 0.05, 0.7 + k * 0.05), 1.6);
  };
  const waves = (g, p, y0 = 220, n = 6) => { for (let k = 0; k < n; k++) ink(g, Array.from({ length: 19 }, (_, j) => [-450 + j * 50, y0 + k * 26 + Math.sin(j * 1.1 + k * 2) * 7]), F.seg(p, k * 0.05, 0.5 + k * 0.05), 2); };
  PLATES.submarine = (g, p, t) => {   // hull, sail, periscope, screw, and the sea it hangs in
    const e1 = F.seg(p, 0, 0.55), e2 = F.seg(p, 0.3, 1), bob = Math.sin(t * 0.9) * 10; g.save(); g.translate(0, bob);
    const hull = []; for (let k = 0; k <= 60; k++) { const a = k / 60 * TAU; hull.push([Math.cos(a) * (Math.cos(a) > 0 ? 400 : 440), 40 + Math.sin(a) * 92]); }
    const sail = [[-70, -48], [-50, -190], [80, -190], [110, -46]], fin = [[-430, 40], [-470, -90], [-390, -90], [-340, -8]], fin2 = [[-430, 60], [-470, 170], [-390, 170], [-340, 96]];
    solid(g, (c) => { F.poly(c, hull); F.poly(c, sail); }, e1 * 2);
    ink(g, hull, e1, 5); ink(g, sail, e1, 5); ink(g, fin, e1, 4); ink(g, fin2, e1, 4); ink(g, [[10, -190], [10, -290], [44, -290]], e1, 5); ink(g, [[-20, -190], [-20, -250]], e1, 3);
    hatch(g, (c) => c.rect(-440, 44, 860, 96), 0, {}); hatch(g, (c) => { F.poly(c, hull); }, e2, { gap: 12, ang: 0.02, a: 0.5 }); hatch(g, (c) => F.poly(c, sail), e2, { gap: 9, ang: 1.5 });
    for (let k = 0; k < 6; k++) { const a = F.seg(e2, k * 0.1, 0.4 + k * 0.1); if (a > 0) F.circle(g, 250 - k * 90, 26, 13 * a, C.parch, C.ink, 3); }
    const sc = Math.cos(t * 6); ink(g, [[-452, 40 - 84 * sc], [-452, 40 + 84 * sc]], e1, 9); g.restore();
    F.each(16, 5, (i, a, b) => { const k = (a + t * 0.16) % 1; ink(g, ring(-460 - k * 60 + b * 90, 40 - k * 420, 5 + b * 9, 0, TAU, 14), e2, 2, F.rgba(C.ink, 1 - k)); });
    for (let k = 0; k < 4; k++) ink(g, Array.from({ length: 19 }, (_, j) => [-450 + j * 50, -420 + k * 24 + Math.sin(j * 1.2 + k + t * 1.5) * 8]), e1, 2);
  };
  PLATES.warship = (g, p, t, o = {}) => {   // a steel ship: stepped bridge, gun, mast and radar
    const e1 = F.seg(p, 0, 0.55), e2 = F.seg(p, 0.3, 1);
    const one = (x, y, k, lw) => { g.save(); g.translate(x, y + Math.sin(t * 1.1 + x) * 5); g.scale(k, k);
      const hull = [[-440, 40], [420, 20], [330, 170], [-400, 170], [-440, 40]], deck = [[-190, 38], [-190, -70], [-120, -70], [-120, -170], [70, -170], [90, -70], [170, -70], [180, 30]];
      solid(g, (c) => { F.poly(c, hull); F.poly(c, deck); }, e1 * 2); ink(g, hull, e1, lw); ink(g, deck, e1, lw); cross(g, (c) => F.poly(c, hull), e2, { gap: 11 }); hatch(g, (c) => F.poly(c, deck), e2, { gap: 12, ang: 1.57, a: 0.5 });
      ink(g, [[-20, -170], [-20, -400]], e1, lw); ink(g, [[-90, -300], [50, -300]], e1, lw - 1); const r = Math.cos(t * 2.2) * 70; ink(g, [[-20 - r, -400], [-20 + r, -400]], e1, lw + 3);
      ink(g, [[230, 26], [230, -30], [300, -30], [310, 22]], e1, lw); ink(g, [[296, -18], [420, -54]], e1, lw + 3); ink(g, [[-270, 36], [-270, -20], [-330, -20], [-340, 38]], e1, lw); ink(g, [[-326, -10], [-430, -40]], e1, lw + 3);
      for (let q = 0; q < 5; q++) if (e2 > 0.2) F.circle(g, -92 + q * 36, -124, 9, C.red); g.restore(); };
    if (o.fleet) { one(-250, -190, 0.42, 6); one(260, -210, 0.38, 6); } one(0, 40, 1, 4.5); waves(g, p, 214, 7);
  };
  PLATES.fleet = (g, p, t) => PLATES.warship(g, p, t, { fleet: true });   // three ships; draw=warship is one ship alone
  PLATES.torpedo = (g, p, t) => {   // the weapon itself, running, with a warning band
    const e1 = F.seg(p, 0, 0.55), e2 = F.seg(p, 0.3, 1); g.save(); g.rotate(-0.1); g.translate(Math.sin(t * 2) * 8, 0);
    const b = [[-330, -84], [250, -84]]; for (let k = 0; k <= 16; k++) { const a = -Math.PI / 2 + k / 16 * Math.PI; b.push([250 + Math.cos(a) * 170, Math.sin(a) * 84]); } b.push([-330, 84], [-420, 34], [-420, -34], [-330, -84]);
    solid(g, (c) => F.poly(c, b), e1 * 2); ink(g, b, e1, 5); hatch(g, (c) => F.poly(c, b), e2, { gap: 11, ang: 0.02, a: 0.5 });
    g.save(); g.globalAlpha *= e2; g.fillStyle = C.red; g.fillRect(110, -84, 60, 168); g.restore(); for (const x of [110, 170, -180]) ink(g, [[x, -84], [x, 84]], e1, 4);
    ink(g, [[-350, -70], [-440, -170], [-380, -170], [-280, -84]], e1, 4); ink(g, [[-350, 70], [-440, 170], [-380, 170], [-280, 84]], e1, 4);
    const s = Math.cos(t * 9) * 78; ink(g, [[-436, -s], [-436, s]], e1, 9); g.restore();
    F.each(22, 9, (i, a, c) => { const k = (a + t * 0.8) % 1; ink(g, ring(-450 - k * 260, 60 + (c - 0.5) * 140 - k * 30, 6 + c * 12, 0, TAU, 14), e2, 2.5, F.rgba(C.ink, 1 - k)); });
  };
  PLATES.tower = (g, p) => {
    const e1 = F.seg(p, 0, 0.5), e2 = F.seg(p, 0.3, 1);
    for (let k = 0; k < 6; k++) { const w = 260 - k * 30, y = 300 - k * 110, box = [[-w / 2, y], [w / 2, y], [w / 2, y - 110], [-w / 2, y - 110], [-w / 2, y]]; ink(g, box, F.seg(e1, k * 0.1, 0.5 + k * 0.1), 3); hatch(g, (c) => c.rect(0, y - 110, w / 2, 110), e2, { gap: 8, ang: 1.57 }); }
    ink(g, [[-420, 300], [420, 300]], e1, 4);
  };
  PLATES.crowd = (g, p) => {
    F.each(22, 3, (i, a, b) => { const x = -420 + i * 40 + (a - 0.5) * 20, y = 200 + (i % 3) * 30, h = 150 + b * 60, e = F.seg(p, i * 0.025, 0.4 + i * 0.025);
      ink(g, ring(x, y - h, 20, 0, TAU, 24), e, 2.5); ink(g, [[x - 26, y], [x - 20, y - h + 24], [x + 20, y - h + 24], [x + 26, y]], e, 2.5);
      hatch(g, (c) => { c.moveTo(x - 26, y); c.lineTo(x - 20, y - h + 24); c.lineTo(x + 20, y - h + 24); c.lineTo(x + 26, y); c.closePath(); }, F.seg(p, 0.4, 1), { gap: 6 }); });
  };
  PLATES.gear = (g, p, t) => {
    const e1 = F.seg(p, 0, 0.5);
    for (const [x, y, r, sp] of [[-140, 0, 200, 1], [190, -150, 130, -1.5]]) {
      const pts = []; for (let k = 0; k <= 240; k++) { const a = k / 240 * TAU + t * 0.2 * sp, rr = r + (Math.sin(a * (r / 12)) > 0 ? 18 : 0); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
      ink(g, pts, e1, 3); cross(g, (c) => c.arc(x, y, r * 0.8, 0, TAU), F.seg(p, 0.3, 1), { gap: 9 });
    }
  };
  // generic plates: any history topic falls back to one of these (see ALIAS)
  PLATES.document = (g, p) => {
    const e1 = F.seg(p, 0, 0.5), e2 = F.seg(p, 0.3, 1), pg = [[-300, -400], [260, -400], [320, -340], [320, 400], [-300, 400], [-300, -400]];
    solid(g, (c) => F.poly(c, pg), e1 * 2); ink(g, pg, e1, 4, C.ink, 31); ink(g, [[260, -400], [260, -340], [320, -340]], e1, 2.5);
    for (let k = 0; k < 13; k++) { const y = -300 + k * 48, w = k === 0 ? 300 : (k % 4 === 3 ? 380 : 520); ink(g, [[-240, y], [-240 + w, y]], F.seg(e2, k * 0.05, 0.4 + k * 0.05), k === 0 ? 6 : 2.4, C.ink, 40 + k); }
    ink(g, F.arcPts(140, 300, 70, 0, TAU, 40), F.seg(p, 0.7, 1), 4, C.red, 33); hatch(g, (c) => c.arc(140, 300, 66, 0, TAU), F.seg(p, 0.75, 1), { gap: 6, col: C.red, a: 0.7 });
    ink(g, [[-240, 330], [-150, 300], [-90, 340], [-20, 290]], F.seg(p, 0.6, 0.95), 3, C.ink, 34);
  };
  PLATES.city = (g, p) => {
    const e1 = F.seg(p, 0, 0.55), e2 = F.seg(p, 0.35, 1);
    F.each(9, 51, (i, a, b) => { const w = 70 + a * 50, x = -430 + i * 98, h = 180 + b * 360, y = 300, box = [[x, y], [x, y - h], [x + w, y - h], [x + w, y]];
      ink(g, box, F.seg(e1, i * 0.05, 0.5 + i * 0.05), 3, C.ink, 50 + i);
      if (i % 3 === 1) ink(g, [[x, y - h], [x + w / 2, y - h - 90], [x + w, y - h]], F.seg(e1, 0.3, 1), 3);
      hatch(g, (c) => c.rect(x + w * 0.55, y - h, w * 0.45, h), e2, { gap: 7, ang: 1.57 });
      for (let r = 0; r < h / 70 - 1; r++) ink(g, [[x + 14, y - h + 40 + r * 70], [x + w * 0.45, y - h + 40 + r * 70]], F.seg(e2, 0.2, 0.8), 2); });
    ink(g, [[-460, 300], [460, 300]], e1, 5);
  };
  PLATES.portrait = (g, p) => {
    const e1 = F.seg(p, 0, 0.55), e2 = F.seg(p, 0.35, 1);
    ink(g, F.arcPts(0, 0, 400, 0, TAU, 120).map(([x, y]) => [x * 0.8, y]), e1, 4, C.ink, 60);
    const head = F.arcPts(0, -120, 120, 0, TAU, 60).map(([x, y]) => [x * 0.85, y]);
    solid(g, (c) => F.poly(c, head), e1 * 2); ink(g, head, e1, 4, C.ink, 61);
    const bust = [[-260, 330], [-230, 120], [-80, 40], [80, 40], [230, 120], [260, 330]]; ink(g, bust, e1, 4, C.ink, 62);
    cross(g, (c) => F.poly(c, bust), e2, { gap: 8 }); hatch(g, (c) => c.arc(30, -110, 115, 0, TAU), F.seg(e2, 0, 0.7), { gap: 7, ang: -0.4, a: 0.6 });
    ink(g, [[-60, 40], [0, 130], [60, 40]], F.seg(p, 0.5, 0.9), 3);
  };
  PLATES.crown = (g, p) => {
    const e1 = F.seg(p, 0, 0.5), e2 = F.seg(p, 0.3, 1), c0 = [[-300, 160], [-340, -160], [-170, 0], [0, -240], [170, 0], [340, -160], [300, 160], [-300, 160]];
    solid(g, (c) => F.poly(c, c0), e1 * 2); ink(g, c0, e1, 5, C.ink, 70); cross(g, (c) => F.poly(c, c0), e2, { gap: 9 });
    ink(g, [[-310, 230], [310, 230], [300, 160], [-300, 160], [-310, 230]], e1, 4);
    for (const [x, y] of [[-340, -160], [0, -240], [340, -160]]) { const a = F.seg(p, 0.6, 0.9); if (a > 0) F.circle(g, x, y - 30, 26 * a, C.parch, C.ink, 4); }
    for (const x of [-180, 0, 180]) { const a = F.seg(p, 0.7, 1); if (a > 0) F.circle(g, x, 195, 18 * a, C.red); }
  };
  PLATES.train = (g, p, t) => {
    const e1 = F.seg(p, 0, 0.5), e2 = F.seg(p, 0.3, 1), body = [[-420, 120], [-420, -60], [120, -60], [120, -200], [330, -200], [330, 120], [-420, 120]];
    solid(g, (c) => F.poly(c, body), e1 * 2); ink(g, body, e1, 4, C.ink, 80); cross(g, (c) => F.poly(c, body), e2, { gap: 9 });
    ink(g, [[-300, -60], [-300, -200], [-230, -200], [-230, -60]], e1, 4); ink(g, [[330, 120], [430, 120], [330, 0]], e1, 3);
    for (const x of [-320, -150, 30, 220]) { ink(g, F.arcPts(x, 140, 70, 0, TAU, 40), e1, 4); const a = t * 2; ink(g, [[x, 140], [x + Math.cos(a) * 60, 140 + Math.sin(a) * 60]], e1, 3); }
    ink(g, [[-460, 215], [460, 215]], e1, 5);
    F.each(6, 81, (i, a) => { const k = (a + t * 0.3) % 1, r = 30 + k * 90; F.circle(g, -265 - k * 120, -240 - k * 260, r, null, F.rgba(C.ink, 0.5 * (1 - k) * e2), 2.5); });
  };
  PLATES.coin = (g, p, t) => {
    const e1 = F.seg(p, 0, 0.5), e2 = F.seg(p, 0.3, 1);
    solid(g, (c) => c.arc(0, 0, 340, 0, TAU), e1 * 2); ink(g, ring(0, 0, 340), e1, 5, C.ink, 90); ink(g, ring(0, 0, 300), e1, 2.5, C.ink, 91);
    for (let k = 0; k < 72; k++) { const a = k / 72 * TAU; if (k / 72 < e1) ink(g, [[Math.cos(a) * 310, Math.sin(a) * 310], [Math.cos(a) * 335, Math.sin(a) * 335]], 1, 1.6); }
    const prof = F.arcPts(0, -20, 150, 0, TAU, 50).map(([x, y]) => [x * 0.8, y]); ink(g, prof, e1, 4, C.ink, 92);
    cross(g, (c) => F.poly(c, prof), e2, { gap: 7 }); ink(g, [[-150, 200], [-60, 130], [60, 130], [150, 200]], e1, 4);
  };
  PLATES.map = (g, p) => {
    const e1 = F.seg(p, 0, 0.6), e2 = F.seg(p, 0.35, 1), land = [];
    for (let k = 0; k <= 70; k++) { const a = k / 70 * TAU, r = 260 + Math.sin(a * 3) * 70 + Math.sin(a * 7 + 1) * 30; land.push([Math.cos(a) * r * 1.2, Math.sin(a) * r]); }
    solid(g, (c) => F.poly(c, land), e1 * 2); ink(g, land, e1, 4, C.ink, 100); hatch(g, (c) => F.poly(c, land), e2, { gap: 8, a: 0.5 });
    for (let k = 1; k < 4; k++) ink(g, land.map(([x, y]) => [x * (1 + k * 0.08), y * (1 + k * 0.08)]), F.seg(p, 0.2 + k * 0.1, 0.6 + k * 0.1), 1.4, F.rgba(C.ink, 0.6));
    const rose = F.seg(p, 0.5, 0.9); if (rose > 0) for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, r = k % 2 ? 50 : 110; ink(g, [[300, -330], [300 + Math.cos(a) * r, -330 + Math.sin(a) * r]], rose, 3, k ? C.ink : C.red); }
    const x = F.seg(p, 0.7, 1); ink(g, [[-80, -40], [0, 40]], x, 8, C.red, 101); ink(g, [[0, -40], [-80, 40]], F.seg(x, 0.4, 1), 8, C.red, 102);
  };
  PLATES.bridge = (g, p) => {
    const e1 = F.seg(p, 0, 0.5), e2 = F.seg(p, 0.3, 1);
    ink(g, [[-460, 0], [460, 0]], e1, 6, C.ink, 110); ink(g, [[-460, 30], [460, 30]], e1, 3);
    for (const x of [-220, 220]) { ink(g, [[x - 30, 330], [x - 30, -300], [x + 30, -300], [x + 30, 330]], e1, 4); hatch(g, (c) => c.rect(x, -300, 30, 630), e2, { gap: 7, ang: 1.57 }); }
    const cab = []; for (let k = 0; k <= 60; k++) { const x = F.lerp(-460, 460, k / 60), u = Math.abs((x + 220) / 220 - 1); cab.push([x, Math.abs(x) < 220 ? -300 + (1 - Math.pow(x / 220, 2)) * 280 : -300 + Math.pow((Math.abs(x) - 220) / 240, 1.2) * 300]); void u; }
    ink(g, cab, F.seg(p, 0.2, 0.7), 3, C.ink, 111);
    for (let k = 1; k < 30; k++) { const [x, y] = cab[k * 2]; ink(g, [[x, y], [x, 0]], F.seg(p, 0.4 + k * 0.01, 0.7 + k * 0.01), 1.4); }
    for (let k = 0; k < 6; k++) ink(g, [[-460, 360 + k * 20], [460, 360 + k * 20]].map(([x, y], j) => [x, y + Math.sin(j * 2 + k) * 5]), F.seg(p, 0.3 + k * 0.05, 0.8), 1.5);
  };
  PLATES.plane = (g, p, t) => {
    const e1 = F.seg(p, 0, 0.5), e2 = F.seg(p, 0.3, 1), fus = [[-400, 0], [-300, -50], [330, -40], [420, 0], [330, 40], [-300, 50], [-400, 0]];
    const wing = [[-40, 0], [120, -330], [200, -330], [120, 0], [200, 330], [120, 330], [-40, 0]];
    solid(g, (c) => { F.poly(c, fus); F.poly(c, wing); }, e1 * 2); ink(g, wing, e1, 4, C.ink, 121); ink(g, fus, e1, 4, C.ink, 120);
    cross(g, (c) => F.poly(c, fus), e2, { gap: 9 }); hatch(g, (c) => F.poly(c, wing), e2, { gap: 11, ang: 0.3, a: 0.5 });
    ink(g, [[-360, -20], [-420, -160], [-370, -160], [-300, -40]], e1, 3); ink(g, [[-360, 20], [-420, 160], [-370, 160], [-300, 40]], e1, 3);
    const pr = t * 14; ink(g, [[430, -90 * Math.cos(pr)], [430, 90 * Math.cos(pr)]], e1, 6, C.ink);
  };
  // the writer names subjects freely: map words to the closest plate, unknown -> document
  const ALIAS = [[/\bfleet|\bnavy|convoy|warships|destroyers|battleships/, "fleet"], [/submarine|\bsub\b|u-?boat/, "submarine"], [/destroyer|warship|battleship|cruiser|frigate|carrier/, "warship"], [/torpedo|missile|warhead|\bbomb|nuclear|nuke/, "torpedo"], [/orbit|satellite|probe|space|rocket/, "orbiter"], [/mars|planet|moon|earth|globe/, "mars"], [/path|route|course|journey|voyage|trajectory/, "trajectory"],
    [/burn|fire|flame|crash|explo/, "burn"], [/ship|boat|vessel|sail|fleet|titanic|navy/, "ship"], [/tower|pyramid|monument|temple|castle|wall/, "tower"],
    [/crowd|people|army|soldier|worker|protest|riot/, "crowd"], [/gear|machine|engine|clock|factory|invent/, "gear"], [/doc|letter|treaty|law|paper|book|decree|record|telegram|note|contract/, "document"],
    [/city|town|street|building|skyline|village/, "city"], [/king|queen|emperor|man|woman|person|leader|portrait|face|president|general|inventor/, "portrait"],
    [/crown|throne|royal|empire|kingdom/, "crown"], [/train|rail|locomotive|railway/, "train"], [/coin|money|gold|bank|tax|price|cash|silver/, "coin"],
    [/map|land|border|island|country|continent|territor/, "map"], [/bridge|canal|dam|road/, "bridge"], [/plane|aircraft|flight|air|jet|zeppelin|balloon/, "plane"]];
  const plateOf = (name) => { const n = String(name || "").toLowerCase().trim(); if (PLATES[n]) return n; for (const [re, k] of ALIAS) if (re.test(n)) return k; return "document"; };
  const plate = (g, name, p, t, o) => PLATES[plateOf(name)](g, p, t, o);

  // ---------------------------------------------------------------- archival paper
  const sheet = (g, x, y, w, h, rot, fn) => {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.shadowColor = "rgba(40,25,5,0.35)"; g.shadowBlur = 24; g.shadowOffsetY = 10; g.fillStyle = CARD; g.fillRect(-w / 2, -h / 2, w, h); g.shadowColor = "transparent";
    g.strokeStyle = F.rgba(C.dust, 0.25); g.lineWidth = 1; for (let yy = -h / 2 + 60; yy < h / 2; yy += 44) { g.beginPath(); g.moveTo(-w / 2 + 30, yy); g.lineTo(w / 2 - 30, yy); g.stroke(); }
    fn(g, w, h); g.restore();
  };
  const typed = (g, s, x, y, p, size = 44, col = C.ink, align = "left") => F.text(g, F.typed(s, p), x, y, { family: FONT.t, size, weight: 400, color: col, align });
  const stamp = (g, txt, sub, x, y, p, rot = -0.14) => {
    if (p <= 0 || F.lost(g, x, y, 340)) return; g.save(); g.translate(x, y); g.rotate(rot); const k = F.lerp(1.7, 1, E.out3(p)); g.scale(k, k); g.globalAlpha = F.clamp(p * 1.4) * 0.92;
    const o = { family: FONT.t, size: 64, weight: 400 }, w = Math.max(F.measure(g, txt, o), F.measure(g, sub, { ...o, keep: true, size: 34 })) + 70;
    g.strokeStyle = C.red; g.lineWidth = 7; F.rrect(g, -w / 2, -80, w, sub ? 160 : 110, 10); g.stroke(); g.lineWidth = 2; F.rrect(g, -w / 2 + 10, -70, w - 20, sub ? 140 : 90, 6); g.stroke();
    F.text(g, txt, 0, 2, { ...o, keep: true, color: C.red, align: "center" }); if (sub) F.text(g, sub.toUpperCase(), 0, 56, { ...o, keep: true, size: 34, color: C.red, align: "center" });
    // ink voids
    g.globalCompositeOperation = "destination-out"; F.each(40, 5, (i, a, b, c) => F.circle(g, (a - 0.5) * w, (b - 0.5) * 150, 2 + c * 5, "rgba(0,0,0,0.6)")); g.restore();
  };
  const cartouche = (g, txt, y, p, size = 66) => {
    if (p <= 0) return; const o = { family: FONT.d, size, weight: 700 }, w = Math.min(900, F.measure(g, txt, o) + 120), z = F.fit(g, txt, 840, o);
    g.save(); g.globalAlpha = F.clamp(p * 2);
    const half = (w / 2) * E.out3(p);
    g.fillStyle = CARD; g.beginPath(); g.moveTo(W / 2 - half - 40, y - 60); g.lineTo(W / 2 + half + 40, y - 60); g.lineTo(W / 2 + half + 10, y + 1); g.lineTo(W / 2 + half + 40, y + 50); g.lineTo(W / 2 - half - 40, y + 50); g.lineTo(W / 2 - half - 10, y + 1); g.closePath(); g.fill();
    g.strokeStyle = C.ink; g.lineWidth = 3; g.stroke();
    g.beginPath(); g.rect(W / 2 - half, y - 70, half * 2, 130); g.clip();
    F.text(g, txt, W / 2, y + 20, { ...o, size: z, color: C.ink, align: "center" }); g.restore();
  };
  /** brass loupe: magnifies whatever draw(g) paints, around screen point (lx, ly) */
  const loupe = (g, lx, ly, r, mag, draw) => {
    g.save(); g.beginPath(); g.arc(lx, ly, r, 0, TAU); g.clip();
    g.fillStyle = CARD; g.fillRect(lx - r, ly - r, r * 2, r * 2);
    g.translate(lx, ly); g.scale(mag, mag); g.translate(-lx, -ly); const wt = F.watch; F.watch = false; draw(g); F.watch = wt;   // clipped by the lens: not a cut text
    g.restore();
    const gl = g.createRadialGradient(lx - r * 0.4, ly - r * 0.4, 0, lx, ly, r); gl.addColorStop(0, "rgba(255,255,255,0.25)"); gl.addColorStop(0.7, "rgba(255,255,255,0)"); gl.addColorStop(1, "rgba(60,40,10,0.25)");
    g.fillStyle = gl; F.circle(g, lx, ly, r, gl);
    F.circle(g, lx, ly, r + 8, null, C.brass, 16); F.circle(g, lx, ly, r + 16, null, "#7A5A0A", 3);
    g.save(); g.translate(lx, ly); g.rotate(0.8); g.fillStyle = "#4A3218"; F.rrect(g, r + 14, -22, 230, 44, 18); g.fill(); g.fillStyle = C.brass; g.fillRect(r + 14, -24, 30, 48); g.restore();
  };

  // ---------------------------------------------------------------- shots
  const shots = {};
  const camPlate = (g, t, s, e, name, o = {}) => {
    const [sp0, sp1] = F.spoken(s), p = F.lerp(F.look ? 0.34 : 0, 1, F.tw(t, s.t0 - 0.2, F.lerp(sp0, sp1, o.etch || 0.6), E.out2));   // never an empty plate: a third is already etched
    frame(g, t, F.tw(t, s.t0 - 0.3, s.t0 + 0.9, E.out2));
    g.save(); g.beginPath(); g.rect(120, 300, W - 240, 1030); g.clip();
    const z = 1.3 * (SIZE[plateOf(name)] || 1) * F.lerp(o.z0 || 1.0, o.z1 || 1.12, E.io2(e.p)), d = F.drift(t, 8, s.i + 3);
    g.save(); g.translate(W / 2 + d.x + (o.dx || 0), CY + d.y + (o.dy || 0)); g.rotate(d.r); g.scale(z, z); plate(g, name, p, t, o); g.restore();
    g.restore(); return p;
  };
  /** [stamp: Sept. 23, 1999 | Last contact ; draw=orbiter] */
  shots.stamp = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s); paper(g, t, { page: s.i });
    const name = F.kv(s, "draw", "orbiter"); camPlate(g, t, s, e, name, { z0: s.i ? 1.0 : 1.25, z1: 1.05, etch: 0.45 });
    // signal rings leaving the craft until the line goes quiet
    const quiet = F.cueText(s, "silence", sp1 - 0.6);
    if (name === "orbiter") F.each(5, 2, (i) => { const k = ((t * 0.7 + i / 5) % 1); if (t > quiet + k * 0.6) return; ink(g, ring(W / 2 - 170, CY - 150, 130 + k * 420, Math.PI * 0.9, Math.PI * 1.5, 40), 1, 3 * (1 - k), F.rgba(C.ink, 1 - k)); });
    stamp(g, F.arg(s, 0, ""), F.arg(s, 1, ""), W / 2 + 60, 1210, F.seg(t, F.cueText(s, F.arg(s, 0, "").split(" ")[0], sp0), F.cueText(s, F.arg(s, 0, "").split(" ")[0], sp0) + 0.3));
    if (name === "orbiter" && t > quiet) typed(g, "— SIGNAL LOST —", W / 2, 420, F.seg(t, quiet, quiet + 0.8), 46, C.red, "center");   // only the orbiter film loses its signal (the line showed on every stamp until 2026-12-21)
    vign(g);
  };
  /** [plate: Title | label ; draw=trajectory|orbiter|mars|burn|ship|tower|crowd|gear] */
  shots.plate = (g, s, t, e) => {
    const [sp0] = F.spoken(s); paper(g, t, { page: s.i });
    camPlate(g, t, s, e, F.kv(s, "draw", "gear"), { z0: 1.12, z1: 0.96, etch: 0.75 });
    cartouche(g, F.arg(s, 0, ""), 300, F.seg(t, sp0 + 0.2, sp0 + 1.0));
    const l = F.arg(s, 1, ""); if (l) F.text(g, F.typed(l, F.seg(t, sp0 + 1.0, sp0 + 2.2)), W / 2, 1300, { family: FONT.d, size: 42, weight: 400, style: "italic", color: C.ink, align: "center", stroke: PLATE, lw: 10 });
    vign(g);
  };
  /** [split: Ground | English units | Onboard | Metric] — two archival sheets disagree */
  shots.split = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s); paper(g, t, { page: s.i });
    const ta = Math.min(F.cueText(s, F.arg(s, 0, ""), sp0), sp0 + 0.3), tb = Math.min(F.cueText(s, F.arg(s, 2, ""), F.lerp(sp0, sp1, 0.45)), F.lerp(sp0, sp1, 0.45));   // never two empty sheets
    const pa = F.tw(t, s.t0 - 0.1, s.t0 + 0.6, E.out3), pb = F.tw(t, s.t0 + 0.2, s.t0 + 0.9, E.out3), z = F.lerp(1, 1.06, e.p);
    g.save(); g.translate(W / 2, CY); g.scale(z, z); g.translate(-W / 2, -CY);
    sheet(g, (F.look ? 325 : 300) - (1 - pa) * 700, CY - 60, F.look ? 426 : 440, 640, -0.06, (g2) => {
      typed(g2, F.arg(s, 0, "").toUpperCase(), -180, -230, F.seg(t, s.t0, s.t0 + 0.4), 44); typed(g2, F.arg(s, 1, ""), -180, -100, F.seg(t, ta + 0.4, ta + 1.4), 52, C.ink);
      g2.save(); g2.translate(-6, F.look ? 110 : 120); g2.scale(F.look ? 0.5 : 0.42, F.look ? 0.5 : 0.42); plate(g2, F.kv(s, "a", "document"), F.seg(t, s.t0 - 0.2, s.t0 + 0.9), t); g2.restore(); });
    sheet(g, (F.look ? 755 : 780) + (1 - pb) * 700, CY + 40, F.look ? 426 : 440, 640, 0.05, (g2) => {
      typed(g2, F.arg(s, 2, "").toUpperCase(), -180, -230, F.seg(t, s.t0 + 0.6, s.t0 + 1), 44); typed(g2, F.arg(s, 3, ""), -180, -100, F.seg(t, tb + 0.4, tb + 1.4), 52, C.ink);
      g2.save(); g2.translate(0, F.look ? 110 : 120); g2.scale(F.look ? 0.44 : 0.3, F.look ? 0.44 : 0.3); plate(g2, F.kv(s, "b", "document"), F.seg(t, s.t0 + 0.5, s.t0 + 1.9), t); g2.restore(); });
    g.restore();
    // red-pencil "≠" scribbled between them
    const ne = F.seg(t, tb + 1.0, tb + 1.8);
    ink(g, [[480, CY - 40], [600, CY - 40]], ne, 9, C.red, 3); ink(g, [[480, CY + 10], [600, CY + 10]], F.seg(ne, 0.3, 0.7), 9, C.red, 4); ink(g, [[590, CY - 110], [490, CY + 80]], F.seg(ne, 0.6, 1), 9, C.red, 5);
    vign(g);
  };
  /** [telex: Units never translated | GROUND → ORBITER] — a telex strip feeds out and types */
  shots.telex = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s); paper(g, t, { page: s.i });
    const feed = F.tw(t, s.t0, sp1, E.lin), len = 700 + feed * 420, rot = -0.04;
    g.save(); g.translate(W / 2, 330); g.rotate(rot);
    g.shadowColor = "rgba(40,25,5,0.3)"; g.shadowBlur = 18; g.fillStyle = CARD; g.fillRect(-330, 0, 660, len); g.shadowColor = "transparent";
    for (let y = 30; y < len; y += 36) { g.fillStyle = F.rgba(C.dust, 0.25); F.circle(g, -280, y, 5, F.rgba(C.dust, 0.25)); F.circle(g, 280, y, 5, F.rgba(C.dust, 0.25)); }
    const big = F.fit(g, F.arg(s, 0, "").toUpperCase(), 540, { family: FONT.t, size: 84, weight: 400 }), yOf = (k) => [120, 200, 260, 400][k];   // read at once, in the middle of the frame
    const lines = [F.kv(s, "head", "TELEGRAM"), F.arg(s, 1, ""), "", F.arg(s, 0, "").toUpperCase()];
    lines.forEach((l, k) => { typed(g, l, -270, yOf(k), F.seg(t, s.t0 + k * 0.2, s.t0 + k * 0.2 + 0.6), k === 3 ? big : 46, k === 3 ? C.red : C.ink); });
    const ul = F.seg(t, F.cueText(s, "never", sp0 + 2), F.cueText(s, "never", sp0 + 2) + 0.8);
    ink(g, [[-270, 432], [270, 424]], ul, 7, C.red, 9);
    g.save(); g.beginPath(); g.rect(-330, 470, 660, len - 470); g.clip(); g.translate(0, 700); g.scale(0.5, 0.5); plate(g, F.kv(s, "draw", "document"), F.seg(t, s.t0 + 0.3, s.t0 + 1.8), t); g.restore();
    g.restore();
    vign(g);
  };
  /** [measure: 57 | too close to Mars ; suffix= km] — brass dividers walk the gap between path and ground */
  shots.measure = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), n = F.pnum(F.arg(s, 0, "0")), suf = F.kv(s, "suffix", ""); paper(g, t, { page: s.i });
    const z = F.lerp(0.95, 1.25, E.io2(e.p));
    g.save(); g.translate(W / 2, CY + 120); g.scale(z, z);
    const gp = F.tw(t, s.t0 - 0.2, sp0 + 1.2, E.io2), mover = F.kv(s, "obj", "");
    if (F.kv(s, "ground", "flat") === "planet") { g.save(); g.translate(0, 980); PLATES.mars(g, gp, t, { r: 900 }); g.restore(); }
    else { ink(g, [[-560, 80], [560, 80]], gp, 5, C.ink, 13); hatch(g, (c) => c.rect(-560, 80, 1120, 260), F.seg(gp, 0.3, 1), { gap: 9 }); }
    const path = []; for (let k = 0; k <= 60; k++) { const u = k / 60, x = F.lerp(-560, 560, u); path.push([x, -260 + Math.pow(Math.abs(u - 0.5) * 2, 2) * -120 + Math.cos((u - 0.5) * 2.2) * 200 - 120]); }
    const dp = F.seg(t, sp0, F.lerp(sp0, sp1, 0.45)); F.stroke(g, path, F.rgba(C.ink, 0.9), 3, dp, { dash: [14, 10] });
    const [cx, cy] = F.along(path, dp); if (dp > 0) { if (mover) { g.save(); g.translate(cx, cy); g.scale(0.14, 0.14); plate(g, mover, 1, t); g.restore(); } else F.circle(g, cx, cy, 14, C.red, C.ink, 3); }
    // dividers at the closest point
    const mp = F.seg(t, F.lerp(sp0, sp1, 0.5), F.lerp(sp0, sp1, 0.75)), top = path[30][1], gy = 980 - 900 + 0;
    if (mp > 0) {
      const sw = Math.sin(mp * Math.PI * 3) * 14 * (1 - mp);
      g.save(); g.translate(0, top - 90); g.rotate(sw * 0.01);
      g.strokeStyle = C.brass; g.lineWidth = 10; g.lineCap = "round"; const L = (gy - top + 90) * E.out3(mp);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(-34, 90); g.moveTo(0, 0); g.lineTo(34 * 0.4, L); g.stroke(); F.circle(g, 0, 0, 16, C.brass); g.restore();
      ink(g, [[60, top], [60, gy]], mp, 3, C.red, 11); ink(g, [[40, top], [80, top]], mp, 3, C.red); ink(g, [[40, gy], [80, gy]], mp, 3, C.red);
    }
    g.restore();
    const np = F.tw(t, F.lerp(sp0, sp1, 0.55), F.lerp(sp0, sp1, 0.8), E.out3);
    if (np > 0) { F.text(g, `${Math.round(n.v * np)}${suf}`, W / 2 + 170, 470, { family: FONT.d, size: 150, weight: 700, color: C.red, align: "center" });
      F.text(g, F.arg(s, 1, ""), W / 2 + 170, 540, { family: FONT.d, size: 42, weight: 400, style: "italic", color: C.ink, align: "center", alpha: np }); }
    vign(g);
  };
  /** [loupe: What if someone checked? ; draw=split] — the loupe slides over the evidence */
  shots.loupe = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s); paper(g, t, { page: s.i });
    const sp = F.data.shots.find((x) => x.kind === "split"), sh = F.data.shots.filter((x) => x !== s && x.kind !== "reveal"), a0 = (sh[0] && sh[0].args) || [], a1 = (sh[1] && sh[1].args) || [];
    const A = (sp ? sp.args : [a0[0] || "", a0[1] || "", a1[0] || "", a1[1] || ""]);
    for (let k = 0; k < 4; k++) A[k] = String(A[k] || "");
    const desk = (g2) => {
      sheet(g2, 300, CY - 60, 440, 640, -0.06, (h) => { typed(h, A[0].toUpperCase(), -180, -230, 1, 44); typed(h, A[1], -180, -100, 1, 52); });
      sheet(g2, 780, CY + 40, 440, 640, 0.05, (h) => { typed(h, A[2].toUpperCase(), -180, -230, 1, 44); typed(h, A[3], -180, -100, 1, 52); });
    };
    desk(g);
    const m = F.tw(t, sp0, sp1, E.io2), lx = F.lerp(260, 760, m), ly = F.lerp(CY - 150, CY - 50, m) + Math.sin(t * 1.3) * 10;
    loupe(g, lx, ly, 170, 1.9, desk);
    const q = F.arg(s, 0, ""); F.text(g, F.typed(q, F.seg(t, sp0 + 0.2, sp0 + 1.4)), W / 2, 380, { family: FONT.d, size: 58, weight: 400, style: "italic", color: C.ink, align: "center" });
    vign(g);
  };
  /** [reveal: Lost to a Unit Mix-up] — the broadsheet: every plate of the film on one page */
  shots.reveal = (g, s, t, e) => {
    const [sp0] = F.spoken(s); paper(g, t);
    const names = F.data.shots.filter((x) => x.kind !== "reveal").map((x) => x.kv.draw || x.kv.a || x.kv.obj || (x.kv.ground === "planet" ? "mars" : "") || "document").filter((v, k, a) => !F.look || a.indexOf(v) === k).slice(0, 6), byName = names.indexOf(String(s.kv.mark || "").toLowerCase().trim());
    const lastPlate = F.data.shots.filter((x) => x.kind !== "reveal").slice(0, 6).map((x) => x.kind).lastIndexOf("plate");
    const late = F.seg(t, sp0 + 1.4, s.t1), z = F.lerp(1.5, 1.0, E.io3(F.tw(t, s.t0, sp0 + 1.4))) * (1 + (F.look ? 0.05 : 0.12) * E.io2(late));
    // after the pull-back, the eye travels down the broadsheet to the plate where it ended
    const bi = byName >= 0 ? byName : F.look ? names.length - 1 : F.kv(s, "mark", "") !== "" ? F.clamp(F.pnum(F.kv(s, "mark", "1")).v - 1, 0, Math.max(0, names.length - 1)) : Math.max(0, lastPlate), bx = 300 + (bi % 2) * 480, by = 560 + Math.floor(bi / 2) * 330;
    g.save(); g.translate(W / 2, CY + 40); g.scale(z, z); g.translate(-W / 2 - (bx - W / 2) * (F.look ? 0.1 : 0.25) * E.io2(late), -(CY + 40) - (by - CY - 40) * 0.25 * E.io2(late));
    names.forEach((nm, k) => {
      const cx = 300 + (k % 2) * 480, cy = 560 + Math.floor(k / 2) * 330;
      g.strokeStyle = C.ink; g.lineWidth = 3; g.strokeRect(cx - 220, cy - 150, 440, 300);
      g.save(); g.beginPath(); g.rect(cx - 216, cy - 146, 432, 292); g.clip(); g.translate(cx, cy); g.scale(0.32, 0.32); plate(g, nm, 1, t); g.restore();
      F.text(g, ["I", "II", "III", "IV", "V", "VI"][k], cx - 200, cy + 136, { family: FONT.d, size: 24, weight: 700, color: C.red });
    });
    // red pencil rings the burn plate
    const rc = F.seg(t, sp0 + 2.2, sp0 + 3.4); if (rc > 0) F.stroke(g, F.wobble(F.arcPts(bx, by, 250, -2.6, -2.6 + F.TAU * 1.05, 60).map(([x, y]) => [x, by + (y - by) * 0.72]), 6, 9, t), C.red, 7, rc);
    g.restore();
    cartouche(g, F.arg(s, 0, ""), 330, F.seg(t, sp0 + 0.4, sp0 + 1.2), 60);
    vign(g);
  };
  shots.title = shots.plate;

  // ---------------------------------------------------------------- roll the scroll to the next plate
  const transition = (g, A, B, p) => {
    const y = H * (1 - p);
    g.drawImage(A, 0, -H * p * 0.35);
    g.save(); g.beginPath(); g.rect(0, y, W, H); g.clip(); g.drawImage(B, 0, y * 0.25); g.restore();
    const gr = g.createLinearGradient(0, y - 70, 0, y + 30); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.6, "rgba(60,40,15,0.45)"); gr.addColorStop(1, "rgba(250,240,215,0.9)");
    g.fillStyle = gr; g.fillRect(0, y - 70, W, 100);
    g.fillStyle = "#CDB98E"; g.fillRect(0, y + 22, W, 26); g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(0, y + 26, W, 6);
  };
  const overlay = (g, t) => {
    F.captions(g, t, { family: FONT.d, size: 50, weight: 700, color: C.ink, hi: C.red, y: 1500, maxWords: 4, maxChars: 24, enter: "rise", box: 0.82, boxColor: PLATE, radius: 2, pad: 20 });
    F.grain(g, t, 0.05, 15);
  };
  const API = { C, FONT, solid, ink, hatch, cross };
  const adopt = (n, fn) => { PLATES[n] = (g, p, t, o) => fn(g, p, t, API, o); };
  F.kits["ch05-history"] = { dull: ["telex", "split", "loupe"], theme: { bg: C.parch, ink: C.ink, hot: C.red, family: FONT.d, weight: 700, text: FONT.d, textWeight: 700 },
    shots, transition, overlay, adopt, api: API, fallback: "plate", xfade: 0.6, ground: C.parch };
})();
