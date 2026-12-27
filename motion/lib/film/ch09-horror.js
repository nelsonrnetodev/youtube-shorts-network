/* ch09-horror — "Lantern Noir" (docs/production/art-direction/ch09-horror.md)
 * Fiction told as a night film. Every place is a small 3D set (hallway, stairs, room, door,
 * forest, road, house, window, desk, shelves, platform) lit only by what is in it: a lamp that
 * flickers, the moon, a flashlight. Fog sits between the layers, the camera creeps forward,
 * and a tall silhouette is there only when the light fails. Close inserts (a handwritten note,
 * a clock, an object found in the beam, a phone in the dark) are lit by one source. Red is
 * used for one thing per film. Everything is drawn by code at full resolution: no pixels, no tape.
 */
(function () {
  const F = window.F, E = F.ease, W = F.W, H = F.H, TAU = F.TAU;
  // the channel's own colours, then this channel's other looks (P-43: films rotate them)
  const C = F.palette({ pitch: "#050607", bone: "#E9E2D3", red: "#C4202F", ink: "#1A140D", warm: "#F2C98A", moon: "#9FB4CC" }, {
    moonlit: { pitch: "#03070D", bone: "#DCE7F2", red: "#D12A3A", warm: "#A8C6E8", moon: "#8FB6E6" },
    sodium: { pitch: "#0B0500", bone: "#FFE3BF", red: "#FF4A1C", warm: "#FFAA4D", moon: "#C79A6B" },
    sickly: { pitch: "#030805", bone: "#E2F0D9", red: "#C9252B", warm: "#C6E38C", moon: "#86B59A" },
    darkroom: { pitch: "#0A0102", bone: "#FFD9D4", red: "#FF2B2B", warm: "#FF6A55", moon: "#B0585C" },
  });
  const FONT = { d: "Cormorant Garamond", u: "Inter" };
  const hex = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  const css = (c, a = 1) => `rgba(${(F.clamp(c[0]) * 255) | 0},${(F.clamp(c[1]) * 255) | 0},${(F.clamp(c[2]) * 255) | 0},${a})`;
  const LAMP = hex(F.byLook("#FFD49A", { moonlit: "#A9CBF5", sodium: "#FF9A3D", sickly: "#C9EE86", darkroom: "#FF4B3A" })), MOON = hex(F.byLook("#8FA6C8", { moonlit: "#7FB0F0", sodium: "#A9805A", sickly: "#7FB894", darkroom: "#A04A52" })), SODIUM = hex("#FFB464"), TORCH = hex("#FFF1D6"), SCREEN = hex("#BFD8FF");

  // ---------------------------------------------------------------- a tiny 3D stage
  const cam = { x: 0, y: 1.6, z: 0, yaw: 0, f: 1100, hy: 900 };
  const P = (x, y, z) => {
    const dx = x - cam.x, dz = z - cam.z, cs = Math.cos(cam.yaw), sn = Math.sin(cam.yaw);
    const rx = dx * cs - dz * sn, rz = dx * sn + dz * cs;
    return [W / 2 + (rx * cam.f) / Math.max(rz, 0.01), cam.hy - ((y - cam.y) * cam.f) / Math.max(rz, 0.01), rz];
  };
  /** a flat rectangle o + u*i + v*j cut into nu x nv cells, so light can fall off across it */
  const rect = (out, o, u, v, nu, nv, col, extra = {}) => {
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const q = (a, b) => [o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b, o[2] + u[2] * a + v[2] * b];
      const a0 = i / nu, a1 = (i + 1) / nu, b0 = j / nv, b1 = (j + 1) / nv;
      out.push({ p: [q(a0, b0), q(a1, b0), q(a1, b1), q(a0, b1)], c: col, ...extra });
    }
  };
  const box = (out, x0, y0, z0, x1, y1, z1, col, n = 1, extra = {}) => {
    rect(out, [x0, y0, z0], [x1 - x0, 0, 0], [0, y1 - y0, 0], n, n, col, extra);           // front
    rect(out, [x0, y1, z0], [x1 - x0, 0, 0], [0, 0, z1 - z0], n, n, col.map((v) => v * 1.15), extra);   // top
    rect(out, [x0, y0, z0], [0, 0, z1 - z0], [0, y1 - y0, 0], n, n, col.map((v) => v * 0.8), extra);   // left
    rect(out, [x1, y0, z0], [0, 0, z1 - z0], [0, y1 - y0, 0], n, n, col.map((v) => v * 0.8), extra);   // right
  };
  /** light a point: ambient + every lamp (falloff, flicker, spot cone) + fog by depth */
  const lightAt = (x, y, z, rz, V, L) => {
    let r = V.amb[0], g = V.amb[1], b = V.amb[2];
    for (const l of L) {
      if (l.k <= 0) continue;
      const dx = x - l.x, dy = y - l.y, dz = z - l.z, d2 = dx * dx + dy * dy + dz * dz;
      const q = 1 + d2 / (l.r * l.r); let w = (1.7 * l.i * l.k) / (q * q);
      if (l.dir) { const d = Math.sqrt(d2) || 1, c = (dx * l.dir[0] + dy * l.dir[1] + dz * l.dir[2]) / d; w *= F.smooth(F.clamp((c - 0.86) / 0.1)); }
      r += l.col[0] * w; g += l.col[1] * w; b += l.col[2] * w;
    }
    return [r, g, b, 1 - Math.exp(-rz * V.fog)];
  };
  const GLOW = {};
  const glowTex = (col) => { const k = col.join(); if (!GLOW[k]) GLOW[k] = F.texture("glow" + k, 256, 256, (c) => {
    const gr = c.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, css(col, 1)); gr.addColorStop(0.18, css(col, 0.45)); gr.addColorStop(1, css(col, 0)); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); }); return GLOW[k]; };
  const glow = (g, x, y, r, col, a) => { if (a <= 0.01 || r < 2) return; g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = F.clamp(a); g.drawImage(glowTex(col), x - r, y - r, r * 2, r * 2); g.restore(); };
  const fogTex = () => F.texture("fogbank", 1024, 512, (c) => {
    const R = F.rng(13);
    for (let k = 0; k < 90; k++) { const x = R() * 1024, y = 256 + (R() - 0.5) * 300, r = 60 + R() * 160, a = 0.05 + R() * 0.08;
      for (const ox of [-1024, 0, 1024]) { const gr = c.createRadialGradient(x + ox, y, 0, x + ox, y, r); gr.addColorStop(0, `rgba(120,130,142,${a})`); gr.addColorStop(1, "rgba(120,130,142,0)"); c.fillStyle = gr; c.fillRect(x + ox - r, y - r, r * 2, r * 2); } }
  });
  const fogBank = (g, t, y, a, speed, scale = 1.6) => {
    const tex = fogTex(), w = 1024 * scale, h = 512 * scale, off = ((t * speed * 40) % w + w) % w;
    g.save(); g.globalCompositeOperation = "screen"; g.globalAlpha = a;
    for (let x = -off; x < W; x += w) g.drawImage(tex, x, y - h / 2, w, h);
    g.restore();
  };
  // flicker: a lamp that dips now and then; dips() also forces dips at given times
  const flick = (t, seed, rate = 1) => { const n = F.noise(t * 7 * rate, seed); if (F.look && n > 0.8) return F.noise(t * 19, seed + 3) > 0.6 ? 0.35 : 0.8; return n > 0.8 ? 0.15 : n > 0.72 ? 0.6 : 1; };   // with a look the lamp stutters: the set never goes dark for a whole second

  // ---------------------------------------------------------------- the silhouette
  const BODY = [[30, 0], [72, -6], [58, -96], [130, -112], [122, -330], [136, -372], [164, -398], [170, -560], [162, -760], [112, -806], [40, -832],
    [54, -884], [58, -936], [30, -996], [-20, -1002], [-60, -952], [-58, -890], [-40, -836], [-116, -802], [-166, -752], [-174, -560], [-170, -384],
    [-142, -366], [-124, -340], [-134, -110], [-60, -96], [-64, -6], [-26, 0]];
  /** a tall figure standing at world (x, 0, z): filled black, fogged by depth, rim-lit, eyes optional */
  const figure = (g, x, y, z, o = {}) => {
    const [sx, sy, rz] = P(x, y, z); if (rz < 0.3) return;
    const h = ((o.h || 1.95) * cam.f) / rz / 1000, tilt = o.tilt == null ? 0.18 : o.tilt, a = o.a == null ? 1 : o.a;
    if (a <= 0.01) return;
    const pts = BODY.map(([px, py]) => [px + (py < -830 ? tilt * (-py - 830) * 0.6 : 0), py]);
    const fk = 1 - Math.exp(-rz * (o.fog || 0.08));
    g.save(); g.translate(sx, sy); g.scale(h, h * (1 + 0.004 * Math.sin((F.now || 0) * 1.3)));
    g.globalAlpha = a;
    g.beginPath(); F.spline(g, pts, true, 0.5);
    g.fillStyle = css([0.012 + 0.06 * fk, 0.014 + 0.065 * fk, 0.018 + 0.075 * fk]); g.fill();
    if (o.rim) { g.save(); g.clip(); g.strokeStyle = css(o.rim, 0.09 * (1 - fk)); g.lineWidth = 34 / Math.max(h, 0.2); g.stroke(); g.restore(); }
    if (o.eyes) { const ea = o.eyes * (1 - fk); F.circle(g, -18 + tilt * 60, -918, 7, css([0.95, 0.92, 0.85], ea)); F.circle(g, 22 + tilt * 60, -918, 7, css([0.95, 0.92, 0.85], ea)); }
    g.restore();
  };

  // ---------------------------------------------------------------- the sets (built once each)
  const grey = (v, t = [1, 1, 1]) => [v * t[0], v * t[1], v * t[2]];
  const SETS = {};
  SETS.hallway = () => {
    const c = [], L = [], Z = 26;
    rect(c, [-1.2, 0, 0.5], [2.4, 0, 0], [0, 0, Z], 4, 26, grey(0.3, [1, 0.92, 0.8]), { floor: 1 });
    rect(c, [-1.2, 0, 0.5], [0, 0, Z], [0, 2.7, 0], 26, 6, grey(0.26, [0.82, 0.95, 0.9]));
    rect(c, [1.2, 0, 0.5], [0, 0, Z], [0, 2.7, 0], 26, 6, grey(0.26, [0.82, 0.95, 0.9]));
    for (const sd of [-1, 1]) rect(c, [sd * 1.19, 0, 0.5], [0, 0, Z], [0, 0.14, 0], 26, 1, grey(0.12), { thin: 1 }), rect(c, [sd * 1.19, 0.95, 0.5], [0, 0, Z], [0, 0.04, 0], 26, 1, grey(0.2), { thin: 1 });
    rect(c, [-1.2, 2.7, 0.5], [2.4, 0, 0], [0, 0, Z], 3, 26, grey(0.35));
    rect(c, [-1.2, 0, Z + 0.5], [2.4, 0, 0], [0, 2.7, 0], 4, 4, grey(0.3));
    for (const z of [4, 9, 14, 19]) for (const sd of [-1, 1]) rect(c, [sd * 1.19, 0, z], [0, 0, 1.0], [0, 2.1, 0], 1, 2, grey(0.16, [1, 0.8, 0.6]));
    rect(c, [-0.5, 0, Z + 0.49], [1, 0, 0], [0, 2.1, 0], 1, 2, grey(0.12, [1, 0.8, 0.6]));
    for (const [k, z] of [3, 10, 17, 24].entries()) { rect(c, [-0.3, 2.68, z - 0.3], [0.6, 0, 0], [0, 0, 0.6], 1, 1, LAMP, { emit: 1, lamp: k }); L.push({ x: 0, y: 2.5, z, r: 2.2, i: k === 0 ? 0.35 : 0.95, col: LAMP, flick: k === 1 ? 1.6 : 0.4, seed: k + 1 }); }
    return { c, L, amb: [0.012, 0.014, 0.018], fog: 0.11, cam: { z0: 0, z1: 3.2, x: 0.15, y: 1.6 }, far: [0.1, 21], near: [0.25, 6.2], back: "#07080A" };
  };
  SETS.stairs = () => {
    const c = [], L = [];
    for (let k = 0; k < 14; k++) { const y = -k * 0.19, z = 1.5 + k * 0.28; rect(c, [-0.7, y, z], [1.4, 0, 0], [0, 0, 0.28], 2, 1, grey(0.42, [1, 0.9, 0.78])); rect(c, [-0.7, y + 0.005, z], [1.4, 0, 0], [0, 0, 0.04], 2, 1, grey(0.7, [1, 0.9, 0.78]), { thin: 1 }); rect(c, [-0.7, y - 0.19, z + 0.28], [1.4, 0, 0], [0, 0.19, 0], 2, 1, grey(0.26, [1, 0.9, 0.78])); }
    for (const sd of [-1, 1]) rect(c, [sd * 0.7, -2.9, 0.5], [0, 0, 9], [0, 5.6, 0], 12, 5, grey(0.4, [0.92, 0.9, 0.85]));
    rect(c, [-0.7, -2.66, 5.4], [1.4, 0, 0], [0, 0, 3.6], 2, 4, grey(0.3));
    rect(c, [-0.7, -2.66, 9], [1.4, 0, 0], [0, 2.4, 0], 2, 3, grey(0.08));
    rect(c, [-0.06, -0.62, 7.0], [0.12, 0, 0], [0, 0.16, 0], 1, 1, LAMP, { emit: 1, lamp: 0 });
    for (let k = 0; k < 13; k++) rect(c, [-0.62, 0.85 - k * 0.19, 1.5 + k * 0.28], [0, -0.19, 0.28], [0, 0.05, 0], 1, 1, grey(0.5, [1, 0.85, 0.6]), { thin: 1 });
    L.push({ x: 0, y: -0.7, z: 7.0, r: 2.8, i: 1.8, col: LAMP, flick: 1.2, seed: 7 }); L.push({ x: 0.3, y: 2.2, z: 0.2, r: 2.6, i: 0.9, col: LAMP, flick: 0, seed: 17 });
    return { c, L, amb: [0.01, 0.011, 0.014], fog: 0.14, cam: { z0: 0, z1: 1.3, x: 0.05, y: 1.5, hy: 520 }, far: [0, 8.4, -2.66], near: [0.1, 4.6, -1.3], back: "#060708" };
  };
  SETS.room = () => {
    const c = [], L = [];
    rect(c, [-2.5, 0, 0], [5, 0, 0], [0, 0, 5], 8, 10, grey(0.3, [1, 0.9, 0.8]));
    rect(c, [-2.5, 0, 5], [1.6, 0, 0], [0, 2.6, 0], 8, 12, grey(0.36)); rect(c, [0.9, 0, 5], [1.6, 0, 0], [0, 2.6, 0], 8, 12, grey(0.36));
    rect(c, [-0.9, 0, 5], [1.8, 0, 0], [0, 0.9, 0], 2, 1, grey(0.42)); rect(c, [-0.9, 2.3, 5], [1.8, 0, 0], [0, 0.3, 0], 2, 1, grey(0.42));
    rect(c, [-0.9, 0.9, 5.02], [1.8, 0, 0], [0, 1.4, 0], 1, 1, [0.2, 0.27, 0.4], { emit: 1, win: 1, pane: 1 });
    rect(c, [-2.5, 0, 0], [0, 0, 5], [0, 2.6, 0], 10, 6, grey(0.34)); rect(c, [2.5, 0, 0], [0, 0, 5], [0, 2.6, 0], 10, 6, grey(0.34));
    rect(c, [2.49, 0, 1.2], [0, 0, 0.9], [0, 2.05, 0], 1, 2, grey(0.05));
    const bx = F.look ? 0.95 : 0; box(c, bx - 2.4, 0, 2.4, bx - 0.6, 0.55, 4.7, grey(0.36, [0.95, 0.95, 1]), 2); box(c, bx - 2.2, 0.55, 4.0, bx - 0.8, 0.72, 4.6, grey(0.5), 1);   // the bed stands in the picture, not at its edge
    if (F.look) { box(c, bx - 2.42, 0.3, 2.35, bx - 0.58, 0.6, 3.7, grey(0.42, [1, 0.62, 0.55]), 2); box(c, bx - 2.45, 0, 4.7, bx - 0.55, 1.05, 4.8, grey(0.3, [1, 0.8, 0.62]), 1); }   // blanket and headboard
    L.push({ x: 0, y: 1.3, z: 4.4, r: 2.2, i: 0.9, col: MOON, flick: 0, seed: 3 });
    return { c, L, amb: [0.012, 0.014, 0.02], fog: 0.07, cam: { z0: 0.2, z1: 1.1, x: 0.6, y: 1.55 }, far: [0.75, 4.6], near: [-0.2, 2.6], back: "#06070A", rim: MOON, moonlit: [[-0.9, 0.9, 5], [0.9, 2.3, 5]] };
  };
  SETS.door = () => {
    const c = [], L = [];
    rect(c, [-2, 0, 0], [4, 0, 0], [0, 0, 3], 4, 4, grey(0.32, [1, 0.9, 0.8]));
    rect(c, [-2, 0, 3], [1.5, 0, 0], [0, 2.7, 0], 2, 3, grey(0.4)); rect(c, [0.5, 0, 3], [1.5, 0, 0], [0, 2.7, 0], 2, 3, grey(0.4)); rect(c, [-0.5, 2.1, 3], [1, 0, 0], [0, 0.6, 0], 1, 1, grey(0.4));
    rect(c, [-2, 0, 0], [0, 0, 3], [0, 2.7, 0], 3, 3, grey(0.36)); rect(c, [2, 0, 0], [0, 0, 3], [0, 2.7, 0], 3, 3, grey(0.36));
    rect(c, [-1.5, 0, 5.5], [3, 0, 0], [0, 2.6, 0], 1, 1, [1.0, 0.72, 0.42], { emit: 1, gap: 1 }); rect(c, [-1.5, 0, 3], [3, 0, 0], [0, 0, 2.5], 1, 1, [0.5, 0.35, 0.2], { emit: 1, gap: 1 });
    L.push({ x: 0.2, y: 1.2, z: 3.2, r: 1.3, i: 0.9, col: LAMP, flick: 0.5, seed: 4, gap: 1 });
    return { c, L, amb: [0.01, 0.011, 0.014], fog: 0.09, cam: { z0: 0, z1: 1.3, x: 0, y: 1.6 }, far: [0.05, 4.4], near: [0.1, 2.3], back: "#050607", door: true, rim: LAMP, backlit: true };
  };
  SETS.forest = () => {
    const c = [], L = [];
    rect(c, [-14, 0, 0.5], [28, 0, 0], [0, 0, 50], 8, 22, grey(0.2, [0.85, 0.95, 0.9]));
    rect(c, [-0.7, 0.01, 0.5], [1.4, 0, 0], [0, 0, 50], 1, 22, grey(0.32, [1, 0.95, 0.85]));
    F.each(46, 21, (i, a, b, d) => { const z = 2 + b * 46, side = a < 0.5 ? -1 : 1, x = side * (1.4 + d * 9), w = 0.25 + d * 0.35;
      c.push({ tree: [x, z, w, d], p: [[x, 0, z], [x, 0, z], [x, 3, z], [x, 3, z]], c: grey(0.16, [0.8, 0.85, 0.8]) }); });
    L.push({ x: 4, y: 30, z: 60, r: 60, i: 0.55, col: MOON, flick: 0, seed: 2 });
    return { c, L, amb: [0.016, 0.02, 0.028], fog: 0.06, cam: { z0: 0, z1: 4.5, x: 0, y: 1.65 }, far: [1.2, 19], near: [-1.0, 5.5], back: "#0A0E14", sky: true, moon: [W * 0.72, 430], rim: MOON };
  };
  SETS.road = () => {
    const c = [], L = [];
    rect(c, [-3.5, 0, 0.5], [7, 0, 0], [0, 0, 80], 4, 40, grey(0.2));
    for (const sd of [-1, 1]) rect(c, [sd > 0 ? 3.5 : -14, 0, 0.5], [10.5, 0, 0], [0, 0, 80], 3, 30, grey(0.17, [0.85, 0.95, 0.85]));
    for (let z = 2; z < 80; z += 6) rect(c, [-0.08, 0.01, z], [0.16, 0, 0], [0, 0, 2.6], 1, 1, grey(0.75, [1, 0.95, 0.8]));
    for (let z = 6; z < 80; z += 14) rect(c, [4.4, 0, z], [0.22, 0, 0], [0, 8, 0], 1, 4, grey(0.18));
    rect(c, [3.3, 6.6, 21.8], [0.7, 0, 0], [0, 0, 0.4], 1, 1, SODIUM, { emit: 1, lamp: 0 });
    L.push({ x: 3.4, y: 6.2, z: 22, r: 6.5, i: 1.25, col: SODIUM, flick: 0.5, seed: 5 });
    return { c, L, amb: [0.012, 0.014, 0.02], fog: 0.035, cam: { z0: 0, z1: 6, x: -0.4, y: 1.3 }, far: [2.6, 22], near: [0.6, 8.5], back: "#080B10", sky: true, moon: [W * 0.25, 470], rim: SODIUM };
  };
  SETS.house = () => {
    const c = [], L = [];
    rect(c, [-30, 0, 1], [60, 0, 0], [0, 0, 70], 8, 20, grey(0.18, [0.85, 0.95, 0.85]));
    rect(c, [-0.6, 0.01, 1], [1.2, 0, 0], [0, 0, 26], 1, 12, grey(0.28, [1, 0.95, 0.85]));
    box(c, -4.5, 0, 28, 4.5, 5.5, 36, grey(0.22), 3);
    rect(c, [-4.8, 5.5, 28], [9.6, 0, 0], [0, 3, 4], 3, 2, grey(0.12)); rect(c, [-4.8, 8.5, 32], [9.6, 0, 0], [0, -3, 4], 3, 2, grey(0.12));
    rect(c, [1.4, 2.4, 27.98], [1.3, 0, 0], [0, 1.5, 0], 1, 1, [0.85, 0.6, 0.3], { emit: 1, win: 1 });
    rect(c, [-2.8, 2.4, 27.98], [1.3, 0, 0], [0, 1.5, 0], 1, 1, [0.05, 0.06, 0.08], { emit: 1 });
    rect(c, [-0.7, 0, 27.98], [1.4, 0, 0], [0, 2.4, 0], 1, 1, grey(0.08));
    for (let x = -12; x <= 12; x += 1.5) if (Math.abs(x) > 1) rect(c, [x, 0, 12], [0.12, 0, 0], [0, 1.1, 0], 1, 1, grey(0.14));
    rect(c, [-12, 0.85, 12], [11, 0, 0], [0, 0.1, 0], 4, 1, grey(0.14)); rect(c, [1, 0.85, 12], [11, 0, 0], [0, 0.1, 0], 4, 1, grey(0.14));
    L.push({ x: 2, y: 3.1, z: 27.5, r: 3.5, i: 1.3, col: LAMP, flick: 0.4, seed: 6 }); L.push({ x: -10, y: 40, z: 80, r: 80, i: 0.5, col: MOON, flick: 0, seed: 1 });
    return { c, L, amb: [0.014, 0.017, 0.024], fog: 0.03, cam: { z0: 0, z1: 4, x: 0, y: 1.6 }, far: [2.05, 27.9, 2.3, 0.75], near: [0.3, 11], back: "#0A0D13", sky: true, moon: [W * 0.25, 420], rim: LAMP };
  };
  SETS.window = () => {
    const c = [], L = [];
    rect(c, [-2.5, 0, 0], [5, 0, 0], [0, 0, 1.9], 4, 2, grey(0.3, [1, 0.9, 0.8]));
    rect(c, [-2.5, 0, 1.9], [1.5, 0, 0], [0, 2.8, 0], 2, 3, grey(0.4)); rect(c, [1, 0, 1.9], [1.5, 0, 0], [0, 2.8, 0], 2, 3, grey(0.4));
    rect(c, [-1, 0, 1.9], [2, 0, 0], [0, 0.8, 0], 2, 1, grey(0.4)); rect(c, [-1, 2.5, 1.9], [2, 0, 0], [0, 0.3, 0], 2, 1, grey(0.4));
    rect(c, [-1, 0.8, 1.92], [2, 0, 0], [0, 1.7, 0], 1, 1, [0.07, 0.1, 0.16], { emit: 1, win: 1, pane: 1, rain: 1 });
    L.push({ x: 0, y: 1.8, z: 3, r: 2.2, i: 0.9, col: MOON, flick: 0, seed: 8 });
    return { c, L, amb: [0.01, 0.012, 0.016], fog: 0.05, cam: { z0: -0.6, z1: 0.1, x: 0, y: 1.55 }, far: [0.25, 4.5, 0, 0.7], near: [0.1, 2.6], back: "#050608", rim: MOON, outside: true, backlit: true };
  };
  SETS.desk = () => {
    const c = [], L = [];
    rect(c, [-3, 0, 0], [6, 0, 0], [0, 0, 6], 5, 6, grey(0.3, [1, 0.9, 0.8]));
    rect(c, [-3, 0, 6], [6, 0, 0], [0, 3, 0], 6, 3, grey(0.32));
    for (let r = 0; r < 4; r++) { rect(c, [-2.8, 0.4 + r * 0.6, 5.5], [5.6, 0, 0], [0, 0, 0.5], 6, 1, grey(0.3, [1, 0.85, 0.7]));
      F.each(9, r * 9 + 3, (i, a, b) => { const x = -2.7 + i * 0.6 + a * 0.1, w = 0.3 + b * 0.18, h = 0.22 + a * 0.25; box(c, x, 0.42 + r * 0.6, 5.62, x + w, 0.42 + r * 0.6 + h, 5.95, grey(0.3 + b * 0.2, [1, 0.88, 0.7])); }); }
    box(c, -1.7, 0, 2.6, 1.7, 1.0, 3.2, grey(0.16, [1, 0.8, 0.6]), 6); rect(c, [-1.75, 1.0, 2.55], [3.5, 0, 0], [0, 0.04, 0], 8, 1, grey(0.3, [1, 0.85, 0.65]), { thin: 1 });
    rect(c, [0.6, 1.01, 2.8], [0.3, 0, 0], [0, 0, 0.22], 1, 1, grey(0.75, [1, 0.97, 0.9]));
    rect(c, [0.95, 1.38, 2.85], [0.12, 0, 0], [0, 0.06, 0], 1, 1, LAMP, { emit: 1, lamp: 0 });
    L.push({ x: 0.95, y: 1.4, z: 2.85, r: 2.0, i: 2.0, col: LAMP, flick: 0.5, seed: 9 });
    return { c, L, amb: [0.016, 0.017, 0.02], fog: 0.09, cam: { z0: -1.2, z1: -0.4, x: -0.2, y: 1.75 }, far: [-1.5, 4.6], near: [0.2, 3.6], back: "#060708", rim: LAMP };
  };
  SETS.shelves = () => {
    const c = [], L = [];
    rect(c, [-1.1, 0, 0.5], [2.2, 0, 0], [0, 0, 22], 3, 22, grey(0.3, [1, 0.95, 0.85]));
    for (const sd of [-1, 1]) { const x = sd * 1.1;
      rect(c, [x, 0, 0.5], [0, 0, 22], [0, 2.6, 0], 22, 1, grey(0.12));
      for (let r = 0; r < 5; r++) { rect(c, [x, 0.15 + r * 0.55, 0.5], [-sd * 0.05, 0, 0], [0, 0, 22], 1, 22, grey(0.4, [1, 0.85, 0.65]));
        F.each(18, r * 31 + (sd > 0 ? 7 : 0), (i, a, b) => { const z = 1 + i * 1.18 + a * 0.3, hh = 0.2 + b * 0.28; rect(c, [x - sd * 0.06, 0.17 + r * 0.55, z], [0, 0, 0.6 + a * 0.4], [0, hh, 0], 1, 1, grey(0.28 + b * 0.25, [1, 0.88, 0.7])); }); } }
    rect(c, [-0.06, 2.55, 8], [0.12, 0, 0], [0, 0, 0.12], 1, 1, LAMP, { emit: 1, lamp: 0 });
    L.push({ x: 0, y: 2.4, z: 8, r: 2.4, i: 1.3, col: LAMP, flick: 0.8, seed: 10 });
    return { c, L, amb: [0.01, 0.011, 0.013], fog: 0.12, cam: { z0: 0, z1: 2.5, x: 0, y: 1.5 }, far: [0, 17], near: [0.2, 5.2], back: "#050607" };
  };
  SETS.platform = () => {
    const c = [], L = [];
    rect(c, [-3, 0, 0.5], [4.2, 0, 0], [0, 0, 40], 4, 30, grey(0.3, [0.95, 0.95, 0.9]));
    rect(c, [1.05, 0.01, 0.5], [0.15, 0, 0], [0, 0, 40], 1, 30, grey(0.6, [1, 0.9, 0.5]));
    rect(c, [1.2, -1.1, 0.5], [0, 0, 40], [0, 1.1, 0], 30, 1, grey(0.2));
    rect(c, [1.2, -1.1, 0.5], [3.5, 0, 0], [0, 0, 40], 2, 30, grey(0.12));
    for (const x of [2.1, 3.4]) rect(c, [x, -1.05, 0.5], [0.07, 0, 0], [0, 0, 40], 1, 30, grey(0.45));
    rect(c, [-3, 0, 0.5], [0, 0, 40], [0, 3.4, 0], 30, 2, grey(0.3)); rect(c, [-3, 3.4, 0.5], [4.2, 0, 0], [0, 0, 40], 3, 30, grey(0.16));
    box(c, -2.6, 0.45, 9, -2.1, 0.55, 11, grey(0.3), 1);
    for (const [k, z] of [4, 12, 20, 28, 36].entries()) { rect(c, [-0.3, 3.3, z], [0.6, 0, 0], [0, 0, 0.3], 1, 1, LAMP, { emit: 1, lamp: k }); L.push({ x: 0, y: 3.1, z, r: 3, i: 1.1, col: LAMP, flick: k === 2 ? 1.4 : 0.3, seed: 20 + k }); }
    return { c, L, amb: [0.01, 0.012, 0.015], fog: 0.07, cam: { z0: 0, z1: 3, x: -0.6, y: 1.6 }, far: [-0.4, 27.6], near: [-0.2, 7.2], back: "#06080A" };
  };
  // any place the writer names is mapped to the closest set; unknown places get the hallway
  const VIEW = [[/stair|basement|cellar/, "stairs"], [/bed|room|kitchen|bath|attic|nursery|mirror/, "room"], [/door|closet|gate/, "door"],
    [/forest|wood|tree|park|camp|trail|field/, "forest"], [/road|highway|street|car|drive|bridge/, "road"], [/house|cabin|farm|barn|church|home|yard|porch/, "house"],
    [/window|glass/, "window"], [/desk|counter|reception|office|lost|found|front/, "desk"], [/shelf|shelves|store|shop|library|archive|warehouse|aisle|market/, "shelves"],
    [/platform|station|train|subway|metro|rail/, "platform"], [/hall|corridor|hospital|school|motel|hotel|apartment|elevator|ward/, "hallway"]];
  const viewOf = (v) => { const n = String(v || "").toLowerCase().trim(); if (SETS[n]) return n; for (const [re, k] of VIEW) if (re.test(n)) return k; return "hallway"; };
  const BUILT = {};
  const set = (name) => BUILT[name] || (BUILT[name] = SETS[name]());

  /** film one frame of a set. o: { p: push 0..1, fig: "far"|"near"|"none", figA, out: lights down 0..1, torch, seed, near } */
  const stage = (g, t, name, o = {}) => {
    const V = set(name), K = V.cam, d = F.drift(t, 1, (o.seed || 0) + 3, 0.3);
    cam.f = 1100; cam.hy = K.hy || 900; cam.x = K.x + d.x * 0.03 + (o.dx || 0); cam.y = K.y + d.y * 0.02; cam.z = F.lerp(K.z0, K.z1, E.io2(F.clamp(o.p || 0))) + (o.dz || 0); cam.yaw = d.r * 0.25 + (o.yaw || 0);
    const out = F.clamp(o.out || 0), Ls = V.L.map((l) => ({ ...l, k: (1 - out) * (l.flick ? (o.dip ? Math.min(o.dip, flick(t, l.seed, l.flick)) : flick(t, l.seed, l.flick)) : 1) * (l.gap ? F.clamp(o.open == null ? 1 : o.open) : 1) }));
    if (o.torch) Ls.push({ x: cam.x + 0.2, y: cam.y - 0.2, z: cam.z, r: 3.5, i: 1.6 * o.torch, col: TORCH, k: 1, dir: o.tdir || [0.0, -0.18, 1] });
    // sky and moon for outdoor sets
    g.fillStyle = V.back; g.fillRect(0, 0, W, H);
    if (V.sky) { const gr = g.createLinearGradient(0, 0, 0, cam.hy + 80); gr.addColorStop(0, "#04060A"); gr.addColorStop(1, "#1A2330"); g.fillStyle = gr; g.fillRect(0, 0, W, cam.hy + 80);
      if (V.moon) { const [mx, my] = V.moon; glow(g, mx, my, 420, MOON, 0.35 * (1 - out * 0.5)); F.circle(g, mx, my, 58, "#D7DEE6"); F.circle(g, mx + 16, my - 10, 50, "rgba(4,6,10,0.18)"); } }
    // geometry: project, light, sort far to near, paint
    const cells = [];
    for (const q of V.c) {
      const pp = q.p.map((v) => P(v[0], v[1], v[2])); let zmin = 1e9, zs = 0; for (const v of pp) { zmin = Math.min(zmin, v[2]); zs += v[2]; }
      if (zmin < 0.12) continue;
      const cx = (q.p[0][0] + q.p[2][0]) / 2, cy = (q.p[0][1] + q.p[2][1]) / 2, cz = (q.p[0][2] + q.p[2][2]) / 2, rz = zs / 4;
      let col;
      if (q.emit) { const lk = q.lamp != null ? Ls.filter((l) => l.col === LAMP || l.col === SODIUM)[q.lamp] : null, k = lk ? lk.k : q.gap ? Ls.find((l) => l.gap).k : 1 - out * 0.85;
        col = [q.c[0] * (0.08 + 0.92 * k), q.c[1] * (0.08 + 0.92 * k), q.c[2] * (0.08 + 0.92 * k)]; const fk = 1 - Math.exp(-rz * V.fog * 0.2); col = col.map((v) => F.lerp(v, 0.06, fk)); }
      else {
        // light at two opposite corners: the cell is filled with a gradient between them, so surfaces shade smoothly
        const at = (v, z) => { const [r, gg, b, fk] = lightAt(v[0], v[1], v[2], z, V, Ls); return [F.lerp(q.c[0] * r, 0.025, fk), F.lerp(q.c[1] * gg, 0.028, fk), F.lerp(q.c[2] * b, 0.034, fk)]; };
        if (q.thin || q.tree) { const [r, gg, b, fk] = lightAt(cx, cy, cz, rz, V, Ls); col = [F.lerp(q.c[0] * r, 0.025, fk), F.lerp(q.c[1] * gg, 0.028, fk), F.lerp(q.c[2] * b, 0.034, fk)]; }
        else { const c0 = at(q.p[0], pp[0][2]), c2 = at(q.p[2], pp[2][2]); col = [(c0[0] + c2[0]) / 2, (c0[1] + c2[1]) / 2, (c0[2] + c2[2]) / 2]; cells.push({ pp, rz, col, q, c0, c2 }); continue; }
      }
      cells.push({ pp, rz, col, q });
    }
    cells.sort((a, b) => b.rz - a.rz);
    // the figure is painted at its depth, between the cells
    const fig = o.fig && o.fig !== "none" ? (o.fig === "near" ? V.near : V.far) : null, fz = fig ? fig[1] : -1;
    let drawn = !fig || !!V.outside;   // through a window the figure is painted inside the glass
    const paintFig = () => { if (drawn) return; drawn = true; figure(g, fig[0], fig[2] || 0, fig[1], { a: o.figA == null ? 1 : o.figA, rim: V.backlit ? V.rim : null, eyes: o.eyes || 0, fog: V.fog, h: fig[3] ? 1.95 * fig[3] : 1.95 }); };
    for (const k of cells) {
      if (!drawn && k.rz < fz - cam.z - 0.2) paintFig();
      const s = css(k.col);
      if (k.q.tree) { tree(g, k.q.tree, s); continue; }
      g.beginPath(); g.moveTo(k.pp[0][0], k.pp[0][1]); for (let i = 1; i < 4; i++) g.lineTo(k.pp[i][0], k.pp[i][1]); g.closePath();
      if (k.c0) { const gr = g.createLinearGradient(k.pp[0][0], k.pp[0][1], k.pp[2][0], k.pp[2][1]); gr.addColorStop(0, css(k.c0)); gr.addColorStop(1, css(k.c2)); g.fillStyle = gr; g.fill(); g.strokeStyle = gr; g.lineWidth = 1.5; g.stroke(); }
      else { g.fillStyle = s; g.fill(); if (!k.q.thin) { g.strokeStyle = s; g.lineWidth = 1.5; g.stroke(); } }
      if (k.q.pane) winView(g, t, k.pp, o, fig && V.outside ? () => figure(g, fig[0], fig[2] || 0, fig[1], { a: o.figA == null ? 1 : o.figA, rim: V.rim, eyes: o.eyes || 0, fog: V.fog, h: 1.95 * (fig[3] || 1) }) : null);
      if (k.q.rain) rain(g, t, k.pp);
    }
    paintFig();
    // light sources bloom, light cones, dust in the light
    g.save(); g.globalCompositeOperation = "lighter";
    for (const l of Ls) {
      if (l.dir || l.col === MOON || l.k < 0.05) continue; const [sx, sy, rz] = P(l.x, l.y, l.z); if (rz < 0.3) continue;
      // a cone of light from the lamp to the floor, and its smear on the floor
      const fl = P(l.x - 0.9, 0, l.z), fr = P(l.x + 0.9, 0, l.z);
      if (fl[2] > 4.5 && l.y > 1.5) { const gr = g.createLinearGradient(0, sy, 0, fl[1]); gr.addColorStop(0, css(l.col, 0.13 * l.k)); gr.addColorStop(1, css(l.col, 0));
        g.fillStyle = gr; g.beginPath(); g.moveTo(sx - 12, sy); g.lineTo(sx + 12, sy); g.lineTo(fr[0], fr[1]); g.lineTo(fl[0], fl[1]); g.closePath(); g.fill();
        g.save(); g.translate((fl[0] + fr[0]) / 2, fl[1]); g.scale(1, 0.32); glow(g, 0, 0, (fr[0] - fl[0]) * 0.9, l.col, 0.22 * l.k); g.restore(); }
    }
    g.restore();
    if (V.moonlit) { const [a0, a1] = V.moonlit, q = [P(a0[0], 0, a0[2] - 2.4), P(a1[0], 0, a0[2] - 2.4), P(a1[0] * 0.8, 0, a0[2]), P(a0[0] * 0.8, 0, a0[2])], w0 = P(a0[0], a0[1], a0[2]), w1 = P(a1[0], a1[1], a1[2]);
      g.save(); g.globalCompositeOperation = "lighter"; if (q.every((v) => v[2] > 0.2)) { g.fillStyle = css(MOON, 0.08 * (1 - out)); g.beginPath(); F.poly(g, q.map((v) => [v[0], v[1]])); g.fill(); }
      glow(g, (w0[0] + w1[0]) / 2, (w0[1] + w1[1]) / 2, Math.abs(w1[0] - w0[0]) * 0.9, MOON, 0.25 * (1 - out)); g.restore(); }
    for (const l of Ls) { const [sx, sy, rz] = P(l.x, l.y, l.z); if (rz < 0.3 || l.dir || l.col === MOON) continue; const r = Math.min(900, (l.r * 260 * cam.f) / 1100 / Math.max(rz, 0.6)); glow(g, sx, sy, r, l.col, 0.32 * l.k * l.i); glow(g, sx, sy, r * 0.25, l.col, 0.5 * l.k); }
    if (o.torch) { const gr = g.createRadialGradient(W / 2, H * 0.62, 30, W / 2, H * 0.62, 560); gr.addColorStop(0, `rgba(255,240,215,${0.1 * o.torch})`); gr.addColorStop(1, "rgba(255,240,215,0)"); g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore(); }
    fogBank(g, t, cam.hy + 60, 0.16 * (1 - out * 0.6), 0.25, 1.8); fogBank(g, t + 40, cam.hy + 300, 0.1 * (1 - out * 0.6), -0.4, 2.4);
    dust(g, t, Ls, o.seed || 0);
  };
  /** a tree: tapered trunk into the dark, a few bare branches */
  const tree = (g, [x, z, w, d], col) => {
    const b0 = P(x - w / 2, 0, z), b1 = P(x + w / 2, 0, z), t0 = P(x - w * 0.12, 26, z), t1 = P(x + w * 0.12, 26, z);
    if ([b0, b1, t0, t1].some((v) => v[2] < 0.2)) return;
    g.fillStyle = col; g.beginPath(); g.moveTo(b0[0] - (b1[0] - b0[0]) * 0.3, b0[1]); g.lineTo(b1[0] + (b1[0] - b0[0]) * 0.3, b1[1]); g.lineTo(t1[0], t1[1]); g.lineTo(t0[0], t0[1]); g.closePath(); g.fill();
    g.strokeStyle = col; g.lineCap = "round";
    F.each(5, Math.round(x * 13 + z * 7), (i, a, b, c) => { const y = 4 + i * 1.6 + a, sd = b < 0.5 ? -1 : 1, r0 = P(x, y, z), r1 = P(x + sd * (0.9 + c * 1.6), y + 0.8 + c * 1.2, z);
      g.lineWidth = Math.max(1, (w * cam.f) / r0[2] * 0.22); g.beginPath(); g.moveTo(r0[0], r0[1]); g.quadraticCurveTo((r0[0] + r1[0]) / 2, r0[1] - 10, r1[0], r1[1]); g.stroke(); });
  };
  const winView = (g, t, pp, o, inside) => {
    const x0 = Math.min(...pp.map((v) => v[0])), x1 = Math.max(...pp.map((v) => v[0])), y0 = Math.min(...pp.map((v) => v[1])), y1 = Math.max(...pp.map((v) => v[1]));
    g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
    const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, "#0B1220"); gr.addColorStop(1, "#24324A"); g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.fillStyle = "#05070B"; g.beginPath(); g.moveTo(x0, y1); for (let k = 0; k <= 24; k++) { const x = F.lerp(x0, x1, k / 24); g.lineTo(x, y1 - (y1 - y0) * (0.18 + 0.12 * F.noise(k * 0.7, 4))); } g.lineTo(x1, y1); g.closePath(); g.fill();
    if (inside) inside();
    g.restore();
    if (!inside) { g.fillStyle = "rgba(10,10,12,0.92)"; for (const [cx, dir] of [[x0, 1], [x1, -1]]) { g.beginPath(); g.moveTo(cx - dir * 40, y0 - 30); for (let k = 0; k <= 10; k++) g.lineTo(cx + dir * (60 + Math.sin(k * 1.3 + (F.now || 0) * 0.6) * 14), F.lerp(y0 - 30, y1 + 60, k / 10)); g.lineTo(cx - dir * 40, y1 + 60); g.closePath(); g.fill(); } }
    g.strokeStyle = "#0A0B0D"; g.lineWidth = 14; g.strokeRect(x0, y0, x1 - x0, y1 - y0); g.lineWidth = 8; g.beginPath(); g.moveTo((x0 + x1) / 2, y0); g.lineTo((x0 + x1) / 2, y1); g.moveTo(x0, (y0 + y1) / 2); g.lineTo(x1, (y0 + y1) / 2); g.stroke();
  };
  const rain = (g, t, pp) => {
    const x0 = Math.min(...pp.map((v) => v[0])), x1 = Math.max(...pp.map((v) => v[0])), y0 = Math.min(...pp.map((v) => v[1])), y1 = Math.max(...pp.map((v) => v[1]));
    g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); g.strokeStyle = "rgba(190,205,225,0.22)"; g.lineWidth = 2;
    F.each(70, 31, (i, a, b, c) => { const x = F.lerp(x0, x1, a), y = F.lerp(y0, y1, (b + t * (0.15 + c * 0.25)) % 1); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 20 + c * 30); g.stroke(); });
    g.restore();
  };
  const dust = (g, t, Ls, seed) => {
    g.save(); g.globalCompositeOperation = "lighter";
    for (const l of Ls) { if (l.k < 0.3 || l.dir) continue; const [sx, sy, rz] = P(l.x, l.y - 0.6, l.z); if (rz < 0.5 || rz > 18) continue; const R = 380 / Math.max(rz, 1);
      F.each(16, seed * 7 + l.seed, (i, a, b, c) => { const x = sx + (a - 0.5) * R * 2 + Math.sin(t * 0.4 + i) * 12, y = sy + (((b + t * 0.03 * (0.5 + c)) % 1) - 0.5) * R * 2.2;
        F.circle(g, x, y, 1.2 + c * 1.8, css(l.col, 0.25 * l.k * (1 - Math.hypot(x - sx, y - sy) / (R * 1.5)))); }); }
    g.restore();
  };

  // ---------------------------------------------------------------- close inserts (2D, one light)
  const woodTex = () => F.texture("wood", W, H, (c) => {
    const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#2B1D13"); gr.addColorStop(1, "#1A110B"); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    for (let k = 0; k < 220; k++) { const y0 = (k / 220) * H * 1.2 - 100; c.strokeStyle = `rgba(${k % 3 ? 70 : 20},${k % 3 ? 45 : 12},${k % 3 ? 28 : 6},${0.18 + F.noise(k, 2) * 0.2})`; c.lineWidth = 1 + F.noise(k, 5) * 3;
      c.beginPath(); for (let x = -20; x <= W + 20; x += 30) { const y = y0 + x * 0.12 + Math.sin(x * 0.004 + k) * 14 + F.noise(x * 0.01, k) * 18; x === -20 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }
    for (const y of [420, 1080, 1700]) { c.fillStyle = "rgba(0,0,0,0.5)"; c.fillRect(0, y, W, 5); }
  });
  const paperTex = () => F.texture("paper9", 820, 1040, (c, w, h) => {
    c.fillStyle = "#D9CFB7"; c.fillRect(0, 0, w, h);
    const img = c.getImageData(0, 0, w, h), R = F.rng(4); for (let k = 0; k < w * h; k++) { const v = (R() - 0.5) * 14; img.data[k * 4] += v; img.data[k * 4 + 1] += v; img.data[k * 4 + 2] += v * 0.8; } c.putImageData(img, 0, 0);
    F.each(6, 7, (i, a, b, d) => { const gr = c.createRadialGradient(a * w, b * h, 0, a * w, b * h, 40 + d * 120); gr.addColorStop(0, "rgba(110,80,40,0.16)"); gr.addColorStop(0.8, "rgba(110,80,40,0.05)"); gr.addColorStop(1, "rgba(110,80,40,0)"); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    const eg = c.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.75); eg.addColorStop(0, "rgba(60,40,15,0)"); eg.addColorStop(1, "rgba(60,40,15,0.35)"); c.fillStyle = eg; c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(70,50,25,0.22)"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, h * 0.48); c.lineTo(w, h * 0.5); c.stroke(); c.strokeStyle = "rgba(255,250,235,0.25)"; c.beginPath(); c.moveTo(0, h * 0.485 + 3); c.lineTo(w, h * 0.505 + 3); c.stroke();
  });
  /** darkness everywhere except a warm flashlight pool at (lx, ly) */
  const beamLight = (g, t, lx, ly, r = 420, k = 1) => {
    const fl = k * (0.92 + 0.08 * F.noise(t * 5, 2));
    const gr = g.createRadialGradient(lx, ly, r * 0.15, lx, ly, r * 1.9); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.45, `rgba(0,0,0,${0.35 + (1 - fl) * 0.4})`); gr.addColorStop(1, "rgba(2,2,3,0.97)");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.save(); g.globalCompositeOperation = "soft-light"; const wg = g.createRadialGradient(lx, ly, 0, lx, ly, r); wg.addColorStop(0, "rgba(255,210,150,0.5)"); wg.addColorStop(1, "rgba(255,210,150,0)"); g.fillStyle = wg; g.fillRect(0, 0, W, H); g.restore();
    g.save(); g.globalCompositeOperation = "lighter"; F.each(40, 3, (i, a, b, c) => { const x = lx + (a - 0.5) * r * 1.6 + Math.sin(t * 0.5 + i) * 20, y = ly + (((b + t * 0.02 * (0.4 + c)) % 1) - 0.5) * r * 1.6; F.circle(g, x, y, 1 + c * 2, `rgba(255,230,190,${0.22 * fl})`); }); g.restore();
  };
  const hand = { family: FONT.d, size: 60, weight: 400, style: "italic" };
  /** the handwritten note: head in small caps, lines written as they are spoken; cross = which line is struck out */
  const note = (g, t, s, head, lines, o = {}) => {
    const [sp0, sp1] = F.spoken(s), d = F.drift(t, 14, s.i + 5, 0.5), z = F.lerp(1.06, 1.14, E.io2(F.seg(t, s.t0, s.t1)));
    g.drawImage(woodTex(), 0, 0);
    g.save(); g.translate(W / 2 + d.x, 820 + d.y); g.rotate(-0.035 + d.r); g.scale(z, z);
    g.save(); g.shadowColor = "rgba(0,0,0,0.75)"; g.shadowBlur = 50; g.shadowOffsetY = 18; g.drawImage(paperTex(), -410, -520); g.restore();
    // a pen left on the table
    g.save(); g.translate(300, 470); g.rotate(-0.5); g.fillStyle = "#0E0D0C"; F.rrect(g, -190, -11, 380, 22, 11); g.fill(); g.fillStyle = "#8C7A55"; g.fillRect(120, -11, 26, 22); g.restore();
    // a page with one or two short lines is written large, or it reads as an empty sheet
    const few = F.look && lines.length <= 2 && lines.every((l) => String(l).length <= 22), pen = few ? { ...hand, size: hand.size * 1.55 } : hand;
    let y = few ? -300 : -400;
    if (head) { const ho = { family: FONT.d, size: 42, weight: 700, ls: 6, lo: 26 }, hs = head.toUpperCase(), hz = F.fit(g, hs, 660, ho);
      const hl = hz > 30 ? [hs] : F.wrap(g, hs, 660, { ...ho, size: 36 }).slice(0, 3), hsz = hz > 30 ? hz : 36;
      hl.forEach((l, k) => F.text(g, l, -330, y + k * hsz * 1.25, { ...ho, size: hsz, color: "rgba(26,20,13,0.85)" })); y += (hl.length - 1) * hsz * 1.25;
      F.stroke(g, F.wobble([[-332, y + 18], [-332 + Math.min(660, Math.max(...hl.map((l) => F.measure(g, l, { ...ho, size: hsz }))) + 20), y + 22]], 2, 3), "rgba(26,20,13,0.7)", 3); y += 110; }
    const cues = lines.map((l, k) => (k ? F.cueText(s, String(l).split(/\s+/).slice(0, 3).join(" "), F.lerp(sp0, sp1, k / lines.length)) : F.look && !o.instant ? Math.min(s.t0 + 1.7, F.cueText(s, String(l).split(/\s+/).slice(0, 4).join(" "), sp0)) : sp0));
    let focusY = y;
    lines.forEach((ln, k) => {
      const wr = F.wrap(g, ln, 660, pen), dur = Math.max(0.8, Math.min(3.2, String(ln).length * 0.045)), pk = o.instant ? 1 : F.seg(t, cues[k] - 0.1, cues[k] + dur);
      const y0 = y;
      wr.forEach((wl, j) => { const pj = F.clamp(pk * wr.length - j); if (pj > 0) { F.text(g, F.typed(wl, pj), -330, y, { ...pen, color: "rgba(26,20,13,0.92)" }); if (pj < 1) focusY = y; } y += pen.size * 1.12; });
      if (pk > 0 && pk < 1) focusY = y0 + (y - y0) * pk;
      if (o.cross === k) { const cp = F.seg(t, o.crossAt, o.crossAt + 0.7); for (let j = 0; j < wr.length; j++) F.stroke(g, F.wobble([[-345, y0 + j * pen.size * 1.12 - 20], [few ? Math.min(345, -310 + F.measure(g, wr[j], pen)) : 345, y0 + j * pen.size * 1.12 - 24]], 7, 10 + j), "#120D07", 11, F.clamp(cp * wr.length - j)); }
      y += 30;
    });
    if (o.annot) { const ap = F.seg(t, o.annotAt, o.annotAt + 1.2); if (ap > 0) { g.save(); g.translate(-300, y + 40); g.rotate(-0.06); F.text(g, F.typed(o.annot, ap), 0, 0, { ...pen, size: 54, color: C.red }); g.restore(); } }
    g.restore();
    beamLight(g, t, W / 2 + Math.sin(t * 0.7) * 60 + d.x * 2, F.clamp(820 + focusY * z + 60, 520, 1250), 470);
  };

  // ---------------------------------------------------------------- objects found in the beam
  const OBJ = {};
  OBJ.tag = (g, t, o) => {
    g.strokeStyle = "#6E5A3A"; g.lineWidth = 5; g.beginPath(); g.moveTo(-230, -60); g.bezierCurveTo(-330, -120, -360, 40, -420, 80); g.stroke();
    g.fillStyle = "#D8CCAE"; g.beginPath(); g.moveTo(-200, -110); g.lineTo(220, -110); g.lineTo(220, 110); g.lineTo(-200, 110); g.lineTo(-260, 0); g.closePath(); g.fill();
    F.circle(g, -205, 0, 16, "#2A2016"); g.strokeStyle = "rgba(60,45,25,0.5)"; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-150, -40 + k * 50); g.lineTo(190, -40 + k * 50); g.stroke(); }
  };
  OBJ.bag = (g, t, o) => {
    g.fillStyle = "#2A2620"; F.rrect(g, -330, -150, 660, 300, 90); g.fill(); g.fillStyle = "#3A342B"; F.rrect(g, -330, -150, 660, 120, 60); g.fill();
    g.strokeStyle = "#16130F"; g.lineWidth = 16; g.beginPath(); g.moveTo(-160, -150); g.bezierCurveTo(-140, -330, 140, -330, 160, -150); g.stroke();
    g.strokeStyle = "#8C7A55"; g.lineWidth = 5; g.beginPath(); g.moveTo(-300, -40); g.lineTo(300, -40); g.stroke();
    g.save(); g.translate(250, 60); g.rotate(0.25); g.scale(0.45, 0.45); OBJ.tag(g, t, o); g.restore();
  };
  OBJ.photo = (g, t, o) => {
    g.fillStyle = "#E6E0D2"; g.fillRect(-260, -300, 520, 600);
    const gr = g.createLinearGradient(0, -260, 0, 160); gr.addColorStop(0, "#3A4148"); gr.addColorStop(1, "#14171A"); g.fillStyle = gr; g.fillRect(-225, -265, 450, 450);
    g.fillStyle = "#0B0D0E"; g.fillRect(-225, 60, 450, 125); g.save(); g.beginPath(); g.rect(-225, -265, 450, 450); g.clip(); g.translate(120, 120); g.scale(0.17, 0.17); g.beginPath(); F.spline(g, BODY, true); g.fillStyle = "#050606"; g.fill(); g.restore();
    g.fillStyle = "rgba(255,240,210,0.08)"; g.fillRect(-225, -265, 450, 450);
  };
  OBJ.key = (g) => {
    g.strokeStyle = "#9C8456"; g.lineWidth = 26; F.circle(g, -180, 0, 80, null, "#9C8456", 26); g.beginPath(); g.moveTo(-100, 0); g.lineTo(260, 0); g.stroke();
    g.fillStyle = "#9C8456"; g.fillRect(180, 0, 26, 70); g.fillRect(230, 0, 26, 50); g.strokeStyle = "rgba(255,240,200,0.35)"; g.lineWidth = 5; g.beginPath(); g.moveTo(-90, -8); g.lineTo(250, -8); g.stroke();
  };
  OBJ.letter = (g) => {
    g.fillStyle = "#D5C9AC"; g.fillRect(-320, -200, 640, 400); g.strokeStyle = "rgba(70,55,30,0.55)"; g.lineWidth = 3; g.beginPath(); g.moveTo(-320, -200); g.lineTo(0, 30); g.lineTo(320, -200); g.stroke();
    F.circle(g, 0, 30, 46, "#6E1A1F"); F.circle(g, 0, 30, 30, null, "rgba(255,200,190,0.25)", 3);
  };
  OBJ.box = (g) => {
    g.fillStyle = "#4A3A26"; g.beginPath(); g.moveTo(-300, -60); g.lineTo(0, -180); g.lineTo(300, -60); g.lineTo(0, 60); g.closePath(); g.fill();
    g.fillStyle = "#33281A"; g.beginPath(); g.moveTo(-300, -60); g.lineTo(0, 60); g.lineTo(0, 300); g.lineTo(-300, 180); g.closePath(); g.fill();
    g.fillStyle = "#2A2015"; g.beginPath(); g.moveTo(300, -60); g.lineTo(0, 60); g.lineTo(0, 300); g.lineTo(300, 180); g.closePath(); g.fill();
    g.strokeStyle = "rgba(200,170,120,0.3)"; g.lineWidth = 4; g.beginPath(); g.moveTo(-150, -120); g.lineTo(150, 0); g.stroke();
  };
  OBJ.mirror = (g, t) => {
    g.fillStyle = "#6E5A3A"; g.beginPath(); g.ellipse(0, 0, 250, 340, 0, 0, TAU); g.fill();
    const gr = g.createLinearGradient(-200, -300, 200, 300); gr.addColorStop(0, "#5A6670"); gr.addColorStop(1, "#151A1E"); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 215, 300, 0, 0, TAU); g.fill();
    g.save(); g.beginPath(); g.ellipse(0, 0, 215, 300, 0, 0, TAU); g.clip(); g.translate(40, 300); g.scale(0.5, 0.5); g.beginPath(); F.spline(g, BODY, true); g.fillStyle = "rgba(4,5,6,0.9)"; g.fill(); g.restore();
    g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 8; g.beginPath(); g.moveTo(-120, -200); g.lineTo(-40, -260); g.stroke();
  };
  OBJ.candle = (g, t) => {
    g.fillStyle = "#D9D0BC"; g.fillRect(-60, -120, 120, 380); g.fillStyle = "#1A1A1A"; g.fillRect(-4, -150, 8, 32);
    const fl = 1 + 0.12 * Math.sin(t * 13) + 0.08 * F.noise(t * 9, 1); g.fillStyle = "#FFD98A"; g.beginPath(); g.ellipse(0, -190 * fl, 22, 50 * fl, 0, 0, TAU); g.fill(); glow(g, 0, -190, 260, LAMP, 0.6);
  };
  OBJ.phone = (g, t) => { g.fillStyle = "#0C0D0F"; F.rrect(g, -170, -330, 340, 660, 44); g.fill(); g.fillStyle = "#16202E"; F.rrect(g, -150, -306, 300, 612, 30); g.fill(); };
  const OBJ_ALIAS = [[/tag|label|ticket|name/, "tag"], [/bag|suitcase|luggage|backpack|purse/, "bag"], [/photo|picture|polaroid|image/, "photo"], [/key/, "key"],
    [/letter|envelope|note|card|mail/, "letter"], [/box|package|parcel|chest|crate/, "box"], [/mirror|reflection/, "mirror"], [/candle|light|flame/, "candle"], [/phone|cell|mobile/, "phone"]];
  const objOf = (v) => { const n = String(v || "").toLowerCase(); if (OBJ[n.trim()]) return n.trim(); for (const [re, k] of OBJ_ALIAS) if (re.test(n)) return k; return "box"; };

  const plaque = (g, place, label, a) => {
    if (a <= 0) return;
    F.text(g, String(place || "").toUpperCase(), 110, 1268, { family: FONT.d, size: 40, weight: 700, color: C.bone, ls: 9, alpha: a * 0.9, shadow: "rgba(0,0,0,0.9)", blur: 16 });
    if (label) F.text(g, label, 110, 1322, { family: FONT.d, size: 40, weight: 400, style: "italic", color: C.bone, alpha: a * 0.75, shadow: "rgba(0,0,0,0.9)", blur: 16 });
  };
  const figureTimes = (s, sp0, sp1) => { const at = F.cueText(s, F.kv(s, "at", ""), F.lerp(sp0, sp1, 0.45)); return [at, Math.min(s.t1 - 0.2, at + 2.4)]; };

  // ---------------------------------------------------------------- shots
  const shots = {};
  /** [scene: Place | short label ; view=hallway|stairs|room|door|forest|road|house|window|desk|shelves|platform ; figure=far|near|none ; at=cue word ; light=torch] */
  /** a phone in a lit room must still show the set: the light goes up by a third, black stays black */
  const expose = (g) => { if (!F.look) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "color-dodge"; g.fillStyle = "#4A4A4A"; g.fillRect(0, 0, W, H); g.restore(); };
  shots.scene = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), view = viewOf(F.kv(s, "view", F.arg(s, 0, ""))), fig = F.kv(s, "figure", "none") === "yes" ? "far" : F.kv(s, "figure", "none");
    const [a0, a1] = figureTimes(s, sp0, sp1), on = fig !== "none" && t > a0 && t < a1;
    // the light fails around the appearance and comes back without the figure
    const dip = fig !== "none" && (Math.abs(t - a0) < 0.12 || Math.abs(t - a1) < 0.12) ? 0.05 : 0;
    const torch = F.kv(s, "light", "") === "torch" ? 1 : 0, open = view === "door" ? F.tw(t, s.t0 - 0.4, F.lerp(sp0, sp1, 0.5), E.out2 || E.io2) : 1;   // light through the gap from the first second
    stage(g, t, view, { p: F.seg(t, s.t0 - 0.3, s.t1 + 0.3), fig: on ? fig : "none", figA: 1, seed: s.i, dip, torch, open, out: dip ? 0.85 : 0 });
    if (view === "door") doorLeaf(g, open);
    expose(g);
    plaque(g, F.arg(s, 0, ""), F.arg(s, 1, ""), F.seg(t, s.t0 + 0.4, s.t0 + 1.4) * (1 - F.seg(t, s.t1 - 0.6, s.t1)));
    F.vignette(g, 0.75, "#000", 0.32);
  };
  const doorLeaf = (g, open) => {
    // the door leaf swings inward on its left hinge, revealing the lit gap
    const a = F.lerp(0.04, 1.45, open), hx = -0.5, z = 3, w = 1, x2 = hx + Math.cos(a) * w, z2 = z + Math.sin(a) * w;
    const q = [P(hx, 0, z), P(x2, 0, z2), P(x2, 2.1, z2), P(hx, 2.1, z)];
    if (q.some((v) => v[2] < 0.12)) return;
    g.fillStyle = "#17110B"; g.beginPath(); F.poly(g, q.map((v) => [v[0], v[1]])); g.fill(); g.strokeStyle = "rgba(255,200,130,0.25)"; g.lineWidth = 3; g.beginPath(); g.moveTo(q[1][0], q[1][1]); g.lineTo(q[2][0], q[2][1]); g.stroke();
  };
  shots.cam = shots.scene;
  /** [note: Heading | first line | second line ...] — a handwritten note under the flashlight */
  shots.note = (g, s, t, e) => { note(g, t, s, F.arg(s, 0, ""), s.args.slice(1).filter(Boolean)); F.vignette(g, 0.6, "#000", 0.35); };
  shots.rule = shots.note;
  /** [crossed: the line that is struck out | short note in red] — the struck line, still readable under the ink */
  shots.crossed = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s);
    note(g, t, s, F.kv(s, "head", ""), [F.arg(s, 0, "")], { instant: true, cross: 0, crossAt: s.t0 + 0.2, annot: F.arg(s, 1, ""), annotAt: F.lerp(sp0, sp1, 0.55) });
    F.vignette(g, 0.6, "#000", 0.35);
  };
  /** [clock: 3:12 | short label] — an old wall clock in the moonlight; at the time, the pendulum stops */
  shots.clock = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), m = String(F.arg(s, 0, "3:00")).match(/(\d{1,2})[:.h](\d{2})/), hh = m ? +m[1] % 12 : 3, mm = m ? +m[2] : 0, target = hh * 3600 + mm * 60;
    const at = F.cueText(s, String(F.arg(s, 0, "")).split(/[:.]/)[0], sp1 - 0.6) + 0.3, k = F.tw(t, s.t0, at, E.io3), secs = target - 300 * (1 - k), done = t >= at;
    const z = F.lerp(1.0, 1.22, E.io2(F.seg(t, s.t0, s.t1))), d = F.drift(t, 6, s.i, 0.3);
    g.fillStyle = "#0B0C0E"; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2 + d.x, 820 + d.y); g.scale(z, z);
    // wallpaper stripes and the moonlit window patch on the wall
    for (let x = -700; x < 700; x += 60) { g.fillStyle = x % 120 ? "rgba(40,44,52,0.35)" : "rgba(28,31,37,0.35)"; g.fillRect(x, -1100, 60, 2200); }
    g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = "rgba(120,145,180,0.12)"; g.beginPath(); g.moveTo(-520, -760); g.lineTo(-120, -700); g.lineTo(60, 300); g.lineTo(-420, 220); g.closePath(); g.fill(); g.restore();
    // case, face, numerals, hands
    g.fillStyle = "#1E140C"; F.rrect(g, -250, -520, 500, 1180, 40); g.fill(); g.strokeStyle = "#3A2A1A"; g.lineWidth = 6; g.stroke();
    const R = 200, cy = -260; F.circle(g, 0, cy, R + 26, "#8C6E3E"); F.circle(g, 0, cy, R + 12, "#5A4424"); F.circle(g, 0, cy, R, "#DCD3BE");
    ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"].forEach((n, i) => { const a = (i / 12) * TAU - Math.PI / 2; F.text(g, n, Math.cos(a) * (R - 40), cy + Math.sin(a) * (R - 40) + 12, { family: FONT.d, size: 34, weight: 700, color: "#1C150D", align: "center" }); });
    const mA = ((secs / 60) % 60) / 60 * TAU - Math.PI / 2, hA = ((secs / 3600) % 12) / 12 * TAU - Math.PI / 2, sA = done ? (Math.floor(target % 60) / 60) * TAU - Math.PI / 2 : ((secs % 60) / 60) * TAU - Math.PI / 2;
    F.stroke(g, [[0, cy], [Math.cos(hA) * 105, cy + Math.sin(hA) * 105]], "#120D08", 12); F.stroke(g, [[0, cy], [Math.cos(mA) * 160, cy + Math.sin(mA) * 160]], "#120D08", 7);
    F.stroke(g, [[0, cy], [Math.cos(sA) * 170, cy + Math.sin(sA) * 170]], done ? C.red : "#3A2A1A", 3); F.circle(g, 0, cy, 12, "#120D08");
    // pendulum behind glass: swings until the time is reached, then hangs still
    const sw = done ? Math.sin(TAU * 0.5 * at) * 0.18 * Math.exp(-(t - at) * 3) : Math.sin(TAU * 0.5 * t) * 0.18;
    g.save(); g.translate(0, 0); g.rotate(sw); g.strokeStyle = "#8C6E3E"; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 470); g.stroke(); F.circle(g, 0, 500, 62, "#A4844A"); F.circle(g, -16, 484, 18, "rgba(255,240,200,0.35)"); g.restore();
    g.fillStyle = "rgba(160,180,200,0.06)"; F.rrect(g, -190, -20, 380, 640, 20); g.fill();
    g.restore();
    beamLight(g, t, W / 2 - 80, 640, 640, done ? 0.75 : 1);
    plaque(g, F.arg(s, 1, ""), "", F.seg(t, s.t0 + 0.5, s.t0 + 1.4));
    F.vignette(g, 0.65, "#000", 0.32);
  };
  /** [closer: what is found ; obj=tag|bag|photo|key|letter|box|mirror|candle|phone ; note=SHORT RED NOTE] — the flashlight finds an object */
  shots.closer = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), name = objOf(F.kv(s, "obj", F.arg(s, 0, ""))), found = F.lerp(sp0, sp1, 0.35);
    const sx = F.lerp(W * 0.2, W / 2, E.io3(F.seg(t, s.t0, found))) + Math.sin(t * 1.7) * 18 * (1 - F.seg(t, found, found + 1)), sy = F.lerp(1250, 860, E.io3(F.seg(t, s.t0, found)));
    const z = F.lerp(0.95, 1.25, E.io2(F.seg(t, s.t0, s.t1)));
    g.fillStyle = "#0E0D0B"; g.fillRect(0, 0, W, H);
    g.save(); g.globalAlpha = 0.9; g.drawImage(woodTex(), 0, 0); g.restore();
    g.save(); g.translate(W / 2, 860); g.scale(z, z); g.rotate(-0.08);
    g.save(); g.shadowColor = "rgba(0,0,0,0.8)"; g.shadowBlur = 40; g.shadowOffsetY = 20; OBJ[name](g, t, {}); g.restore();
    const nt = F.kv(s, "note", ""); if (nt) { const np = F.seg(t, F.lerp(sp0, sp1, 0.55), F.lerp(sp0, sp1, 0.55) + 1.2); const at = { tag: [-120, 20], bag: [140, 80], letter: [-200, -110], photo: [-200, 260], box: [-120, -90] }[name] || [-200, -380];
      if (np > 0) { g.save(); g.translate(at[0], at[1]); g.rotate(-0.05); F.text(g, F.typed(nt, np), 0, 0, { ...hand, size: name === "bag" ? 30 : 52, color: C.red }); g.restore(); } }
    g.restore();
    beamLight(g, t, sx, sy, 400);
    plaque(g, F.arg(s, 0, ""), "", F.seg(t, found, found + 0.8));
    expose(g); F.vignette(g, 0.6, "#000", 0.32);
  };
  shots.enhance = shots.closer;
  /** [phone: Sender | the message ; time=3:12 AM] — a phone lights up in the dark with one message */
  shots.phone = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), buzz = F.env(t, sp0, sp0 + 0.9, 0.05, 0.2), on = F.seg(t, sp0 - 0.1, sp0 + 0.3), z = F.lerp(1.0, 1.15, E.io2(F.seg(t, s.t0, s.t1)));
    g.fillStyle = "#050506"; g.fillRect(0, 0, W, H);
    g.save(); g.globalAlpha = 0.5 + 0.5 * on; g.drawImage(woodTex(), 0, 0); g.restore();
    g.save(); g.translate(W / 2 + Math.sin(t * 90) * 6 * buzz, 860); g.scale(z, z); g.rotate(-0.06 + Math.sin(t * 70) * 0.01 * buzz);
    g.save(); g.shadowColor = "rgba(0,0,0,0.9)"; g.shadowBlur = 50; g.shadowOffsetY = 20; g.fillStyle = "#0C0D0F"; F.rrect(g, -250, -480, 500, 960, 64); g.fill(); g.restore();
    const scr = g.createLinearGradient(0, -450, 0, 450); scr.addColorStop(0, `rgba(30,44,66,${on})`); scr.addColorStop(1, `rgba(10,14,22,${on})`); g.fillStyle = scr; F.rrect(g, -226, -452, 452, 904, 46); g.fill();
    if (on > 0) {
      F.text(g, F.kv(s, "time", ""), 0, -300, { family: FONT.u, size: 96, weight: 600, color: "#E8EEF6", align: "center", alpha: on });
      const bp = F.seg(t, sp0 + 0.1, sp0 + 0.5); g.save(); g.globalAlpha = bp; F.rrect(g, -206, F.look ? -210 : -170, 412, F.look ? 400 : 300, 26); g.fillStyle = "rgba(236,241,248,0.14)"; g.fill();
      const fs = F.look ? 50 : 30, y0 = F.look ? -135 : -115, st = F.look ? 60 : 40;   // the message is the story: it is read on a phone held in one hand
      F.text(g, F.arg(s, 0, "Unknown"), -176, y0, { family: FONT.u, size: fs, weight: 600, color: "#E8EEF6" });
      const wr = F.wrap(g, F.arg(s, 1, ""), F.look ? 356 : 340, { family: FONT.u, size: fs, weight: 600 }), tp = F.seg(t, sp0 + 0.4, Math.max(sp0 + 1.2, F.lerp(sp0, sp1, 0.7)));
      wr.slice(0, 5).forEach((l, k) => F.text(g, F.typed(l, F.clamp(tp * wr.length - k)), -176, y0 + st * 1.25 + k * st, { family: FONT.u, size: fs, weight: 600, color: "rgba(232,238,246,0.85)" })); g.restore();
    }
    g.restore();
    glow(g, W / 2, 860, 900, SCREEN, 0.18 * on);
    const gr = g.createRadialGradient(W / 2, 860, 300, W / 2, 860, 1100); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.92)"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  };
  /** [reveal: Closing line ; view=place ; match=SHORT RED LINE] — the lights fail, the figure is close, then the end card */
  shots.reveal = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), last = F.data.shots.filter((x) => x.i < s.i && (x.kind === "scene" || x.kind === "cam")).pop();
    const view = viewOf(F.kv(s, "view", last ? F.kv(last, "view", last.args[0] || "") : "hallway")), lost = Math.max(sp0 + 1.5, F.cueText(s, F.arg(s, 0, ""), sp1 - 2.4) - 0.4);
    const card = F.clamp(lost + 2.2, lost + 0.8, Math.max(lost + 0.8, s.t1 - 1.9));   // the film's end title
    const f1 = F.lerp(sp0, lost, 0.45), f2 = F.lerp(sp0, lost, 0.7), f3 = lost - 0.55;
    if (t < lost) {
      const off = (t > f1 && t < f1 + 0.14) || (t > f2 && t < f2 + 0.22) || (t > f3 - 0.05 && t < f3);
      const fig = t < f2 ? "far" : "near", out = off ? 0.93 : t > f3 ? 0.97 : 0;
      stage(g, t, view, { p: F.seg(t, s.t0, lost) * 0.6 + 0.4, fig, eyes: fig === "near" ? 0.8 : 0, seed: s.i + 9, out, dip: off ? 0.05 : 0, dz: t > f3 ? 0 : 0 });
      if (t > f3) { const fz = set(view).near; glow(g, W / 2, 760, 820, LAMP, 0.16); figure(g, fz[0] * 0.3, 0, cam.z + 1.5, { a: 1, eyes: 1, fog: 0.05 }); }
      const mt = F.kv(s, "match", ""); if (mt) { const m = F.seg(t, F.lerp(sp0, f1, 0.6), F.lerp(sp0, f1, 0.6) + 0.5); F.text(g, mt.toUpperCase(), W / 2, F.look ? 330 : 1240, { family: FONT.d, size: 46, weight: 700, color: C.red, ls: 6, align: "center", alpha: m * (1 - F.seg(t, f1, f1 + 0.1)), shadow: "rgba(0,0,0,0.9)", blur: 14 }); }
      F.vignette(g, 0.8, "#000", 0.3);
    } else if (t < card || F.followShot) {   // the end title is the subscribe call when the film has one (P-43)
      g.fillStyle = "#030304"; g.fillRect(0, 0, W, H); fogBank(g, t, 1000, 0.25, 0.2, 2);
      // not a blank screen: the light under a door, and two feet that come to stand in it
      const dl = F.seg(t, lost, lost + 0.25) * (0.75 + 0.25 * F.noise(t * 11, 6)), dy = 1130, st = F.tw(t, lost + 0.5, lost + 1.5, E.io2);
      glow(g, W / 2, dy, 620, LAMP, 0.34 * dl); g.save(); g.globalAlpha = dl; g.fillStyle = "#F2C27A"; g.fillRect(W / 2 - 330, dy - 7, 660, 14); g.fillStyle = "#030304"; for (const d of [-1, 1]) g.fillRect(W / 2 + (1 - st) * 420 + d * 62 - 42, dy - 12, 84, 24); g.restore();
      const o = { family: FONT.d, size: 104, weight: 400, style: "italic" }, wr = F.wrap(g, F.arg(s, 0, ""), 880, o);
      const a = F.seg(t, lost + 0.1, lost + 0.5) * (F.followShot ? 1 : 1 - F.seg(t, card - 0.45, card));
      wr.slice(0, 3).forEach((l, k) => F.text(g, l, W / 2, 800 - (wr.length - 1) * 56 + k * 112, { ...o, color: C.bone, align: "center", alpha: a }));
    } else {
      // end title, as a film closes: the channel name lit from behind, a red rule drawn under it
      const u = t - card, k = 0.92 + 0.08 * F.noise(t * 9, 3);
      g.fillStyle = "#020203"; g.fillRect(0, 0, W, H);
      glow(g, W / 2, 900, 900, LAMP, 0.07 * F.seg(u, 0, 1.2) * k); fogBank(g, t, 960, 0.18, 0.16, 4);
      const a = F.seg(u, 0.15, 1.0), r = F.seg(u, 0.5, 1.4);
      F.text(g, "AFTER THREE TWELVE", W / 2 + 7, 912, { family: FONT.d, size: 84, weight: 700, color: C.bone, ls: 14, align: "center", alpha: a * k, shadow: "rgba(0,0,0,0.9)", blur: 24 });
      g.save(); g.globalAlpha = r; g.strokeStyle = C.red; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2 - 230 * r, 966); g.lineTo(W / 2 + 230 * r, 966); g.stroke(); g.restore();
      const sub = F.kv(s, "series", "");
      if (sub) F.text(g, sub, W / 2, 1036, { family: FONT.d, size: 40, weight: 400, style: "italic", color: C.bone, align: "center", alpha: 0.75 * F.seg(u, 0.8, 1.5) });
      F.vignette(g, 0.9, "#000", 0.25);
    }
  };
  shots.title = shots.note;

  // ---------------------------------------------------------------- the light dies between shots
  const transition = (g, A, B, p, info) => {
    const k = F.noise(info.t * 30, 5) > 0.55 ? 1 : 0;
    if (p < 0.5) { g.drawImage(A, 0, 0); g.fillStyle = `rgba(0,0,0,${F.clamp(p * 2 * (0.7 + 0.3 * k))})`; g.fillRect(0, 0, W, H); }
    else { g.drawImage(B, 0, 0); g.fillStyle = `rgba(0,0,0,${F.clamp((1 - p) * 2 * (0.7 + 0.3 * k))})`; g.fillRect(0, 0, W, H); }
  };
  const overlay = (g, t) => {
    F.captions(g, t, { family: FONT.d, size: 64, weight: 700, color: "rgba(233,226,211,0.86)", hi: "#FFFFFF", y: 1520, maxWords: 4, maxChars: 26, enter: "rise", shadow: "rgba(0,0,0,0.95)", blur: 22 });
    F.grain(g, t, 0.07, 19);
  };
  const API = { C, FONT, LAMP, MOON, glow, paperTex, woodTex };
  const adopt = (n, fn) => { OBJ[n] = (g, t, o) => fn(g, t, o || {}, API); };
  F.kits["ch09-horror"] = { dull: ["note", "crossed"], theme: { bg: C.pitch, ink: C.bone, hot: F.mix(C.red, "#000000", 0.42), hotText: C.red, family: FONT.d, weight: 700, text: FONT.u, textWeight: 600 },
    shots, transition, overlay, adopt, api: API, fallback: "scene", xfade: 0.5, ground: C.pitch };
})();
