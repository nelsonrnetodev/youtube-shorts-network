/* ch02-engineering — "Live Cutaway" (docs/production/art-direction/ch02-engineering.md)
 * One mechanism per film, drawn as a true axonometric model on drafting paper. The camera
 * orbits and pushes across that same model from shot to shot; colour means function (amber =
 * load, teal = motion, blue = safety/control, red = failure); a section plane cuts it open and
 * every cut between shots is that plane sweeping the frame.
 */
(function () {
  const F = window.F, E = F.ease, W = F.W, H = F.H, TAU = F.TAU;
  // the channel's own colours, then this channel's other looks (P-43: films rotate them)
  const C = F.palette({
    paper: "#EFEBE2", paper2: "#E4DED2", grid: "rgba(40,48,60,0.07)", ink: "#26292E", ink2: "#5B616B", faint: "#9AA0A8",
    face: "#F7F4EC", side: "#DCD8CF", top: "#EEEBE4",
    load: "#E8A33A", motion: "#1E9E95", safe: "#3C63DB", fail: "#E2483F",
  }, {
    blueprint: { paper: "#123A6B", paper2: "#0E2F58", grid: "rgba(220,235,255,0.10)", ink: "#F2F7FF", ink2: "#B4CBE8", faint: "#7FA0C8", face: "#2C5C94", side: "#1F4A7D", top: "#3A6DA8", load: "#FFC145", motion: "#5FE3D3", safe: "#9DB8FF", fail: "#FF6B60" },
    signal: { paper: "#FFC83D", paper2: "#F2B51F", grid: "rgba(60,40,0,0.10)", ink: "#1E1A12", ink2: "#5A4A1C", faint: "#8F7530", face: "#FFF3CF", side: "#EBD79B", top: "#FFE9B0", load: "#E4572E", motion: "#0F7F78", safe: "#2647B8", fail: "#C2281D" },
    graphite: { paper: "#1D2026", paper2: "#15181D", grid: "rgba(255,255,255,0.06)", ink: "#F3F1EA", ink2: "#B3B7BF", faint: "#757B85", face: "#4A505B", side: "#363B44", top: "#5A616D", load: "#FFB02E", motion: "#35D0BF", safe: "#7C9BFF", fail: "#FF5A4F" },
    mint: { paper: "#BFE8D6", paper2: "#A9DBC6", grid: "rgba(10,60,50,0.08)", ink: "#12332C", ink2: "#3D665C", faint: "#6F978C", face: "#F2FBF6", side: "#CFE9DE", top: "#E2F5EC", load: "#E8752B", motion: "#0E7C86", safe: "#3450C8", fail: "#D23A3A" },
  });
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
  // ---------------------------------------------------------------- any machine: an assembly built from its named parts
  /** each part's shape comes from what it is called (motor, gear, shaft, tank...); the parts stack along one drive line */
  const KIND = (name) => { const n = String(name).toLowerCase();
    if (/fan|turbine|propeller|rotor|impeller|blade/.test(n)) return "rotor";
    if (/motor|engine|pump|generator|compressor/.test(n)) return "motor";
    if (/gear|cog|transmission|gearbox|differential/.test(n)) return "gear";
    if (/wheel|disc|disk|pulley|sheave|drum|tire|tyre|flywheel/.test(n)) return "wheel";
    if (/shaft|axle|rod|piston|spindle|beam|cable|rope|wire|chain|belt|arm|lever|track|rail/.test(n)) return "rod";
    if (/tank|boiler|chamber|cylinder|vessel|reactor|battery|cell|furnace|oven/.test(n)) return "tank";
    if (/spring|coil|magnet|solenoid|heater|element/.test(n)) return "coil";
    if (/panel|plate|deck|wing|blade|sail|screen|board|chip|mirror|lens|filter|membrane/.test(n)) return "panel";
    if (/valve|switch|sensor|lock|latch|brake|clutch|clamp|bolt|nozzle|seal|fuse|governor/.test(n)) return "valve";
    return "block"; };
  /** def (optional) = a machine the developer drew (MACHINES): its parts keep their own drawing and kind */
  const assembly = (names, def) => {
    const own = def ? def.parts.slice(0, 6) : null;
    const list = own ? own.map((p) => p.name) : names.length ? names.slice(0, 6) : ["Input", "Mechanism", "Output"], n = list.length, gap = 300, top = -((n - 1) * gap) / 2 - 650;
    const parts = {}, items = list.map((nm, k) => { const d = own ? own[k] : {}; const it = { name: nm, key: nm.toLowerCase(), kind: d.kind || KIND(nm), draw: typeof d.draw === "function" ? d.draw : null, x: (k % 2 ? 1 : -1) * 70, y: top + k * gap }; parts[it.key] = [it.x, it.y, 0, 1.7]; return it; });
    const mid = top + ((n - 1) * gap) / 2;
    parts.whole = [0, mid, 0, F.look ? Math.min(0.95, 3.3 / n) : Math.min(0.95, 2.6 / n)]; parts.car = parts[items[0].key]; parts.platform = parts.whole; parts.cables = parts.whole;
    const shape = (g, it, t, st, y) => {
      const x = it.x, fail = st.fail === it.key, hl = st.hl === it.key, xr = (st.xray || "").includes(it.key);
      const base = fail ? C.fail : hl ? C.load : { rotor: "#C9D4E0", motor: "#D3D7DE", gear: C.motion, wheel: "#C9CED6", rod: "#BFC6D0", tank: "#E2DED4", coil: "#D9A441", panel: "#C8D3E6", valve: C.safe, block: C.face }[it.kind];
      const S = xr ? { xray: true } : { fill: base }, spin = t * (st.spin == null ? 1 : st.spin);
      if (it.draw) {   // the developer's own drawing of this part, centred on its anchor (x, y) of the model
        try { it.draw(g, x, y, t, { base, hl, fail, xray: xr, spin, style: S }, API); return; }
        catch (e) { F.fail("prop part " + it.key, e); }
      }
      switch (it.kind) {
        case "motor": prism(g, disc(x, y, 92), -90, 90, S); box(g, x - 120, y + 70, -70, x + 120, y + 96, 70, { fill: "#C4CAD3" });
          for (let k = -3; k <= 3; k++) line3(g, [x + k * 22, y - 92, 92], [x + k * 22, y + 70, 92], "rgba(38,41,46,0.35)", 1.5); prism(g, disc(x, y, 24), -110, 110, { fill: "#9EA6B2" }); break;
        case "rotor": prism(g, disc(x, y, 112, 40), -14, 14, xr ? S : { fill: "#E4E7EC" });
          for (let k = 0; k < 14; k++) { const a = spin * 1.6 + (k / 14) * TAU, b = a + 0.32;
            g.beginPath(); for (const [rr, an] of [[26, a], [106, a + 0.12], [106, b], [26, b - 0.1]]) { const q = P(x + Math.cos(an) * rr, y + Math.sin(an) * rr, 16); g.lineTo(q[0], q[1]); } g.closePath();
            g.fillStyle = base; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 1.6; g.stroke(); }
          prism(g, disc(x, y, 28), -30, 30, { fill: "#9EA6B2" }); break;
        case "gear": prism(g, gearPoly(x, y, 96, 12, spin * 0.9), -24, 24, S); prism(g, disc(x, y, 26), -34, 34, { fill: "#9EA6B2" }); break;
        case "wheel": prism(g, disc(x, y, 104), -26, 26, S); for (let k = 0; k < 4; k++) { const a = spin + (k / 4) * TAU; line3(g, [x, y, 28], [x + Math.cos(a) * 90, y + Math.sin(a) * 90, 28], C.ink2, 4); } prism(g, disc(x, y, 22), -36, 36, { fill: "#9EA6B2" }); break;
        case "rod": box(g, x - 190, y - 16, -16, x + 190, y + 16, 16, S); for (let k = 0; k < 3; k++) { const u = ((spin * 0.4 + k / 3) % 1) * 380 - 190; line3(g, [x + u, y - 17, 17], [x + u, y + 17, 17], C.ink2, 2); } break;
        case "tank": box(g, x - 105, y - 130, -95, x + 105, y + 130, 95, S); for (const by of [-80, 0, 80]) box(g, x - 109, y + by - 6, -99, x + 109, y + by + 6, 99, { fill: "#B9BFC8", lw: 1.4 }); break;
        case "coil": for (let k = 0; k < 9; k++) prism(g, disc(x - 160 + k * 40, y, 54, 18), -6, 6, { fill: base, lw: 1.6 }); line3(g, [x - 190, y, 0], [x + 190, y, 0], C.ink2, 3); break;
        case "panel": box(g, x - 200, y - 12, -130, x + 200, y + 12, 130, S); for (let k = -2; k <= 2; k++) line3(g, [x + k * 80, y - 13, -130], [x + k * 80, y - 13, 130], "rgba(38,41,46,0.3)", 1.4); break;
        case "valve": box(g, x - 70, y - 70, -60, x + 70, y + 70, 60, S); prism(g, disc(x, y - 110, 56, 20), -10, 10, { fill: hl || fail ? base : "#AEB6C4" }); line3(g, [x, y - 70, 0], [x, y - 100, 0], C.ink, 6); break;
        default: box(g, x - 120, y - 85, -85, x + 120, y + 85, 85, S);
      }
    };
    return { generic: true, solo: !!(def && def.solo), items, parts,
      draw(g, t, st) {
        const ex = st.explode || 0, brk = st.brk || 0, fi = items.findIndex((it) => it.key === st.fail);
        const Y = (it, k) => it.y + (it.y - mid) * ex * 0.45 + (fi >= 0 && k > fi ? brk * 160 : 0);
        // the drive line through every part; a pulse shows the power flowing down it
        const y0 = Y(items[0], 0), y1 = Y(items[n - 1], n - 1);
        if (!brk) line3(g, [0, y0, 0], [0, y1, 0], C.ink2, 5);
        else { const yb = Y(items[fi], fi); line3(g, [0, y0, 0], [0, yb - 30, 0], C.ink2, 5); line3(g, [0, yb + 30 + brk * 120, 0], [0, y1, 0], C.ink2, 5); }
        if (!brk) { const ph = (t * 0.45) % 1, [px, py] = P(0, F.lerp(y0, y1, ph), 0); F.circle(g, px, py, 10, C.motion); F.circle(g, px, py, 22, null, F.rgba(C.motion, 0.5), 3); }
        items.forEach((it, k) => { if (k) { const a = items[k - 1]; line3(g, [a.x, Y(a, k - 1), 0], [0, Y(a, k - 1), 0], C.ink2, 3); } line3(g, [it.x, Y(it, k), 0], [0, Y(it, k), 0], C.ink2, 3); shape(g, it, t, st, Y(it, k)); });
        if (st.sparks > 0 && fi >= 0) F.each(16, 41, (i, a, b, c2) => { const ph = (t * 3 + a) % 1, p0 = P(items[fi].x, Y(items[fi], fi), 0);
          g.globalAlpha = st.sparks * (1 - ph); F.circle(g, p0[0] + (b - 0.5) * 220 * ph, p0[1] + 30 + ph * 170 * (0.5 + c2), 4, i % 3 ? C.load : C.fail); g.globalAlpha = 1; });
      } };
  };
  const MODELS = { elevator };
  /** machines the developer agent added (motion/lib/film/props/ch02-engineering/<id>.js, P-35):
   *  F.prop("ch02-engineering", id, (api) => ({ parts: [{ name, kind, draw(g, x, y, t, st, api) }, ...] })) */
  const MACHINES = {};
  const API = { C, FONT, TAU, F, E, P, prism, box, disc, gearPoly, line3, rect };
  const adopt = (n, fn) => {
    const d = fn(API) || {};
    if (!Array.isArray(d.parts) || d.parts.length < 2 || d.parts.length > 6 || d.parts.some((p) => !p || typeof p.name !== "string" || !p.name.trim()))
      throw new Error("a machine prop returns { parts: [2 to 6 { name, kind, draw }] }");
    MACHINES[n] = d;
  };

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
    if (p <= 0 || F.posing) return;   // a poster shows the machine, not the label of an earlier scene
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
    const a = F.seg(t, s.t0 + 0.1, s.t0 + 0.5), m = g.getTransform(); if (F.inShot && m.a * 70 + m.c * 250 + m.e < 14) return;   // off the edge of a nearer view
    tag(g, `FIG. ${s.i + 1}`, 70, 250, a, C.ink);
    F.stroke(g, [[70, 266], [70 + 160 * a, 266]], C.ink, 2);
  };

  // ---------------------------------------------------------------- camera over the model
  let MODEL = elevator;
  const prepare = (D) => {
    const k = D.shots.map((s) => s.kv.obj).find(Boolean);
    if (MODELS[k]) { MODEL = MODELS[k]; return; }
    if (MACHINES[k]) { MODEL = assembly([], MACHINES[k]); return; }
    // any other machine: parts= on any shot, else the parts the view/cut/steps shots name, in order
    const listed = D.shots.map((s) => s.kv.parts).find(Boolean);
    let names = listed ? String(listed).split(",").map((x) => x.trim()).filter(Boolean) : [];
    if (!names.length) D.shots.forEach((s) => { if (s.kind === "view" || s.kind === "cut" || s.kind === "explode") names.push(F.arg(s, 0, "")); if (s.kind === "steps") names.push(...s.args); });
    names = [...new Map(names.filter((x) => x && x.length < 30).map((x) => [x.toLowerCase(), x])).values()];
    MODEL = assembly(names);
  };
  const frame = (part, zMul = 1) => { const a = MODEL.parts[part] || MODEL.parts.car, p = P(a[0], a[1], a[2]); return { x: p[0], y: p[1], z: a[3] * zMul, oy: OY }; };
  /** where a move starts or ends: the whole machine, or, for a prop that draws one model at a time (solo), that model from a step back */
  const far = (part, zMul = 1, from = "whole") => (MODEL.solo ? frame(part, 0.74) : frame(from, zMul));
  const between = (a, b, p) => ({ x: F.lerp(a.x, b.x, p), y: F.lerp(a.y, b.y, p), z: Math.exp(F.lerp(Math.log(a.z), Math.log(b.z), p)), oy: OY });
  const partOf = (name) => { const n = String(name).toLowerCase();
    if (MODEL.generic) { const it = MODEL.items.find((x) => x.key === n) || MODEL.items.find((x) => n.includes(x.key) || x.key.includes(n)) || MODEL.items.find((x) => x.kind === KIND(n)) || MODEL.items[0]; return it.key; }
    for (const k of Object.keys(MODEL.parts)) if (n.includes(k.replace(/s$/, ""))) return k;
    if (/brake|safety|gear|wedge/.test(n)) return "shoes"; if (/rope|cable/.test(n)) return "cables"; if (/motor|drum|sheave/.test(n)) return "machine"; return "car"; };
  const scene = (g, t, cam, st, yaw) => {
    VIEW.yaw = yaw == null ? -0.55 + Math.sin(t * 0.12) * 0.08 : yaw;
    paper(g, t, cam);
    F.cam(g, cam, 1, () => MODEL.draw(g, t, st));
  };
  const S = (cam, x, y, z) => { const p = P(x, y, z); return F.toScreen(cam, 1, p[0], p[1]); };

  // ---------------------------------------------------------------- shots
  /** left margin of a headline: wide enough for the nearer and tilted views */
  const HX = () => (F.look ? 160 : 70);
  const shots = {};

  /** [view: Part | label ; state=idle|engaged] — the camera frames one part of the model */
  shots.view = (g, s, t, e) => {
    const part = partOf(F.arg(s, 0, "car")), [sp0] = F.spoken(s);
    const cam = between(far(part), frame(part), F.tw(t, s.t0, s.t0 + 1.6, E.io3)); cam.z *= 1 + 0.06 * e.p;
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
    const cam = between(far(part, 1.15, "cables"), frame(part), F.tw(t, ts + 1.1, ts + 2.6, E.io3));
    cam.x += Math.sin(t * 60) * shake; cam.y += Math.cos(t * 53) * shake;
    const st = MODEL.generic
      ? { hl: part, fail: snap ? part : "", brk: snap ? F.tw(t, ts, ts + 0.6, E.out3) : 0, sparks: snap ? F.env(t, ts + 0.3, ts + 2.4, 0.1, 0.8) : 0, spin: snap ? 1 - fall : 1, xray: snap ? "" : part }
      : { carY, cut: snap ? F.tw(t, ts, ts + 0.4, E.out3) : 0, clamp, sparks: snap ? F.env(t, ts + 0.8, ts + 2.4, 0.1, 0.8) : 0, gov: t * (1 + fall * 6), speed: fall, hl: part, xray: "car" };
    scene(g, t, cam, st);
    if (snap && t > ts && t < ts + 0.4) { const p = F.seg(t, ts, ts + 0.4); g.fillStyle = F.rgba(C.fail, 0.16 * (1 - p)); g.fillRect(0, 0, W, H); }
    const a = MODEL.parts[part], [x, y] = S(cam, a[0], a[1] + (MODEL.generic ? 0 : carY), a[2]);
    callout(g, "", F.arg(s, 1, ""), x, y, "L", OY + 540, F.seg(t, ts + 1.6, ts + 2.4), snap && MODEL.generic ? C.fail : C.safe);
    F.rise(g, F.arg(s, 0, ""), HX(), 330, F.seg(t, ts + 1.3, ts + 1.9), { family: FONT.d, size: 84, weight: 700, color: C.ink });
    fig(g, s, t);
  };

  /** [load: 4 | each holds the load + 25%] — every cable gets a capacity bar; load shown against it */
  shots.load = (g, s, t, e) => {
    const n = Math.round(F.clamp((F.parseNum(F.arg(s, 0, "4")) || { v: 4 }).v, 1, 8)), [sp0, sp1] = F.spoken(s);
    const cam = between(frame("cables", 0.9), frame("cables", 1.25), F.tw(t, s.t0, s.t1, E.io2));
    scene(g, t, cam, MODEL.generic ? { xray: MODEL.items.map((x) => x.key).join("|") } : { carY: 0, cables: n, hl: "cables", gov: t });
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
    F.text(g, `${n} ${F.kv(s, "unit", MODEL.generic ? "parts" : "cables")}`, W / 2, 330, { family: FONT.m, size: 40, weight: 600, color: C.ink, align: "center", alpha: F.seg(t, sp0, sp0 + 0.5) });
    fig(g, s, t);
  };

  /** [steps: Car too fast | Shoes clamp rails | Car stops] — the model plays its own sequence, numbered */
  shots.steps = (g, s, t, e) => {
    if (MODEL.generic) return stepsGeneric(g, s, t, e);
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

  /** generic machine: each step lights the part it happens in, the camera travels down the drive line with the power */
  const stepsGeneric = (g, s, t, e) => {
    const n = s.args.length || 1, cues = s.args.map((a, k) => F.cueText(s, a, F.beats(s, n)[k]));
    let k = 0; for (let j = 0; j < n; j++) if (t >= cues[j] - 0.2) k = j;
    const its = MODEL.items, it = its[Math.min(its.length - 1, Math.round((k / Math.max(1, n - 1)) * (its.length - 1)))] || its[0];
    const prevIt = its[Math.min(its.length - 1, Math.round((Math.max(0, k - 1) / Math.max(1, n - 1)) * (its.length - 1)))] || it;
    const cam = between(frame(prevIt.key, 0.75), frame(it.key, 0.75), F.tw(t, cues[k] - 0.4, cues[k] + 0.6, E.io3));
    scene(g, t, cam, { hl: it.key, spin: 1 + k });
    s.args.forEach((a, j) => { const tgt = its[Math.min(its.length - 1, Math.round((j / Math.max(1, n - 1)) * (its.length - 1)))] || it, p = MODEL.parts[tgt.key], [px, py] = S(cam, p[0], p[1], p[2]);
      callout(g, j + 1, a, px, py, j % 2 ? "L" : "R", 420 + j * 130, F.seg(t, cues[j], cues[j] + 0.8), j === k ? C.load : C.ink); });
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
    const k = (MODEL.generic ? MODEL.parts.whole[3] * 0.8 : plat ? 0.78 : 0.66) * F.lerp(1, 1.08, e.p), [mcx, mcy] = P(0, MODEL.generic ? MODEL.parts.whole[1] : plat ? -200 : -120, 0);
    g.save(); g.translate(0, -130); g.scale(k, k); g.translate(-mcx, -mcy);

    MODEL.draw(g, t, { carY: plat ? -300 : -200, gov: 0, xray: plat ? "" : "car", cut: plat ? 0 : 1, clamp: 1 });
    if (plat && !MODEL.generic) { const [px, py] = P(0, -300, 0); g.fillStyle = C.ink; F.circle(g, px - 30, py - 230, 22, C.ink); F.rrect(g, px - 56, py - 205, 52, 110, 14); g.fill();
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
    if (MODEL.generic) {
      const part = partOf(F.arg(s, 0, "")), cam = between(frame("whole"), frame("whole", 0.85), ex); cam.z *= 1 + 0.05 * e.p;
      scene(g, t, cam, { explode: ex, hl: part }, -0.7 + e.p * 0.25);
      MODEL.items.forEach((it, k) => { const p = MODEL.parts[it.key], [px, py] = S(cam, p[0] + (it.x > 0 ? 230 : -230), p[1] + (p[1] - MODEL.parts.whole[1]) * ex * 0.45, 0);
        tag(g, `${k + 1} ${it.name}`, px, py, F.seg(ex, 0.4 + k * 0.08, 0.7 + k * 0.08), it.key === part ? C.ink : C.ink2, it.x > 0 ? "left" : "right"); });
      F.rise(g, F.arg(s, 0, ""), HX(), 340, F.seg(t, sp0 + 0.4, sp0 + 1), { family: FONT.d, size: 72, weight: 700, color: C.ink });
      fig(g, s, t); return;
    }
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
    F.rise(g, F.arg(s, 0, ""), HX(), 340, F.seg(t, sp0 + 0.4, sp0 + 1), { family: FONT.d, size: 72, weight: 700, color: C.ink });
    fig(g, s, t);
  };

  /** [scale: label] — a person stands beside the model at the same scale */
  shots.scale = (g, s, t, e) => {
    const [sp0] = F.spoken(s), cam = between(frame("car", 1.1), frame("platform", 0.8), F.tw(t, s.t0, s.t1, E.io2));
    scene(g, t, cam, { carY: 0, gov: t });
    F.cam(g, cam, 1, () => {
      const last = MODEL.generic ? MODEL.items[MODEL.items.length - 1] : null, [x, y] = last ? P(last.x + 300, last.y + 120, 60) : P(260, 0, 60); g.save(); g.translate(x, y); g.fillStyle = C.ink;
      F.circle(g, 0, -170, 16, C.ink); F.rrect(g, -18, -150, 36, 80, 12); g.fill(); g.fillRect(-14, -74, 11, 74); g.fillRect(3, -74, 11, 74); g.restore();
    });
    F.rise(g, F.arg(s, 0, ""), HX(), 340, F.seg(t, sp0 + 0.3, sp0 + 1), { family: FONT.d, size: 72, weight: 700, color: C.ink });
    fig(g, s, t);
  };

  /** [reveal: line] — pull back to the whole assembly; the hero part keeps breathing */
  shots.reveal = (g, s, t, e) => {
    const part = partOf(s.kv.part || F.arg(s, 0, "shoes")), [sp0, sp1] = F.spoken(s);
    const yaw = -0.55 + 0.6 * E.io2(F.seg(t, sp0 + 1.2, s.t1)); VIEW.yaw = yaw;   // the camera keeps orbiting to the last frame
    const cam = between(MODEL.solo ? frame(part, 0.55) : frame(part), MODEL.solo ? frame(part, 0.6) : frame("whole", 1.05), F.tw(t, s.t0, sp0 + 2.4, E.io5));
    cam.z *= 1 - 0.08 * F.seg(t, sp0 + 2.4, s.t1);
    if (F.look && MODEL.generic) { const k = F.seg(t, s.t0, sp0 + 0.8); cam.z *= 1 - 0.13 * k; cam.y -= (200 / cam.z) * k; }   // the closing line stands clear above the machine
    scene(g, t, cam, { carY: Math.sin(t * 0.6) * 40, gov: t, hl: part, clamp: 1 }, yaw);
    const a = MODEL.parts[part], [x, y] = S(cam, a[0], a[1] + Math.sin(t * 0.6) * 40, a[2]), ph = (t * 0.7) % 1;
    F.circle(g, x, y, 30 + ph * 90, null, F.rgba(C.safe, 1 - ph), 3);
    const size = F.look ? Math.max(58, F.fit(g, F.arg(s, 0, ""), 760, { family: FONT.d, size: 88, weight: 700, lo: 58 })) : 88;   // one line whenever it can be: a second one touches the machine
    const lines = F.wrap(g, F.arg(s, 0, ""), F.look ? 770 : 900, { family: FONT.d, size, weight: 700 });
    lines.forEach((ln, k) => F.rise(g, ln, HX(), (F.look ? 344 : 340) + k * size * 1.09, F.seg(t, sp0 + 0.2 + k * 0.2, sp0 + 0.9 + k * 0.2), { family: FONT.d, size, weight: 700, color: C.ink }));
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

  F.kits["ch02-engineering"] = { theme: { bg: C.paper, ink: C.ink, hot: C.load, hotText: C.fail, family: FONT.d, weight: 700, upper: true, text: FONT.d, textWeight: 700 },
    shots, transition, overlay, prepare, adopt, api: API, fallback: "view", xfade: 0.55, ground: C.paper, edge: C.paper };
})();
