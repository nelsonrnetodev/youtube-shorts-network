/* ch04-futuretech — "Holo Bench" (docs/production/art-direction/ch04-futuretech.md)
 * A dark lab at night. Every idea is a hologram made of light particles rising from one
 * projector pad: particles fly in from the dark, assemble into the device, turn under a slow
 * orbiting camera, and break apart again when the story moves on. Numbers are amounts of
 * light (streams, columns) rather than charts. The Readiness Meter is the channel's own
 * instrument and closes every film. Cuts are scanline glitches, never fades.
 */
(function () {
  const F = window.F, E = F.ease, W = F.W, H = F.H, TAU = F.TAU;
  // the channel's own colours, then this channel's other looks (P-43: films rotate them)
  const C = F.palette({ night: "#07050F", uv: "#7B2FF7", mint: "#00F5A0", lav: "#E6E6FA", mag: "#FF2E88", deep: "#140A2E" }, {
    amber: { night: "#140900", uv: "#FF6A00", mint: "#FFD23F", lav: "#FFF1DC", mag: "#FF3D3D", deep: "#331500" },
    ice: { night: "#00101C", uv: "#0094FF", mint: "#7DF9FF", lav: "#E8F7FF", mag: "#FF5DA2", deep: "#00304F" },
    acid: { night: "#06140A", uv: "#1FA34A", mint: "#D4FF3A", lav: "#F1FFE6", mag: "#FF7A1A", deep: "#0C3318" },
    crimson: { night: "#17030B", uv: "#FF1F5A", mint: "#FFE1E8", lav: "#FFEFF3", mag: "#33D6FF", deep: "#420A20" },
  });
  const FONT = { d: "Sora", n: "Orbitron" };
  const CY = 760, PAD = 1240, FOCAL = 1500;

  // ---------------------------------------------------------------- the lab
  const lab = (g, t, o = {}) => {
    const hz = o.hz == null ? 1010 : o.hz, tilt = o.tilt || 0;
    const sky = g.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, C.night); sky.addColorStop(1, F.mix(C.night, C.uv, 0.2));
    g.fillStyle = sky; g.fillRect(0, 0, W, hz + 2);
    const fl = g.createLinearGradient(0, hz, 0, H); fl.addColorStop(0, F.mix(C.night, C.uv, 0.16)); fl.addColorStop(1, F.mix(C.night, "#000000", 0.35));
    g.fillStyle = fl; g.fillRect(0, hz, W, H - hz);
    // perspective floor grid, crawling toward the viewer (continuous motion)
    g.save(); g.globalCompositeOperation = "lighter";
    const room = F.look ? (F.look.n || 0) % 3 : 0;   // three labs: the grid floor, a ring tunnel, a wall of signal dots
    if (room === 1) for (let k = 0; k < 11; k++) { const d = ((k + t * 0.3) % 11) / 11, r = 60 + 1300 * d * d; g.strokeStyle = F.rgba(C.uv, 0.42 * d); g.lineWidth = 2 + 7 * d; g.save(); g.translate(W / 2, CY); g.rotate(d * 2 + t * 0.08); g.beginPath(); for (let q = 0; q <= 6; q++) g.lineTo(Math.cos(q / 6 * TAU) * r, Math.sin(q / 6 * TAU) * r); g.stroke(); g.restore(); }
    if (room === 2) for (let y = 0; y < 27; y++) for (let x = 0; x < 15; x++) { const a = 0.10 + 0.42 * Math.pow(0.5 + 0.5 * Math.sin(x * 0.7 - y * 0.45 + t * 1.6), 4); g.fillStyle = F.rgba(C.uv, a); g.fillRect(36 + x * 72 - 4, 30 + y * 72 - 4, 8 + a * 14, 8 + a * 14); }
    if (room === 0) {
    const vx = W / 2 + tilt * 200;
    for (let k = -14; k <= 14; k++) {
      g.strokeStyle = F.rgba(C.uv, 0.22); g.lineWidth = 2; g.beginPath(); g.moveTo(vx, hz); g.lineTo(W / 2 + k * 260, H + 200); g.stroke();
    }
    const crawl = (t * 0.35) % 1;
    for (let k = 0; k < 14; k++) {
      const d = (k + crawl) / 14, y = hz + (H - hz) * d * d;
      g.strokeStyle = F.rgba(C.uv, 0.08 + 0.25 * d); g.lineWidth = 1 + 2 * d; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
    }
    }
    // horizon glow
    const hg = g.createRadialGradient(W / 2, hz, 10, W / 2, hz, 700); hg.addColorStop(0, F.rgba(C.uv, 0.35)); hg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = hg; g.fillRect(0, hz - 700, W, 1400);
    g.restore();
    // far lab racks: dim blinking status lights (parallax depth)
    g.save(); g.globalCompositeOperation = "lighter";
    F.each(40, 77, (i, a, b, c, d) => {
      const x = ((a * W * 1.4 + t * 12 * (0.3 + c)) % (W * 1.4)) - W * 0.2, y = hz - 40 - b * 380, on = Math.sin(t * (1 + d * 3) + i) > 0.2;
      g.fillStyle = F.rgba(i % 3 ? C.mint : C.mag, on ? 0.5 : 0.12); g.fillRect(x, y, 5, 5);
    });
    g.restore();
    if (o.pad !== false) pad(g, t, o.beam == null ? 1 : o.beam);
  };
  /** the projector pad and its light cone */
  const pad = (g, t, beam) => {
    g.save(); g.globalCompositeOperation = "lighter";
    const cone = g.createLinearGradient(0, PAD, 0, PAD - 900); cone.addColorStop(0, F.rgba(C.mint, 0.16 * beam)); cone.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = cone; g.beginPath(); g.moveTo(W / 2 - 230, PAD); g.lineTo(W / 2 + 230, PAD); g.lineTo(W / 2 + 470, PAD - 900); g.lineTo(W / 2 - 470, PAD - 900); g.closePath(); g.fill();
    for (let k = 0; k < 3; k++) {
      const r = 240 + k * 34 + Math.sin(t * 2 + k) * 4;
      g.strokeStyle = F.rgba(k === 1 ? C.mag : C.mint, (0.55 - k * 0.15) * (0.5 + 0.5 * beam)); g.lineWidth = 4 - k;
      g.beginPath(); g.ellipse(W / 2, PAD, r, r * 0.22, 0, 0, TAU); g.stroke();
    }
    // a scanning dash on the rim
    const a0 = t * 1.7; g.strokeStyle = F.rgba(C.lav, 0.8); g.lineWidth = 6; g.beginPath(); g.ellipse(W / 2, PAD, 274, 60, 0, a0, a0 + 0.6); g.stroke();
    g.restore();
  };

  // ---------------------------------------------------------------- holograms: 3D point clouds
  const rot = (p, yaw, pitch) => {
    const [x, y, z] = p, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y1 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
    return [x1, y1, z2];
  };
  const proj = (p, v) => { const [x, y, z] = rot(p, v.yaw, v.pitch), s = FOCAL / (FOCAL + z + (v.dz || 0)) * (v.z || 1); return [(v.cx || W / 2) + x * s, (v.cy || CY) + y * s, s, z]; };
  const SHAPES = {};
  const SHAPE_ALIAS = [[/fusion|reactor|chamber|plasma|laser/, "chamber"], [/tokamak|torus|ring|stellarator/, "torus"], [/chip|processor|semiconductor|transistor|computer|cpu|gpu/, "chip"],
    [/qubit|quantum/, "qubit"], [/lock|encrypt|security|password|key/, "lock"], [/battery|cell|storage|energy storage/, "battery"], [/rocket|launch|spacecraft/, "rocket"],
    [/solar|panel|photovoltaic/, "panel"], [/dna|gene|crispr|genome|cell therapy/, "dna"], [/brain|neural|ai\b|artificial intelligence|neuron|implant/, "brain"],
    [/\b(smart|cell|mobile )?phones?\b/, "phone"], [/screen|display|headset|glasses|vr|ar\b/, "screen"], [/car|vehicle|truck|ev\b/, "car"], [/drone|aircraft|air taxi|plane/, "drone"], [/robot|humanoid|android/, "robot"], [/sphere|planet|globe/, "sphere"]];
  const KNOWN_SHAPES = new Set(["torus", "chip", "qubit", "sphere", "chamber", "lock", "battery", "rocket", "panel", "dna", "brain", "screen", "phone", "car", "drone", "robot"]);
  /** obj= or the device's own name picks the shape; anything else is the generic lattice */
  const PTS = {};   // props: (P, R, ring, api) push [x, y, z] points (about ±300) into P
  const shapeOf = (obj, name) => { const o = String(obj || "").toLowerCase().trim(); if (KNOWN_SHAPES.has(o)) return o;
    const n = (o + " " + String(name || "")).toLowerCase(); for (const [re, k] of SHAPE_ALIAS) if (re.test(n)) return k; return "generic"; };
  const shape = (name) => {
    if (SHAPES[name]) return SHAPES[name];
    const P = [], R = F.rng(F.hash(name));
    const ring = (n, fn) => { for (let k = 0; k < n; k++) P.push(fn(k / n * TAU)); };
    if (PTS[name]) {
      PTS[name](P, R, ring, API);
      for (let k = P.length - 1; k >= 0; k--) if (!Array.isArray(P[k]) || !P[k].every((v) => isFinite(v))) P.splice(k, 1);
      if (P.length > 6000) P.length = 6000;
      if (!P.length) for (let k = 0; k < 400; k++) P.push([(R() - 0.5) * 400, (R() - 0.5) * 400, (R() - 0.5) * 400]);
    } else if (name === "torus") {
      for (let i = 0; i < 18; i++) { const u = i / 18 * TAU; ring(40, (v) => [(240 + 90 * Math.cos(v)) * Math.cos(u), 90 * Math.sin(v), (240 + 90 * Math.cos(v)) * Math.sin(u)]); }
      for (let j = 0; j < 6; j++) { const v = j / 6 * TAU; ring(110, (u) => [(240 + 90 * Math.cos(v)) * Math.cos(u), 90 * Math.sin(v), (240 + 90 * Math.cos(v)) * Math.sin(u)]); }
    } else if (name === "chip") {
      for (const y of [-60, 0, 60]) for (let k = -6; k <= 6; k++) { for (let m = 0; m <= 30; m++) { const q = -260 + m * 520 / 30; P.push([k * 43, y, q], [q, y, k * 43]); } }
    } else if (name === "qubit" || name === "sphere" || name === "chamber") {
      const r = 260;
      for (let i = 1; i < 9; i++) { const la = -Math.PI / 2 + i / 9 * Math.PI; ring(70, (a) => [r * Math.cos(la) * Math.cos(a), r * Math.sin(la), r * Math.cos(la) * Math.sin(a)]); }
      for (let i = 0; i < 12; i++) { const lo = i / 12 * Math.PI; ring(70, (a) => [r * Math.cos(a) * Math.cos(lo), r * Math.sin(a), r * Math.cos(a) * Math.sin(lo)]); }
      if (name === "qubit") for (let k = 0; k < 60; k++) P.push([0, -340 + k * 11.3, 0]);
      if (name === "chamber") for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, la = (i % 2 ? 0.45 : -0.45); ring(20, (b) => [r * Math.cos(la) * Math.cos(a) + 26 * Math.cos(b) * Math.sin(a), r * Math.sin(la) + 26 * Math.sin(b), r * Math.cos(la) * Math.sin(a) - 26 * Math.cos(b) * Math.cos(a)]); }
    } else if (name === "lock") {
      for (let k = 0; k <= 60; k++) { const a = Math.PI + k / 60 * Math.PI; for (const z of [-30, 30]) P.push([150 * Math.cos(a), -40 + 150 * Math.sin(a), z]); }
      for (let i = 0; i <= 24; i++) for (let j = 0; j <= 18; j++) { const x = -200 + i * 400 / 24, y = -40 + j * 300 / 18; if (i % 24 === 0 || j % 18 === 0 || (i + j) % 6 === 0) P.push([x, y, 60], [x, y, -60]); }
    } else if (name === "battery") {
      for (let j = 0; j <= 14; j++) ring(60, (a) => [140 * Math.cos(a), -260 + j * 37, 140 * Math.sin(a)]);
      ring(40, (a) => [60 * Math.cos(a), -300, 60 * Math.sin(a)]);
    } else if (name === "rocket") {
      for (let j = 0; j <= 22; j++) { const y = -330 + j * 26, r = y < -200 ? 90 * (y + 330) / 130 : 90; ring(40, (a) => [r * Math.cos(a), y, r * Math.sin(a)]); }
      for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; for (let m = 0; m <= 20; m++) { const u = m / 20; P.push([Math.cos(a) * (90 + u * 80), 160 + u * 130, Math.sin(a) * (90 + u * 80)]); } }
    } else if (name === "panel") {
      for (let i = 0; i <= 24; i++) for (let j = 0; j <= 16; j++) { const x = -300 + i * 25, z = -200 + j * 25; if (i % 6 === 0 || j % 4 === 0 || (i + j) % 2 === 0) P.push([x, -60 + z * 0.35, z]); }
      for (let m = 0; m <= 40; m++) P.push([0, -60 + m * 7, 0]);
    } else if (name === "dna") {
      for (let m = 0; m <= 160; m++) { const u = m / 160, y = -340 + u * 680, a = u * TAU * 2.2; P.push([Math.cos(a) * 130, y, Math.sin(a) * 130], [Math.cos(a + Math.PI) * 130, y, Math.sin(a + Math.PI) * 130]);
        if (m % 8 === 0) for (let q = 0; q <= 10; q++) P.push([F.lerp(Math.cos(a) * 130, Math.cos(a + Math.PI) * 130, q / 10), y, F.lerp(Math.sin(a) * 130, Math.sin(a + Math.PI) * 130, q / 10)]); }
    } else if (name === "brain") {
      for (let k = 0; k < 1100; k++) { const a = R() * TAU, b = Math.acos(2 * R() - 1), side = a < Math.PI ? 1 : -1, w = 1 + 0.12 * Math.sin(b * 9) * Math.cos(a * 7);
        P.push([side * 30 + 230 * Math.sin(b) * Math.cos(a) * w, -40 + 170 * Math.cos(b) * w, 190 * Math.sin(b) * Math.sin(a) * w]); }
    } else if (name === "phone") {   // two rounded faces, the edge between them, icons and the camera
      const w = 165, h = 320, c = 44, edge = (z, kx) => {   // even steps along a rounded rectangle, so the long sides are as solid as the corners
        const a = w * kx, b = h * kx, L1 = 2 * (a - c), L2 = 2 * (b - c), Q = c * TAU / 4, legs = [[L1, (q) => [-a + c + q, -b]], [Q, (q) => [a - c + c * Math.sin(q / c), -b + c - c * Math.cos(q / c)]], [L2, (q) => [a, -b + c + q]], [Q, (q) => [a - c + c * Math.cos(q / c), b - c + c * Math.sin(q / c)]], [L1, (q) => [a - c - q, b]], [Q, (q) => [-a + c - c * Math.sin(q / c), b - c + c * Math.cos(q / c)]], [L2, (q) => [-a, b - c - q]], [Q, (q) => [-a + c - c * Math.cos(q / c), -b + c - c * Math.sin(q / c)]]];
        for (const [len, fn] of legs) for (let q = 0; q < len; q += 10) P.push([...fn(q), z]); };
      for (const z of [-22, -8, 8, 22]) edge(z, 1); edge(-23, 0.92);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) for (let q = 0; q < 16; q++) { const a = q / 16 * TAU, x = -108 + i * 72, y = -220 + j * 78; P.push([x + 24 * Math.sign(Math.cos(a)) * Math.sqrt(Math.abs(Math.cos(a))), y + 24 * Math.sign(Math.sin(a)) * Math.sqrt(Math.abs(Math.sin(a))), -24]); }
      for (let m = 0; m <= 16; m++) P.push([-40 + m * 5, 282, -24]); ring(24, (a) => [-100 + c * 0.6 * Math.cos(a), -250 + c * 0.6 * Math.sin(a), 24]);
    } else if (name === "screen") {
      for (let i = 0; i <= 60; i++) for (let j = 0; j <= 40; j++) if (i % 60 === 0 || j % 40 === 0 || (j % 4 === 0 && i > 6 && i < 54 - (j * 7) % 22)) P.push([-300 + i * 10, -220 + j * 10, 0]);
      for (let m = 0; m <= 30; m++) P.push([0, 180 + m * 4, 0], [-90 + m * 6, 300, 0]);
    } else if (name === "car") {
      for (let i = 0; i <= 40; i++) { const x = -320 + i * 16, top = Math.abs(x) < 150 ? -150 : -60; for (const z of [-120, 120]) { P.push([x, top, z], [x, 40, z]); } }
      for (const x of [-200, 200]) for (const z of [-130, 130]) ring(30, (a) => [x + 60 * Math.cos(a), 60 + 60 * Math.sin(a), z]);
    } else if (name === "drone") {
      for (let m = 0; m <= 40; m++) { const u = -260 + m * 13; P.push([u, 0, u], [u, 0, -u]); }
      for (const [x, z] of [[-260, -260], [260, -260], [-260, 260], [260, 260]]) ring(40, (a) => [x + 110 * Math.cos(a), -30, z + 110 * Math.sin(a)]);
      ring(30, (a) => [60 * Math.cos(a), 0, 60 * Math.sin(a)]);
    } else if (name === "robot") {
      for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) if (i % 12 === 0 || j % 12 === 0) P.push([-120 + i * 20, -330 + j * 20, 0], [-160 + i * 26.6, -60 + j * 26, 0]);
      for (const x of [-60, 60]) ring(20, (a) => [x + 22 * Math.cos(a), -270 + 22 * Math.sin(a), 0]);
      for (let m = 0; m <= 30; m++) P.push([-220, -40 + m * 8, 0], [220, -40 + m * 8, 0], [-80, 260 + m * 4, 0], [80, 260 + m * 4, 0]);
    } else {   // generic lattice
      for (let k = 0; k < 900; k++) { const a = R() * TAU, b = Math.acos(2 * R() - 1), r = 180 + R() * 100; P.push([r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a)]); }
    }
    // each point also gets a scatter origin and a delay
    SHAPES[name] = P.map((p) => ({ p, s: [(R() - 0.5) * 2600, (R() - 0.5) * 2400 - 300, (R() - 0.3) * 2400], d: R() * 0.55, c: R() }));
    return SHAPES[name];
  };
  /** draw a point cloud; a = assembly 0..1 (0 scattered, 1 formed), out = dissolve 0..1 */
  const cloud = (g, pts, v, a, t, o = {}) => {
    g.save(); g.globalCompositeOperation = "lighter";
    const col = o.color || C.mint, alt = o.alt || C.lav, sz = (o.size || 3.2) * (F.look ? 1.5 : 1);   // a phone needs heavier points (P-43)
    for (const q of pts) {
      const k = E.io3(F.clamp((a - q.d) / 0.45)), out = o.out ? E.in3(F.clamp((o.out - q.d * 0.6) / 0.4)) : 0;
      const j = Math.sin(t * 3 + q.c * 40) * 2.5;
      let p = [F.lerp(q.s[0], q.p[0], k) + j, F.lerp(q.s[1], q.p[1], k), F.lerp(q.s[2], q.p[2], k)];
      if (out > 0) p = [F.lerp(p[0], q.s[0] * 0.6, out), F.lerp(p[1], p[1] - 900, out), F.lerp(p[2], q.s[2], out)];
      const [x, y, s, z] = proj(p, v); if (s <= 0 || y < -50 || y > H + 50) continue;
      const lum = F.clamp((F.look ? 0.5 : 0.25) + 0.75 * (1 - (z + 300) / 700)) * (0.35 + 0.65 * k) * (1 - out);
      g.fillStyle = F.rgba(q.c > 0.86 ? alt : col, lum); const r = sz * s * (k < 1 ? 1.6 - 0.6 * k : 1); g.fillRect(x - r / 2, y - r / 2, r, r);
    }
    g.restore();
  };
  /** text sampled into particles (cached per string) */
  const textPts = (str, size, family = FONT.d, weight = 700) => {
    const key = `tp:${str}:${size}`; if (SHAPES[key]) return SHAPES[key];
    const c = F.canvas(1000, 900), x = c.getContext("2d"), lines = [];
    x.font = F.font(size, family, weight); let cur = "";
    for (const w of str.split(" ")) { const tst = cur ? cur + " " + w : w; if (x.measureText(tst).width > 940 && cur) { lines.push(cur); cur = w; } else cur = tst; }
    lines.push(cur);
    x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle";
    lines.forEach((l, i) => x.fillText(l, 500, 450 + (i - (lines.length - 1) / 2) * size * 1.15));
    const d = x.getImageData(0, 0, 1000, 900).data, P = [], R = F.rng(F.hash(key));
    for (let yy = 0; yy < 900; yy += 5) for (let xx = 0; xx < 1000; xx += 5) if (d[(yy * 1000 + xx) * 4 + 3] > 128)
      P.push({ p: [xx - 500, yy - 450, 0], s: [(R() - 0.5) * 2400, (R() - 0.5) * 2000, (R() - 0.2) * 2000], d: R() * 0.5, c: R() });
    SHAPES[key] = P; SHAPES[key].lines = lines.length; return P;
  };
  const label = (g, txt, x, y, p, col = C.mint, align = "left") => {
    if (p <= 0) return; g.save(); g.globalAlpha = p;
    F.text(g, F.typed(txt.toUpperCase(), p), x, y, { family: FONT.n, size: 30, weight: 700, color: col, align, ls: 3 });
    g.restore();
  };
  const holoNum = (g, txt, x, y, size, col, alpha = 1) => {
    g.save(); g.globalCompositeOperation = "lighter";
    F.text(g, txt, x + 4, y, { family: FONT.n, size, weight: 700, color: F.rgba(C.mag, 0.5 * alpha), align: "center" });
    F.text(g, txt, x, y, { family: FONT.n, size, weight: 700, color: F.rgba(col, alpha), align: "center", shadow: col, blur: 30 });
    g.restore();
  };
  const view = (t, s, e, o = {}) => ({ yaw: F.look ? 0.6 * Math.sin(t * 0.8 + s.i * 1.7) : (o.yaw || 0.5) + t * 0.35,   // it swings, so a flat screen is never seen edge-on
    pitch: F.lerp(o.p0 == null ? 0.55 : o.p0, o.p1 == null ? 0.3 : o.p1, E.io2(e.p)),
    z: F.lerp(o.z0 || 0.9, o.z1 || 1.12, E.io2(e.p)), cy: o.cy || CY, dz: 0 });
  const outOf = (t, s) => F.look ? F.seg(t, s.t1 - 0.12, s.t1 + 0.5) : F.seg(t, s.t1 - 0.45, s.t1 + 0.2);

  const shots = {};
  /** [device: Fusion | More out than in, not yet ; obj=chamber|torus|chip|qubit|lock|battery] */
  shots.device = (g, s, t, e) => {
    const [sp0] = F.spoken(s), obj = shapeOf(F.kv(s, "obj", ""), F.arg(s, 0, "")), first = s.i === 0;
    lab(g, t, { beam: F.tw(t, s.t0, s.t0 + 0.6, E.out2) });
    const a = F.tw(t, s.t0 - (F.look ? 0.5 : 0.2), s.t0 + (F.look ? 0.8 : first ? 1.2 : 1.6), E.lin), v = view(t, s, e, { z0: first ? 1.35 : F.look ? 1.05 : 0.85, z1: first ? 1.0 : 1.2 });
    cloud(g, shape(obj), v, a, t, { out: outOf(t, s) });
    if (obj === "chamber") beams(g, v, F.seg(t, sp0 + 0.4, sp0 + 1.4), t);
    if (first) F.rise(g, F.arg(s, 0, ""), W / 2, 300, F.seg(t, s.t0 + 0.15, s.t0 + 0.8), { family: FONT.d, size: 104, weight: 700, color: C.lav, align: "center" });
    const lp = F.arg(s, 1, "") ? F.seg(t, sp0 + 0.8, sp0 + 1.8) : 0;   // a leader line only when it leads to a label
    F.stroke(g, [[W / 2 + 200, CY - 180], [W / 2 + 300, CY - 300], [W - 90, CY - 300]], F.rgba(C.mint, 0.8), 2, lp);
    label(g, F.arg(s, 1, ""), W - 90, CY - 320, F.seg(t, sp0 + 1.2, sp0 + 2.4), C.mint, "right");
  };
  /** converging laser beams on a chamber hologram */
  const beams = (g, v, p, t) => {
    if (p <= 0) return; g.save(); g.globalCompositeOperation = "lighter";
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * TAU, la = i % 2 ? 0.45 : -0.45, far = [900 * Math.cos(la) * Math.cos(a), 900 * Math.sin(la), 900 * Math.cos(la) * Math.sin(a)];
      const [x0, y0] = proj(far, v), [x1, y1] = proj([0, 0, 0], v), k = E.out3(F.clamp(p * 1.4 - i * 0.04));
      g.strokeStyle = F.rgba(C.mag, 0.55); g.lineWidth = 5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(F.lerp(x0, x1, k), F.lerp(y0, y1, k)); g.stroke();
    }
    const [cx, cy] = proj([0, 0, 0], v), r = 30 + 30 * Math.sin(t * 9) * 0.3, gl = g.createRadialGradient(cx, cy, 0, cx, cy, 160 * p);
    gl.addColorStop(0, "rgba(255,255,255,0.95)"); gl.addColorStop(0.3, F.rgba(C.mag, 0.6)); gl.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gl; F.circle(g, cx, cy, 160 * p + r, null); g.fillRect(cx - 200, cy - 200, 400, 400);
    g.restore();
  };
  /** [quote: Ignition is close now | Scientific American, 2010] — the words assemble from light, then glitch */
  shots.quote = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s); lab(g, t, { beam: 0.8 });
    const pts = textPts(`“${F.arg(s, 0, "")}”`, 96), a = F.tw(t, s.t0 - 0.1, sp0 + 1.0, E.lin);
    const v = { yaw: F.lerp(-0.35, 0.3, E.io2(e.p)), pitch: F.lerp(0.25, 0.05, e.p), z: F.lerp(0.9, 1.0, e.p), cy: CY - 40 };
    cloud(g, pts, v, a, t, { size: 4.2, color: C.lav, alt: C.mint, out: outOf(t, s) });
    const sa = F.seg(t, sp0 + 1.2, sp0 + 2);
    label(g, "— " + F.arg(s, 1, ""), W / 2, CY + 280, sa, C.mint, "center");
    // a doubt glitch on the claim near the end
    const gl = F.seg(t, sp1 - 1.0, sp1 - 0.2);
    if (gl > 0 && gl < 1) { g.save(); g.globalCompositeOperation = "lighter"; F.each(8, Math.floor(t * 14), (i, r1, r2) => { g.fillStyle = F.rgba(C.mag, 0.25); g.fillRect(0, CY - 260 + r1 * 500, W, 6 + r2 * 20); }); g.restore(); }
  };
  /** [date: 2022 | what happened ; from=2010] — a tunnel of rings, one per year, rushes past and locks */
  shots.date = (g, s, t, e) => {
    const [sp0] = F.spoken(s), y1 = F.int(F.arg(s, 0, "2020"), 2020), y0 = F.int(F.kv(s, "from", ""), y1 - 10);
    g.fillStyle = C.night; g.fillRect(0, 0, W, H);
    const run = F.tw(t, s.t0, sp0 + 1.6, E.io3), yr = Math.round(F.lerp(y0, y1, run)), n = y1 - y0;
    g.save(); g.globalCompositeOperation = "lighter";
    const travel = run * n;
    for (let k = 0; k <= n + 6; k++) {
      const d = k - travel; if (d < -0.42) continue;
      const z = d >= 0 ? 1 + d : Math.max(0.06, 1 + d * 2.2), s2 = 1 / z, r = 330 * s2, al = F.clamp(1 - d / 7) * F.clamp((d + 0.42) / 0.3);
      const yrK = y0 + k, here = yrK === y1;
      g.strokeStyle = F.rgba(here ? C.mint : C.uv, al * (here ? 1 : 0.7)); g.lineWidth = Math.max(1, 10 * s2);
      g.beginPath(); g.arc(W / 2, CY, r, 0, TAU); g.stroke();
      if (yrK <= y1 && r < 1400 && r > 60) F.text(g, String(yrK), W / 2 + r * 0.72, CY - r * 0.72, { family: FONT.n, size: Math.min(90, 34 * s2), weight: 700, color: F.rgba(C.lav, al * 0.8), align: "center" });
    }
    // speed streaks
    F.each(90, 5, (i, a, b, c) => { const ang = a * TAU, d0 = ((b + t * (0.6 + 2.4 * (1 - run))) % 1), r0 = 80 + d0 * d0 * 1300, len = 30 + 200 * (1 - run);
      g.strokeStyle = F.rgba(c > 0.5 ? C.mint : C.lav, 0.35 * d0); g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2 + Math.cos(ang) * r0, CY + Math.sin(ang) * r0);
      g.lineTo(W / 2 + Math.cos(ang) * (r0 + len), CY + Math.sin(ang) * (r0 + len)); g.stroke(); });
    g.restore();
    const lock = F.seg(t, sp0 + 1.6, sp0 + 1.9);
    holoNum(g, String(yr), W / 2, CY + 60, 210 * (1 + 0.12 * (1 - E.out3(lock))), lock > 0 ? C.mint : C.lav);
    if (lock > 0) { g.save(); g.globalCompositeOperation = "lighter"; g.strokeStyle = F.rgba(C.mint, 1 - lock); g.lineWidth = 8; F.circle(g, W / 2, CY, 330 + lock * 300, null, F.rgba(C.mint, 1 - lock), 8); g.restore(); }
    label(g, F.arg(s, 1, ""), W / 2, CY + (F.look ? 420 : 230), F.seg(t, sp0 + (F.look ? 1.2 : 1.9), sp0 + (F.look ? 2 : 3.0)), C.lav, "center");
  };
  /** [energy: Laser light in | 2.05 | Fusion out | 3.15 ; unit=MJ ; year=2024] — light streams in and out of the core */
  shots.energy = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), a = F.pnum(F.arg(s, 1, "1"), 1), b = F.pnum(F.arg(s, 3, "1"), 1), unit = F.kv(s, "unit", "");
    lab(g, t, { beam: 0.6, tilt: Math.sin(t * 0.3) * 0.2 });
    const v = { yaw: 0.6 + t * 0.5, pitch: 0.4, z: F.lerp(0.42, 0.5, e.p), cy: CY + 40 };
    cloud(g, shape(shapeOf(F.kv(s, "obj", ""), "chamber")), v, 1, t, { size: 4, out: outOf(t, s) });
    const tb = F.cueText(s, F.arg(s, 2, ""), F.lerp(sp0, sp1, 0.5));
    const pin = F.tw(t, sp0, Math.min(tb, sp0 + 2.5), E.lin), pout = F.tw(t, tb, sp1, E.lin);
    const mx = Math.max(a.v, b.v) || 1, na = Math.round(260 * a.v / mx), nb = Math.round(260 * b.v / mx);
    g.save(); g.globalCompositeOperation = "lighter";
    // inflow from the left, outflow up and right; particle count follows the numbers
    const flow = (n, seed, p, x0, y0, x1, y1, col, bend) => {
      F.each(n, seed, (i, r1, r2, r3) => {
        const ph = (r1 + t * (0.45 + r2 * 0.25)) % 1; if (p <= 0) return;
        const vis = F.clamp(p * 3 - r3 * 2); if (vis <= 0) return;
        const xx = F.lerp(x0, x1, ph) + (r2 - 0.5) * 50, yy = F.lerp(y0, y1, ph) + Math.sin(ph * Math.PI) * bend + (r3 - 0.5) * 50;
        g.fillStyle = F.rgba(col, 0.75 * vis); g.fillRect(xx - 3, yy - 3, 6, 6);
        g.fillStyle = F.rgba(col, 0.15 * vis); g.fillRect(xx - 9, yy - 9, 18, 18);
      });
    };
    flow(na, 11, pin, -60, CY - 420, W / 2 - 40, CY + 40, C.mag, 120);
    flow(nb, 12, pout, W / 2 + 40, CY + 40, W + 60, CY - 520, C.mint, -160);
    g.restore();
    const ya = F.kv(s, "year", "");
    if (ya) label(g, ya, W / 2, 300, F.seg(t, s.t0, s.t0 + 0.8), C.lav, "center");
    const ca = F.lerp(0, a.v, F.tw(t, sp0, Math.min(tb, sp0 + 1.8), E.out3)), cb = F.lerp(0, b.v, F.tw(t, tb, tb + 1.4, E.out3));
    if (pin > 0) { holoNum(g, `${a.head}${ca.toFixed(a.dec)}`, 270, 560, 100, C.mag); label(g, F.arg(s, 0, ""), 270, 620, F.seg(t, sp0, sp0 + 1), C.mag, "center"); label(g, unit, 270, 660, F.seg(t, sp0, sp0 + 1), C.mag, "center"); }
    if (pout > 0) { holoNum(g, `${b.head}${cb.toFixed(b.dec)}`, 810, 560, 100, C.mint); label(g, F.arg(s, 2, ""), 810, 620, F.seg(t, tb, tb + 1), C.mint, "center"); label(g, unit, 810, 660, F.seg(t, tb, tb + 1), C.mint, "center"); }
    const gp = F.seg(t, tb + 1.4, tb + 1.9);
    const gain = F.kv(s, "gain", "");   // only a figure the script states (no arithmetic on screen)
    if (gp > 0 && gain) holoNum(g, gain, W / 2, CY + 340, 120 * (0.8 + 0.2 * E.back(gp)), C.lav, gp);
  };
  /** [bars: 400 | Powering the lasers | 3.15 | Fusion out ; unit=MJ] — two columns of light at true ratio */
  shots.bars = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), a = F.pnum(F.arg(s, 0, "1"), 1), b = F.pnum(F.arg(s, 2, "1"), 1), unit = F.kv(s, "unit", "");
    const grow = F.tw(t, sp0 + 0.2, F.lerp(sp0, sp1, 0.6), E.io3), look = F.tw(t, sp0 + 0.3, F.lerp(sp0, sp1, 0.55), E.io2);
    const hz = 1010 + look * 200; lab(g, t, { hz, pad: false });
    const base = F.look ? 1120 + look * 40 : 1290 + look * 40, top = F.look ? 385 : 330, mxb = Math.max(Math.abs(a.v), Math.abs(b.v)) || 1, hA = Math.max(4, (base - top) * grow * Math.abs(a.v) / mxb), hB = Math.max(4, (base - top) * grow * Math.abs(b.v) / mxb);
    g.save(); g.globalCompositeOperation = "lighter";
    const col = (x, w, h, c) => {
      const gr = g.createLinearGradient(0, base, 0, base - h); gr.addColorStop(0, F.rgba(c, 0.55)); gr.addColorStop(1, F.rgba(c, 0.12));
      g.fillStyle = gr; g.fillRect(x - w / 2, base - h, w, h);
      g.strokeStyle = F.rgba(c, 0.9); g.lineWidth = 3; g.strokeRect(x - w / 2, base - h, w, h);
      for (let y = base; y > base - h; y -= 46) { g.fillStyle = F.rgba(c, 0.25); g.fillRect(x - w / 2, y, w, 2); }
      F.each(30, x, (i, r1, r2) => { const yy = base - ((r1 + t * 0.4 * (0.5 + r2)) % 1) * h; g.fillStyle = F.rgba(C.lav, 0.6); g.fillRect(x - w / 2 + r2 * w, yy, 4, 4); });
    };
    col(330, 260, hA, C.mag); col(780, 260, hB, C.mint);
    g.restore();
    const ca = a.v * F.tw(t, sp0 + 0.2, sp0 + 1.8, E.out3);
    holoNum(g, `${F.num(ca, a.dec)}${a.tail}`, 330, Math.max(F.look ? 322 : 300, base - hA - 40), 92, C.mag);
    const lab2 = (txt, x, p, c) => { if (p <= 0) return; g.save(); g.globalAlpha = p; const o = { family: FONT.n, size: F.look ? 44 : 26, weight: 700, ls: 2 };
      const z = F.fit(g, txt.toUpperCase(), 420, o); F.text(g, txt.toUpperCase(), x, base + 56, { ...o, size: z, color: c, align: "center" });
      F.text(g, unit.toUpperCase(), x, base + (F.look ? 104 : 96), { ...o, size: F.look ? 34 : 24, color: F.rgba(c, 0.7), align: "center" }); g.restore(); };
    lab2(F.arg(s, 1, ""), 330, F.seg(t, sp0, sp0 + 1), C.mag);
    const bp = F.seg(t, sp0 + 1.2, sp0 + 1.8);
    holoNum(g, `${F.num(b.v, b.dec)}${b.tail}`, 780, base - hB - 40, 92, C.mint, bp);
    lab2(F.arg(s, 3, ""), 780, bp, C.mint);
    // ratio readout
    const rp = F.seg(t, F.lerp(sp0, sp1, 0.62), F.lerp(sp0, sp1, 0.75)), r = b.v / a.v;
    const rt = F.kv(s, "ratio", "");   // stated by the script, never computed
    if (rp > 0 && rt) { const txt = rt; holoNum(g, txt, W / 2, Math.min(base - hB - 170, 760), F.fit(g, rt, 900, { family: FONT.n, size: 110, weight: 700 }) * (0.85 + 0.15 * E.back(rp)), C.lav, rp); }
  };
  /** [meter: Lab ; stages=Idea,Lab,Pilot,Grid,Home] — the channel's Readiness Meter */
  shots.meter = (g, s, t, e) => {
    const [sp0] = F.spoken(s), stages = F.kv(s, "stages", "Idea,Lab,Pilot,Scale,Everyday").split(",").map((x) => x.trim());
    const at = Math.max(0, stages.findIndex((x) => x.toLowerCase() === F.arg(s, 0, "").toLowerCase()));
    lab(g, t, { beam: 1 });
    const v = { yaw: 0, pitch: F.lerp(0.95, 0.45, E.io3(F.tw(t, s.t0, sp0 + 1.2))), z: F.lerp(0.8, 1.05, E.io2(e.p)), cy: CY + 80 };
    const n = stages.length, R = 380, a0 = Math.PI * 1.05, a1 = Math.PI * 1.95;
    const ang = (k) => F.lerp(a0, a1, (k + 0.5) / n);
    const build = F.tw(t, s.t0, s.t0 + 1.0, E.out3);
    g.save(); g.globalCompositeOperation = "lighter";
    for (let k = 0; k < n; k++) {
      const lit = k <= at, A = F.lerp(a0, a1, k / n) + 0.03, B = F.lerp(a0, a1, (k + 1) / n) - 0.03, q = F.clamp(build * n - k);
      if (q <= 0) continue;
      const pts = []; for (let m = 0; m <= 20; m++) { const aa = F.lerp(A, F.lerp(A, B, q), m / 20); pts.push(proj([R * Math.cos(aa), 0, -R * Math.sin(aa) - 120], v)); }
      g.strokeStyle = F.rgba(lit ? (k === at ? C.mint : C.uv) : C.lav, lit ? 0.9 : 0.25); g.lineWidth = 34 * pts[0][2]; g.lineCap = "butt";
      g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
      const [lx, ly] = proj([(R + 110) * Math.cos(ang(k)), 0, -(R + 110) * Math.sin(ang(k)) - 120], v);
      F.text(g, stages[k].toUpperCase(), lx, ly + (F.look && (k === 0 || k === n - 1) ? 58 : 10), { family: FONT.n, size: 30, weight: 700, color: F.rgba(k === at ? C.mint : C.lav, (k === at ? 1 : 0.55) * q), align: "center" });
    }
    // needle sweeps past the target, settles back
    const sw = F.tw(t, sp0 + 0.6, sp0 + 2.2, E.spring), na = F.lerp(a0, ang(at), sw);
    const [cx, cy] = proj([0, 0, -120], v), [nx, ny] = proj([R * 0.92 * Math.cos(na), 0, -R * 0.92 * Math.sin(na) - 120], v);
    g.strokeStyle = F.rgba(C.mag, 0.95); g.lineWidth = 8; g.beginPath(); g.moveTo(cx, cy); g.lineTo(nx, ny); g.stroke();
    F.circle(g, cx, cy, 18, F.rgba(C.mag, 0.9));
    g.restore();
    label(g, "readiness meter", W / 2, 330, F.seg(t, s.t0 + 0.3, s.t0 + 1.2), C.lav, "center");
    const lk = F.seg(t, sp0 + 2.0, sp0 + 2.4);
    if (lk > 0) holoNum(g, stages[at].toUpperCase(), W / 2, CY + 330, 150 * (0.85 + 0.15 * E.back(lk)), C.mint, lk);
  };
  shots.reveal = shots.meter; shots.title = shots.device;

  // ---------------------------------------------------------------- scanline glitch cut
  const transition = (g, A, B, p, info) => {
    const sl = 24, seed = Math.floor(info.t * 30);
    g.drawImage(p < 0.5 ? A : B, 0, 0);
    const R = F.rng(seed), k = Math.sin(p * Math.PI);
    for (let y = 0; y < H; y += sl) {
      const r = R(); if (r > 0.35 + 0.5 * k) continue;
      const src = R() < p ? B : A, dx = (R() - 0.5) * 260 * k;
      g.drawImage(src, 0, y, W, sl, dx, y, W, sl);
    }
    g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.35 * k;
    g.drawImage(B, 12 * k, 0); g.fillStyle = F.rgba(C.mint, 0.12 * k); g.fillRect(0, 0, W, H); g.restore();
  };
  const overlay = (g, t) => {
    g.save(); g.globalAlpha = 0.06; g.fillStyle = "#000"; for (let y = (t * 60) % 4; y < H; y += 4) g.fillRect(0, y, W, 2); g.restore();
    F.vignette(g, 0.55, C.night, 0.5);
    F.captions(g, t, { family: FONT.d, size: 54, weight: 700, color: C.lav, hi: C.mint, y: 1500, maxWords: 4, maxChars: 24, enter: "rise", shadow: "rgba(0,0,0,0.95)", blur: 18 });
    F.grain(g, t, 0.04, 21);
  };
  const API = { C, FONT, TAU };
  const adopt = (n, fn) => { KNOWN_SHAPES.add(n); PTS[n] = fn; };
  F.kits["ch04-futuretech"] = { dull: ["date", "quote", "bars"], theme: { bg: C.night, ink: C.lav, hot: C.uv, hotText: C.mint, family: FONT.d, weight: 700, text: FONT.d, textWeight: 700 },
    shots, transition, overlay, adopt, api: API, fallback: "device", xfade: 0.4, ground: C.night };
})();
