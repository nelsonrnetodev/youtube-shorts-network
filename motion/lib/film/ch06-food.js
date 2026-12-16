/* ch06-food — "Riso Kitchen Macro" (docs/production/art-direction/ch06-food.md)
 * Food science as a giant macro cutaway printed in risograph inks: two-ink overprint with a
 * little misregistration, halftone shading and paper grain. The hero ingredient is alive:
 * it drops in with squash and stretch, splits open to show what is inside, heats up, wobbles
 * under pressure and bursts. Steam, droplets and molecules are bouncy particles. Cuts are
 * ink blots that splat across the frame.
 */
(function () {
  const F = window.F, E = F.ease, W = F.W, H = F.H, TAU = F.TAU;
  const C = { tomato: "#FF5A5F", mustard: "#FFC145", mint: "#2EC4B6", cream: "#FFF8E7", grape: "#3D2C8D", hull: "#F2A541", starch: "#FFF1C9" };
  const FONT = { d: "Fredoka", t: "Nunito" };
  const CY = 800;

  // ---------------------------------------------------------------- print surface
  const dots = (col, step = 12, r = 3.2) => F.texture(`dots:${col}:${step}`, step * 8, step * 8, (g, w) => {
    g.fillStyle = col; for (let y = 0; y < w; y += step) for (let x = 0; x < w; x += step) F.circle(g, x + ((y / step) % 2) * step / 2, y, r, col);
  });
  const ground = (g, t, col = C.cream) => {
    g.fillStyle = col; g.fillRect(0, 0, W, H);
    // a soft risograph sunburst behind the hero, slowly turning
    g.save(); g.translate(W / 2, CY); g.rotate(t * 0.05); g.globalAlpha = 0.1;
    for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? C.mustard : C.cream; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 1600, k / 16 * TAU, (k + 1) / 16 * TAU); g.closePath(); g.fill(); }
    g.restore();
  };
  /** riso fill: flat ink + misregistered second ink + halftone shade on one side */
  const riso = (g, path, ink, o = {}) => {
    const mis = o.mis == null ? 7 : o.mis;
    g.save(); g.globalCompositeOperation = "multiply";
    g.translate(mis, mis * 0.6); g.fillStyle = F.rgba(o.under || C.grape, 0.22); g.beginPath(); path(g); g.fill(); g.restore();
    g.save(); g.fillStyle = ink; g.beginPath(); path(g); g.fill();
    if (o.shade !== false) { g.clip(); g.globalCompositeOperation = "multiply"; g.fillStyle = g.createPattern(dots(F.rgba(o.dot || C.grape, 0.35)), "repeat");
      g.translate(o.sx || 60, o.sy || 40); g.beginPath(); path(g); g.fill(); }
    g.restore();
    if (o.line !== false) { g.save(); g.strokeStyle = C.grape; g.lineWidth = o.lw || 6; g.lineJoin = "round"; g.beginPath(); path(g); g.stroke(); g.restore(); }
  };
  const squash = (t, t0, amp = 0.25) => { const k = t - t0; if (k < 0) return [1, 1]; const s = Math.exp(-k * 5) * Math.sin(k * 18) * amp; return [1 + s, 1 - s]; };

  // ---------------------------------------------------------------- the hero ingredient
  // a popcorn kernel: round crown on top, pointed tip at the bottom where it held the cob
  const tear = (c, r = 220) => { c.moveTo(0, r * 1.25); c.quadraticCurveTo(r * 1.0, r * 0.7, r * 0.95, -r * 0.1); c.bezierCurveTo(r * 0.95, -r * 1.1, -r * 0.95, -r * 1.1, -r * 0.95, -r * 0.1); c.quadraticCurveTo(-r * 1.0, r * 0.7, 0, r * 1.25); c.closePath(); };
  const blobPath = (c, r, seed, t = 0, n = 9) => {
    const pts = []; for (let k = 0; k < n; k++) { const a = k / n * TAU, rr = r * (0.78 + 0.3 * F.noise(k * 1.7, seed) + 0.04 * Math.sin(t * 3 + k)); pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
    F.spline(c, pts, true, 0.5);
  };
  /** popcorn: a cluster of puffed lobes with hull flakes */
  const popcorn = (g, r, t, grow = 1) => {
    F.each(11, 12, (i, a, b, c) => { const ang = i / 11 * TAU + a * 0.5, d = i ? r * 0.55 * (0.7 + b * 0.4) : 0, rr = r * (0.36 + c * 0.2) * grow;
      g.save(); g.translate(Math.cos(ang) * d * grow, Math.sin(ang) * d * grow * 0.75 - r * 0.1 * grow); riso(g, (cc) => blobPath(cc, rr, i, t, 13), "#FFFDF4", { dot: C.mustard, sx: rr * 0.6, sy: rr * 0.7, lw: 5 }); g.restore(); });
    // the burst hull stays as a little cap at the base
    g.save(); g.translate(0, r * 0.55 * grow); riso(g, (cc) => { cc.moveTo(-50 * grow, 0); cc.quadraticCurveTo(0, 70 * grow, 50 * grow, 0); cc.quadraticCurveTo(0, 25 * grow, -50 * grow, 0); }, C.hull, { shade: false, lw: 4 }); g.restore();
  };
  /** the kernel, whole or opened (open 0..1), with heat 0..1 and pressure wobble */
  const kernel = (g, t, o = {}) => {
    const r = o.r || 220, open = o.open || 0, heat = o.heat || 0, hl = o.hl || "";
    const hullCol = F.mix(C.hull, C.tomato, heat * 0.6);
    if (open <= 0) { riso(g, (c) => tear(c, r), hullCol, { sx: r * 0.4, sy: r * 0.2 }); shine(g, r); return; }
    // two halves slide apart; the inside is printed on the cut face
    const off = open * r * 0.75;
    for (const sd of [-1, 1]) {
      g.save(); g.translate(sd * off, 0); g.rotate(sd * open * 0.12);
      g.beginPath(); g.rect(sd < 0 ? -r * 1.3 : 0, -r * 1.4, r * 1.3, r * 2.6); g.clip();
      riso(g, (c) => tear(c, r), hullCol, { shade: false, lw: 7 });
      riso(g, (c) => tear(c, r * 0.8), F.mix(C.starch, C.mustard, heat * 0.4), { dot: C.mustard, sx: 20, sy: 20, lw: 4 });
      if (hl === "hull") { g.save(); g.strokeStyle = C.tomato; g.lineWidth = 16 + Math.sin(t * 8) * 4; g.beginPath(); tear(g, r * 0.9); g.stroke(); g.restore(); }
      g.restore();
    }
    // the cut face shows water: droplets (or steam) jiggling inside the starch
    g.save(); g.beginPath(); g.moveTo(-off, -r); g.lineTo(off, -r); g.lineTo(off, r); g.lineTo(-off, r); g.clip(); g.restore();
    const n = o.drops == null ? 26 : o.drops, steam = o.steam || 0;
    F.each(n, 4, (i, a, b, c) => {
      const ph = t * (1.2 + steam * 5) + i, jit = 6 + steam * 40;
      let x = (a - 0.5) * r * 1.0 + Math.sin(ph * 1.3) * jit * (i % 2 ? 1 : -1), y = (b - 0.45) * r * 1.4 + Math.cos(ph) * jit;
      const side = x < 0 ? -1 : 1; x += side * off;
      const rr = (10 + c * 12) * (1 + steam * 0.4);
      if (steam > 0.05) { F.circle(g, x, y, rr * 1.4, F.rgba("#FFFFFF", 0.85)); F.circle(g, x, y, rr * 1.4, null, F.rgba(C.grape, 0.5), 3); }
      else { F.circle(g, x + 3, y + 3, rr, F.rgba(C.grape, 0.3)); F.circle(g, x, y, rr, hl === "water" ? C.mint : F.rgba(C.mint, 0.85)); F.circle(g, x - rr * 0.3, y - rr * 0.3, rr * 0.3, "#fff"); }
    });
  };
  const shine = (g, r) => { g.save(); g.globalAlpha = 0.7; g.fillStyle = "#FFF8E7"; g.beginPath(); g.ellipse(-r * 0.35, -r * 0.5, r * 0.12, r * 0.3, 0.4, 0, TAU); g.fill(); g.restore(); };
  const steamPuffs = (g, t, x, y, k, n = 10) => {
    if (k <= 0) return;
    F.each(n, 33, (i, a, b) => { const ph = (a + t * (0.35 + b * 0.3)) % 1, xx = x + (b - 0.5) * 200 + Math.sin(ph * 6 + i) * 40, yy = y - ph * 520, r = 24 + ph * 70;
      g.save(); g.globalAlpha = k * (1 - ph) * 0.8; riso(g, (c) => blobPath(c, r, i, t, 7), "#FFFFFF", { shade: false, lw: 4, mis: 4 }); g.restore(); });
  };
  const sticker = (g, txt, x, y, p, col = C.tomato, rot = -0.06, size = 56) => {
    if (p <= 0) return; const o = { family: FONT.d, size, weight: 700 }, w = F.measure(g, txt, o) + 60, k = E.back(F.clamp(p));
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
    g.fillStyle = F.rgba(C.grape, 0.9); F.rrect(g, -w / 2 + 8, -size * 0.85 + 10, w, size * 1.5, 22); g.fill();
    g.fillStyle = col; F.rrect(g, -w / 2, -size * 0.85, w, size * 1.5, 22); g.fill();
    F.text(g, txt, 0, size * 0.28, { ...o, color: col === C.mustard || col === C.cream ? C.grape : "#fff", align: "center" }); g.restore();
  };
  const hero = (g, t, s, e, o = {}) => {
    const d = F.drift(t, 10, s.i + 1), z = o.z || 1, drop = F.tw(t, s.t0 - 0.25, s.t0 + 0.35, E.in2), land = s.t0 + 0.35, [sx, sy] = o.bounce === false ? [1, 1] : squash(t, land, 0.22);
    g.save(); g.translate(W / 2 + d.x + (o.dx || 0), (o.y || CY) + d.y - (1 - drop) * (o.fromTop ? 1400 : 0)); g.rotate(d.r * 3 + (o.rot || 0)); g.scale(z * sx, z * sy);
    kernel(g, t, o); g.restore();
  };

  // ---------------------------------------------------------------- shots
  const shots = {};
  /** [hero: Name | short label ; obj=kernel] — the ingredient drops in and settles; first shot is the hook */
  shots.hero = (g, s, t, e) => {
    const [sp0] = F.spoken(s), first = s.i === 0; ground(g, t);
    const shake = first ? Math.sin(t * 40) * 6 * F.seg(t, s.t1 - 1.2, s.t1) : 0;
    hero(g, t, s, e, { z: F.lerp(1.15, 1.35, E.io2(e.p)), fromTop: true, dx: shake, heat: first ? 0.3 * e.p : 0 });
    steamPuffs(g, t, W / 2, CY - 280, first ? F.seg(t, sp0 + 1, sp0 + 2) : 0, 6);
    sticker(g, F.arg(s, 0, ""), W / 2, 330, F.seg(t, sp0 + 0.1, sp0 + 0.6), C.tomato, -0.05, first ? 76 : 60);
    const l = F.arg(s, 1, ""); if (l) sticker(g, l, W / 2 + 60, 1240, F.seg(t, sp0 + 0.9, sp0 + 1.4), C.mustard, 0.04, 44);
  };
  /** [inside: label | value ; part=water|starch|hull] — the hero splits open, the camera dives into the cut */
  shots.inside = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), part = F.kv(s, "part", "water"); ground(g, t, part === "hull" ? "#FFE9D6" : C.cream);
    const open = F.tw(t, s.t0, s.t0 + 0.8, E.spring), z = F.lerp(1.1, part === "hull" ? 1.3 : 1.75, E.io3(F.tw(t, sp0 + 0.4, sp1)));
    hero(g, t, s, e, { open: part === "hull" ? 0.25 * open : open, z, hl: part, bounce: false, y: CY + 40 });
    sticker(g, F.arg(s, 0, ""), W / 2, 330, F.seg(t, sp0 + 0.3, sp0 + 0.9), part === "hull" ? C.tomato : C.mint, -0.04);
    const v = F.arg(s, 1, ""); if (v) sticker(g, v, W / 2 + 80, 1230, F.seg(t, F.cueText(s, v, sp0 + 1.5), F.cueText(s, v, sp0 + 1.5) + 0.4), C.mustard, 0.05, 64);
    if (part === "hull") {   // a shield of arrows bouncing off: moisture stays in
      F.each(8, 21, (i, a) => { const ang = a * TAU, ph = (t * 0.9 + i / 8) % 1, r = 700 - Math.abs(Math.sin(ph * Math.PI)) * 300;
        const x = W / 2 + Math.cos(ang) * r, y = CY + 40 + Math.sin(ang) * r * 1.1; F.circle(g, x, y, 16, F.rgba(C.mint, 0.9)); F.circle(g, x, y, 16, null, C.grape, 3); });
    }
  };
  /** [heat: Heat | Water turns to steam | Pressure builds] — the kernel on the pan, flames below */
  shots.heat = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), steps = s.args.filter(Boolean);
    const cues = steps.map((x, k) => F.cueText(s, x, F.lerp(sp0, sp1, k / steps.length)));
    const heat = F.tw(t, cues[0], sp1, E.lin), steam = F.tw(t, cues[1] || sp0 + 1, cues[2] || sp1, E.io2), press = F.tw(t, cues[2] || sp1 - 1, sp1, E.in2);
    ground(g, t, F.mix(C.cream, "#FFE1CF", heat));
    // pan and flames
    g.save(); g.translate(W / 2, 1180);
    F.each(9, 6, (i, a, b) => { const x = -330 + i * 82, h = (90 + 80 * Math.abs(Math.sin(t * 7 + i * 1.7))) * F.clamp(heat * 3);
      g.save(); g.translate(x, 90); riso(g, (c) => { c.moveTo(-34, 0); c.quadraticCurveTo(-30, -h * 0.6, 0, -h); c.quadraticCurveTo(30, -h * 0.6, 34, 0); c.closePath(); }, i % 2 ? C.tomato : C.mustard, { shade: false, lw: 4, mis: 5 }); g.restore(); });
    riso(g, (c) => { c.moveTo(-420, -10); c.lineTo(420, -10); c.lineTo(370, 60); c.lineTo(-370, 60); c.closePath(); }, "#5A4FA8", { dot: "#000", lw: 6 });
    g.restore();
    const wob = press * Math.sin(t * 30) * 0.04;
    hero(g, t, s, e, { open: 0.7, steam, heat, z: 1.2 + press * 0.1, rot: wob, bounce: false, y: CY - 10, drops: 26 });
    // pressure arrows push out on the hull
    if (press > 0) F.each(10, 7, (i, a) => { const ang = i / 10 * TAU, r = 300 + 20 * Math.sin(t * 12 + i), x = W / 2 + Math.cos(ang) * r * 1.2, y = CY - 10 + Math.sin(ang) * r * 1.35;
      g.save(); g.translate(x, y); g.rotate(ang); g.globalAlpha = press; riso(g, (c) => { c.moveTo(0, -18); c.lineTo(44, 0); c.lineTo(0, 18); c.closePath(); }, C.tomato, { shade: false, lw: 4, mis: 3 }); g.restore(); });
    steps.forEach((st, k) => { const p = F.seg(t, cues[k], cues[k] + 0.35); sticker(g, `${k + 1}  ${st}`, 330 + k * 40, 330 + k * 0, p * (k === steps.length - 1 || t < (cues[k + 1] || 1e9) ? 1 : 0), [C.tomato, C.mint, C.grape][k % 3], -0.04 + k * 0.03, 46); });
  };
  /** [gauge: 930 | pressure that cracks the hull ; suffix= kPa] — a gauge swings to the number, then POP */
  shots.gauge = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), n = F.parseNum(F.arg(s, 0, "0")), suf = F.kv(s, "suffix", "");
    const pop = F.cueText(s, "pop", sp1 - 0.3), sw = F.tw(t, sp0, Math.min(pop - 0.3, sp0 + 2.2), E.io2);
    ground(g, t, F.mix("#FFE1CF", C.mustard, F.seg(t, pop, pop + 0.15) * (1 - F.seg(t, pop + 0.15, pop + 0.8))));
    if (t < pop) hero(g, t, s, e, { heat: 0.8, steam: 1, open: 0, z: 1.1 + 0.15 * sw, y: CY + 330, rot: Math.sin(t * 40) * 0.05 * sw, bounce: false });
    else { const b = F.tw(t, pop, pop + 0.5, E.out5); g.save(); g.translate(W / 2, CY + 330); popcorn(g, 230, t, 0.3 + 0.9 * b);
      F.each(18, 9, (i, a, c) => { const ang = a * TAU, r = 200 + b * 600; g.save(); g.globalAlpha = 1 - b; g.translate(Math.cos(ang) * r, Math.sin(ang) * r); g.rotate(ang); riso(g, (cc) => cc.ellipse(0, 0, 26, 12, 0, 0, TAU), c > 0.5 ? C.hull : C.tomato, { shade: false, lw: 3 }); g.restore(); }); g.restore();
      sticker(g, "POP!", W / 2 + 180, CY + 40, F.seg(t, pop, pop + 0.25), C.tomato, -0.12, 110); }
    // the gauge
    g.save(); g.translate(W / 2, 560); const R = 250;
    riso(g, (c) => c.arc(0, 0, R, 0, TAU), "#FFFFFF", { dot: C.grape, sx: 120, sy: 120 });
    for (let k = 0; k <= 10; k++) { const a = Math.PI * 0.8 + k / 10 * Math.PI * 1.4; F.stroke(g, [[Math.cos(a) * (R - 40), Math.sin(a) * (R - 40)], [Math.cos(a) * (R - 12), Math.sin(a) * (R - 12)]], C.grape, k % 5 ? 4 : 8); }
    g.lineWidth = 26; g.strokeStyle = C.tomato; g.beginPath(); g.arc(0, 0, R - 60, Math.PI * 0.8 + Math.PI * 1.4 * 0.8, Math.PI * 2.2); g.stroke();
    const na = Math.PI * 0.8 + Math.PI * 1.4 * F.lerp(0, 0.9, sw) + (t < pop ? Math.sin(t * 50) * 0.02 * sw : 0.0);
    g.save(); g.rotate(na); riso(g, (c) => { c.moveTo(-20, -14); c.lineTo(R - 50, 0); c.lineTo(-20, 14); c.closePath(); }, C.grape, { shade: false, lw: 3, mis: 4 }); g.restore();
    F.circle(g, 0, 0, 26, C.mustard, C.grape, 5);
    F.text(g, `${F.num(n.v * sw, 0)}`, 0, 150, { family: FONT.d, size: 92, weight: 700, color: C.grape, align: "center" });
    F.text(g, suf.trim(), 0, 200, { family: FONT.t, size: 36, weight: 800, color: C.grape, align: "center" });
    g.restore();
  };
  /** [puff: An airy foam | 20 to 50 times bigger ; from=kernel] — kernel inflates into popcorn, with a size ruler */
  shots.puff = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), ruler = F.kv(s, "ruler", "") === "yes"; ground(g, t);
    const g0 = F.tw(t, s.t0, F.lerp(sp0, sp1, 0.7), E.spring);
    if (ruler) {
      g.save(); g.translate(250, CY + 200); g.scale(0.25, 0.25); kernel(g, t, {}); g.restore();
      g.save(); g.translate(660, CY); popcorn(g, 260, t, 0.25 + g0 * 0.75); g.restore();
      const top = CY - 260 * (0.25 + g0 * 0.75), bot = CY + 260 * (0.25 + g0 * 0.75);
      F.stroke(g, [[930, bot], [930, top]], C.grape, 6); F.stroke(g, [[900, bot], [960, bot]], C.grape, 6); F.stroke(g, [[900, top], [960, top]], C.grape, 6);
      F.stroke(g, [[150, CY + 255], [350, CY + 255]], C.grape, 6);
    } else {
      g.save(); g.translate(W / 2, CY); const st = Math.exp(-F.lerp(0, 8, g0)) ; popcorn(g, 320, t, 0.2 + 0.8 * g0); g.restore();
      // steam escaping as the starch sets into foam
      steamPuffs(g, t, W / 2, CY - 200, 1 - F.seg(t, sp1 - 1, sp1), 8);
      F.each(30, 3, (i, a, b) => { const ph = (a + t * 0.2) % 1; F.circle(g, W / 2 + (b - 0.5) * 900, CY - 600 + ph * 1200, 8, F.rgba(C.mustard, 0.5 * (1 - ph))); });
    }
    sticker(g, F.arg(s, 0, ""), W / 2, 330, F.seg(t, sp0 + 0.3, sp0 + 0.9), ruler ? C.grape : C.mint, -0.04, 64);
    const l = F.arg(s, 1, ""); if (l) sticker(g, l, W / 2 + 40, 1250, F.seg(t, sp0 + 1.0, sp0 + 1.4), C.mustard, 0.05, 46);
  };
  /** [reveal: Not Enough Steam, No Pop] — a bowl of popcorn; the one dud kernel gets the spotlight */
  shots.reveal = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s); ground(g, t);
    const z = F.lerp(0.9, 1.4, E.io3(F.tw(t, sp0, F.lerp(sp0, sp1, 0.5))));
    g.save(); g.translate(W / 2, CY + 120); g.scale(z, z); g.translate(-80 * F.tw(t, sp0, F.lerp(sp0, sp1, 0.5)), 0);
    F.each(11, 44, (i, a, b) => { g.save(); g.translate((a - 0.5) * 620, -170 + b * 140 - Math.abs(a - 0.5) * 80); popcorn(g, 90, t + i, 1); g.restore(); });
    riso(g, (c) => { c.moveTo(-460, -60); c.lineTo(460, -60); c.bezierCurveTo(430, 260, 260, 330, 0, 330); c.bezierCurveTo(-260, 330, -430, 260, -460, -60); c.closePath(); }, C.tomato, { dot: C.grape, sx: 200, sy: 40 });
    for (let k = 0; k < 4; k++) F.stroke(g, [[-430 + k * 40, -10 + k * 60], [430 - k * 40, -10 + k * 60]], F.rgba("#fff", 0.6), 10);
    g.save(); g.translate(90, -70); g.rotate(0.4); g.scale(0.3, 0.3); kernel(g, t, { r: 220 }); g.restore();   // the dud, on the rim
    const sp = F.seg(t, F.lerp(sp0, sp1, 0.3), F.lerp(sp0, sp1, 0.45));
    if (sp > 0) { g.save(); g.strokeStyle = C.grape; g.lineWidth = 7; g.setLineDash([18, 14]); g.lineDashOffset = -t * 40; g.beginPath(); g.arc(90, -70, 110 * E.back(sp), 0, TAU); g.stroke(); g.restore(); }
    g.restore();
    sticker(g, F.arg(s, 0, ""), W / 2, 360, F.seg(t, F.lerp(sp0, sp1, 0.35), F.lerp(sp0, sp1, 0.45)), C.grape, -0.04, 58);
  };
  shots.title = shots.hero;

  // ---------------------------------------------------------------- ink blot splat
  const transition = (g, A, B, p, info) => {
    g.drawImage(A, 0, 0);
    const R = Math.hypot(W, H) * E.in2(p) * 0.75 + 1;
    g.save(); g.beginPath(); g.translate(W / 2, CY);
    const pts = []; for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, r = R * (0.75 + 0.35 * F.noise(k * 2.1, info.B.i)); pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
    F.spline(g, pts, true, 0.5); g.fillStyle = [C.tomato, C.mustard, C.mint, C.grape][info.B.i % 4]; g.fill();
    g.clip(); g.translate(-W / 2, -CY); g.globalAlpha = F.seg(p, 0.35, 0.75); g.drawImage(B, 0, 0); g.restore();
  };
  const overlay = (g, t) => {
    F.captions(g, t, { family: FONT.d, size: 58, weight: 700, color: "#FFFFFF", hi: C.mustard, y: 1500, maxWords: 3, maxChars: 20, enter: "rise", box: 1, boxColor: C.grape, radius: 26, pad: 24 });
    F.grain(g, t, 0.07, 6);
  };
  F.kits["ch06-food"] = { shots, transition, overlay, fallback: "hero", xfade: 0.45, ground: C.cream };
})();
