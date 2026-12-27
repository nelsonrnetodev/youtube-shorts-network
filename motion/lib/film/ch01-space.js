/* ch01-space — "Planetarium Instrument" (docs/production/art-direction/ch01-space.md)
 * Lit spheres in a deep pointillist sky, read by a thin cyan instrument layer. Everything in a
 * frame is drawn to one true scale; the camera changes scale continuously (log zoom) and every
 * cut is a dive through a lens ring into the next scale.
 */
(function () {
  const F = window.F, E = F.ease, W = F.W, H = F.H, TAU = F.TAU;
  // the channel's own colours, then this channel's other looks (P-43: films rotate them)
  const C = F.palette({
    void: "#070A1F", deep: "#0E1336", ring1: "#151C4A", ring2: "#1F2A63",
    cream: "#FFF3DC", mist: "#8C95C9", cyan: "#58D8FF", cyanDim: "#2D7FA6", amber: "#FFB347", sun: "#FFC861", flare: "#FF8A2A",
  }, {
    ember: { void: "#1C0710", deep: "#3B0D1A", ring1: "#571527", ring2: "#7A2136", cream: "#FFEFD9", mist: "#E0A79B", cyan: "#FFC94D", cyanDim: "#B9772A", amber: "#FF7A59" },
    aurora: { void: "#01191A", deep: "#063B38", ring1: "#0B4F49", ring2: "#127066", cream: "#F0FFF4", mist: "#8CC9BA", cyan: "#7DFFB2", cyanDim: "#2E9C74", amber: "#FFD166" },
    nebula: { void: "#170427", deep: "#3A0B55", ring1: "#4D1570", ring2: "#6B2395", cream: "#FFF0FB", mist: "#C7A0DC", cyan: "#FF8BE0", cyanDim: "#A34791", amber: "#FFC15A" },
    dusk: { void: "#0B2C5E", deep: "#D9694A", ring1: "#2B4F86", ring2: "#44689E", cream: "#FFF6E4", mist: "#C9D6F0", cyan: "#FFE08A", cyanDim: "#C79A4B", amber: "#FFB08A" },
  });
  const FONT = { d: "Space Grotesk", t: "Inter" };
  const CY = 790; // subject centre (above the caption band and the Shorts UI)
  /** camera whose world origin is the screen: (dx, dy) offsets, z zoom, r roll; the subject stays on CY */
  const CAM = (dx = 0, dy = 0, z = 1, r = 0) => ({ x: W / 2 + dx, y: CY + dy, z, r, oy: CY });
  const DIAM = { earth: 12742, moon: 3474, mars: 6779, venus: 12104, jupiter: 139820, saturn: 116460, neptune: 49244, sun: 1392700, rocky: 4879 };

  // ---------------------------------------------------------------- bodies
  const TYPES = [
    [/black hole/, "blackhole"], [/red dwarf/, "reddwarf"], [/red giant|betelgeuse|antares/, "redgiant"], [/blue giant|rigel/, "bluegiant"],
    [/\bsun\b|our star|the star/, "sun"], [/\bstar/, "sun"], [/earth|world|home/, "earth"], [/\bmoon/, "moon"], [/mars/, "mars"],
    [/venus/, "venus"], [/jupiter|gas giant/, "jupiter"], [/saturn/, "saturn"], [/neptune|uranus|ice giant/, "neptune"],
    [/mercury|asteroid|rock/, "rocky"], [/pea|marble|ball/, "pea"], [/comet/, "comet"], [/iss|station|satellite|probe|orbiter|craft|telescope/, "craft"],
    [/astronaut|crew|person|you\b/, "astronaut"],
  ];
  const KNOWN = new Set(["earth", "moon", "mars", "venus", "jupiter", "saturn", "neptune", "rocky", "sun", "pea", "craft", "comet", "blackhole", "reddwarf", "redgiant", "bluegiant", "astronaut"]);
  const BODY = {};   // props: (g, r, t, api) drawn centred on 0,0 inside radius r
  const typeOf = (name, hint) => {
    if (hint) { const h = String(hint).toLowerCase().trim(); if (KNOWN.has(h)) return h; name = h; }
    if (BODY[String(name).toLowerCase().trim()]) return String(name).toLowerCase().trim();   // an unknown type= reads like a name
    const n = String(name).toLowerCase();
    for (const [re, t] of TYPES) if (re.test(n)) return t;
    return "rocky";
  };
  const ATMOS = { earth: "#7FC8FF", venus: "#FFD9A0", mars: "#FFB08A", jupiter: "#FFE2B8", saturn: "#FFE8C0", neptune: "#9FE6FF", pea: "#C8F59A" };
  const STAR = { sun: ["#FFF6D8", "#FFC861", "#FF8A2A"], reddwarf: ["#FFD0B0", "#FF7A45", "#C0391B"], redgiant: ["#FFD8B8", "#FF8550", "#B8361C"],
    bluegiant: ["#F2FAFF", "#A8D4FF", "#4C86FF"] };

  /** equirectangular surface texture (2 copies side by side so a slice never wraps) */
  const surface = (type) => F.texture("surf-" + type, 1024, 256, (g, w, h) => {
    const half = w / 2, img = g.createImageData(w, h), R = F.rng(F.hash(type));
    const put = (x, y, c) => { const k = (y * w + x) * 4; img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = 255; };
    const mixa = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const hex = F.rgb;
    for (let y = 0; y < h; y++) for (let x = 0; x < half; x++) {
      const u = x / half, v = y / h, lat = (v - 0.5) * Math.PI;
      const nx = Math.cos(u * TAU) * 2.2, nz = Math.sin(u * TAU) * 2.2, ny = v * 4.4;
      const n = F.fbm(nx + 7, ny + nz * 0.7, 11, 5), m = F.fbm(nx * 2.3, ny * 2.3 + nz, 23, 3);
      let c;
      if (type === "earth") {
        const land = n + 0.08 * m > 0.07, polar = Math.abs(lat) > 1.25 + 0.08 * m;
        c = polar ? hex("#EAF4FF") : land ? mixa(hex("#3FBF82"), hex("#C9B27A"), F.clamp(m + 0.4)) : mixa(hex("#1C4FC9"), hex("#2F7BF0"), F.clamp(n + 0.6));
      } else if (type === "venus") {
        const b = Math.sin(lat * 7 + n * 5 + u * 2) * 0.5 + 0.5;
        c = mixa(hex("#E9B96A"), hex("#FFF0C4"), b * 0.8 + m * 0.2);
      } else if (type === "mars") {
        const polar = Math.abs(lat) > 1.32 + 0.1 * m;
        c = polar ? hex("#F6EDE6") : mixa(hex("#B3432A"), hex("#E68A55"), F.clamp(n + 0.55));
      } else if (type === "jupiter" || type === "saturn") {
        const b = Math.sin(lat * (type === "jupiter" ? 18 : 12) + n * 2.2) * 0.5 + 0.5;
        c = type === "jupiter" ? mixa(hex("#A9643A"), hex("#F4E2C4"), b) : mixa(hex("#C9A46A"), hex("#F8EACB"), b);
        if (type === "jupiter") { const dx = (u - 0.3) * 6, dy = (lat + 0.38) * 9; if (dx * dx + dy * dy < 1) c = mixa(hex("#C2502F"), hex("#E7895B"), dx * dx + dy * dy); }
      } else if (type === "neptune") {
        const b = Math.sin(lat * 9 + n * 2) * 0.5 + 0.5; c = mixa(hex("#2C5BD6"), hex("#64B9FF"), b * 0.7 + 0.15);
      } else if (type === "pea") {
        c = mixa(hex("#5DBB3F"), hex("#9AE06A"), F.clamp(n * 0.6 + 0.55));
      } else { // rocky, moon
        c = mixa(hex("#6F7288"), hex("#C9CAD6"), F.clamp(n * 0.8 + 0.5));
      }
      put(x, y, c); put(x + half, y, c);
    }
    g.putImageData(img, 0, 0);
    if (type === "moon" || type === "rocky" || type === "mars") {
      for (let k = 0; k < 70; k++) {
        const x = R() * half, y = 30 + R() * (h - 60), r = 2 + Math.pow(R(), 3) * 14;
        for (const ox of [-half, 0, half, w]) {   // a crater on the seam is drawn on both sides of it
          F.circle(g, x + ox, y, r, "rgba(40,40,55,0.35)"); F.circle(g, x + ox - r * 0.2, y - r * 0.2, r * 0.75, "rgba(255,255,255,0.10)");
        }
      }
    }
  });
  const clouds = () => F.texture("clouds", 1024, 256, (g, w, h) => {
    const half = w / 2, img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < half; x++) {
      const u = x / half, v = y / h, n = F.fbm(Math.cos(u * TAU) * 3 + 40, v * 6 + Math.sin(u * TAU) * 2, 77, 5);
      const a = F.clamp((n - 0.05) * 2.2) * 200;
      for (const ox of [0, half]) { const k = (y * w + x + ox) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = 255; img.data[k + 3] = a; }
    }
    g.putImageData(img, 0, 0);
  });

  // ---------------------------------------------------------------- the real Earth (Natural Earth coastlines, public domain)
  /** latitude/longitude colour map, painted once: sea, green and dry land, ice, a little cloud */
  let EARTH = null;
  const earthMap = () => {
    if (EARTH) return EARTH;
    const w = 2048, h = 1024, c = F.canvas(w, h), g = c.getContext("2d", { willReadFrequently: true }), T = window.WORLD, [kx, ky] = T.transform.scale, [dx, dy] = T.transform.translate;
    const arcs = T.arcs.map((a) => { let x = 0, y = 0; return a.map(([p, q]) => [((x += p) * kx + dx + 180) / 360 * w, (90 - ((y += q) * ky + dy)) / 180 * h]); });
    const ring = (ids) => {   // a coast that crosses the date line runs on past the edge of the map; one that circles the pole is closed along it
      let px = null, off = 0, sx = 0;
      for (const id of ids) { const a = id < 0 ? arcs[~id].slice().reverse() : arcs[id]; a.forEach(([x, y], k) => {
        if (px === null) { g.moveTo(x, y); sx = px = x; return; } if (!k) return;
        if (x + off - px > w / 2) off -= w; else if (x + off - px < -w / 2) off += w; px = x + off; g.lineTo(px, y); }); }
      if (Math.abs(px - sx) > w / 2) { g.lineTo(px, h + 4); g.lineTo(sx, h + 4); }
      g.closePath();
    };
    const sea = g.createLinearGradient(0, 0, 0, h); [[0, "#2B62B8"], [0.25, "#1D52B4"], [0.5, "#1C5FC4"], [0.75, "#1A4DAA"], [1, "#2B62B8"]].forEach(([k, q]) => sea.addColorStop(k, q)); g.fillStyle = sea; g.fillRect(0, 0, w, h);
    const soil = g.createLinearGradient(0, 0, 0, h); [[0, "#E9F1F5"], [0.1, "#A9BFA6"], [0.17, "#5E9A5C"], [0.3, "#6FA653"], [0.355, "#CDB477"], [0.42, "#C9A964"], [0.46, "#5FA04E"], [0.54, "#3F9148"], [0.6, "#8FAF5C"], [0.65, "#C2A468"], [0.72, "#7FA65A"], [1, "#F2F7FA"]].forEach(([k, q]) => soil.addColorStop(k, q));
    for (const f of T.objects.countries.geometries) {
      const ice = /^(Greenland|Antarctica)$/.test((f.properties || {}).name || ""); g.fillStyle = g.strokeStyle = ice ? "#F2F7FA" : soil; g.lineWidth = 1.2;
      for (const o of [-w, 0, w]) { g.save(); g.translate(o, 0); g.beginPath(); (f.type === "Polygon" ? [f.arcs] : f.arcs || []).forEach((poly) => poly.forEach(ring)); g.fill("evenodd"); g.stroke(); g.restore(); }
    }
    const img = g.getImageData(0, 0, w, h), d = img.data, cl = new Float32Array(512 * 256);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 512; x++) { const n = (q) => F.fbm(q / 40, y / 22, 77, 4), e = F.clamp((x - 420) / 92), v = e ? n(x) * (1 - e) + n(x - 512) * e : n(x); cl[y * 512 + x] = F.clamp((v - 0.12) * 2.4); }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = (y * w + x) * 4, n = F.noise(x / 26, y / 26, 5) * 0.14 + 0.72, u = x / 4, v = y / 4, x0 = u | 0, y0 = Math.min(254, v | 0), fx = u - x0, fy = v - y0, at = (p, q) => cl[q * 512 + (p % 512)];
      const a = ((at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx) * (1 - fy) + (at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx) * fy) * 0.5;
      for (let q = 0; q < 3; q++) d[k + q] = d[k + q] * n * (1 - a) + 255 * a;
    }
    return (EARTH = { w, h, d });
  };
  const DISC = {};
  /** the globe seen from outside: turned by `rot`, its axis leaning `lean` to the right, the north tipped `nod` towards the viewer */
  const globe = (g, x, y, r, rot, lean, nod) => {
    const M = earthMap(), scale = Math.hypot(g.getTransform().a, g.getTransform().b), N = [96, 240, 480, 720, 900].find((v) => v >= r * 2 * scale * 0.9) || 900, key = [N, lean, nod].join();
    let D = DISC[key];
    if (!D) {   // where each point of the disc lies on the globe: worked out once
      const c = F.canvas(N, N), q = c.getContext("2d"), img = q.createImageData(N, N), lat = new Float32Array(N * N), lon = new Float32Array(N * N), cl = Math.cos(lean), sl = Math.sin(lean), cn = Math.cos(nod), sn = Math.sin(nod);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const u = (i + 0.5) / N * 2 - 1, v = 1 - (j + 0.5) / N * 2, k = j * N + i, rr = u * u + v * v; if (rr > 1.02) { lat[k] = -9; continue; }
        const z = Math.sqrt(Math.max(0, 1 - rr)), a = u * cl - v * sl, b = u * sl + v * cl, b2 = b * cn + z * sn, z2 = z * cn - b * sn;
        lat[k] = (0.5 - Math.asin(F.clamp(b2, -1, 1)) / Math.PI) * (M.h - 1); lon[k] = (Math.atan2(a, z2) / TAU + 0.5) * M.w; img.data[k * 4 + 3] = 255;
      }
      D = DISC[key] = { c, q, img, lat, lon };
    }
    const o = D.img.data, sh = ((rot / TAU) % 1 + 1) % 1 * M.w, W1 = M.w - 1;
    for (let k = 0; k < N * N; k++) {
      const la = D.lat[k]; if (la < 0) continue;
      const lo = D.lon[k] + sh, x0 = lo | 0, y0 = la | 0, fx = lo - x0, fy = la - y0, A = (y0 * M.w + (x0 & W1)) * 4, B = (y0 * M.w + ((x0 + 1) & W1)) * 4, dn = y0 < M.h - 1 ? M.w * 4 : 0, p = k * 4;
      for (let q = 0; q < 3; q++) { const m = M.d[A + q] + (M.d[B + q] - M.d[A + q]) * fx, n = M.d[A + dn + q] + (M.d[B + dn + q] - M.d[A + dn + q]) * fx; o[p + q] = m + (n - m) * fy; }
    }
    D.q.putImageData(D.img, 0, 0); g.drawImage(D.c, x - r, y - r, 2 * r, 2 * r);
  };

  /** draw a lit sphere. o: {rot, light (radians, direction of the sun), lit (0..1 terminator sweep), atmos} */
  const sphere = (g, type, x, y, r, t, o = {}) => {
    if (r < 0.6) { F.circle(g, x, y, Math.max(r, 0.6), C.cream); return; }
    if (BODY[type]) { g.save(); g.translate(x, y); BODY[type](g, r, t, API); g.restore(); return; }
    if (STAR[type]) return star(g, type, x, y, r, t);
    if (type === "blackhole") return blackhole(g, x, y, r, t);
    if (type === "craft") return craft(g, x, y, r, t);
    if (type === "astronaut") return astronaut(g, x, y, r, t);
    const rot = (o.rot == null ? t * 0.06 : o.rot), light = o.light == null ? -2.4 : o.light, lit = o.lit == null ? 1 : o.lit;
    const real = type === "earth" && F.look && window.WORLD, tex = real ? null : surface(type), half = real ? 0 : tex.width / 2;
    if (type === "saturn") rings(g, x, y, r, true);
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    const n = Math.max(24, Math.min(1400, Math.round(r / 1.3)));
    if (real) globe(g, x, y, r, rot - 0.25, 0.409, o.nod == null ? 0.3 : o.nod);   // 23.4 degrees: Earth is never drawn upright
    for (let k = 0; k < n && !real; k++) {
      const u1 = -1 + (2 * k) / n, u2 = -1 + (2 * (k + 1)) / n, um = (u1 + u2) / 2;
      // cull in canvas units with a wide margin: a camera (zoom, parallax) can bring these strips on screen
      const M = g.getTransform(), ca = M.a * (x + u2 * r) + M.c * y + M.e, cb = M.a * (x + u1 * r) + M.c * y + M.e, tilt = Math.abs(M.c) * r;   // where it lands on the canvas: a travelling camera draws worlds far from 0
      if (Math.max(ca, cb) + tilt < -W * 0.6 || Math.min(ca, cb) - tilt > W * 1.6) continue;
      const lon1 = Math.asin(F.clamp(u1, -1, 1)), lon2 = Math.asin(F.clamp(u2, -1, 1));
      let c = (((lon1 + rot) / TAU) % 1 + 1) % 1 * half, dc = Math.max(0.5, ((lon2 - lon1) / TAU) * half);
      const hh = r * Math.sqrt(Math.max(0, 1 - um * um)) + 1.5;
      g.drawImage(tex, c, 0, dc, tex.height, x + u1 * r, y - hh, (u2 - u1) * r + 0.8, hh * 2);
    }
    if (type === "earth" && !real) {
      const cl = clouds(), cr = rot * 1.25 + 0.6;
      g.globalAlpha = 0.62;
      for (let k = 0; k < n; k++) {
        const u1 = -1 + (2 * k) / n, u2 = -1 + (2 * (k + 1)) / n, um = (u1 + u2) / 2;
        const lon1 = Math.asin(u1), lon2 = Math.asin(F.clamp(u2, -1, 1));
        const c = (((lon1 + cr) / TAU) % 1 + 1) % 1 * 512, dc = Math.max(0.5, ((lon2 - lon1) / TAU) * 512), hh = r * Math.sqrt(Math.max(0, 1 - um * um)) + 1.5;
        g.drawImage(cl, c, 0, dc, cl.height, x + u1 * r, y - hh, (u2 - u1) * r + 0.8, hh * 2);
      }
      g.globalAlpha = 1;
    }
    // limb darkening + terminator, swept by `lit`
    const lx = Math.cos(light), ly = Math.sin(light);
    const rg = g.createRadialGradient(x + lx * r * 0.45, y + ly * r * 0.45, r * 0.1, x, y, r * 1.05);
    rg.addColorStop(0, "rgba(255,255,255,0.10)"); rg.addColorStop(0.7, "rgba(0,0,0,0)"); rg.addColorStop(1, "rgba(0,0,10,0.35)");
    g.fillStyle = rg; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    const off = F.lerp(2.2, 0, lit); // terminator position along the light axis
    const lg = g.createLinearGradient(x + lx * r, y + ly * r, x - lx * r, y - ly * r);
    const a = F.clamp(0.55 - off * 0.35, 0, 1), b = F.clamp(a + 0.28, 0, 1);
    lg.addColorStop(0, `rgba(2,3,14,${F.clamp(off * 0.45)})`); lg.addColorStop(a, `rgba(2,3,14,${F.clamp(off * 0.45)})`);
    lg.addColorStop(b, "rgba(2,3,14,0.93)"); lg.addColorStop(1, "rgba(2,3,14,0.96)");
    g.fillStyle = lg; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    g.restore();
    const at = o.atmos == null ? ATMOS[type] : o.atmos;
    if (at && r > 4) {
      const ag = g.createRadialGradient(x, y, r * 0.96, x, y, r * 1.16);
      ag.addColorStop(0, F.rgba(at, 0.45 * lit)); ag.addColorStop(1, F.rgba(at, 0));
      g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = ag; g.beginPath(); g.arc(x, y, r * 1.16, 0, TAU); g.fill(); g.restore();
    }
    if (type === "saturn") rings(g, x, y, r, false);
  };
  const rings = (g, x, y, r, back) => {
    g.save(); g.translate(x, y); g.rotate(-0.32); g.scale(1, 0.28);
    g.beginPath(); if (back) g.rect(-r * 2.4, -r * 2.4, r * 4.8, r * 2.4); else g.rect(-r * 2.4, 0, r * 4.8, r * 2.4); g.clip();
    for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(0, 0, r * (1.35 + k * 0.09), 0, TAU); g.strokeStyle = F.rgba(k % 3 ? "#E8D3A8" : "#B99A6A", back ? 0.35 : 0.75); g.lineWidth = r * 0.07; g.stroke(); }
    g.restore();
  };
  const star = (g, type, x, y, r, t) => {
    const [hi, mid, lo] = STAR[type];
    g.save(); g.globalCompositeOperation = "lighter";
    for (const [k, a] of [[3.2, 0.08], [2.0, 0.14], [1.4, 0.22]]) {
      const ro = r + Math.min(r * (k - 1), 140 * k);
      const cg = g.createRadialGradient(x, y, r * 0.97, x, y, ro); cg.addColorStop(0, F.rgba(mid, a)); cg.addColorStop(1, F.rgba(mid, 0));
      g.fillStyle = cg; g.beginPath(); g.arc(x, y, ro, 0, TAU); g.fill();
    }
    g.restore();
    const tex = F.texture("gran-" + type, 256, 256, (c, w, h) => {   // tileable: blobs wrap around the edges
      c.fillStyle = lo; c.fillRect(0, 0, w, h); const R = F.rng(F.hash(type));
      for (let k = 0; k < 520; k++) {
        const x = R() * w, y = R() * h, r = 5 + R() * 16, col = R() < 0.5 ? mid : hi, a = 0.25 + R() * 0.45;
        for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
          const gr = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, F.rgba(col, a)); gr.addColorStop(1, F.rgba(col, 0));
          c.fillStyle = gr; c.fillRect(x + ox - r, y + oy - r, 2 * r, 2 * r);
        }
      }
    });
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    const s = Math.min((r * 2.6) / 256, 3.2), ox = (t * 6) % 256;
    g.translate(x, y); g.scale(s, s); g.fillStyle = g.createPattern(tex, "repeat");
    g.translate(-ox, -ox * 0.4); const ext = (r + 4) / s; g.fillRect(-ext + ox, -ext + ox * 0.4, ext * 2, ext * 2); g.restore();
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    const ld = g.createRadialGradient(x, y, r * 0.2, x, y, r); ld.addColorStop(0, F.rgba(hi, 0.35)); ld.addColorStop(0.75, F.rgba(mid, 0)); ld.addColorStop(1, F.rgba(lo, 0.75));
    g.fillStyle = ld; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore();
  };
  const blackhole = (g, x, y, r, t) => {
    g.save(); g.globalCompositeOperation = "lighter";
    for (let k = 0; k < 40; k++) {
      const a = k / 40 * TAU + t * 0.6; g.beginPath(); g.ellipse(x, y, r * (1.6 + 0.6 * Math.sin(k)), r * 0.42, -0.2, a, a + 0.5);
      g.strokeStyle = F.rgba(k % 2 ? "#FFB347" : "#FFE6B0", 0.25); g.lineWidth = r * 0.06; g.stroke();
    }
    g.restore(); F.circle(g, x, y, r, "#000"); F.circle(g, x, y, r * 1.04, null, F.rgba("#FFD58A", 0.7), r * 0.04);
  };
  const craft = (g, x, y, r, t) => {
    g.save(); g.translate(x, y); g.rotate(Math.sin(t * 0.4) * 0.15); const s = r / 40; g.scale(s, s);
    g.fillStyle = "#2B3F8F"; g.strokeStyle = C.cyan; g.lineWidth = 2.5 / s * 0.6;
    for (const sx of [-1, 1]) { g.fillRect(sx * 30 - (sx > 0 ? 0 : 52), -12, 52, 24); g.strokeRect(sx * 30 - (sx > 0 ? 0 : 52), -12, 52, 24);
      for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(sx * 30 + sx * k * 13, -12); g.lineTo(sx * 30 + sx * k * 13, 12); g.stroke(); } }
    g.fillStyle = "#D8DCEB"; F.rrect(g, -22, -20, 44, 40, 6); g.fill(); g.fillStyle = "#E8B04A"; F.rrect(g, -22, -20, 44, 14, 6); g.fill();
    g.beginPath(); g.ellipse(0, -34, 16, 6, 0, 0, TAU); g.fillStyle = "#EEF2FF"; g.fill(); g.beginPath(); g.moveTo(0, -28); g.lineTo(0, -20); g.strokeStyle = "#EEF2FF"; g.stroke();
    g.restore();
  };
  const astronaut = (g, x, y, r, t) => {
    g.save(); g.translate(x, y); g.rotate(Math.sin(t * 0.5) * 0.25 + t * 0.05); const s = r / 50; g.scale(s, s);
    g.fillStyle = "#E9ECF5"; g.strokeStyle = "#9AA3C8"; g.lineWidth = 2;
    const limb = (x1, y1, x2, y2, w) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineCap = "round"; g.lineWidth = w; g.strokeStyle = "#E9ECF5"; g.stroke(); };
    const sw = Math.sin(t * 1.3) * 6;
    limb(-14, 0, -34, 18 + sw, 13); limb(14, 0, 34, 16 - sw, 13); limb(-8, 26, -16, 54 - sw, 14); limb(8, 26, 18, 52 + sw, 14);
    g.fillStyle = "#C9CFE6"; F.rrect(g, -26, -8, 16, 30, 5); g.fill();
    g.fillStyle = "#E9ECF5"; F.rrect(g, -18, -10, 36, 40, 12); g.fill();
    F.circle(g, 0, -26, 19, "#E9ECF5"); g.beginPath(); g.ellipse(2, -26, 13, 10, 0, 0, TAU); g.fillStyle = "#1B2A5A"; g.fill();
    g.beginPath(); g.ellipse(-3, -30, 5, 3, -0.5, 0, TAU); g.fillStyle = "rgba(255,255,255,0.6)"; g.fill();
    g.restore();
  };

  // ---------------------------------------------------------------- sky
  const nebula = () => F.texture("neb", 270, 480, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const n = F.fbm(x / 70, y / 70, 5, 5), m = F.fbm(x / 40 + 9, y / 40, 9, 3), a = F.clamp(n * 1.3 + 0.15);
      const k = (y * w + x) * 4; img.data[k] = 40 + 60 * m; img.data[k + 1] = 30 + 20 * a; img.data[k + 2] = 90 + 70 * a; img.data[k + 3] = 255 * a * 0.55;
    }
    g.putImageData(img, 0, 0);
  });
  const sky = (g, t, cam = { x: 0, y: 0, z: 1 }, o = {}) => {
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, C.void); bg.addColorStop(1, o.floor || C.deep);
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.save(); g.globalAlpha = o.neb == null ? 0.55 : o.neb; const zn = Math.pow(cam.z || 1, 0.06);
    g.translate(W / 2, H / 2); g.scale(zn * 4.2, zn * 4.2); g.drawImage(nebula(), -135 - (cam.x || 0) * 0.004 - t * 0.6, -240 - (cam.y || 0) * 0.004); g.restore();
    const layers = [[260, 0.04, 1.1, 0.5], [160, 0.1, 1.7, 0.75], [60, 0.22, 2.6, 1]];
    layers.forEach(([n, d, size, bright], L) => {
      const z = Math.pow(cam.z || 1, d), TW = W * 1.6, TH = H * 1.3;
      F.each(n, 91 + L * 13, (i, a, b, c2, e) => {
        let x = (a * TW - (cam.x || 0) * d * 0.05 - t * 3 * d) % TW; if (x < 0) x += TW;
        let y = (b * TH - (cam.y || 0) * d * 0.05) % TH; if (y < 0) y += TH;
        x = (x - TW / 2) * z + W / 2; y = (y - TH / 2) * z + H / 2;
        if (x < -10 || x > W + 10 || y < -10 || y > H + 10) return;
        const tw = 0.75 + 0.25 * Math.sin(t * (1.2 + c2 * 2) + e * 20);
        const col = c2 < 0.12 ? "#FFD7A0" : c2 < 0.2 ? "#A9D2FF" : C.cream;
        g.globalAlpha = bright * tw * (0.35 + 0.65 * e); F.circle(g, x, y, size * (0.4 + e * 0.8) * Math.min(z, 2), col);
      });
    });
    g.globalAlpha = 1;
  };

  // ---------------------------------------------------------------- instrument layer
  const tag = (g, s, x, y, a = 1, align = "left") => F.text(g, String(s).toUpperCase(), x, y, { family: FONT.d, size: 24, weight: 500, color: C.cyan, ls: 4, alpha: a, align });
  const label = (g, tg, line, x, y, p, align = "left") => {
    if (p <= 0) return;
    tag(g, tg, x, y - 46, F.tw(p, 0, 0.4), align);
    F.rise(g, line, x, y, F.seg(p, 0.1, 0.8), { family: FONT.d, size: 50, weight: 700, color: C.cream, align });
  };
  /** leader from a body edge to a label */
  const leader = (g, x1, y1, x2, y2, p) => {
    if (p <= 0) return;
    const mid = [x2 + (x1 < x2 ? -40 : 40), y2];
    F.stroke(g, [[x1, y1], mid, [x2, y2]], C.cyan, 2.5, F.tw(p, 0, 1, E.out3));
    F.circle(g, x1, y1, 6 * F.tw(p, 0, 0.3, E.back), null, C.cyan, 2.5);
  };
  /** rotating reticle ring around a body */
  const reticle = (g, x, y, r, t, p) => {
    if (p <= 0) return;
    g.save(); g.translate(x, y); g.rotate(t * 0.08); g.globalAlpha = p * 0.8;
    g.strokeStyle = C.cyan; g.lineWidth = 2;
    g.beginPath(); g.arc(0, 0, r, -0.6, -0.6 + TAU * 0.82 * E.out3(p)); g.stroke();
    for (let k = 0; k < 72; k++) { const a = (k / 72) * TAU, l = k % 6 ? 8 : 18; if (a > TAU * 0.82 * E.out3(p) - 0.6 + 0.6) continue;
      g.beginPath(); g.moveTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a) * (r + l), Math.sin(a) * (r + l)); g.stroke(); }
    g.restore();
  };
  /** the recurring field-of-view readout, top left under the Shorts header */
  const fov = (g, txt, a = 1) => {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a;
    tag(g, "field of view", 70, 250, 0.8);
    F.text(g, txt, 70, 300, { family: FONT.d, size: 40, weight: 700, color: C.cream });
    g.restore();
  };
  const sizeTxt = (v) => (v >= 1e6 ? F.num(v / 1e6, 1) + " million km" : v >= 1e3 ? F.num(v, 0) + " km" : F.num(v, v < 10 ? 1 : 0) + " km");

  // ---------------------------------------------------------------- shots
  const shots = {};

  /** [body: Venus | label ; type=venus] — a world turns into sunlight, the instrument reads it */
  shots.body = (g, s, t, e) => {
    const name = F.arg(s, 0, "Earth"), type = typeOf(name, s.kv.type), [sp0, sp1] = F.spoken(s);
    const cam = CAM(F.lerp(-20, 30, e.p), 0, F.lerp(0.92, 1.12, E.io2(e.p)));
    sky(g, t, cam);
    const lit = s.i === 0 ? F.lerp(0.55, 1, F.tw(t, 0, 0.9)) : F.tw(t, s.t0 - 0.2, s.t0 + 1.6, E.io3);
    F.cam(g, cam, 1, () => {
      const r = STAR[type] ? 300 : 330;
      sphere(g, type, W / 2, CY, r, t, { lit });
      reticle(g, W / 2, CY, r + 40, t, F.tw(t, s.t0 + 0.4, s.t0 + 1.4));
      const lt = F.cueText(s, F.arg(s, 1, name), sp0 + 0.6);
      const lb = F.arg(s, 1, "");   // a line that points at no label is not drawn
      if (!F.look || (lb && !F.reframed)) leader(g, W / 2 + r * 0.55, CY + r * 0.83, 250, CY + r + 160, F.seg(t, lt - 0.1, lt + 0.5));
    });
    const lt = F.cueText(s, F.arg(s, 1, name), sp0 + 0.6);
    label(g, name, F.arg(s, 1, ""), 120, CY + 520, F.seg(t, lt, lt + 0.7));
  };

  /** [scale: Earth | 1 | Sun | 109 ; unit=Earths across] — start at A, pull back in log space until B fits */
  shots.scale = (g, s, t, e) => {
    const an = F.arg(s, 0, "Earth"), bn = F.arg(s, 2, "Sun"), av = (F.parseNum(F.arg(s, 1, "1")) || { v: 1 }).v || 1;
    const bv = (F.parseNum(F.arg(s, 3, "100")) || { v: 100 }).v, R = Math.max(1.2, bv / av);
    const at = typeOf(an, s.kv.a), bt = typeOf(bn, s.kv.b);
    const [sp0, sp1] = F.spoken(s), tb = Math.min(F.cueText(s, bn, F.lerp(s.t0, s.t1, 0.3)), F.lerp(sp0, sp1, 0.28));
    const rA = 1, gap = 0.6, ax = -(R + gap + rA), bx = 0;
    const zA = 150, zB = 300 / R;
    const pz = F.tw(t, tb - 0.4, Math.min(s.t1 - 0.4, tb + 3.2), E.io5);
    const creep = 1 + 0.12 * F.tw(t, s.t0, tb, E.io2) - 0.06 * F.tw(t, tb + 3.2, s.t1, E.io2);   // never still: a slow push before, a slow drift after
    const z = Math.exp(F.lerp(Math.log(zA), Math.log(zB), pz)) * creep;
    const cx = F.lerp(ax + 0.1, -R * 0.35 - (gap + rA) * 0.5, pz);
    sky(g, t, { x: cx, y: 0, z: z / 40 });
    const S = (wx) => W / 2 + (wx - cx) * z;
    sphere(g, bt, S(bx), CY, R * z, t, { lit: 1 });
    sphere(g, at, S(ax), CY, rA * z, t, { lit: 1, rot: t * 0.3 });
    // measuring line across B, ticked, appears once B is revealed
    const pm = F.tw(t, tb + 1.2, tb + 2.6, E.out3);
    if (pm > 0) {
      const y = CY + R * z + 70, x1 = S(bx - R), x2 = S(bx - R + 2 * R * pm);
      F.stroke(g, [[x1, y], [x2, y]], C.cyan, 3);
      F.stroke(g, [[x1, y - 16], [x1, y + 16]], C.cyan, 3);
      const n = Math.min(40, Math.round(R)); for (let k = 0; k <= n * pm; k++) { const x = F.lerp(S(bx - R), S(bx + R), k / n); F.stroke(g, [[x, y - 8], [x, y + 8]], C.cyanDim, 2); }
      const dec = bv / av < 10 && Math.abs(bv - Math.round(bv)) > 0.01 ? 1 : 0;   // 2.5 is never shown as 3
      F.text(g, F.num(F.lerp(av, bv, pm), dec) + "×", W / 2, y + 100, { family: FONT.d, size: 92, weight: 700, color: C.cream, align: "center" });
      tag(g, s.kv.unit || `${an} widths`, W / 2, y + 150, F.seg(pm, 0.2, 0.6), "center");
    }
    // A's tag while we are close on it
    const pa = 1 - F.seg(pz, 0.05, 0.3);
    if (pa > 0) { leader(g, S(ax) + zA * 0.7, CY + zA * 0.75, 260, CY + 330, pa * F.seg(t, s.t0 + 0.3, s.t0 + 1)); label(g, "scale 1", an, 120, CY + 430, pa * F.seg(t, s.t0 + 0.4, s.t0 + 1.2)); }
    if (DIAM[at]) fov(g, sizeTxt((W / z) * DIAM[at] / 2), F.seg(t, s.t0 + 0.2, s.t0 + 0.8));
  };

  /** [fill: 1.3 million | Earths fill the Sun ; small=earth ; big=sun] — the small body pours in until the big one is full */
  shots.fill = (g, s, t, e) => {
    const big = typeOf(s.kv.big || "sun"), small = typeOf(s.kv.small || "earth"), num = F.pnum(F.arg(s, 0, "1000"), 1000);
    const [sp0, sp1] = F.spoken(s), R = 360, cx = W / 2, cy = CY;
    const cam = CAM(0, F.lerp(-30, 0, e.p), F.lerp(1.06, 0.96, E.io2(e.p)));
    sky(g, t, cam);
    F.cam(g, cam, 1, () => {
      // the big body as a glowing shell
      g.save(); g.globalAlpha = 0.5; sphere(g, big, cx, cy, R, t); g.restore();
      F.circle(g, cx, cy, R, null, F.rgba(C.sun, 0.9), 3);
      const r = 15, pts = [];
      for (let y = cy + R - r; y > cy - R; y -= r * 1.74) for (let x = cx - R; x < cx + R; x += r * 2.02) {
        const ox = (Math.round((cy + R - y) / (r * 1.74)) % 2) * r;
        const px = x + ox, py = y; if (Math.hypot(px - cx, py - cy) < R - r) pts.push([px, py]);
      }
      const pf = F.tw(t, sp0 + 0.2, sp1 - 0.2, E.io2), shown = Math.floor(pts.length * pf);
      pts.forEach(([px, py], k) => {
        if (k > shown) return;
        const born = k / pts.length, fall = F.clamp((pf - born) * 18);
        const y = F.lerp(cy - R - 260 - (k % 7) * 30, py, E.out3(fall));
        sphere(g, small, px, y, r * 0.92, t, { lit: 1, atmos: null });
      });
      // pour stream
      if (pf > 0 && pf < 1) F.each(30, 5, (i, a, b) => { const yy = cy - R - 300 + ((t * 600 + a * 400) % 420); F.circle(g, cx + (b - 0.5) * 60, yy, 5, C.cream); });
    });
    const pf = F.tw(t, sp0 + 0.2, sp1 - 0.2, E.io2);
    if (pf > 0.05) F.text(g, num.head + F.num(num.v * pf, num.dec) + num.tail, W / 2, CY + R + 150, { family: FONT.d, size: 118, weight: 700, color: C.cream, align: "center" });
    tag(g, F.arg(s, 1, ""), W / 2, CY + R + 210, F.seg(t, sp0, sp0 + 0.6), "center");
  };

  /** [orbit: Earth | ISS | label] — something circles a world; the camera tilts the plane as it goes */
  shots.orbit = (g, s, t, e) => {
    const cn = F.arg(s, 0, "Earth"), on = F.arg(s, 1, "craft"), ct = typeOf(cn, s.kv.center), ot = typeOf(on, s.kv.orbiter || "craft");
    const tilt = F.lerp(0.22, 0.42, F.smooth(e.p)), rx = F.look ? 365 : 400, ry = rx * tilt, cx = W / 2, cy = CY, r = F.look ? 172 : 190;
    const cam = CAM(0, 0, F.lerp(0.95, 1.08, e.p), F.lerp(-0.08, 0.05, e.p));
    sky(g, t, cam);
    F.cam(g, cam, 1, () => {
      const ang = F.look ? F.lerp(-0.35, Math.PI + 0.35, F.seg(t, s.t0, s.t1)) : (t - s.t0) * 0.9 + 0.4,   // it passes in front of the star, never hidden behind it
        ox = cx + Math.cos(ang) * rx, oy = cy + Math.sin(ang) * ry, front = Math.sin(ang) > 0;
      const ring = (half) => { g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, half ? 0 : Math.PI, half ? Math.PI : TAU); g.strokeStyle = F.rgba(C.cyan, 0.7); g.lineWidth = 2.5; g.setLineDash([10, 12]); g.stroke(); g.setLineDash([]); };
      ring(false);
      // trail behind the orbiter
      for (let k = 1; k < 26; k++) { const a = ang - k * 0.05; F.circle(g, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 7 * (1 - k / 26), F.rgba(C.cream, 0.5 * (1 - k / 26))); }
      if (!front) sphere(g, ot, ox, oy, 46, t);
      sphere(g, ct, cx, cy, r, t, { lit: 1 });
      ring(true);
      if (front) sphere(g, ot, ox, oy, 46, t);
      // falling-around arrows: velocity (cyan) and pull (amber)
      const pa = F.tw(t, F.cueText(s, F.arg(s, 2, on), s.t0 + 1), F.cueText(s, F.arg(s, 2, on), s.t0 + 1) + 0.6);
      if (pa > 0 && (!F.look || /fall|pull|gravity|speed|sideways|miss/i.test(s.text || F.arg(s, 2, "")))) {   // the two arrows only where the words are about them
        const vx = -Math.sin(ang) * rx, vy = Math.cos(ang) * ry, vl = Math.hypot(vx, vy);
        F.stroke(g, [[ox, oy], [ox + vx / vl * 150 * pa, oy + vy / vl * 150 * pa]], C.cyan, 5);
        F.stroke(g, [[ox, oy], [F.lerp(ox, cx, 0.32 * pa), F.lerp(oy, cy, 0.32 * pa)]], C.amber, 5);
      }
    });
    const lt = F.cueText(s, F.arg(s, 2, ""), s.t0 + 0.8);
    label(g, on, F.arg(s, 2, ""), 120, CY + 560, F.seg(t, lt, lt + 0.7));
  };

  /** [travel: Sun | Earth | 8 minutes ; what=light] — a pulse crosses the gap; the camera tracks it */
  shots.travel = (g, s, t, e) => {
    const an = F.arg(s, 0, "Sun"), bn = F.arg(s, 1, "Earth"), at = typeOf(an), bt = typeOf(bn), [sp0, sp1] = F.spoken(s);
    const A = [0, 300], B = [2600, -500], ctrl = [1300, -620];
    const path = Array.from({ length: 80 }, (_, k) => { const u = k / 79; return [(1 - u) * (1 - u) * A[0] + 2 * (1 - u) * u * ctrl[0] + u * u * B[0], (1 - u) * (1 - u) * A[1] + 2 * (1 - u) * u * ctrl[1] + u * u * B[1]]; });
    const pt = F.tw(t, sp0 + 0.3, sp1 - 0.1, E.io3), [px, py] = F.along(path, pt);
    const cam = { x: F.lerp(A[0] + 200, B[0] - 200, F.tw(t, sp0, sp1 + 0.3, E.io3)), y: F.lerp(A[1] - 100, B[1] + 100, F.tw(t, sp0, sp1 + 0.3, E.io3)), z: F.look ? F.lerp(0.72, 0.9, F.tw(t, F.lerp(sp0, sp1, 0.55), sp1 + 0.3, E.io2)) : 0.62 }, near = F.look ? 1.25 : 1;
    sky(g, t, { x: cam.x * 2, y: cam.y * 2, z: 1 });
    F.cam(g, cam, 1, () => {
      F.stroke(g, path, F.rgba(C.cyan, 0.35), 3, 1, { dash: [6, 18] });
      F.stroke(g, path, C.cyan, F.look ? 8 : 5, pt);
      if (F.look) { g.save(); g.globalCompositeOperation = "lighter"; for (let k = 0; k < 46; k++) { const u = (k / 46 + t * 0.16) % 1; if (u > pt) continue; const [ax, ay] = F.along(path, u); F.circle(g, ax + Math.sin(k * 7.1) * 34, ay + Math.cos(k * 5.3 + t) * 34, 5 + (k % 4) * 3, F.rgba(k % 3 ? C.cyan : C.sun, 0.75)); } g.restore(); }   // the light itself streams along the way
      sphere(g, at, A[0], A[1], (STAR[at] ? 260 : 150) * near, t);
      sphere(g, bt, B[0], B[1], STAR[bt] ? 260 * near : F.look ? 270 : 120, t);
      if (pt > 0 && pt < 1) { g.save(); g.globalCompositeOperation = "lighter"; for (let k = 0; k < 4; k++) F.circle(g, px, py, 14 + k * 14, F.rgba(C.sun, 0.25 - k * 0.05)); g.restore(); F.circle(g, px, py, 10, "#fff"); }
    });
    const lbl = F.arg(s, 2, ""), pn = F.parseNum(lbl);
    if (pn) F.text(g, pn.head + F.num(pn.v * pt, pn.dec) + pn.tail, W / 2, 330, { family: FONT.d, size: 104, weight: 700, color: C.cream, align: "center" });
    else F.rise(g, lbl, W / 2, 330, F.seg(t, sp0, sp0 + 0.6), { family: FONT.d, size: 80, weight: 700, color: C.cream, align: "center" });
    tag(g, `${s.kv.what || "light"} · ${an} → ${bn}`, W / 2, 390, F.seg(t, sp0, sp0 + 0.6), "center");
  };

  /** [surface: Venus | label ; temp=465°C ; pressure=90×] — standing on the world, the crane comes down into its sky */
  /** the world a ground shot stands on: its own name, `type=`, else the world the film is about ("Olympus Mons" is on Mars) */
  const groundOf = (s, name) => {
    const own = typeOf(name, s.kv.type || s.kv.body); if (own !== "rocky") return own;
    const all = F.data.shots.map((q) => q.kv.type || q.kv.body || (q.kind === "surface" || q.kind === "body" ? F.arg(q, 0, "") : "")).filter(Boolean).map((x) => typeOf(x)).filter((x) => ["venus", "mars", "moon", "earth"].includes(x));
    return all[0] || own;
  };
  shots.surface = (g, s, t, e) => {
    const name = F.arg(s, 0, "Venus"), type = groundOf(s, name), [sp0, sp1] = F.spoken(s);
    // the head turns on "left" and "right"; with neither, it scans the horizon
    const cl = F.cue(s, "left", -1), cr = F.cue(s, "right", -1), pan = cl >= 0 || cr >= 0 ? F.lerp(0, -1, cl >= 0 ? F.tw(t, cl - 0.1, cl + 0.35, E.io2) : 0) + (cr >= 0 ? (cl >= 0 ? 2 : 1) * F.tw(t, cr - 0.1, cr + 0.5, E.io2) : 0) - F.tw(t, Math.max(cl, cr) + 1.1, Math.max(cl, cr) + 1.9, E.io2) * (cr > cl ? 1 : -1) : Math.sin((t - sp0) * 1.1) * 0.7;
    const skyc = { venus: ["#2A1406", "#B8571E", "#F2A04A"], mars: ["#1F1020", "#8E4A3A", "#D99A6C"], moon: ["#000", "#05060F", "#0B0E22"], earth: ["#0B2A6A", "#3F86E0", "#BFE0FF"] }[type] || ["#05060F", "#151C4A", "#2A2F5A"];
    const crane = F.tw(t, s.t0 - 0.3, s.t0 + 1.3, E.out3), camY = F.lerp(-420, 0, crane);
    // sun=set: the sun goes down behind the ridges. On Mars the dust keeps the blue light around it, on Earth the red
    const down = s.kv.sun === "down", dusk = down ? 1 : s.kv.sun === "set" ? F.tw(t, s.t0 - 0.2, s.t1, E.io2) : -1, fade = down ? F.lerp(1, 0.4, E.io2(e.p)) : 1, glow = type === "mars" ? ["#EAF6FF", "#7FC4FF", "#3E86D8"] : ["#FFF1C9", "#FFB04A", "#F0562E"];
    if (dusk >= 0) { const to = type === "mars" ? ["#14121F", "#4B4350", "#6F88A6"] : ["#141536", "#7A3A5E", "#F08A4A"]; for (let k = 0; k < 3; k++) skyc[k] = F.mix(skyc[k], to[k], 0.45 + 0.55 * dusk); }
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, skyc[0]); gr.addColorStop(0.55, skyc[1]); gr.addColorStop(1, skyc[2]);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (type === "moon") sky(g, t, { x: 0, y: camY, z: 1 }, { neb: 0.2, floor: "#05060F" });
    // dim sun behind the haze
    const sx = (dusk >= 0 ? 700 : 760) - pan * 160, sy = down ? 1330 + 60 * e.p : dusk >= 0 ? F.lerp(s.low ? 780 : 560, 1010, dusk) - camY * 0.3 : 420 - camY * 0.3;
    if (dusk >= 0) {
      const hal = (r, c, a) => { const q = g.createRadialGradient(sx, sy, 0, sx, sy, r); q.addColorStop(0, F.rgba(c, a)); q.addColorStop(0.35, F.rgba(c, a * 0.45)); q.addColorStop(1, F.rgba(c, 0)); g.fillStyle = q; g.fillRect(0, 0, W, H); };
      hal(900, glow[2], 0.75 * fade); hal(down ? 640 : 520, glow[1], 0.85 * fade); hal(190, glow[0], 0.95 * fade); F.circle(g, sx, sy, type === "mars" ? 40 : 60, "#FFFFFF");
    } else { g.save(); g.globalCompositeOperation = "lighter"; for (let k = 0; k < 4; k++) F.circle(g, sx, sy, 60 + k * 70, F.rgba("#FFE3A0", 0.10 - k * 0.02)); g.restore(); }
    // cloud decks (venus/mars dust)
    for (let L = 0; L < 3; L++) {
      g.save(); g.globalAlpha = type === "moon" ? 0 : dusk >= 0 ? 0.05 : 0.18 + L * 0.06;
      g.fillStyle = L % 2 ? "#FFE1B0" : "#7A3A14";
      g.beginPath(); g.moveTo(0, 0);
      for (let x = 0; x <= W; x += 30) g.lineTo(x, 300 + L * 230 - camY * (0.2 + L * 0.15) + F.fbm(x / 260 + t * 0.05 * (L + 1), L, 3) * 70);
      g.lineTo(W, 0); g.closePath(); g.fill(); g.restore();
    }
    // ground: three ridges with parallax, then the near ground
    const ground = { venus: ["#3A1A08", "#5E2C10", "#7E4018"], mars: ["#4A1E14", "#7A3424", "#A24E33"], moon: ["#2A2B38", "#4A4C5E", "#7A7C90"], earth: ["#1E3A2A", "#2E5A3A", "#4E7A4A"] }[type] || ["#222", "#333", "#444"];
    if (dusk >= 0) for (let k = 0; k < 3; k++) ground[k] = F.mix(ground[k], "#120D16", 0.35 + 0.3 * dusk);
    ground.forEach((col, L) => {
      const base = 1080 + L * 150 - camY * (0.4 + L * 0.3);
      g.fillStyle = col; g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W; x += 20) g.lineTo(x, base + F.fbm((x + pan * (220 + L * 240) + 2000) / (300 - L * 70), L * 3.7, 8, 4) * (120 - L * 30));
      g.lineTo(W, H); g.closePath(); g.fill();
    });
    // heat shimmer lines
    for (let k = 0; k < 6; k++) {
      const y = 1180 + k * 50 - camY; g.beginPath();
      for (let x = 0; x <= W; x += 16) g.lineTo(x, y + Math.sin(x / 40 + t * 3 + k) * 4);
      g.strokeStyle = F.rgba("#FFD9A0", 0.08); g.lineWidth = 2; g.stroke();
    }
    // dust on the wind: long streaks, so the air never stands still
    if (type !== "moon") F.each(26, 7, (i, a1, b1, c1) => { const v = 260 + c1 * 520, x = ((a1 * 1700 + t * v) % 1700) - 300, y = 640 + b1 * 900 - camY * 0.8; g.strokeStyle = F.rgba("#FFE1B8", 0.10 + c1 * 0.22); g.lineWidth = 2 + c1 * 4; g.lineCap = "round"; g.beginPath(); g.moveTo(x - pan * 300, y); g.lineTo(x + 70 + c1 * 160 - pan * 300, y - 6); g.stroke(); });
    // you: an astronaut who looks where the voice says; a place nobody can stand on keeps its probe
    if (type === "earth" && dusk >= 0) {   // home: a house with its lights on and a tree
      const k = 1.15, bx = W / 2 - 130 - pan * 60, by = 1330 - camY * 1.1, D = "#150E18"; g.save(); g.translate(bx, by); g.scale(k, k); g.fillStyle = D;
      g.fillRect(-130, -170, 260, 210); g.beginPath(); g.moveTo(-175, -160); g.lineTo(0, -300); g.lineTo(175, -160); g.closePath(); g.fill(); g.fillRect(70, -300, 38, 110);
      g.fillStyle = "#FFC45C"; g.fillRect(-88, -118, 56, 60); g.fillRect(32, -118, 56, 60); g.fillStyle = D; g.fillRect(-62, -118, 5, 60); g.fillRect(58, -118, 5, 60);
      g.strokeStyle = D; g.lineWidth = 24; g.lineCap = "round"; g.beginPath(); g.moveTo(330, 50); g.quadraticCurveTo(324, -90, 338, -210); g.stroke();
      for (const [x, y, r] of [[330, -290, 92], [262, -226, 66], [402, -232, 70], [340, -200, 74]]) F.circle(g, x + Math.sin(t * 1.1 + x) * 4, y, r, D);
      g.restore();
    } else if (type === "venus" || !/\b(you|your|astronauts?|person|people|stand|standing|feet|walk|walked)\b/i.test(s.text) && !(cl >= 0 || cr >= 0)) {
      g.save(); g.translate(W / 2 - pan * 60, 1290 - camY * 1.1); g.scale(1.9, 1.9); g.fillStyle = "#1A0C06"; g.strokeStyle = "#1A0C06"; g.lineWidth = 7;
      g.beginPath(); g.ellipse(0, -70, 78, 56, 0, 0, TAU); g.fill(); g.fillRect(-100, -36, 200, 20); g.fillStyle = C.amber; g.fillRect(-34, -84, 68, 10);
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 56, -24); g.lineTo(d * 118, 30); g.stroke(); }
      g.beginPath(); g.moveTo(0, -120); g.lineTo(pan * 14, -190); g.stroke(); F.circle(g, pan * 14, -196, 11, Math.sin(t * 5) > 0 ? "#FF5A3C" : "#5A1A10"); g.restore();
    } else {
    const ax = W / 2 - pan * 60, ay = 1300 - camY * 1.1, suit = "#EFE6D6", shade = "#B9A88F", bob = Math.sin(t * 2.2) * 3;
    g.save(); g.translate(ax, ay + bob); g.scale(1.5, 1.5);
    g.save(); g.globalAlpha = 0.35; F.circle(g, 0, 0, 1, "#000"); g.beginPath(); g.ellipse(20, 6, 120, 14, 0, 0, TAU); g.fillStyle = "#000"; g.fill(); g.restore();
    g.fillStyle = shade; F.rrect(g, -62 - pan * 14, -262, 124, 130, 22); g.fill();                                     // the pack
    g.fillStyle = suit; for (const d of [-1, 1]) { F.rrect(g, d * 28 - 23, -118, 46, 118, 16); g.fill(); g.fillStyle = shade; F.rrect(g, d * 30 - 29, -20, 58, 24, 10); g.fill(); g.fillStyle = suit; }
    F.rrect(g, -56, -252, 112, 150, 34); g.fill();
    g.strokeStyle = suit; g.lineWidth = 34; g.lineCap = "round"; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 50, -226); g.lineTo(d * 82, -176); g.lineTo(d * 74, -124 + Math.sin(t * 2.2 + d) * 5); g.stroke(); }
    g.fillStyle = C.amber; g.fillRect(-26, -204, 22, 12); g.fillStyle = "#C8452F"; g.fillRect(4, -204, 22, 12);
    F.circle(g, 0, -300, 62, suit); g.save(); g.beginPath(); g.arc(0, -300, 62, 0, TAU); g.clip(); g.fillStyle = "#1A1430"; g.beginPath(); g.ellipse(pan * 30, -298, 46 - Math.abs(pan) * 6, 40, 0, 0, TAU); g.fill(); g.strokeStyle = F.rgba(C.amber, 0.9); g.lineWidth = 6; g.beginPath(); g.arc(pan * 30, -298, 30, Math.PI * 1.1, Math.PI * 1.5); g.stroke(); g.restore();
    g.restore();
    }
    // gauges
    const ga = F.tw(t, sp0 + 0.4, sp0 + 1.6);
    const gauge = (x, y, lbl, txt, frac) => {
      if (ga <= 0) return;
      g.save(); g.globalAlpha = ga; g.strokeStyle = F.rgba(C.cream, 0.35); g.lineWidth = 10; g.beginPath(); g.arc(x, y, 90, Math.PI * 0.8, Math.PI * 2.2); g.stroke();
      g.strokeStyle = C.amber; g.beginPath(); g.arc(x, y, 90, Math.PI * 0.8, Math.PI * 0.8 + Math.PI * 1.4 * frac * ga); g.stroke();
      const pn = F.parseNum(txt); F.text(g, pn ? pn.head + F.num(pn.v * ga, pn.dec) + pn.tail : txt, x, y + 18, { family: FONT.d, size: 50, weight: 700, color: C.cream, align: "center" });
      tag(g, lbl, x, y + 128, 1, "center"); g.restore();
    };
    const two = s.kv.temp && s.kv.pressure;   // the gauges stay clear of the helmet and inside the closer framings
    if (s.kv.temp) gauge(two ? 350 : W / 2, 480, "surface temp", s.kv.temp, 0.92);
    if (s.kv.pressure) gauge(two ? 730 : W / 2, 480, "pressure", s.kv.pressure, 0.85);
    const lt = F.cueText(s, F.arg(s, 1, name), sp0 + 1);
    label(g, name, F.arg(s, 1, ""), 120, CY + 620, F.seg(t, lt, lt + 0.7));
    F.vignette(g, 0.45);
  };

  /** [lineup: Red dwarf=0.3 | Sun=1 | Giant=100 ; mark=Sun] — bodies in a row at true size; the camera trucks to the biggest */
  shots.lineup = (g, s, t, e) => {
    const items = [];
    for (let k = 0; k + 1 < s.args.length; k += 2) items.push({ n: s.args[k], v: (F.parseNum(s.args[k + 1]) || { v: 1 }).v || 1, type: typeOf(s.args[k]) });
    if (!items.length) return;
    const mxv = Math.max(...items.map((it) => Math.abs(it.v))) || 1;   // only the ratios matter: keep sizes finite
    items.forEach((it) => { it.v = Math.max(Math.abs(it.v) / mxv, 0.002) * 10; });
    let x = 0; const gap = 0.6;
    items.forEach((it, k) => { it.x = x + it.v; x += it.v * 2 + gap * Math.max(1, it.v * 0.15); });
    const [sp0, sp1] = F.spoken(s);
    const keys = items.map((it, k) => ({ t: F.cueText(s, it.n, F.lerp(sp0, sp1, k / Math.max(1, items.length - 1))), x: it.x, z: Math.min(220 / it.v, 260) }));
    keys.sort((a, b) => a.t - b.t);
    const last = items[items.length - 1], kk = [{ t: s.t0, x: items[0].x, z: Math.min(220 / items[0].v, 260) }, ...keys,
      { t: s.t1, x: (items[0].x - items[0].v + last.x + last.v) / 2, z: 900 / (last.x + last.v - items[0].x + items[0].v) }];
    const cam = F.path(kk.map((k) => ({ ...k, y: 0 })), t);
    sky(g, t, { x: cam.x, y: 0, z: cam.z / 50 });
    const S = (wx) => W / 2 + (wx - cam.x) * cam.z;
    items.forEach((it) => sphere(g, it.type, S(it.x), CY, it.v * cam.z, t, { lit: 1 }));
    items.forEach((it, k) => {
      const sx = S(it.x), r = it.v * cam.z, a = F.clamp(1 - Math.abs(sx - W / 2) / 700);
      if (a <= 0.02 || r > 900) return;
      tag(g, it.n, sx, CY + Math.min(r, 700) + 70, a, "center");
      if (s.kv.mark && it.n.toLowerCase() === s.kv.mark.toLowerCase()) F.circle(g, sx, CY, r + 26, null, F.rgba(C.amber, a), 3);
    });
  };

  /** [readout: 465 | °C at the surface ; body=venus] — a dial reads a number in front of the world it belongs to */
  shots.readout = (g, s, t, e) => {
    const type = typeOf(s.kv.body || F.arg(s, 1, "")), num = F.parseNum(F.arg(s, 0, "0")) || { v: 0, dec: 0, head: "", tail: "" }, [sp0, sp1] = F.spoken(s);
    const cam = CAM(0, F.lerp(40, 0, e.p), F.lerp(1.0, 1.1, e.p));
    sky(g, t, cam);
    F.cam(g, cam, 0.6, () => sphere(g, type, W / 2, CY + 760, 900, t, { lit: 1, rot: t * 0.02, nod: -0.75 }));
    const p = F.tw(t, sp0 + 0.1, Math.min(sp1, sp0 + 2.2), E.out3), cx = W / 2, cy = CY - 120;
    g.save(); g.strokeStyle = F.rgba(C.cream, 0.18); g.lineWidth = 18; g.beginPath(); g.arc(cx, cy, 260, Math.PI * 0.75, Math.PI * 2.25); g.stroke();
    g.strokeStyle = C.cyan; g.beginPath(); g.arc(cx, cy, 260, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * p); g.stroke();
    for (let k = 0; k <= 30; k++) { const a = Math.PI * 0.75 + (Math.PI * 1.5 * k) / 30, l = k % 5 ? 14 : 30;
      F.stroke(g, [[cx + Math.cos(a) * 296, cy + Math.sin(a) * 296], [cx + Math.cos(a) * (296 + l), cy + Math.sin(a) * (296 + l)]], F.rgba(C.cyan, 0.6), 2); }
    const na = Math.PI * 0.75 + Math.PI * 1.5 * p; F.stroke(g, [[cx, cy], [cx + Math.cos(na) * 220, cy + Math.sin(na) * 220]], C.amber, 6); F.circle(g, cx, cy, 14, C.amber);
    g.restore();
    F.text(g, num.head + F.num(num.v * p, num.dec) + (s.kv.suffix || num.tail), cx, cy + 170, { family: FONT.d, size: 120, weight: 700, color: C.cream, align: "center" });
    tag(g, F.arg(s, 1, ""), cx, cy + 230, F.seg(t, sp0 + 0.3, sp0 + 0.9), "center");
  };

  /** [reveal: line ; body=earth] — pull back from the world until it is one point of light */
  shots.reveal = (g, s, t, e) => {
    const type = typeOf(s.kv.body || "earth"), [sp0, sp1] = F.spoken(s);
    const lines = F.wrap(g, F.arg(s, 0, ""), 860, { family: FONT.d, size: 96, weight: 700 });
    if (s.kv.sun) {   // the story ends in this sky, not in front of a planet of another colour
      shots.surface(g, { ...s, low: 1, args: [s.kv.body || "mars", ""] }, t, e);
      lines.forEach((ln, k) => F.rise(g, ln, W / 2, 330 + k * 104, F.seg(t, sp0 + 0.2 + k * 0.15, sp0 + 0.9 + k * 0.15), { family: FONT.d, size: 96, weight: 700, color: C.cream, align: "center" })); return;
    }   // two lines of title push the world down, they never lie on it
    const pz = F.tw(t, F.lerp(s.t0, sp1, 0.3), sp1 + 0.6, E.io2), tall = type === "astronaut" || type === "craft", r = Math.exp(F.lerp(Math.log(tall ? 230 : lines.length > 1 ? 340 : 430), Math.log(tall ? 90 : 118), pz)), cy = CY + (tall ? 70 : (lines.length - 1) * 80);
    const after = Math.max(0, t - sp1);   // once it is a point, the sky keeps receding and the marker keeps breathing
    sky(g, t, { x: after * 320 + pz * 60, y: after * 90, z: F.lerp(1.4, 1, pz) / (1 + after * 0.12) });
    sphere(g, type, W / 2, cy, r, t, { lit: 1 });
    if (pz > 0.85) {
      const a = F.seg(pz, 0.85, 1); F.circle(g, W / 2, cy, r + 26, null, F.rgba(C.amber, a), 3);
      const ph = (Math.max(after, t - s.t0) * 1.1) % 1; F.circle(g, W / 2, cy, r + 26 + ph * 150, null, F.rgba(C.amber, a * (1 - ph) * 0.6), 2);
      // the point is one stop on a vast orbit: the ring draws itself around the far sun and keeps turning
      const op = F.seg(t, sp1 - 1.6, sp1 + 0.6); if (op > 0) { g.save(); g.translate(W / 2 - 330, cy);
        g.beginPath(); g.ellipse(0, 0, 330, 150, 0, 0.1 - op * F.TAU * 0.98, 0.1, true); g.setLineDash([10, 16]); g.lineDashOffset = -t * 40;
        g.strokeStyle = F.rgba(C.cyan, 0.55 * op); g.lineWidth = 3; g.stroke(); g.setLineDash([]);
        F.circle(g, 0, 0, 14 + 3 * Math.sin(t * 3), F.rgba(C.amber, 0.9 * op)); g.restore(); }
    }
    if (!lines.some((ln, k) => F.lost(g, W / 2, 330 + k * 104, F.measure(g, ln, { family: FONT.d, size: 96, weight: 700 }), "center", 96)))   // a title is shown whole or not at all
    lines.forEach((ln, k) => F.rise(g, ln, W / 2, 330 + k * 104, F.seg(t, sp0 + 0.2 + k * 0.15, sp0 + 0.9 + k * 0.15), { family: FONT.d, size: 96, weight: 700, color: C.cream, align: "center" }));
  };
  shots.title = shots.reveal;

  // ---------------------------------------------------------------- the dive (every cut)
  const transition = (g, A, B, p) => {
    const za = 1 + E.in3(p) * 3.2;
    g.save(); g.translate(W / 2, CY); g.scale(za, za); g.drawImage(A, -W / 2, -CY); g.restore();
    const R = E.io3(F.seg(p, 0.15, 1)) * Math.hypot(W, H) * 0.75;
    if (R > 0) {
      g.save(); g.beginPath(); g.arc(W / 2, CY, R, 0, TAU); g.clip();
      const zb = F.lerp(0.55, 1, E.out3(F.seg(p, 0.15, 1))); g.translate(W / 2, CY); g.scale(zb, zb); g.drawImage(B, -W / 2, -CY); g.restore();
      g.beginPath(); g.arc(W / 2, CY, R, 0, TAU); g.strokeStyle = F.rgba(C.cyan, 1 - p); g.lineWidth = 4; g.stroke();
      g.beginPath(); g.arc(W / 2, CY, R + 18, 0, TAU); g.setLineDash([8, 14]); g.strokeStyle = F.rgba(C.cyan, 0.6 * (1 - p)); g.lineWidth = 2; g.stroke(); g.setLineDash([]);
    }
  };

  /** near layer: a few soft out-of-focus motes drifting past the lens */
  const motes = (g, t) => {
    g.save(); g.globalCompositeOperation = "lighter";
    F.each(9, 404, (i, a, b, c2, d) => {
      const x = ((a * W * 1.4 + t * (14 + 30 * c2)) % (W * 1.4)) - W * 0.2, y = b * H * 0.75 + Math.sin(t * 0.3 + d * 9) * 30, r = 18 + 50 * c2;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, F.rgba(C.cream, 0.07 + 0.05 * d)); gr.addColorStop(1, F.rgba(C.cream, 0));
      g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    });
    g.restore();
  };
  const overlay = (g, t) => {
    motes(g, t);
    F.vignette(g, 0.4, "#000", 0.5);
    F.captions(g, t, { family: FONT.d, size: 52, weight: 700, color: C.cream, hi: C.cyan, y: 1475, maxWords: 4, maxChars: 24, enter: "rise",
      shadow: "rgba(0,0,0,0.8)", blur: 14 });
    F.grain(g, t, 0.05, 3);
  };

  const API = { C, FONT, sphere: (g, type, x, y, r, t) => sphere(g, type, x, y, r, t), craft, astronaut };
  const adopt = (n, fn) => { KNOWN.add(n); BODY[n] = fn; };
  F.kits["ch01-space"] = { dull: ["surface", "readout", "travel", "scale", "reveal"], theme: { bg: C.void, ink: C.cream, hot: C.amber, hotText: C.cyan, family: FONT.d, weight: 700, text: FONT.t, textWeight: 600 },
    shots, transition, overlay, adopt, api: API, fallback: "body", xfade: 0.7, ground: C.void };
})();
