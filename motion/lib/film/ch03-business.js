/* ch03-business — "Ledger Table" (docs/production/art-direction/ch03-business.md)
 * A dark walnut table under one warm lamp. Business history is laid out on it as physical
 * paper: a printed ledger tape of years runs the length of the table and every shot is a stop
 * on it. Objects (cards, shops, coins, machines) drop onto the table and stay there, so the
 * camera passes the earlier chapters as it travels. Cuts are whip-pans along the tape.
 */
(function () {
  const F = window.F, E = F.ease, W = F.W, H = F.H, TAU = F.TAU;
  // the channel's own colours, then this channel's other looks (P-43: films rotate them)
  const C = F.palette({
    wood: "#2A1C14", wood2: "#3A271C", ivory: "#F4ECDC", ivory2: "#E6DAC2", ink: "#1E1A17", gilt: "#D6AE5A", gilt2: "#A8812F",
    bord: "#8E2433", bord2: "#5E1621", jade: "#2F6B57", lamp: "#FFD9A0",
  }, {
    baize: { wood: "#0F3D2C", wood2: "#17543D", bord: "#B23A2E", bord2: "#7A2219", jade: "#D98E2B", gilt: "#F0C75E" },
    navy: { wood: "#152A4E", wood2: "#1F3B6B", bord: "#C2452D", bord2: "#852A19", jade: "#2C8C99", gilt: "#F2C14E" },
    oxblood: { wood: "#5A1220", wood2: "#76202F", bord: "#1F3A5F", bord2: "#132640", jade: "#3E7C59", gilt: "#F0BE62" },
    slate: { wood: "#3C4650", wood2: "#4E5A66", bord: "#D1495B", bord2: "#94303F", jade: "#2E9E83", gilt: "#FFD166" },
  });
  const FONT = { d: "Playfair Display", t: "Inter" };
  const OY = 820, TAPE = -470, STEP = 1250;

  // ---------------------------------------------------------------- the table
  const woodTex = () => F.texture("wood", 512, 1024, (g, w, h) => {
    const img = g.createImageData(w, h), tint = F.rgb(C.wood);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const n = F.fbm(x / 140, y / 9, 3, 4), ring = Math.sin((x / 22) + n * 6) * 0.5 + 0.5, k = (y * w + x) * 4, v = 0.55 + ring * 0.3 + n * 0.25;
      img.data[k] = tint[0] * v + 8; img.data[k + 1] = tint[1] * v + 4; img.data[k + 2] = tint[2] * v + 2; img.data[k + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  });
  const table = (g, cam) => {
    g.save(); const z = cam.z || 1; g.translate(W / 2, OY); g.scale(z, z); g.translate(-cam.x, -cam.y);
    const pat = g.createPattern(woodTex(), "repeat"); g.fillStyle = pat; g.rotate(Math.PI / 2);
    g.fillRect(cam.y - 3000, -cam.x - 4000, 6000, 8000); g.restore();
  };
  const lamp = (g, x = W / 2, y = OY - 80, r = 1050) => {
    const gr = g.createRadialGradient(x, y, 50, x, y, r); gr.addColorStop(0, "rgba(255,214,150,0.22)"); gr.addColorStop(0.5, "rgba(255,200,130,0.06)"); gr.addColorStop(1, "rgba(0,0,0,0.62)");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  };
  /** soft shadow under a lifted object: h is its height above the table (0..1) */
  const shadow = (g, w, h, lift, r = 16) => {   // blurred once per size, then stamped (fast)
    const lq = Math.round(F.clamp(lift) * 8) / 8, pad = 90, key = `sh:${Math.round(w)}:${Math.round(h)}:${r}:${lq}`;
    const tex = F.texture(key, Math.round(w) + pad * 2, Math.round(h) + pad * 2, (c) => {
      c.fillStyle = `rgba(0,0,0,${0.45 - lq * 0.25})`; c.filter = `blur(${10 + lq * 24}px)`; F.rrect(c, pad, pad, w, h, r); c.fill(); });
    g.drawImage(tex, -w / 2 + 10 + lq * 40 - pad, -h / 2 + 18 + lq * 70 - pad);
  };

  // ---------------------------------------------------------------- objects (all paper, all original)
  const motif = (g, kind, col) => {
    g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 5;
    if (kind === 0) { F.circle(g, 0, -30, 46, null, col, 6); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; F.circle(g, Math.cos(a) * 46, -30 + Math.sin(a) * 46, 12, col); } }
    else if (kind === 1) { F.circle(g, 0, -40, 40, C.ivory); F.circle(g, 0, -40, 40, null, col, 5); g.fillRect(-60, 20, 120, 26); }
    else if (kind === 2) { for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(-30 + k * 15, -10 - k * 14, 12, 30, 0.6, 0, TAU); g.fill(); } F.stroke(g, [[-50, 60], [40, -70]], col, 5); }
    else { g.beginPath(); g.moveTo(-50, 40); g.quadraticCurveTo(0, -90, 50, 40); g.fill(); F.circle(g, 0, -55, 14, C.gilt); }
  };
  const card = (g, x, y, rot, face, kind, sc = 1, flip = 1) => {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc * flip, sc);
    shadow(g, 150, 230, 0, 10);
    F.rrect(g, -75, -115, 150, 230, 10); g.fillStyle = face ? C.ivory : C.bord; g.fill();
    if (face) {
      g.strokeStyle = C.ink; g.lineWidth = 3; F.rrect(g, -64, -104, 128, 208, 6); g.stroke();
      motif(g, kind % 4, [C.bord, C.ink, C.jade, C.bord][kind % 4]);
    } else {
      g.strokeStyle = C.gilt; g.lineWidth = 3; F.rrect(g, -62, -102, 124, 204, 6); g.stroke();
      for (let k = -3; k <= 3; k++) { g.beginPath(); g.arc(0, 0, 18 + Math.abs(k) * 12, 0, TAU); g.strokeStyle = F.rgba(C.gilt, 0.3); g.stroke(); }
    }
    g.restore();
  };
  const OBJ = {
    /** a fan of flower cards that deals itself */
    cards(g, p, t) {
      for (let k = 0; k < 7; k++) {
        const q = F.seg(p, k * 0.08, k * 0.08 + 0.5), a = F.lerp(0, (k - 3) * 0.2, E.out3(q)), flip = Math.cos(F.lerp(Math.PI, 0, F.seg(q, 0.3, 1)));
        card(g, F.lerp(0, (k - 3) * 70, E.out3(q)), F.lerp(-40, Math.abs(k - 3) * 18, E.out3(q)), a, flip > 0, k, 1, Math.max(0.04, Math.abs(flip)));
      }
    },
    /** a paper-cut shopfront that pops up from the table */
    shop(g, p, t) {
      const up = E.back(F.seg(p, 0, 0.6));
      shadow(g, 520, 120, 0, 12);
      g.save(); g.translate(0, 60); g.scale(1, up); g.translate(0, -60);
      g.fillStyle = C.ivory; g.fillRect(-250, -300, 500, 360); g.fillStyle = F.look ? C.bord : C.ink; g.fillRect(-270, -340, 540, 50);
      g.beginPath(); g.moveTo(-290, -340); g.lineTo(0, -430); g.lineTo(290, -340); g.closePath(); g.fill();
      g.fillStyle = C.bord; for (let k = 0; k < 5; k++) { const sway = Math.sin(t * 2 + k) * 4; F.rrect(g, -200 + k * 82 + sway, -280, 70, 150, 6); g.fill(); }
      g.fillStyle = C.wood2; g.fillRect(-60, -110, 120, 170);
      const gl = 0.6 + 0.4 * Math.sin(t * 3); F.circle(g, 210, -230, 30, F.rgba(C.lamp, 0.25 * gl)); F.rrect(g, 192, -262, 36, 60, 14); g.fillStyle = C.gilt; g.fill();
      g.restore();
    },
    /** a wood-block press: the block comes down and leaves a printed card */
    press(g, p, t) {
      const cyc = (t * 0.7) % 1, down = cyc < 0.35 ? E.in3(cyc / 0.35) : 1 - E.out3((cyc - 0.35) / 0.65);
      card(g, 0, 140, 0.04, cyc > 0.35 || p > 0.6, 2, 1.25);
      shadow(g, 360, 120, 0.2);
      g.save(); g.translate(0, -60 - (1 - down) * 120);
      g.fillStyle = "#8A5A36"; F.rrect(g, -170, -70, 340, 140, 12); g.fill(); g.strokeStyle = C.gilt; g.lineWidth = 6; g.stroke();
      for (let k = -2; k <= 2; k++) F.stroke(g, [[k * 60, -50], [k * 60, 50]], "rgba(0,0,0,0.25)", 4);
      g.fillStyle = C.ivory2; g.fillRect(-16, -330, 32, 260); g.fillStyle = C.gilt; F.rrect(g, -150, -352, 300, 34, 12); g.fill();
      g.fillStyle = C.gilt2; F.rrect(g, -200, -360, 30, 420, 8); g.fill(); F.rrect(g, 170, -360, 30, 420, 8); g.fill();
      g.restore();
      if (down > 0.95) F.each(10, 7, (i, a, b) => { const q = (cyc - 0.35) * 4; if (q < 0 || q > 1) return; F.circle(g, (a - 0.5) * 360, 70 + b * 40 - q * 60, 4 * (1 - q), F.rgba(C.ivory, 0.7)); });
    },
    /** a home console as a paper model with two dials and a cable */
    console(g, p, t) {
      shadow(g, 520, 260, 0.1);
      g.fillStyle = C.ivory; F.rrect(g, -260, -130, 520, 260, 26); g.fill(); g.fillStyle = C.bord; F.rrect(g, -260, -130, 520, 70, 26); g.fill(); g.fillRect(-260, -90, 520, 30);
      for (const x of [-120, 120]) { F.circle(g, x, 40, 52, C.ink); const a = t * 1.4 + x; F.stroke(g, [[x, 40], [x + Math.cos(a) * 40, 40 + Math.sin(a) * 40]], C.gilt, 6); }
      g.fillStyle = C.ink; g.fillRect(-30, 0, 60, 30);
      F.stroke(g, F.wobble([[260, 20], [380, 40], [470, 140], [520, 300]], 6, 3), C.ink, 10, F.seg(p, 0.2, 0.9), { smooth: true });
    },
    /** paper-cut clubhouse with lit windows */
    club(g, p, t) {
      const up = E.back(F.seg(p, 0, 0.6)); shadow(g, 460, 110, 0);
      g.save(); g.translate(0, 60); g.scale(1, up); g.translate(0, -60);
      g.fillStyle = C.bord2; g.fillRect(-220, -260, 440, 320); g.fillStyle = C.ink; g.beginPath(); g.moveTo(-250, -260); g.lineTo(0, -360); g.lineTo(250, -260); g.fill();
      for (let k = 0; k < 3; k++) { const on = 0.6 + 0.4 * Math.sin(t * 4 + k * 2); g.fillStyle = F.rgba(C.lamp, on); g.fillRect(-170 + k * 120, -200, 90, 80); }
      g.fillStyle = C.ink; g.fillRect(-40, -80, 80, 140); g.restore();
    },
    coin(g, p, t) { for (let k = 0; k < 6; k++) { const q = E.out3(F.seg(p, k * 0.08, k * 0.08 + 0.4)); F.circle(g, 0, 60 - k * 22 - (1 - q) * 200, 90, C.gilt2); F.circle(g, 0, 50 - k * 22 - (1 - q) * 200, 90, C.gilt); } },
    plane(g, p, t) {
      shadow(g, 520, 120, 0.3);
      g.save(); g.rotate(-0.08 + Math.sin(t) * 0.02); g.fillStyle = C.ivory; g.fillRect(-300, -70, 600, 22); g.fillRect(-300, 50, 600, 22);
      g.strokeStyle = C.ink; g.lineWidth = 4; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * 140, -50); g.lineTo(k * 140, 50); g.stroke(); }
      g.fillRect(-60, -10, 260, 20); g.fillStyle = C.ink; F.rrect(g, 220, -40, 110, 80, 8); g.fill(); g.restore();
    },
  };
  // any other company object: a product box with its name printed, or one of these paper models
  let LABEL = "";
  Object.assign(OBJ, {
    box(g, p, t) {
      const up = E.back(F.seg(p, 0, 0.6)); shadow(g, 420, 140, 0, 12);
      g.save(); g.translate(0, 60); g.scale(1, up); g.translate(0, -60);
      g.fillStyle = C.bord; g.fillRect(-180, -300, 360, 360); g.fillStyle = C.bord2; g.beginPath(); g.moveTo(180, -300); g.lineTo(240, -340); g.lineTo(240, 20); g.lineTo(180, 60); g.fill();
      g.fillStyle = "#7A1F23"; g.beginPath(); g.moveTo(-180, -300); g.lineTo(-120, -340); g.lineTo(240, -340); g.lineTo(180, -300); g.fill();
      g.fillStyle = C.ivory; g.fillRect(-150, -210, 300, 150);
      const o = { family: FONT.d, size: 64, weight: 900 }, txt = LABEL || "BRAND";
      F.text(g, txt, 0, -115, { ...o, size: F.fit(g, txt, 270, { ...o, lo: 22 }), color: C.ink, align: "center" });
      F.circle(g, 0, -10, 26 + 3 * Math.sin(t * 3), C.gilt); g.restore();
    },
    phone(g, p, t) { shadow(g, 260, 460, 0.05); g.fillStyle = C.ink; F.rrect(g, -120, -230, 240, 460, 34); g.fill();
      g.fillStyle = F.mix(C.ivory, C.lamp, 0.3 + 0.2 * Math.sin(t * 2)); F.rrect(g, -104, -200, 208, 390, 18); g.fill();
      for (let k = 0; k < 6; k++) { g.fillStyle = [C.bord, C.jade, C.gilt][k % 3]; F.rrect(g, -80 + (k % 3) * 60, -170 + Math.floor(k / 3) * 70, 44, 44, 10); g.fill(); } },
    bottle(g, p, t) { shadow(g, 200, 80, 0); g.fillStyle = C.jade; g.beginPath(); g.moveTo(-70, 60); g.lineTo(-70, -160); g.quadraticCurveTo(-70, -220, -26, -250); g.lineTo(-26, -330); g.lineTo(26, -330); g.lineTo(26, -250); g.quadraticCurveTo(70, -220, 70, -160); g.lineTo(70, 60); g.closePath(); g.fill();
      g.fillStyle = C.ivory; g.fillRect(-70, -140, 140, 110); g.fillStyle = C.bord; g.fillRect(-30, -350, 60, 26); F.circle(g, -40, -200, 10, F.rgba("#fff", 0.5)); },
    factory(g, p, t) { const up = E.back(F.seg(p, 0, 0.6)); shadow(g, 560, 120, 0); g.save(); g.translate(0, 60); g.scale(1, up); g.translate(0, -60);
      g.fillStyle = C.ivory2; g.fillRect(-270, -180, 540, 240); g.fillStyle = C.ink; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-270 + k * 135, -180); g.lineTo(-270 + k * 135, -260); g.lineTo(-135 + k * 135, -180); g.fill(); }
      g.fillStyle = C.bord; g.fillRect(150, -380, 50, 200); g.restore();
      F.each(5, 3, (i, a) => { const ph = (t * 0.4 + a) % 1; F.circle(g, 175 + Math.sin(ph * 5) * 20, -400 - ph * 220, 20 + ph * 30, F.rgba(C.ivory, 0.5 * (1 - ph))); }); },
    car(g, p, t) { shadow(g, 560, 90, 0); g.fillStyle = C.bord; F.rrect(g, -260, -90, 520, 110, 30); g.fill(); g.beginPath(); g.moveTo(-150, -90); g.lineTo(-90, -170); g.lineTo(110, -170); g.lineTo(170, -90); g.fill();
      g.fillStyle = C.ivory; g.fillRect(-80, -155, 80, 55); g.fillRect(20, -155, 80, 55);
      for (const x of [-160, 160]) { F.circle(g, x, 30, 52, C.ink); F.stroke(g, [[x, 30], [x + Math.cos(t * 4) * 40, 30 + Math.sin(t * 4) * 40]], C.gilt, 6); } },
    tower(g, p, t) { const up = E.back(F.seg(p, 0, 0.6)); shadow(g, 320, 100, 0); g.save(); g.translate(0, 60); g.scale(1, up); g.translate(0, -60);
      g.fillStyle = C.ink; g.fillRect(-130, -520, 260, 580);
      for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) { const on = F.noise(r * 3 + c, Math.floor(t * 0.7)) > 0.45; g.fillStyle = on ? F.rgba(C.lamp, 0.85) : "#2A2420"; g.fillRect(-105 + c * 55, -490 + r * 58, 40, 38); }
      g.restore(); },
    bag(g, p, t) { shadow(g, 300, 100, 0); g.fillStyle = C.ivory; g.beginPath(); g.moveTo(-140, 60); g.lineTo(-120, -220); g.lineTo(120, -220); g.lineTo(140, 60); g.closePath(); g.fill();
      F.stroke(g, [[-60, -220], [-50, -310], [50, -310], [60, -220]], C.ink, 8, 1, { smooth: true }); g.fillStyle = C.bord; g.fillRect(-120, -140, 240, 40); },
  });
  const ALIAS = { card: "cards", game: "cards", toy: "cards", store: "shop", shop: "shop", restaurant: "shop", cafe: "shop", printing: "press", print: "press", newspaper: "press",
    console: "console", video: "console", hotel: "club", club: "club", money: "coin", cash: "coin", price: "coin", plane: "plane", airline: "plane", train: "plane",
    phone: "phone", app: "phone", software: "phone", bottle: "bottle", drink: "bottle", soda: "bottle", beer: "bottle", factory: "factory", plant: "factory", car: "car", truck: "car",
    tower: "tower", office: "tower", bank: "tower", building: "tower", bag: "bag", fashion: "bag", clothes: "bag", shoe: "bag", box: "box", product: "box", brand: "box" };
  const objOf = (name) => { const n = String(name || "").toLowerCase().trim(); if (OBJ[n]) return n; for (const [k, v] of Object.entries(ALIAS)) if (n.includes(k)) return v; return "box"; };
  const OBJ_OF = (s) => objOf(s.kv.obj || "box");
  /** draw an object by name, with the label a box prints */
  const drawObj = (g, name, p, t, label) => { LABEL = String(label || "").replace(/^\d{5,}$/, (n) => F.num(+n)).slice(0, 18); OBJ[objOf(name)](g, p, t); };

  // ---------------------------------------------------------------- slips (text as paper on the table)
  const slip = (g, x, y, txt, p, rot = -0.03, size = 46) => {
    if (p <= 0) return;
    const o = { family: FONT.t, size, weight: 700 }, w = Math.min(860, F.measure(g, txt, o) + 70);
    if (F.lost(g, x, y, w) || F.lost(g, x, y + size * 1.2, w)) return;   // whole, down to its torn edge
    g.save(); g.translate(x + (1 - E.out3(p)) * -500, y); g.rotate(rot);
    shadow(g, w, size * 2, 0.05, 4);
    g.fillStyle = C.ivory; g.fillRect(-w / 2, -size, w, size * 2);
    for (let k = -w / 2; k < w / 2; k += 14) { g.beginPath(); g.moveTo(k, size); g.lineTo(k + 7, size + 7); g.lineTo(k + 14, size); g.fillStyle = C.ivory; g.fill(); }
    F.circle(g, -w / 2 + 26, -size + 18, 9, C.gilt);
    F.text(g, txt, 0, size * 0.36, { ...o, keep: true, size: F.fit(g, txt, w - 60, { ...o, lo: 28 }), color: C.ink, align: "center" });
    g.restore();
  };

  // ---------------------------------------------------------------- world: tape + every object laid so far
  let ANCH = [], Y2X = [];
  const prepare = (D) => {
    ANCH = D.shots.map((s, k) => ({ x: k * STEP, s }));
    D.shots.forEach((s, k) => { const y = parseInt(String(s.args[0] || "").match(/\d{4}/)?.[0]); if (s.kind === "ledger" && y) Y2X.push([k * STEP, y]); });
    if (Y2X.length < 2) Y2X = [[0, 1900], [STEP * Math.max(1, D.shots.length - 1), 2000]];
  };
  const yearAt = (x) => { // piecewise-linear, extrapolated
    let a = Y2X[0], b = Y2X[1];
    for (let k = 1; k < Y2X.length; k++) { if (x <= Y2X[k][0]) { a = Y2X[k - 1]; b = Y2X[k]; break; } a = Y2X[k - 1]; b = Y2X[k]; }
    return a[1] + ((x - a[0]) / (b[0] - a[0] || 1)) * (b[1] - a[1]);
  };
  const tape = (g, cam, t) => {
    const x0 = cam.x - 1400 / (cam.z || 1), x1 = cam.x + 1400 / (cam.z || 1);
    g.save(); shadow; g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(x0, TAPE - 70 + 16, x1 - x0, 150);
    g.fillStyle = C.ivory; g.fillRect(x0, TAPE - 70, x1 - x0, 150);
    g.fillStyle = C.gilt; g.fillRect(x0, TAPE - 70, x1 - x0, 6); g.fillRect(x0, TAPE + 74, x1 - x0, 6);
    let last = -1e9;
    for (let x = Math.floor(x0 / 25) * 25; x < x1; x += 25) {
      const yr = Math.round(yearAt(x)); const major = yr % 10 === 0 && Math.abs(yearAt(x) - yr) < (yearAt(x + 25) - yearAt(x));
      F.stroke(g, [[x, TAPE + 74], [x, TAPE + 74 - (major ? 40 : 14)]], C.ink, major ? 3 : 1.5);
      // years are printed only where a shot names one (the stamps): an undated stop must not look dated
    }
    g.restore();
  };
  /** a count of things (copies, cars), not money: the things themselves pile up */
  const things = (s) => s.kv.obj && !/[$€£]|dollar/i.test(`${s.kv.unit || ""} ${F.arg(s, 0, "")} ${F.arg(s, 1, "")}`);
  const world = (g, t, cam, cur) => {
    table(g, cam);
    F.cam(g, { ...cam, oy: OY }, 1, () => {
      tape(g, cam, t);
      for (const a of ANCH) {
        const s = a.s; if (F.look && ((s.kind === "span" && s === cur && s.kv.a && s.kv.b) || (s.kind === "stack" && things(s)))) continue;   // the two things compared have the table to themselves
        if (Math.abs(a.x - cam.x) > 1600 / (cam.z || 1)) continue;
        if (t < s.t0 - 0.2 && s !== cur) continue;
        const p = F.seg(t, s.t0 + 0.15, s.t0 + 1.4), obj = OBJ_OF(s);
        g.save(); g.translate(a.x + (s.kind === "flow" ? -260 : 0), 120); g.scale(1.35, 1.35);
        const drop = 1 - E.out3(F.seg(p, 0, 0.4)); g.translate(0, -drop * 120); g.scale(1 + drop * 0.15, 1 + drop * 0.15);
        drawObj(g, obj, p, t, s.args[0]);
        g.restore();
        if (s.kind === "ledger") { // the year stamp on the tape
          const sp = F.seg(t, F.cueText(s, s.args[0], s.t0 + 0.4), F.cueText(s, s.args[0], s.t0 + 0.4) + 0.3);
          if (sp > 0 && !F.lost(g, a.x, TAPE + 30, 330, "center", 110)) { g.save(); g.translate(a.x, TAPE); g.rotate(-0.08); const k = F.lerp(1.5, 1, E.out3(sp)); g.scale(k, k); g.globalAlpha = Math.min(1, sp * 1.5);
            g.strokeStyle = C.bord; g.lineWidth = 7; F.rrect(g, -150, -62, 300, 124, 14); g.stroke();
            F.text(g, String(s.args[0]).match(/\d{4}/)?.[0] || s.args[0], 0, 30, { family: FONT.d, size: 92, weight: 900, color: C.bord, align: "center" }); g.restore(); }
        }
      }
    });
  };
  const camAt = (k, dx = 0, dy = 0, z = 1) => ({ x: k * STEP + dx, y: dy, z });

  // ---------------------------------------------------------------- shots
  const shots = {};
  /** [object: Name | label ; obj=cards|shop|press|console|club|coin|plane] — the object lands on the table, the camera leans in */
  shots.object = (g, s, t, e) => {
    const [sp0] = F.spoken(s), cam = camAt(s.i, F.lerp(-40, 30, e.p), F.lerp(60, 110, e.p), F.lerp(1.0, 1.2, E.io2(e.p)));
    world(g, t, cam, s); lamp(g);
    const lt = F.cueText(s, F.arg(s, 1, F.arg(s, 0, "")), sp0 + 0.6);
    if (s.i === 0) F.rise(g, F.arg(s, 0, ""), W / 2, OY + 450, F.seg(t, 0.1, 0.8), { family: FONT.d, size: 104, weight: 900, color: C.ivory, align: "center", shadow: "rgba(0,0,0,0.8)", blur: 20 });
    else slip(g, W / 2, OY + 470, F.arg(s, 1, F.arg(s, 0, "")), F.seg(t, lt, lt + 0.6));
  };
  /** [ledger: 1889 | what happened ; obj=shop] — a stop on the ledger tape: the year is stamped, the object lands */
  shots.ledger = (g, s, t, e) => {
    const [sp0] = F.spoken(s), cam = camAt(s.i, F.lerp(60, -20, e.p), F.lerp(-180, -120, e.p), F.lerp(0.85, 0.98, E.io2(e.p)));
    world(g, t, cam, s); lamp(g, W / 2, OY - 200);
    const lt = F.cueText(s, F.arg(s, 1, ""), sp0 + 0.8);
    slip(g, W / 2, OY + 480, F.arg(s, 1, ""), F.seg(t, lt, lt + 0.6), 0.02);
  };
  /** [flow: From | To | label ; obj=cards] — tokens slide from one object to the other across the table, the camera follows */
  shots.flow = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), x0 = s.i * STEP - 260, x1 = s.i * STEP + 300;
    const cam = camAt(s.i, F.lerp(-200, 220, F.tw(t, s.t0, s.t1, E.io2)), 80, 0.9);
    world(g, t, cam, s);
    F.cam(g, { ...cam, oy: OY }, 1, () => {
      g.save(); g.translate(x1 + 200, 140); drawObj(g, s.kv.to || "box", F.seg(t, s.t0 + 0.4, s.t0 + 1.4), t, F.arg(s, 1, "")); g.restore();
      for (let k = 0; k < 9; k++) {
        const q = F.seg(t, F.lerp(sp0, sp1, k / 12), F.lerp(sp0, sp1, k / 12) + 1.4);
        if (q <= 0) continue;
        const x = F.lerp(x0 + 120, x1 + 120, E.io3(q)), y = 150 + Math.sin(q * Math.PI) * -260;
        card(g, x, y, q * 6 + k, q < 0.5, k, 0.6);
      }
    });
    lamp(g);
    slip(g, W / 2, OY + 480, F.arg(s, 2, ""), F.seg(t, F.cueText(s, F.arg(s, 2, ""), sp0 + 1), F.cueText(s, F.arg(s, 2, ""), sp0 + 1) + 0.6));
  };
  /** [stack: 400 | label ; vs=120 ; unit=$] — value as coin stacks that rise on the table */
  shots.stack = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), a = (F.parseNum(F.arg(s, 0, "1")) || { v: 1 }).v, b = (F.parseNum(s.kv.vs || "0") || { v: 0 }).v;
    const cam = camAt(s.i, 0, 60, F.lerp(0.95, 1.05, e.p)); world(g, t, cam, s);
    const said = F.look ? F.cue(s, F.num((F.parseNum(F.arg(s, 0, "")) || { v: 0 }).v), sp1 - 0.6) : sp1, p = F.tw(t, sp0 + 0.2 - (F.look ? 0.6 : 0), Math.min(sp1 - 0.3, said + 0.5), E.io2);   // the count is over when the number is said
    if (F.look && things(s)) {   // the things themselves pile up on the table, not coins (copies are books, not money)
      const N = 12, order = [5, 6, 1, 2, 9, 10, 4, 7, 0, 3, 8, 11];
      order.forEach((c, k) => { const q = F.seg(p * (N + 1), k, k + 1); if (q <= 0 && k) return; const x = W / 2 + ((c % 4) - 1.5) * 222, y = 560 + Math.floor(c / 4) * 270, z = 0.52 * (k ? E.back(q) : 1);
        g.save(); g.translate(x, y); g.rotate(((c * 37) % 9 - 4) * 0.025 + Math.sin(t * 1.6 + c) * 0.015); g.scale(z, z); drawObj(g, s.kv.obj, 1, t, ""); g.restore(); });
    }
    const mx = Math.max(a, b, 1), stacks = F.look && things(s) ? [] : b ? [[-200, a], [200, b]] : [[0, a]];
    F.cam(g, { ...cam, oy: OY }, 1, () => stacks.forEach(([dx, v]) => {
      const n = Math.max(1, Math.round((v / mx) * 26 * p));
      g.save(); g.translate(s.i * STEP + dx, 300); shadow(g, 200, 70, 0);
      for (let k = 0; k < n; k++) { g.beginPath(); g.ellipse(0, -k * 18, 100, 34, 0, 0, TAU); g.fillStyle = k % 2 ? C.gilt2 : C.gilt; g.fill(); g.strokeStyle = C.gilt2; g.stroke(); }
      g.restore();
    }));
    lamp(g);
    const num = F.parseNum(F.arg(s, 0, "")) || { v: 0, dec: 0, head: "", tail: "" };
    F.text(g, (s.kv.unit || "") + num.head + F.num(num.v * p, num.dec) + num.tail, W / 2, 330, { family: FONT.d, size: 120, weight: 900, color: F.look ? C.bord : C.gilt, align: "center" });
    slip(g, W / 2, OY + 480, F.arg(s, 1, ""), F.seg(t, sp0 + 0.5, sp0 + 1.1));
  };
  /** [span: 1889 | Nintendo | 1903 | first powered flight] — two markers on the tape; the gap between them is measured */
  shots.span = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), ya = F.int(F.arg(s, 0, "1900"), 1900), yb = F.int(F.arg(s, 2, "1910"), ya + 10);
    const pull = F.tw(t, s.t0, sp0 + 1.5, E.io3), dr = F.drift(t, 22, 5), late = F.seg(t, sp0 + 1.5, s.t1),
      cam = { x: s.i * STEP + dr.x + (F.look ? 30 : 90) * Math.sin(late * Math.PI * 0.5), y: TAPE + 300 + dr.y, r: dr.r * 2, z: F.lerp(1.05, 0.74, pull) * (1 + 0.1 * E.io2(late)) };
    world(g, t, cam, s); lamp(g, W / 2, OY - 300, 1300);
    F.cam(g, { ...cam, oy: OY }, 1, () => {
      const far = F.look ? 440 : 520, xa = s.i * STEP - far, xb = s.i * STEP + far,   // both years stay whole while the camera pushes in
         pm = F.tw(t, sp0 + 1, sp1 - 0.5, E.io3);
      for (const [x, y, lbl, k] of [[xa, ya, F.arg(s, 1, ""), 0], [xb, yb, F.arg(s, 3, ""), 1]]) {
        const a = F.look ? F.seg(t, s.t0 - 0.1 + k * 0.7, s.t0 + 0.4 + k * 0.7) : F.seg(t, sp0 + 0.4 + k * 0.8, sp0 + 0.9 + k * 0.8); if (a <= 0) continue;
        g.save(); g.globalAlpha = a; F.stroke(g, [[x, TAPE - 140], [x, TAPE + 200]], C.gilt, 6);
        F.text(g, String(y), x, TAPE - 170, { family: FONT.d, size: 110, weight: 900, color: C.ivory, align: "center" });
        F.text(g, lbl, x + (F.look ? (k ? -70 : 70) : 0), TAPE + 270, { family: FONT.t, size: 46, weight: 700, color: C.ivory, align: "center" }); g.restore();
        g.save(); g.translate(x + (F.look ? (k ? -125 : 125) : 0), 270); if (F.look) g.scale(1.02, 1.02); drawObj(g, (k ? s.kv.b : s.kv.a) || "box", a, t, lbl); g.restore();
      }
      if (pm > 0) {
        const xm = F.lerp(xa, xb, pm); F.stroke(g, [[xa, TAPE + 120], [xm, TAPE + 120]], C.bord, 10);
        const gap = F.kv(s, "gap", "");   // only a figure the script states (no on-screen arithmetic)
        if (gap) F.text(g, gap, (xa + xm) / 2, TAPE + 105, { family: FONT.d, size: 64, weight: 900, color: C.bord, align: "center", alpha: F.seg(pm, 0.6, 1) });
      }
    });
  };
  shots.title = shots.object;

  // ---------------------------------------------------------------- whip-pan along the tape
  const transition = (g, A, B, p) => {
    const q = E.io3(p), off = W * 1.15;
    g.save(); g.filter = `blur(${Math.sin(p * Math.PI) * 26}px)`;
    g.drawImage(A, -q * off, 0); g.drawImage(B, off - q * off, 0); g.restore();
    g.fillStyle = `rgba(255,214,150,${Math.sin(p * Math.PI) * 0.06})`; g.fillRect(0, 0, W, H);
  };
  const overlay = (g, t) => {
    F.vignette(g, 0.35, "#000", 0.55);
    F.captions(g, t, { family: FONT.t, size: 52, weight: 700, color: C.ivory, hi: C.gilt, y: 1500, maxWords: 4, maxChars: 24, enter: "rise", shadow: "rgba(0,0,0,0.9)", blur: 16 });
    F.grain(g, t, 0.06, 11);
  };
  const API = { C, FONT, shadow, motif, card };
  const adopt = (n, fn) => { OBJ[n] = (g, p, t) => fn(g, p, t, API); };
  F.kits["ch03-business"] = { dull: ["stack", "span"], theme: { bg: C.wood, ink: C.ivory, hot: C.gilt, family: FONT.d, weight: 900, text: FONT.t, textWeight: 700 },
    shots, transition, overlay, prepare, adopt, api: API, fallback: "object", xfade: 0.5, ground: C.wood };
})();
