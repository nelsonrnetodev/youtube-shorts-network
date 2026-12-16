/* ch09-horror — "Night Desk Tapes" (docs/production/art-direction/ch09-horror.md)
 * Fiction told through recovered footage. Two sources alternate: fixed security cameras
 * (low-resolution, grey-green, timestamped, slow digital zooms) and a handheld camcorder
 * with a flashlight (close inserts of the rule card, crossed-out lines). Every image is drawn
 * by code at low resolution and degraded: noise, scanlines, rolling bars, tracking tears.
 * Red is used for one thing per film. Cuts are signal switches through static.
 */
(function () {
  const F = window.F, E = F.ease, W = F.W, H = F.H, TAU = F.TAU;
  const C = { pitch: "#070707", swamp: "#1A1D1A", red: "#D41C33", bone: "#CFC8B8", fog: "#4A5248", paper: "#D8CFB8" };
  const FONT = { d: "Cormorant Garamond", m: "VT323" };
  const LW = 270, LH = 480;   // the security cameras record at a quarter of the frame
  let low = null;
  const lowCtx = () => { if (!low) low = F.canvas(LW, LH); const g = low.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); return g; };

  // ---------------------------------------------------------------- tape damage
  const noise = (g, t, amt, seed = 0) => {
    const tex = F.texture("static", 256, 256, (c, w, h) => { const img = c.createImageData(w, h), R = F.rng(9);
      for (let k = 0; k < w * h; k++) { const v = R() * 255; img.data[k * 4] = v; img.data[k * 4 + 1] = v; img.data[k * 4 + 2] = v; img.data[k * 4 + 3] = 255; } c.putImageData(img, 0, 0); });
    const f = Math.floor(t * 24) + seed, ox = (f * 97) % 256, oy = (f * 61) % 256;
    g.save(); g.globalAlpha = amt; g.globalCompositeOperation = "overlay"; g.fillStyle = g.createPattern(tex, "repeat");
    g.translate(-ox, -oy); g.fillRect(ox, oy, W, H); g.restore();
  };
  const scan = (g, t, a = 0.18) => { g.save(); g.fillStyle = `rgba(0,0,0,${a})`; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 2); g.restore();
    const ry = ((t * 0.13) % 1) * (H + 300) - 150; const gr = g.createLinearGradient(0, ry - 120, 0, ry + 120); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,0.05)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, ry - 120, W, 240); };
  const tear = (g, src, t, amt) => {   // tracking tears: a few rows slip sideways
    if (amt <= 0) return; const R = F.rng(Math.floor(t * 12));
    for (let k = 0; k < 6; k++) { const y = R() * H, h = 8 + R() * 50, dx = (R() - 0.5) * 120 * amt; g.drawImage(src, 0, y, W, h, dx, y, W, h); }
  };
  const osd = (g, t, lines, rec = true) => {
    const o = { family: FONT.m, size: 46, weight: 400, color: "#E8E6DA", shadow: "rgba(0,0,0,0.9)", blur: 6 };
    lines.forEach((l, k) => F.text(g, l, 90, 300 + k * 46, o));
    if (rec && Math.floor(t * 1.6) % 2 === 0) { F.circle(g, W - 150, 288, 14, C.red); F.text(g, "REC", W - 128, 302, { ...o, align: "left" }); }
  };
  const clockStr = (s) => { const m = Math.floor(s / 60), h = Math.floor(m / 60) % 12 || 12, mm = String(m % 60).padStart(2, "0"), ss = String(Math.floor(s % 60)).padStart(2, "0"); return `${h}:${mm}:${ss} AM`; };
  const tapeTime = (t, s) => (s.kv.at ? (() => { const [h, m] = s.kv.at.split(":").map(Number); return h * 3600 + m * 60 + (t - s.t0); })() : 2 * 3600 + 47 * 60 + t * 7);

  // ---------------------------------------------------------------- security camera scenes (drawn at 270 x 480)
  const vp = (x, y, k) => [F.lerp(x, LW / 2, k), F.lerp(y, 150, k)];
  const SCENES = {};
  SCENES.desk = (g, t, o) => {
    g.fillStyle = "#1E211E"; g.fillRect(0, 0, LW, LH);
    // back wall of shelves receding into the dark
    for (let k = 0; k < 7; k++) { const z = k / 7, [x0, y0] = vp(10, 60, z * 0.8), [x1, y1] = vp(LW - 10, 300, z * 0.8);
      g.strokeStyle = `rgba(150,160,145,${0.35 - z * 0.3})`; g.lineWidth = 1; g.strokeRect(x0, y0, x1 - x0, y1 - y0); }
    F.each(30, 3, (i, a, b, c) => { const z = 0.15 + b * 0.6, [x, y] = vp(20 + a * 230, 90 + (i % 4) * 52, z); g.fillStyle = `rgba(110,115,100,${0.6 - z * 0.5})`; g.fillRect(x, y, 16 * (1 - z), 12 * (1 - z)); });
    // lamp pool and the counter in front
    const gl = g.createRadialGradient(LW / 2, 330, 5, LW / 2, 330, 190); gl.addColorStop(0, "rgba(220,215,190,0.35)"); gl.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gl; g.fillRect(0, 0, LW, LH);
    g.fillStyle = "#3A3B33"; g.beginPath(); g.moveTo(-20, 470); g.lineTo(LW + 20, 470); g.lineTo(LW - 30, 330); g.lineTo(30, 330); g.closePath(); g.fill();
    g.fillStyle = "#2A2B25"; g.fillRect(-20, 470, LW + 40, 20);
    F.circle(g, 190, 350, 13, "#8C8A7C"); g.fillStyle = "#A9A796"; g.fillRect(187, 334, 6, 5);   // the bell
    g.fillStyle = "#C9C2AA"; g.save(); g.translate(100, 380); g.rotate(-0.12); g.fillRect(-26, -16, 52, 34); g.restore();   // the rule card
    if (o.ticket) { const k = E.io3(F.clamp(o.ticket)); g.save(); g.translate(F.lerp(-40, 150, k), F.lerp(430, 400, k)); g.rotate(0.2 - k * 0.2); g.fillStyle = "#D9D2BC"; g.fillRect(-20, -10, 40, 22); g.fillStyle = C.red; g.fillRect(-14, -3, 28, 4); g.restore();
      // the hand that slides it
      g.fillStyle = "#0B0C0B"; g.beginPath(); g.ellipse(F.lerp(-80, 110, k), F.lerp(460, 420, k), 40, 22, 0.2, 0, TAU); g.fill(); g.fillRect(F.lerp(-200, -10, k), F.lerp(450, 410, k), 140, 40); }
    if (o.figure) { g.fillStyle = `rgba(5,6,5,${o.figure})`; F.circle(g, 205, 205, 15, `rgba(5,6,5,${o.figure})`); F.rrect(g, 185, 220, 40, 110, 14); g.fill(); }
  };
  SCENES.shelves = (g, t, o) => {
    g.fillStyle = "#161816"; g.fillRect(0, 0, LW, LH);
    for (const sd of [-1, 1]) for (let r = 0; r < 5; r++) {
      const yA = 120 + r * 85, x0 = sd < 0 ? 0 : LW, xv = LW / 2 + sd * 30;
      g.strokeStyle = "rgba(160,165,150,0.45)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, yA + 60); g.lineTo(xv, 150 + r * 14); g.stroke();
      F.each(6, r * 7 + (sd > 0 ? 3 : 0), (i, a, b) => { const z = i / 6, x = F.lerp(x0, xv, z) + (sd < 0 ? 4 : -40 * (1 - z)), y = F.lerp(yA + 60, 150 + r * 14, z) - 30 * (1 - z), w = 38 * (1 - z) + 6, h = 30 * (1 - z) + 5;
        g.fillStyle = `rgba(${90 + a * 40},${92 + a * 40},${80 + a * 30},${0.9 - z * 0.6})`; g.fillRect(sd < 0 ? x : x, y, w, h);
        if (o.hl && r === 4 && sd < 0 && i === 0) { g.fillStyle = "#D9D2BC"; g.fillRect(x + w - 12, y + 6, 12, 8); } });
    }
    const gl = g.createRadialGradient(LW / 2, 140, 2, LW / 2, 140, 60); gl.addColorStop(0, "rgba(0,0,0,0.9)"); gl.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gl; g.fillRect(0, 0, LW, LH);
    if (o.figure) { g.fillStyle = `rgba(4,4,4,${o.figure})`; F.circle(g, LW / 2 + 4, 132, 6, g.fillStyle); g.fillRect(LW / 2 - 4, 138, 16, 30); }
  };
  SCENES.platform = (g, t, o) => {
    g.fillStyle = "#121412"; g.fillRect(0, 0, LW, LH);
    g.fillStyle = "#2A2D28"; g.beginPath(); g.moveTo(0, LH); g.lineTo(LW * 0.75, LH); g.lineTo(LW / 2 + 6, 190); g.lineTo(LW / 2 - 10, 190); g.closePath(); g.fill();
    g.strokeStyle = "rgba(200,190,120,0.5)"; g.lineWidth = 3; g.beginPath(); g.moveTo(LW * 0.75, LH); g.lineTo(LW / 2 + 6, 190); g.stroke();
    for (let k = 0; k < 7; k++) { const z = k / 7, [x, y] = vp(30, 470, z * 0.92), h = 300 * (1 - z * 0.92); g.fillStyle = `rgba(80,84,76,${0.9 - z * 0.7})`; g.fillRect(x, y - h, 18 * (1 - z), h);
      const [lx] = vp(LW - 10, 0, z * 0.92); g.fillStyle = `rgba(220,215,180,${(0.5 - z * 0.4) * (0.8 + 0.2 * Math.sin(t * 9 + k))})`; g.fillRect(lx - 20 * (1 - z), 40 + z * 100, 30 * (1 - z), 4); }
    g.fillStyle = "#3C3F38"; g.fillRect(150, 300, 70, 10); g.fillRect(155, 310, 6, 20); g.fillRect(210, 310, 6, 20);   // bench
    F.text(g, "GREYHOLLOW", LW / 2 + 40, 110, { family: FONT.m, size: 22, weight: 400, color: "rgba(220,215,190,0.55)", align: "center" });
    if (o.figure) { g.fillStyle = `rgba(4,4,4,${o.figure})`; F.circle(g, LW / 2 - 4, 196, 5, g.fillStyle); g.fillRect(LW / 2 - 9, 201, 10, 26); }
  };
  SCENES.clock = (g, t, o) => {
    g.fillStyle = "#1A1C1A"; g.fillRect(0, 0, LW, LH);
    const cx = LW / 2, cy = 210, R = 100; F.circle(g, cx, cy, R + 10, "#2C2E2A"); F.circle(g, cx, cy, R, "#B9B4A0");
    for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; g.strokeStyle = "#1A1A16"; g.lineWidth = k % 3 ? 2 : 4; g.beginPath(); g.moveTo(cx + Math.cos(a) * (R - 6), cy + Math.sin(a) * (R - 6)); g.lineTo(cx + Math.cos(a) * (R - 18), cy + Math.sin(a) * (R - 18)); g.stroke(); }
    const sec = o.secs || 0, mA = ((sec / 60) % 60) / 60 * TAU - Math.PI / 2, hA = ((sec / 3600) % 12) / 12 * TAU - Math.PI / 2, sA = (sec % 60) / 60 * TAU - Math.PI / 2;
    F.stroke(g, [[cx, cy], [cx + Math.cos(hA) * 50, cy + Math.sin(hA) * 50]], "#111", 6); F.stroke(g, [[cx, cy], [cx + Math.cos(mA) * 80, cy + Math.sin(mA) * 80]], "#111", 4);
    F.stroke(g, [[cx, cy], [cx + Math.cos(sA) * 86, cy + Math.sin(sA) * 86]], o.red ? C.red : "#444", 2); F.circle(g, cx, cy, 5, "#111");
    g.fillStyle = "#2E302B"; g.fillRect(30, 360, 210, 120); g.fillStyle = "#C9C2AA"; g.fillRect(60, 380, 150, 70);   // logbook below
    for (let k = 0; k < 5; k++) { g.fillStyle = "rgba(30,30,30,0.6)"; g.fillRect(70, 390 + k * 12, 60 + ((k * 31) % 60), 2); }
  };
  /** render a security camera feed: scene at low res, digital zoom, grade, then full-res damage */
  const feed = (g, t, s, e, name, o = {}) => {
    const lg = lowCtx(); (SCENES[name] || SCENES.desk)(lg, t, o);
    const z = o.z || F.lerp(1.0, 1.18, E.io2(e.p)), fx = o.fx == null ? LW / 2 : o.fx, fy = o.fy == null ? LH / 2 : o.fy;
    g.save(); g.imageSmoothingEnabled = false; g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
    const sw = LW / z, sh = LH / z; g.drawImage(low, F.clamp(fx - sw / 2, 0, LW - sw), F.clamp(fy - sh / 2, 0, LH - sh), sw, sh, 0, 0, W, H); g.restore();
    g.save(); g.globalCompositeOperation = "color"; g.fillStyle = "rgba(90,120,95,0.55)"; g.fillRect(0, 0, W, H); g.restore();
    F.vignette(g, 0.7, "#000", 0.35);
    noise(g, t, 0.22, s.i); scan(g, t);
  };
  const camOsd = (g, t, s, label) => osd(g, t, [`CAM ${String(F.kv(s, "cam", String(s.i + 1))).padStart(2, "0")}  ${label.toUpperCase()}`, clockStr(tapeTime(t, s))]);

  // ---------------------------------------------------------------- the camcorder: flashlight inserts on paper
  const flash = (g, t, s, draw) => {
    g.fillStyle = "#050505"; g.fillRect(0, 0, W, H);
    const d = F.drift(t, 26, s.i + 5, 0.9), z = 1.05 + 0.04 * Math.sin(t * 0.7);
    g.save(); g.translate(W / 2 + d.x, 800 + d.y); g.rotate(d.r * 6 - 0.04); g.scale(z, z); draw(g); g.restore();
    // flashlight cone: everything outside it falls into the dark
    const fl = 0.85 + 0.15 * F.noise(t * 6, s.i) - (F.noise(t * 20, 3) > 0.62 ? 0.4 : 0), lx = W / 2 + Math.sin(t * 0.8) * 90 + d.x * 2, ly = 780 + Math.cos(t * 0.6) * 70;
    const gr = g.createRadialGradient(lx, ly, 60, lx, ly, 640); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.55, `rgba(0,0,0,${0.35 + (1 - fl) * 0.4})`); gr.addColorStop(1, "rgba(0,0,0,0.97)");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.save(); g.globalCompositeOperation = "soft-light"; g.fillStyle = "rgba(255,200,140,0.35)"; g.fillRect(0, 0, W, H); g.restore();
    noise(g, t, 0.16, 50 + s.i); scan(g, t, 0.1);
    osd(g, t, ["▶ PLAY", "SP  " + clockStr(tapeTime(t, s)).replace(" AM", "")], false);
  };
  const card = (g, lines, t, p, o = {}) => {
    g.save(); g.rotate(-0.03); g.shadowColor = "rgba(0,0,0,0.8)"; g.shadowBlur = 40; g.fillStyle = C.paper; g.fillRect(-400, -470, 800, 940); g.shadowColor = "transparent";
    // creases and stains
    g.strokeStyle = "rgba(60,50,30,0.25)"; g.lineWidth = 3; g.beginPath(); g.moveTo(-400, -60); g.lineTo(400, -20); g.moveTo(40, -470); g.lineTo(10, 470); g.stroke();
    F.each(5, 7, (i, a, b, c) => { const gr = g.createRadialGradient((a - 0.5) * 700, (b - 0.5) * 800, 0, (a - 0.5) * 700, (b - 0.5) * 800, 40 + c * 90); gr.addColorStop(0, "rgba(90,60,20,0.22)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(-400, -470, 800, 940); });
    F.text(g, o.head || "LOST & FOUND — NIGHT DESK", 0, -380, { family: FONT.m, size: 44, weight: 400, color: "#2B2418", align: "center" });
    F.stroke(g, [[-330, -350], [330, -350]], "#2B2418", 3);
    let y = -260; const lo = { family: FONT.d, size: o.size || 64, weight: 500, style: "italic" };
    lines.forEach((ln, k) => {
      const wr = F.wrap(g, ln.text, 660, lo), pk = F.clamp(p * lines.length - k);
      wr.forEach((wl, j) => { F.text(g, F.typed(wl, F.clamp(pk * wr.length - j)), -330, y, { ...lo, color: ln.dim ? "rgba(43,36,24,0.55)" : "#1E1810" }); y += lo.size * 1.1; });
      if (ln.cross) { const cp = F.clamp(ln.cross); const yy = y - wr.length * lo.size * 1.1; for (let j = 0; j < wr.length; j++) F.stroke(g, F.wobble([[-340, yy + j * lo.size * 1.1 - lo.size * 0.3], [340, yy + j * lo.size * 1.1 - lo.size * 0.35]], 6, 10 + j), "#140F08", 10, F.clamp(cp * wr.length - j)); }
      y += 26;
    });
    g.restore();
  };

  // ---------------------------------------------------------------- shots
  const shots = {};
  /** [rule: Rule one | the rule text ; with=Rule two:text] — camcorder insert: the rule card under a flashlight */
  shots.rule = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), extra = s.args.slice(2).filter(Boolean);
    const lines = [{ text: `${F.arg(s, 0, "")}: ${F.arg(s, 1, "")}` }, ...extra.map((x) => ({ text: x }))];
    const cues = lines.map((l, k) => (k ? F.cueText(s, extra[k - 1].split(":")[0], F.lerp(sp0, sp1, k / lines.length)) : sp0));
    flash(g, t, s, (h) => card(h, lines, t, 1, { size: 58 }) || 0);
    // type each rule as it is spoken (draw again with progress)
    const p = lines.length === 1 ? F.tw(t, sp0, sp1 - 0.4, E.lin) : 1;
    if (p < 1) { /* typed progressively inside the card */ }
    if (s.i === 0) { const r = F.seg(t, F.cueText(s, "name", sp1 - 1), F.cueText(s, "name", sp1 - 1) + 0.15); if (r > 0 && r < 1) tear(g, g.canvas, t, 1); }
  };
  /** [cam: Greyhollow Station | lost & found ; view=desk|shelves|platform ; figure=yes] — a security camera feed */
  shots.cam = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), view = F.kv(s, "view", "desk"), fig = F.kv(s, "figure", "") === "yes";
    const figA = fig ? F.env(t, F.lerp(sp0, sp1, 0.45), F.lerp(sp0, sp1, 0.8), 0.05, 0.05) : 0;
    feed(g, t, s, e, view, { figure: figA * 0.95 });
    camOsd(g, t, s, F.arg(s, 0, ""));
    F.text(g, F.arg(s, 1, "").toUpperCase(), 90, 1320, { family: FONT.m, size: 40, weight: 400, color: "rgba(232,230,218,0.8)" });
    if (figA > 0.9) tear(g, g.canvas, t, 0.6);
  };
  /** [clock: 3:12 | Do not log anything after ; cam=04] — the wall clock reaches the time */
  shots.clock = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), [hh, mm] = F.arg(s, 0, "3:12").split(":").map(Number), target = hh * 3600 + mm * 60;
    const k = F.tw(t, s.t0, F.cueText(s, F.arg(s, 0, "3:12").split(":")[0], sp1 - 0.5) + 0.4, E.io3), secs = target - 240 * (1 - k);
    feed(g, t, s, e, "clock", { secs, red: k >= 1, z: F.lerp(1.0, 1.5, E.io2(e.p)), fy: 230 });
    osd(g, t, [`CAM ${F.kv(s, "cam", "04")}  ${F.arg(s, 1, "").toUpperCase()}`, clockStr(secs)]);
    if (k >= 1 && t < s.t0 + 99) { const j = F.seg(t, F.cueText(s, "3:12", sp1 - 0.5) + 0.4, F.cueText(s, "3:12", sp1 - 0.5) + 0.7); if (j > 0 && j < 1) tear(g, g.canvas, t, 1); }
  };
  /** [enhance: The bag with my name ; view=shelves] — digital zoom into the bottom shelf, pixels and all */
  shots.enhance = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), steps = F.tw(t, sp0 + 0.5, F.lerp(sp0, sp1, 0.7), E.lin), lvl = Math.floor(steps * 3) / 3 + (steps >= 1 ? 0 : 0);
    const z = Math.exp(F.lerp(0, Math.log(5), E.io3(lvl))), fx = 30, fy = 470;
    feed(g, t, s, e, F.kv(s, "view", "shelves"), { hl: true, z, fx: F.lerp(LW / 2, fx, F.clamp(lvl * 1.5)), fy: F.lerp(LH / 2, fy - 20, F.clamp(lvl * 1.5)) });
    osd(g, t, [`CAM 02  ${F.arg(s, 0, "").toUpperCase()}`, `ZOOM x${z.toFixed(1)}`]);
    // the tag, readable only at the last zoom: handwriting that is not ours to read
    if (lvl >= 1) { const a = F.seg(t, F.lerp(sp0, sp1, 0.72), F.lerp(sp0, sp1, 0.8)); g.save(); g.globalAlpha = a; g.translate(W / 2 + 150, 980); g.rotate(-0.1);
      g.fillStyle = "#D9D2BC"; g.fillRect(-200, -90, 400, 180); F.circle(g, -170, 0, 14, "#111");
      F.stroke(g, F.wobble([[-120, -10], [-60, -40], [-10, 10], [40, -30], [90, 5], [150, -20]], 8, 3, 0, 0.05), "#141414", 8, 1, { smooth: true });
      F.stroke(g, F.wobble([[-120, 40], [130, 36]], 4, 4), "#141414", 4, 1); g.restore();
      F.text(g, F.kv(s, "note", "SAME HANDWRITING"), W / 2, 1180, { family: FONT.m, size: 44, weight: 400, color: C.red, align: "center", alpha: a }); }
    // the bracket marks around the zoom target
    const b = 180 + 40 * Math.sin(t * 6); g.strokeStyle = "rgba(232,230,218,0.8)"; g.lineWidth = 4;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = W / 2 + sx * b, y = 900 + sy * b; g.beginPath(); g.moveTo(x, y - sy * 40); g.lineTo(x, y); g.lineTo(x - sx * 40, y); g.stroke(); }
  };
  /** [crossed: the rule text | Rule five, crossed out] — the struck-out line, still readable under the ink */
  shots.crossed = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), cp = F.tw(t, s.t0, sp0 + 0.9, E.io2);
    flash(g, t, s, (h) => card(h, [{ text: "Rule four: do not log any item turned in after 3:12 a.m.", dim: true }, { text: F.arg(s, 0, ""), cross: cp }], t, 1, { size: 56 }));
    const r = F.seg(t, F.lerp(sp0, sp1, 0.55), F.lerp(sp0, sp1, 0.95));
    F.text(g, F.arg(s, 1, "").toUpperCase(), W / 2, 1360, { family: FONT.m, size: 42, weight: 400, color: C.red, align: "center", alpha: r });
  };
  /** [reveal: I was turned in ; ticket=yes] — the ticket slides across the desk; the feed dies */
  shots.reveal = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), tk = F.tw(t, sp0 + 0.4, sp0 + 2.6, E.io2), lost = F.cueText(s, "fiction", sp1 - 1.4) - 0.3;
    if (t < lost) {
      feed(g, t, s, e, "desk", { ticket: tk, z: F.lerp(1.0, 1.6, E.io3(F.tw(t, sp0 + 1.5, lost))), fx: 140, fy: 400, figure: F.seg(t, sp0, sp0 + 0.5) * 0.9 });
      osd(g, t, [`CAM 01  ${F.kv(s, "desk", "NIGHT DESK")}`, clockStr(tapeTime(t, s))]);
      const m = F.seg(t, F.lerp(sp0, lost, 0.55), F.lerp(sp0, lost, 0.6)); if (m > 0) F.text(g, F.kv(s, "match", "TICKET MATCHES TAG"), W / 2, 1250, { family: FONT.m, size: 46, weight: 400, color: C.red, align: "center", alpha: m });
      if (t > lost - 0.5) tear(g, g.canvas, t, F.seg(t, lost - 0.5, lost));
    } else {
      g.fillStyle = "#000"; g.fillRect(0, 0, W, H); noise(g, t, 0.55, 99); scan(g, t, 0.25);
      F.text(g, "SIGNAL LOST", W / 2, 760, { family: FONT.m, size: 90, weight: 400, color: "#E8E6DA", align: "center", alpha: Math.floor(t * 2) % 2 ? 1 : 0.6 });
      F.text(g, F.arg(s, 0, ""), W / 2, 900, { family: FONT.d, size: 76, weight: 500, style: "italic", color: C.bone, align: "center", alpha: F.seg(t, lost + 0.3, lost + 1) });
      F.text(g, "THIS IS FICTION", W / 2, 1060, { family: FONT.m, size: 50, weight: 400, color: C.red, align: "center", alpha: F.seg(t, lost + 0.2, lost + 0.6) });
    }
  };
  shots.title = shots.rule;

  // ---------------------------------------------------------------- switching feeds through static
  const transition = (g, A, B, p, info) => {
    const k = Math.sin(p * Math.PI), src = p < 0.5 ? A : B, roll = (p < 0.5 ? p : p - 1) * H * 0.6 * k;
    g.drawImage(src, 0, roll); g.drawImage(src, 0, roll + (roll > 0 ? -H : H));
    g.fillStyle = `rgba(0,0,0,${0.5 * k})`; g.fillRect(0, 0, W, H);
    noise(g, info.t, 0.9 * k, 7); tear(g, src, info.t, k);
    g.fillStyle = `rgba(255,255,255,${0.08 * k})`; g.fillRect(0, (p * 2 % 1) * H, W, 30);
  };
  const overlay = (g, t) => {
    F.captions(g, t, { family: FONT.m, size: 56, weight: 400, color: "#F2F0E6", hi: "#FFFFFF", y: 1500, maxWords: 4, maxChars: 24, enter: "cut", box: 1, boxColor: "rgba(0,0,0,0.82)", radius: 0, pad: 18, upper: true });
  };
  F.kits["ch09-horror"] = { shots, transition, overlay, fallback: "cam", xfade: 0.35, ground: C.pitch };
})();
