/* ch02-engineering — "Live Cutaway" (docs/production/art-direction/ch02-engineering.md)
 * One mechanism per film, drawn as a true axonometric model on drafting paper. The camera
 * orbits and pushes across that same model from shot to shot; colour means function (amber =
 * load, teal = motion, blue = safety/control, red = failure); a section plane cuts it open and
 * every cut between shots is that plane sweeping the frame.
 */
(function () {
  const F = window.F, E = F.ease, W = F.W, H = F.H, TAU = F.TAU;
  const C = {
    paper: "#EFEBE2", paper2: "#E4DED2", grid: "rgba(40,48,60,0.07)", ink: "#26292E", ink2: "#5B616B", faint: "#9AA0A8",
    face: "#F7F4EC", side: "#DCD8CF", top: "#EEEBE4",
    load: "#E8A33A", motion: "#1E9E95", safe: "#3C63DB", fail: "#E2483F",
  };
  const FONT = { d: "IBM Plex Sans Condensed", m: "IBM Plex Mono" };
  const OY = 760; // where the camera puts its target

  // ---------------------------------------------------------------- axonometric model
  let VIEW = { yaw: -0.55, pitch: 0.42 };
  const P = (x, y, z) => {
    const cy = Math.cos(VIEW.yaw), sy = Math.sin(VIEW.yaw), cp = Math.cos(VIEW.pitch), sp = Math.sin(VIEW.pitch);
    const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
    return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
  };
  const N = (nx, ny, nz) => { const p = P(nx, ny, nz), o = P(0, 0, 0); return [p[0] - o[0], p[1] - o[1], p[2] - o[2]]; };
  const LIGHT = [-0.45, -0.75, -0.5];
  /** extruded prism: poly = [[x,y],...] in the x-y plane, from z0 to z1. st: {fill, stroke, xray, hl, lw, alpha} */
  const prism = (g, poly, z0, z1, st = {}) => {
    const n = poly.length, ink = st.stroke || C.ink, lw = st.lw || 2.4;
    const faces = [];
    const cap = (z, nz) => ({ pts: poly.map(([x, y]) => P(x, y, z)), n: N(0, 0, nz) });
    faces.push(cap(z0, -1), cap(z1, 1));
    for (let k = 0; k < n; k++) {
      const a = poly[k], b = poly[(k + 1) % n], ex = b[0] - a[0], ey = b[1] - a[1];
      let nx = ey, ny = -ex; const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
      // orientation: make normals point outward for counter-clockwise or clockwise polys
      faces.push({ pts: [P(a[0], a[1], z0), P(b[0], b[1], z0), P(b[0], b[1], z1), P(a[0], a[1], z1)], n: N(nx, ny, 0), side: true });
    }
    const area = poly.reduce((s, p, k) => { const q = poly[(k + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
    if (area < 0) faces.forEach((f) => { if (f.side) f.n = f.n.map((v) => -v); });
    for (const f of faces) {
      if (f.n[2] >= 0 && !st.xray) continue;
      const lit = F.clamp(-(f.n[0] * LIGHT[0] + f.n[1] * LIGHT[1] + f.n[2] * LIGHT[2]) * 0.6 + 0.45);
      g.beginPath(); f.pts.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath();
      if (st.xray) {
        if (f.n[2] < 0) { g.fillStyle = F.rgba(st.fill || C.face, 0.08); g.fill(); }
        g.setLineDash(f.n[2] >= 0 ? [6, 8] : []); g.strokeStyle = F.rgba(ink, f.n[2] >= 0 ? 0.25 : 0.55); g.lineWidth = lw * 0.7; g.stroke(); g.setLineDash([]);
        continue;
      }
      const base = st.fill || C.face;
      g.fillStyle = st.flat ? base : F.mix(F.shade(base, -0.28), F.shade(base, 0.08), lit); g.globalAlpha = st.alpha == null ? 1 : st.alpha; g.fill(); g.globalAlpha = 1;
      g.strokeStyle = ink; g.lineWidth = lw; g.lineJoin = "round"; g.stroke();
    }
  };
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const box = (g, x0, y0, z0, x1, y1, z1, st) => prism(g, rect(x0, y0, x1, y1), z0, z1, st);
  const disc = (cx, cy, r, n = 28) => Array.from({ length: n }, (_, k) => [cx + Math.cos((k / n) * TAU) * r, cy + Math.sin((k / n) * TAU) * r]);
  const gearPoly = (cx, cy, r, teeth, rot) => {
    const out = []; for (let k = 0; k < teeth * 4; k++) { const a = rot + (k / (teeth * 4)) * TAU, rr = k % 4 < 2 ? r : r * 0.86; out.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } return out;
  };
  const line3 = (g, a, b, col, lw, dash) => { const p = P(...a), q = P(...b); g.save(); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = "round"; if (dash) g.setLineDash(dash); g.stroke(); g.restore(); };

  // ---------------------------------------------------------------- the elevator (one model, many states)
  /** st: {carY, cut (0..1 cables gone), clamp (0..1), gov (governor angle), speed (0..1 overspeed), xray (part names), hl (part name), cables (count)} */
  const elevator = {
    parts: { car: [0, -150, 0, 1.55], shoes: [140, 20, 0, 2.8], rails: [150, -200, 0, 1.6], cables: [0, -700, 0, 1.3], governor: [230, -1640, 0, 2.4],
      machine: [0, -1700, 0, 1.8], whole: [0, -650, 0, 0.6], platform: [0, -150, 0, 1.2] },
    draw(g, t, st) {
      const cy = st.carY == null ? 0 : st.carY, hl = st.hl || "", X = st.xray || "";
      const col = (part, def) => (hl === part ? (part === "shoes" ? C.safe : C.load) : def);
      // the building around the shaft: back wall courses, floor slabs and landing doors every storey
      for (let y = -1900; y <= 560; y += 60) line3(g, [-250, y, -150], [250, y, -150], "rgba(40,48,60,0.10)", 1.5);
      for (let y = -1500; y <= 600; y += 420) {
        box(g, -420, y, -150, -250, y + 26, 220, { fill: "#E3DED3", lw: 1.6 }); box(g, 250, y, -150, 420, y + 26, 220, { fill: "#E3DED3", lw: 1.6 });
        box(g, -250, y, -150, 250, y + 8, -132, { fill: "#D8D2C6", lw: 1.2 });
        line3(g, [-250, y, 150], [-250, y - 260, 150], C.ink2, 2); line3(g, [250, y, 150], [250, y - 260, 150], C.ink2, 2);
        line3(g, [-250, y - 260, 150], [250, y - 260, 150], C.ink2, 2);
        F.text(g, `L${Math.round((600 - y) / 420)}`, ...P(330, y - 30, 220).slice(0, 2), { family: FONT.m, size: 22, weight: 500, color: C.ink2 });
      }
      for (const sx of [-1, 1]) box(g, sx * 150 - 9, -1900, -14, sx * 150 + 9, 520, 14, { fill: col("rails", "#C9CED6") });
      // machine room: drum + motor at the top
      prism(g, disc(0, -1720, 110), -60, 60, { fill: col("machine", "#D3D7DE") });
      prism(g, disc(0, -1720, 30), -70, 70, { fill: "#9EA6B2" });
      box(g, -280, -1800, -70, -140, -1660, 70, { fill: "#C4CAD3" });
      // governor wheel, spinning with the car
      const gr = st.gov || 0, govCol = st.speed > 0.6 ? C.fail : col("governor", C.motion);
      prism(g, gearPoly(230, -1640, 48, 10, gr), -14, 14, { fill: govCol });
      line3(g, [278, -1640, 0], [278, cy - 160, 0], C.ink2, 2.5); line3(g, [182, -1640, 0], [182, cy - 160, 0], C.ink2, 2.5);
      line3(g, [182, cy - 160, 0], [126, cy - 200, 0], C.ink2, 3);
      // cables (they part from the top down when cut)
      const n = st.cables || 4, cut = st.cut || 0;
      for (let k = 0; k < n; k++) {
        const x = (k - (n - 1) / 2) * 22, top = -1610, bot = cy - 300;
        const c = hl === "cables" ? C.load : C.ink;
        if (cut <= 0) line3(g, [x, top, 0], [x, bot, 0], c, 4);
        else { const gap = F.lerp(top, bot, 0.5); line3(g, [x, top, 0], [x, gap - 40 - cut * 260, 0], c, 4); line3(g, [x, gap + 40 + cut * 120, 0], [x, bot, 0], c, 4); }
      }
      // the car
      const carSt = X.includes("car") ? { xray: true } : { fill: col("car", C.face) };
      box(g, -120, cy - 300, -110, 120, cy, 110, carSt);
      if (!X.includes("car")) { box(g, -40, cy - 270, 110, 40, cy - 30, 112, { fill: "#E9E6DF", lw: 1.6 }); }
      box(g, -126, cy - 312, -116, 126, cy - 300, 116, { fill: "#CFCBC2" });
      // safety gear: wedge shoes either side of each rail, under the car
      const cl = st.clamp || 0;
      for (const sx of [-1, 1]) {
        const shoeCol = hl === "shoes" || cl > 0 ? C.safe : "#AEB6C4";
        box(g, sx * (150 - 26 + cl * 7) - 7, cy - 6, -22, sx * (150 - 26 + cl * 7) + 7, cy + 44, 22, { fill: shoeCol });
        box(g, sx * (150 + 26 - cl * 7) - 7, cy - 6, -22, sx * (150 + 26 - cl * 7) + 7, cy + 44, 22, { fill: shoeCol });
        box(g, sx * 150 - 40, cy + 44, -26, sx * 150 + 40, cy + 54, 26, { fill: "#C7CCD4" });
        if (st.sparks > 0) F.each(14, 31 + (sx > 0 ? 1 : 0), (i, a, b, c2) => {
          const ph = ((t * 3 + a) % 1), p0 = P(sx * 150, cy + 50, 0), dx = (b - 0.5) * 160 * ph, dy = 40 + ph * 150 * (0.5 + c2);
          g.globalAlpha = st.sparks * (1 - ph); F.circle(g, p0[0] + dx, p0[1] + dy, 3.5, i % 3 ? C.load : C.fail); g.globalAlpha = 1;
        });
      }
    },
  };
  const MODELS = { elevator };

  // ---------------------------------------------------------------- paper, tags, dimension lines
  const paper = (g, t, cam) => {
    g.fillStyle = C.paper; g.fillRect(0, 0, W, H);
    const step = 48 * (cam.z || 1), ox = (W / 2 - (cam.x || 0) * (cam.z || 1)) % step, oy = (OY - (cam.y || 0) * (cam.z || 1)) % step;
    g.save(); g.strokeStyle = C.grid; g.lineWidth = 1;
    for (let x = ox; x < W; x += step) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = oy; y < H; y += step) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.restore();
  };
  const tag = (g, s, x, y, a = 1, col = C.ink2, align = "left") => F.text(g, String(s).toUpperCase(), x, y, { family: FONT.m, size: 24, weight: 500, color: col, ls: 2, alpha: a, align });
  /** numbered callout: a leader from the part (x, y) to a label set against the left or right margin */
  const callout = (g, n, txt, x, y, side, ty, p, col = C.ink) => {
    if (p <= 0) return;
    const o = { family: FONT.d, size: 44, weight: 700 }, size = F.fit(g, txt, 560, { ...o, lo: 30 }), w = F.measure(g, txt, { ...o, size });
    const left = side === "L", badge = n ? 60 : 0, x0 = left ? 80 : W - 150, end = left ? x0 + badge + w + 22 : x0 - badge - w - 22;
    F.stroke(g, [[x, y], [end + (left ? 30 : -30), ty], [end, ty]], col, 2.5, F.tw(p, 0, 0.6, E.out3));
    F.circle(g, x, y, 7 * E.back(F.seg(p, 0, 0.3)), col);
    const a = F.seg(p, 0.35, 0.8), bx = left ? x0 + 24 : x0 - 24;
    if (n) { F.circle(g, bx, ty, 24 * E.back(a), col); F.text(g, String(n), bx, ty + 9, { family: FONT.m, size: 26, weight: 600, color: C.paper, align: "center", alpha: a }); }
    F.rise(g, txt, left ? x0 + badge : x0 - badge, ty + 14, a, { ...o, size, color: C.ink, align: left ? "left" : "right" });
  };
  const dim = (g, x1, y1, x2, y2, txt, p) => {
    if (p <= 0) return;
    const q = [F.lerp(x1, x2, E.out3(p)), F.lerp(y1, y2, E.out3(p))];
    F.stroke(g, [[x1, y1], q], C.ink2, 2);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    for (const [px, py, s] of [[x1, y1, 1], [q[0], q[1], -1]]) {
      g.save(); g.translate(px, py); g.rotate(ang); g.beginPath(); g.moveTo(0, 0); g.lineTo(s * 16, -6); g.lineTo(s * 16, 6); g.closePath(); g.fillStyle = C.ink2; g.fill(); g.restore();
    }
    if (p > 0.6) F.text(g, txt, (x1 + x2) / 2, (y1 + y2) / 2 - 14, { family: FONT.m, size: 30, weight: 600, color: C.ink, align: "center", alpha: F.seg(p, 0.6, 1) });
  };
  const fig = (g, s, t) => {
    const a = F.seg(t, s.t0 + 0.1, s.t0 + 0.5);
    tag(g, `FIG. ${s.i + 1}`, 70, 250, a, C.ink);
    F.stroke(g, [[70, 266], [70 + 160 * a, 266]], C.ink, 2);
  };

  // ---------------------------------------------------------------- camera over the model
  let MODEL = elevator;
  const prepare = (D) => { const k = D.shots.map((s) => s.kv.obj).find(Boolean); MODEL = MODELS[k] || elevator; };
  const frame = (part, zMul = 1) => { const a = MODEL.parts[part] || MODEL.parts.car, p = P(a[0], a[1], a[2]); return { x: p[0], y: p[1], z: a[3] * zMul, oy: OY }; };
  const between = (a, b, p) => ({ x: F.lerp(a.x, b.x, p), y: F.lerp(a.y, b.y, p), z: Math.exp(F.lerp(Math.log(a.z), Math.log(b.z), p)), oy: OY });
  const partOf = (name) => { const n = String(name).toLowerCase(); for (const k of Object.keys(MODEL.parts)) if (n.includes(k.replace(/s$/, ""))) return k;
    if (/brake|safety|gear|wedge/.test(n)) return "shoes"; if (/rope|cable/.test(n)) return "cables"; if (/motor|drum|sheave/.test(n)) return "machine"; return "car"; };
  const scene = (g, t, cam, st, yaw) => {
    VIEW.yaw = yaw == null ? -0.55 + Math.sin(t * 0.12) * 0.08 : yaw;
    paper(g, t, cam);
    F.cam(g, cam, 1, () => MODEL.draw(g, t, st));
  };
  const S = (cam, x, y, z) => { const p = P(x, y, z); return F.toScreen(cam, 1, p[0], p[1]); };

  // ---------------------------------------------------------------- shots
  const shots = {};

  /** [view: Part | label ; state=idle|engaged] — the camera frames one part of the model */
  shots.view = (g, s, t, e) => {
    const part = partOf(F.arg(s, 0, "car")), [sp0] = F.spoken(s);
    const cam = between(frame("whole"), frame(part), F.tw(t, s.t0, s.t0 + 1.6, E.io3)); cam.z *= 1 + 0.06 * e.p;
    const st = { carY: Math.sin((t - s.t0) * 0.5) * 60, gov: t * 1.2, hl: part, clamp: s.kv.state === "engaged" ? 1 : 0 };
    scene(g, t, cam, st);
    const a = MODEL.parts[part], [x, y] = S(cam, a[0], a[1] + (part === "car" ? -150 : 0), a[2]);
    const lt = F.cueText(s, F.arg(s, 1, part), sp0 + 0.5);
    callout(g, "", F.arg(s, 1, ""), x, y, x > W / 2 ? "L" : "R", OY + 520, F.seg(t, lt, lt + 0.8));
    fig(g, s, t);
  };

  /** [cut: Part | label ; state=snap] — the section plane sweeps; the part shows through; the hook can snap the cables */
  shots.cut = (g, s, t, e) => {
    const part = partOf(F.arg(s, 0, "shoes")), [sp0, sp1] = F.spoken(s);
    const snap = s.kv.state === "snap", ts = s.t0 + 0.5;
    const fall = snap ? F.tw(t, ts, ts + 0.9, E.in2) : 0, clamp = snap ? F.tw(t, ts + 0.8, ts + 1.1, E.out3) : 1;
    const carY = snap ? fall * 220 - F.tw(t, ts + 1.0, ts + 1.4, E.out3) * 0 : 0;
    const shake = snap ? F.env(t, ts + 0.85, ts + 1.5, 0.05, 0.5) * 10 : 0;
    const cam = between(frame("cables", 1.15), frame(part), F.tw(t, ts + 1.1, ts + 2.6, E.io3));
    cam.x += Math.sin(t * 60) * shake; cam.y += Math.cos(t * 53) * shake;
    const st = { carY, cut: snap ? F.tw(t, ts, ts + 0.4, E.out3) : 0, clamp, sparks: snap ? F.env(t, ts + 0.8, ts + 2.4, 0.1, 0.8) : 0, gov: t * (1 + fall * 6), speed: fall, hl: part, xray: "car" };
    scene(g, t, cam, st);
    if (snap && t > ts && t < ts + 0.4) { const p = F.seg(t, ts, ts + 0.4); g.fillStyle = F.rgba(C.fail, 0.16 * (1 - p)); g.fillRect(0, 0, W, H); }
    const a = MODEL.parts[part], [x, y] = S(cam, a[0], a[1] + carY, a[2]);
    callout(g, "", F.arg(s, 1, ""), x, y, "L", OY + 540, F.seg(t, ts + 1.6, ts + 2.4), C.safe);
    F.rise(g, F.arg(s, 0, ""), 70, 330, F.seg(t, ts + 1.3, ts + 1.9), { family: FONT.d, size: 84, weight: 700, color: C.ink });
    fig(g, s, t);
  };

  /** [load: 4 | each holds the load + 25%] — every cable gets a capacity bar; load shown against it */
  shots.load = (g, s, t, e) => {
    const n = Math.round(F.clamp((F.parseNum(F.arg(s, 0, "4")) || { v: 4 }).v, 1, 8)), [sp0, sp1] = F.spoken(s);
    const cam = between(frame("cables", 0.9), frame("cables", 1.25), F.tw(t, s.t0, s.t1, E.io2));
    scene(g, t, cam, { carY: 0, cables: n, hl: "cables", gov: t });
    const bp = F.tw(t, F.lerp(sp0, sp1, 0.45), F.lerp(sp0, sp1, 0.85), E.out3), top = 380, bh = 600;
    for (let k = 0; k < n; k++) {
      const x = W / 2 - ((n - 1) / 2) * 120 + k * 120, a = F.seg(t, sp0 + 0.3 + k * 0.15, sp0 + 0.8 + k * 0.15);
      if (a <= 0) continue;
      g.save(); g.globalAlpha = a;
      g.fillStyle = "rgba(255,255,255,0.75)"; F.rrect(g, x - 34, top, 68, bh, 8); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 2; g.stroke();
      const cap = bh * 0.9, fill = cap * bp;
      g.fillStyle = C.load; F.rrect(g, x - 26, top + bh - 8 - fill, 52, fill, 5); g.fill();
      const loadY = top + bh - 8 - cap / 1.25; g.restore();
      if (bp > 0.75) { F.stroke(g, [[x - 46, loadY], [x + 46, loadY]], C.fail, 4); }
    }
    if (bp > 0.75) { tag(g, "rated load", W / 2 - ((n - 1) / 2) * 120 - 60, top + bh - 8 - (bh * 0.9) / 1.25 - 18, F.seg(bp, 0.75, 1), C.fail);
      tag(g, "+25%", W / 2 + ((n - 1) / 2) * 120 + 50, top + 40, F.seg(bp, 0.85, 1), C.ink); }
    F.rise(g, F.arg(s, 1, ""), W / 2, 1180, F.seg(t, sp0 + 0.6, sp0 + 1.3), { family: FONT.d, size: 56, weight: 700, color: C.ink, align: "center" });
    F.text(g, `${n} cables`, W / 2, 330, { family: FONT.m, size: 40, weight: 600, color: C.ink, align: "center", alpha: F.seg(t, sp0, sp0 + 0.5) });
    fig(g, s, t);
  };

  /** [steps: Car too fast | Shoes clamp rails | Car stops] — the model plays its own sequence, numbered */
  shots.steps = (g, s, t, e) => {
    const n = s.args.length || 3, cues = s.args.map((a, k) => F.cueText(s, a, F.beats(s, n)[k]));
    const t1 = cues[0], t2 = cues[1] || t1 + 2, t3 = cues[2] || t2 + 2;
    const fallV = F.tw(t, t1 - 0.3, t2, E.in2), stop = F.tw(t, t2, t2 + 1.2, E.out3);
    const carY = (t - s.t0) * 30 + fallV * 260 + stop * 60 - fallV * stop * 0;
    const camA = frame("car", 0.75), camB = frame("shoes", 0.9);
    const cam = between(camA, camB, F.tw(t, t2 - 0.6, t2 + 0.6, E.io3)); cam.y += carY * 0.55;
    scene(g, t, cam, { carY, gov: t * (1 + 8 * fallV * (1 - stop)), speed: fallV * (1 - stop), clamp: stop, sparks: F.env(t, t2, t2 + 1.6, 0.1, 0.6), hl: "shoes" });
    const gv = MODEL.parts.governor, shoes = MODEL.parts.shoes;
    const [gx, gy] = S(cam, gv[0], gv[1], 0), [sx, sy] = S(cam, shoes[0], carY + 20, 0), [cx, cy] = S(cam, 0, carY - 150, 0);
    const pts = [[cx, cy], [sx, sy], [cx, cy + 60]];
    s.args.forEach((a, k) => {
      const ct = [t1, t2, t3][k] || t3, p = F.seg(t, ct, ct + 0.8), [px, py] = pts[k] || pts[2];
      callout(g, k + 1, a, px, py, k % 2 ? "L" : "R", 420 + k * 130, p, k === 0 ? C.fail : k === 1 ? C.safe : C.ink);
    });
    // speed meter
    const v = F.clamp(0.25 + fallV * (1 - stop) * 0.9);
    g.save(); g.translate(W - 170, 1180); g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 70, Math.PI, TAU); g.stroke();
    const na = Math.PI + Math.PI * v; F.stroke(g, [[0, 0], [Math.cos(na) * 60, Math.sin(na) * 60]], v > 0.6 ? C.fail : C.ink, 5); F.circle(g, 0, 0, 8, C.ink);
    g.restore(); tag(g, "speed", W - 170, 1218, 1, C.ink2, "center");
    fig(g, s, t);
  };

  /** [plate: 1854 | Crystal Palace demonstration] — a drafting plate is pen-plotted; the date is stamped */
  shots.plate = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), seed = F.hash(s.args.join());
    g.fillStyle = "#3A3D43"; g.fillRect(0, 0, W, H);
    const rot = F.lerp(-0.05, -0.02, e.p) + (seed % 7) * 0.004, z = F.lerp(0.95, 1.05, E.io2(e.p)), slide = (1 - F.tw(t, s.t0 - 0.2, s.t0 + 0.7, E.out3)) * 300;
    g.save(); g.translate(W / 2, OY + slide); g.rotate(rot); g.scale(z, z);
    g.shadowColor = "rgba(0,0,0,0.45)"; g.shadowBlur = 40; g.shadowOffsetY = 18;
    g.fillStyle = C.paper; g.fillRect(-440, -640, 880, 1180); g.shadowColor = "transparent";
    g.strokeStyle = C.ink; g.lineWidth = 3; g.strokeRect(-410, -610, 820, 1120); g.lineWidth = 1.2; g.strokeRect(-400, -600, 800, 1100);
    // pen-plotted elevation of the model
    const pp = F.tw(t, s.t0 - 0.1, s.t0 + Math.min(2.2, Math.max(0.8, (sp1 - s.t0) * 0.55)), E.out2);
    g.save(); g.beginPath(); g.rect(-400, -600, 800, 980 * pp); g.clip();
    // faint construction grid on the plate
    g.strokeStyle = "rgba(40,50,70,0.10)"; g.lineWidth = 1;
    for (let gx = -400; gx <= 400; gx += 40) { g.beginPath(); g.moveTo(gx, -600); g.lineTo(gx, 380); g.stroke(); }
    for (let gy = -600; gy <= 380; gy += 40) { g.beginPath(); g.moveTo(-400, gy); g.lineTo(400, gy); g.stroke(); }
    const odd = s.i % 2 === 1, plat = s.kv.state === "platform";
    VIEW.yaw = odd ? 0.55 : -0.4;
    const k = (plat ? 0.78 : 0.66) * F.lerp(1, 1.08, e.p), [mcx, mcy] = P(0, plat ? -200 : -120, 0);
    g.save(); g.translate(0, -130); g.scale(k, k); g.translate(-mcx, -mcy);

    MODEL.draw(g, t, { carY: plat ? -300 : -200, gov: 0, xray: plat ? "" : "car", cut: plat ? 0 : 1, clamp: 1 });
    if (plat) { const [px, py] = P(0, -300, 0); g.fillStyle = C.ink; F.circle(g, px - 30, py - 230, 22, C.ink); F.rrect(g, px - 56, py - 205, 52, 110, 14); g.fill();
      F.circle(g, px + 40, py - 222, 20, C.ink); F.rrect(g, px + 16, py - 200, 48, 104, 14); g.fill(); }
    g.restore();
    g.restore();
    const hy = -600 + 980 * pp, hx = -360 + Math.abs(((t * 1.6) % 2) - 1) * 720;
    if (pp > 0 && pp < 1) { F.stroke(g, [[-420, hy], [420, hy]], C.ink2, 3); F.circle(g, hx, hy, 12, C.fail); F.circle(g, hx, hy, 22, null, C.ink, 2); }
    // title block
    g.fillStyle = C.paper; g.fillRect(-400, 380, 800, 130); F.stroke(g, [[-400, 380], [400, 380]], C.ink, 2); F.stroke(g, [[40, 380], [40, 510]], C.ink, 2);
    F.text(g, F.typed(F.arg(s, 1, ""), F.seg(t, sp0 + 0.3, sp0 + 1.6)), -380, 460, { family: FONT.d, size: 40, weight: 700, color: C.ink });
    F.text(g, `PL. ${s.i + 1}`, 220, 460, { family: FONT.m, size: 34, weight: 600, color: C.ink, align: "center" });
    // the stamp
    const sa = F.seg(t, F.cueText(s, F.arg(s, 0, ""), sp0 + 0.2), F.cueText(s, F.arg(s, 0, ""), sp0 + 0.2) + 0.25);
    if (sa > 0) {
      g.save(); g.translate(170, 250); g.rotate(-0.16); const k = F.lerp(1.6, 1, E.out3(sa)); g.scale(k, k); g.globalAlpha = sa * 0.9;
      g.strokeStyle = C.fail; g.lineWidth = 6; F.rrect(g, -170, -70, 340, 140, 12); g.stroke();
      F.text(g, F.arg(s, 0, ""), 0, 32, { family: FONT.m, size: 96, weight: 600, color: C.fail, align: "center" }); g.restore();
    }
    g.restore();
    F.grain(g, t, 0.05, 9);
  };

  /** [explode: label] — the parts separate along their axes, dimensioned */
  shots.explode = (g, s, t, e) => {
    const [sp0] = F.spoken(s), ex = F.tw(t, sp0, sp0 + 1.6, E.io3);
    const cam = frame("shoes", 1.6); cam.z *= 1 + 0.05 * e.p;
    VIEW.yaw = -0.7 + e.p * 0.25; paper(g, t, cam);
    F.cam(g, cam, 1, () => {
      for (const k of [0, 1, 2]) box(g, 150 - 9 + k * 0, -400, -14, 150 + 9, 400, 14, { fill: "#C9CED6" });
      box(g, 150 - 26 - ex * 80 - 7, -6, -22, 150 - 26 - ex * 80 + 7, 44, 22, { fill: C.safe });
      box(g, 150 + 26 + ex * 80 - 7, -6, -22, 150 + 26 + ex * 80 + 7, 44, 22, { fill: C.safe });
      box(g, 110, 44 + ex * 90, -26, 190, 54 + ex * 90, 26, { fill: "#C7CCD4" });
    });
    const [x1, y1] = S(cam, 150 - 26 - ex * 80, 70, 0), [x2, y2] = S(cam, 150 + 26 + ex * 80, 70, 0);
    dim(g, x1, y1 + 60, x2, y2 + 60, "clamp", F.seg(ex, 0.5, 1));
    F.rise(g, F.arg(s, 0, ""), 70, 340, F.seg(t, sp0 + 0.4, sp0 + 1), { family: FONT.d, size: 72, weight: 700, color: C.ink });
    fig(g, s, t);
  };

  /** [scale: label] — a person stands beside the model at the same scale */
  shots.scale = (g, s, t, e) => {
    const [sp0] = F.spoken(s), cam = between(frame("car", 1.1), frame("platform", 0.8), F.tw(t, s.t0, s.t1, E.io2));
    scene(g, t, cam, { carY: 0, gov: t });
    F.cam(g, cam, 1, () => {
      const [x, y] = P(260, 0, 60); g.save(); g.translate(x, y); g.fillStyle = C.ink;
      F.circle(g, 0, -170, 16, C.ink); F.rrect(g, -18, -150, 36, 80, 12); g.fill(); g.fillRect(-14, -74, 11, 74); g.fillRect(3, -74, 11, 74); g.restore();
    });
    F.rise(g, F.arg(s, 0, ""), 70, 340, F.seg(t, sp0 + 0.3, sp0 + 1), { family: FONT.d, size: 72, weight: 700, color: C.ink });
    fig(g, s, t);
  };

  /** [reveal: line] — pull back to the whole assembly; the hero part keeps breathing */
  shots.reveal = (g, s, t, e) => {
    const part = partOf(s.kv.part || F.arg(s, 0, "shoes")), [sp0, sp1] = F.spoken(s);
    const yaw = -0.55 + 0.6 * E.io2(F.seg(t, sp0 + 1.2, s.t1)); VIEW.yaw = yaw;   // the camera keeps orbiting to the last frame
    const cam = between(frame(part), frame("whole", 1.05), F.tw(t, s.t0, sp0 + 2.4, E.io5));
    cam.z *= 1 - 0.08 * F.seg(t, sp0 + 2.4, s.t1);
    scene(g, t, cam, { carY: Math.sin(t * 0.6) * 40, gov: t, hl: part, clamp: 1 }, yaw);
    const a = MODEL.parts[part], [x, y] = S(cam, a[0], a[1] + Math.sin(t * 0.6) * 40, a[2]), ph = (t * 0.7) % 1;
    F.circle(g, x, y, 30 + ph * 90, null, F.rgba(C.safe, 1 - ph), 3);
    const lines = F.wrap(g, F.arg(s, 0, ""), 900, { family: FONT.d, size: 88, weight: 700 });
    lines.forEach((ln, k) => F.rise(g, ln, 70, 340 + k * 96, F.seg(t, sp0 + 0.2 + k * 0.2, sp0 + 0.9 + k * 0.2), { family: FONT.d, size: 88, weight: 700, color: C.ink }));
    fig(g, s, t);
  };
  shots.title = shots.reveal;

  // ---------------------------------------------------------------- the section-plane cut
  const transition = (g, A, B, p) => {
    const ang = -0.35, L = Math.hypot(W, H), d = F.lerp(-L / 2 - 60, L / 2 + 60, p);
    g.drawImage(A, 0, 0);
    g.save(); g.translate(W / 2, H / 2); g.rotate(ang);
    g.beginPath(); g.rect(-L, -L, L + d, 2 * L); g.clip(); g.rotate(-ang); g.translate(-W / 2, -H / 2); g.drawImage(B, 0, 0); g.restore();
    g.save(); g.translate(W / 2, H / 2); g.rotate(ang);
    g.fillStyle = C.paper2; g.fillRect(d - 22, -L, 44, 2 * L);
    g.strokeStyle = C.ink2; g.lineWidth = 2; for (let y = -L; y < L; y += 18) { g.beginPath(); g.moveTo(d - 22, y); g.lineTo(d + 22, y + 26); g.stroke(); }
    g.setLineDash([26, 10, 4, 10]); g.strokeStyle = C.fail; g.lineWidth = 3; g.beginPath(); g.moveTo(d + 22, -L); g.lineTo(d + 22, L); g.stroke(); g.restore();
  };

  const overlay = (g, t) => {
    F.captions(g, t, { family: FONT.d, size: 54, weight: 700, color: C.ink, hi: C.ink, underline: C.load, y: 1490, maxWords: 4, maxChars: 26, enter: "rise",
      box: 0.88, boxColor: C.paper, radius: 4, pad: 18 });
    F.grain(g, t, 0.035, 5);
  };

  F.kits["ch02-engineering"] = { shots, transition, overlay, prepare, fallback: "view", xfade: 0.55, ground: C.paper };
})();
