/* ch07-maps — "Folded Plotter Atlas" (docs/production/art-direction/ch07-maps.md)
 * Real borders (Natural Earth via world-atlas, projected with d3-geo) are pen-plotted on map
 * paper: lines draw themselves, land is filled with plotter hatching, sea glass water sits
 * under a graticule. Where real data has no detail (enclaves, parcels) the film switches to a
 * clearly labelled schematic in the same ink. The camera flies globe → region → street, and
 * every cut is the map itself being folded to the next panel.
 */
(function () {
  const F = window.F, E = F.ease, W = F.W, H = F.H, TAU = F.TAU;
  // the channel's own colours, then this channel's other looks (P-43: films rotate them)
  const C = F.palette({ paper: "#F4F1EA", navy: "#1D3557", red: "#E63946", glass: "#A8DADC", harbor: "#457B9D", sand: "#E9E1CF" }, {
    night: { paper: "#122743", navy: "#EAF2FF", red: "#FFB703", glass: "#1F4B73", harbor: "#6FB1E0", sand: "#25436A" },
    terra: { paper: "#F6C9A0", navy: "#3B1F1B", red: "#C1121F", glass: "#8CC3BE", harbor: "#2F6F73", sand: "#EDB483" },
    mint: { paper: "#CFEFD9", navy: "#123D33", red: "#E4572E", glass: "#8FD0E0", harbor: "#2A7F9E", sand: "#B4DFC3" },
    plum: { paper: "#3A1D4F", navy: "#FFF0FA", red: "#FF5C8A", glass: "#5B3A7A", harbor: "#C39BE8", sand: "#54306E" },
  });
  const FONT = { d: "Archivo", t: "Inter Tight" };
  const CY = 860;
  const d3 = window.d3, topo = window.topojson;
  let FEATS = null;
  const feats = () => {
    if (!FEATS && window.WORLD && topo) FEATS = topo.feature(window.WORLD, window.WORLD.objects.countries).features;
    return FEATS || [];
  };
  // names are matched without case; the validator has already turned "USA" into "United States of America"
  let NAMES = null;
  const byName = (n) => {
    if (!NAMES) { NAMES = {}; for (const f of feats()) if (f.properties && f.properties.name) NAMES[f.properties.name.toLowerCase()] = f; }
    return n ? NAMES[String(n).trim().toLowerCase()] || null : null;
  };
  const list = (v) => String(v || "").split(",").map((x) => x.trim()).filter(Boolean);
  /** the largest polygon of a country (the USA without Alaska, France without its overseas parts) */
  const mainland = (f) => {
    if (!f || !f.geometry || f.geometry.type !== "MultiPolygon") return f;
    let best = null, ba = -1;
    for (const c of f.geometry.coordinates) { const poly = { type: "Polygon", coordinates: c }, a = d3.geoArea(poly); if (a < 6 && a > ba) { ba = a; best = poly; } }
    return best ? { type: "Feature", properties: f.properties, geometry: best } : f;
  };
  const centre = (n) => { const f = mainland(byName(n)); return f ? d3.geoCentroid(f) : null; };
  const num = (s, k, d) => { const v = parseFloat(F.kv(s, k, "")); return isFinite(v) ? v : d; };
  const lonlat = (s, k) => { const v = F.kv(s, k, "").split(",").map((x) => parseFloat(x)); return v.length === 2 && v.every(isFinite) ? [v[0], v[1]] : null; };
  /** where a shot happens: lon/lat, else the first focus country, else null */
  const place = (s) => { const lo = num(s, "lon", NaN), la = num(s, "lat", NaN); if (isFinite(lo) && isFinite(la)) return [lo, la]; const f = list(F.kv(s, "focus", "")); return f.length ? centre(f[0]) : null; };
  // projected paths are built once per shot and kept as Path2D
  const P2 = {};
  const p2 = (key, proj, obj) => { if (!P2[key]) { let d = ""; try { d = d3.geoPath(proj)(obj) || ""; } catch (err) { F.fail("ch07 path", err); } P2[key] = new Path2D(d); } return P2[key]; };
  /** the whole world on one projection: sea glass, graticule, every country in sand */
  const land = (g, key, proj, a = 1) => {
    g.fillStyle = C.glass; g.fillRect(-600, -600, W + 1200, H + 1200);
    g.save(); g.globalAlpha *= F.clamp(a);
    g.strokeStyle = F.rgba(C.harbor, 0.3); g.lineWidth = 1.5; g.stroke(p2(key + ":grat", proj, d3.geoGraticule10()));
    const L = p2(key + ":land", proj, { type: "FeatureCollection", features: feats() }); g.fillStyle = C.sand; g.fill(L); g.strokeStyle = F.rgba(C.navy, 0.55); g.lineWidth = 1.6; g.stroke(L);
    g.restore();
  };
  const zs = (x, y, z) => [W / 2 + (x - W / 2) * z, CY + (y - CY) * z];   // a point drawn under a zoom about the frame centre
  const safe = (x, y) => [F.clamp(x, 170, W - 170), F.clamp(y, 380, 1300)];

  // ---------------------------------------------------------------- paper and plotter primitives
  const paper = (g, t) => {
    g.fillStyle = C.paper; g.fillRect(0, 0, W, H);
    // fold creases from the folded sheet (the map has been folded in 3 x 4 panels)
    for (const x of [W / 3, (2 * W) / 3]) { const gr = g.createLinearGradient(x - 18, 0, x + 18, 0); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.5, "rgba(40,50,70,0.10)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(x - 18, 0, 36, H); }
    for (const y of [H / 4, H / 2, (3 * H) / 4]) { const gr = g.createLinearGradient(0, y - 14, 0, y + 14); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.5, "rgba(40,50,70,0.08)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, y - 14, W, 28); }
  };
  const hatchClip = (g, clip, col, gap = 10, ang = 0.7, lw = 2, p = 1) => {
    if (p <= 0) return; g.save(); g.beginPath(); clip(g); g.clip(); g.translate(W / 2, H / 2); g.rotate(ang);
    g.strokeStyle = col; g.lineWidth = lw; const L = 2400, n = Math.floor((L * 2) / gap);
    g.beginPath(); for (let k = 0; k < n * p; k++) { const y = -L + k * gap; g.moveTo(-L, y); g.lineTo(L, y); } g.stroke(); g.restore();
  };
  /** collect projected polylines of a geo object (cached by key) */
  const RINGS = {};
  const rings = (key, obj, proj) => {
    if (RINGS[key]) return RINGS[key];
    const out = []; let cur = null;
    const ctx = { moveTo: (x, y) => { cur = [[x, y]]; out.push(cur); }, lineTo: (x, y) => cur && cur.push([x, y]), closePath: () => cur && cur.length && cur.push(cur[0]), arc: () => {}, beginPath: () => {} };
    d3.geoPath(proj, ctx)(obj); RINGS[key] = out.filter((r) => r.length > 2); return RINGS[key];
  };
  const ringsPath = (rs) => (g) => { for (const r of rs) { g.moveTo(r[0][0], r[0][1]); for (let k = 1; k < r.length; k++) g.lineTo(r[k][0], r[k][1]); g.closePath(); } };
  const plot = (g, rs, col, lw, p) => { const tot = rs.reduce((a, r) => a + r.length, 0); let acc = 0;
    for (const r of rs) { const q = F.clamp((p * tot - acc) / r.length); acc += r.length; if (q > 0) F.stroke(g, r, col, lw, q); } };
  const pin = (g, x, y, p, t, label, size = 64) => {
    if (p <= 0) return; const drop = (1 - E.out3(F.clamp(p * 2))) * 240;
    for (let k = 0; k < 2; k++) { const ph = ((t * 0.8 + k * 0.5) % 1); g.strokeStyle = F.rgba(C.red, (1 - ph) * 0.8); g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, 30 + ph * 110, (30 + ph * 110) * 0.45, 0, 0, TAU); g.stroke(); }
    g.save(); g.translate(x, y - drop); g.fillStyle = C.red; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-40, -50, -40, -100, 0, -100); g.bezierCurveTo(40, -100, 40, -50, 0, 0); g.fill(); F.circle(g, 0, -68, 14, C.paper); g.restore();
    if (label) { const a = F.seg(p, 0.5, 1), lo = { family: FONT.d, size, weight: 900, ls: 4 }, hw = F.measure(g, label.toUpperCase(), lo) / 2 + 30; x = F.clamp(x, Math.min(W / 2, hw), Math.max(W / 2, W - hw)); F.text(g, label.toUpperCase(), x, y + 90, { family: FONT.d, size, weight: 900, color: C.navy, align: "center", ls: 4, alpha: a, stroke: C.paper, lw: 14 }); }
  };
  const tag = (g, txt, x, y, p, col = C.navy, size = 30, align = "center") => { if (p <= 0 || !txt) return; const o = { family: FONT.d, size, weight: 800, ls: 5 }, z = F.fit(g, txt.toUpperCase(), W - 160, o);
    if (align === "center") { const hw = F.measure(g, txt.toUpperCase(), { ...o, size: z }) / 2 + 30; x = F.clamp(x, Math.min(W / 2, hw), Math.max(W / 2, W - hw)); }
    F.text(g, F.typed(txt.toUpperCase(), p), x, y, { ...o, size: z, color: col, align, stroke: C.paper, lw: 10 }); };
  const legend = (g, p) => tag(g, "schematic · not to scale", W - 140, 1340, p, C.harbor, 22, "right");
  const compass = (g, x, y, t, a = 1) => { g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(Math.sin(t * 0.4) * 0.05);
    F.circle(g, 0, 0, 52, null, C.navy, 2); g.fillStyle = C.navy; g.beginPath(); g.moveTo(0, -60); g.lineTo(12, 0); g.lineTo(0, 60); g.lineTo(-12, 0); g.closePath(); g.fill();
    g.fillStyle = C.red; g.beginPath(); g.moveTo(0, -60); g.lineTo(12, 0); g.lineTo(-12, 0); g.closePath(); g.fill(); F.text(g, "N", 0, -72, { family: FONT.d, size: 26, weight: 900, color: C.navy, align: "center" }); g.restore(); };

  // ---------------------------------------------------------------- real maps
  const globe = (g, t, lon, lat, rot, scale, p, focus) => {
    const proj = d3.geoOrthographic().rotate([-lon - rot, -lat]).scale(scale).translate([W / 2, CY]).clipAngle(90);
    const path = d3.geoPath(proj, g);
    g.fillStyle = C.glass; g.beginPath(); path({ type: "Sphere" }); g.fill();
    g.strokeStyle = F.rgba(C.harbor, 0.35); g.lineWidth = 1.5; g.beginPath(); path(d3.geoGraticule10()); g.stroke();
    g.fillStyle = C.sand; g.beginPath(); path({ type: "FeatureCollection", features: feats() }); g.fill();
    g.strokeStyle = F.rgba(C.navy, 0.7); g.lineWidth = 1.4; g.stroke();
    for (const [n, col] of focus) { const f = byName(n); if (!f) continue; g.beginPath(); path(f); g.fillStyle = col; g.fill(); }
    g.strokeStyle = C.navy; g.lineWidth = 4; g.beginPath(); path({ type: "Sphere" }); g.stroke();
    return proj;
  };
  // fit a window around the place, not the whole countries (some include far-away islands)
  /** where a country's name goes: its mainland, or the largest part of it that is on this map (French Guiana on a map of South America) */
  const inView = (f, proj) => {
    const c = d3.geoCentroid(mainland(f)), on = ([x, y]) => x > 0 && x < W && y > 200 && y < 1450; if (!F.look || on(proj(c)) || f.geometry.type !== "MultiPolygon") return c;
    let best = c, ba = 0; for (const p of f.geometry.coordinates) { const q = { type: "Polygon", coordinates: p }, a = d3.geoArea(q), m = d3.geoCentroid(q); if (a > ba && on(proj(m))) { ba = a; best = m; } } return best;
  };
  const region = (key, names, lon, lat, span = 2.2) => {
    const fs = names.map(byName).filter(Boolean), box = { type: "MultiPoint", coordinates: [[lon - span, lat - span * 0.62], [lon + span, lat + span * 0.62]] };
    const proj = d3.geoMercator().fitExtent([[60, 300], [W - 60, 1380]], box);
    return { proj, fs, key };
  };

  // ---------------------------------------------------------------- disputed pieces of land (Natural Earth, public domain)
  const LANDS = {"bir-tawil":[[33.18,22.0],[33.39,22.0],[33.63,22.0],[33.86,22.0],[34.08,22.0],[34.0,21.77],[33.87,21.75],[33.72,21.73],[33.56,21.71],[33.44,21.8],[33.3,21.9],[33.18,22.0]],"halaib":[[36.88,22.0],[36.65,22.0],[36.42,22.0],[36.18,22.0],[35.95,22.0],[35.72,22.0],[35.49,22.0],[35.25,22.0],[35.02,22.0],[34.79,22.0],[34.56,22.0],[34.32,22.0],[34.09,22.0],[34.15,22.19],[34.32,22.23],[34.5,22.26],[34.68,22.3],[34.78,22.5],[34.83,22.61],[34.86,22.68],[34.94,22.86],[35.21,22.79],[35.35,22.9],[35.49,23.02],[35.62,23.14],[35.64,23.11],[35.65,23.07],[35.67,22.98],[35.7,22.93],[35.74,22.88],[35.72,22.93],[35.76,22.92],[35.77,22.89],[35.78,22.84],[35.8,22.82],[35.82,22.8],[35.85,22.76],[35.89,22.74],[35.92,22.72],[35.96,22.7],[36.04,22.69],[36.12,22.68],[36.2,22.65],[36.23,22.64],[36.27,22.59],[36.29,22.57],[36.3,22.52],[36.31,22.49],[36.34,22.47],[36.37,22.45],[36.39,22.44],[36.43,22.43],[36.42,22.4],[36.44,22.36],[36.51,22.33],[36.54,22.31],[36.56,22.3],[36.62,22.25],[36.71,22.17],[36.75,22.16],[36.78,22.16],[36.81,22.12],[36.83,22.1],[36.87,22.07],[36.9,22.07],[36.9,22.03],[36.88,22.0]]};
  const LAND_NAMES = { "bir-tawil": "Bir Tawil", halaib: "Hala'ib" };
  /** the pieces a scene is about, filled in gold with their names; lines=yes plots the two rival borders as the voice says their years */
  /** pick=yes: only one piece at a time is lit, turn by turn (never both) */
  const turnOf = (s, t, id) => (s.kv.pick ? F.lerp(0.12, 1, F.smooth(F.clamp(0.5 + 2.2 * Math.sin(((t - s.t0) / 1.7) * Math.PI * 2) * (id === "halaib" ? -1 : 1)))) : 1);
  const lands = (g, s, t, proj, at, zoom, base) => {
    const ids = list(F.kv(s, "land", "")).map((x) => x.toLowerCase()).filter((x) => LANDS[x]); if (!ids.length) return;
    const pts = (co) => co.map((q) => proj(q)), both = s.kv.lines ? ["bir-tawil", "halaib"] : ids;
    if (base) both.forEach((id) => {
      const on = ids.includes(id), p = F.seg(t, at, at + 0.7) * turnOf(s, t, id), ring = pts(LANDS[id]), pulse = 0.5 + 0.5 * Math.sin(t * 4); if (!on) return;
      g.save(); g.beginPath(); F.poly(g, ring); g.fillStyle = F.rgba("#FFD23F", (0.72 + 0.2 * pulse) * p); g.fill(); g.strokeStyle = C.navy; g.lineWidth = 6 / zoom; g.stroke(); g.restore();
    });
    if (base && LANDS[s.kv.lost]) {   // the piece that is given up: hatched out in red
      const ring = pts(LANDS[s.kv.lost]), xs = ring.map((q) => q[0]), ys = ring.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), c = Math.min(F.cue(s, "lose", s.t1) - 1.7, F.cue(s, "wrong", s.t1)), p = F.seg(t, c - 0.1, c + 0.6);
      g.save(); g.beginPath(); F.poly(g, ring); g.fillStyle = F.rgba("#FFD23F", 0.8 * (1 - p)); g.fill(); g.strokeStyle = C.navy; g.lineWidth = 6 / zoom; g.stroke(); g.clip();
      for (let k = 0; k < 16; k++) { const u = (k + 0.5) / 16; if (p > u) F.stroke(g, [[F.lerp(x0 - 40, x1, u), y1 + 10], [F.lerp(x0 - 40, x1, u) + 80, y0 - 10]], C.red, 9 / zoom); } g.restore();
    }
    if (base && s.kv.lines) {
      const y99 = F.cue(s, "1899", at + 0.6), y02 = F.cue(s, "1902", at + 1.8), B = LANDS["bir-tawil"], Hl = LANDS.halaib, west = B.reduce((a, q, k) => (q[0] < B[a][0] ? k : a), 0), n = Hl.reduce((a, q, k) => (q[1] > Hl[a][1] ? k : a), 0), start = Hl.reduce((a, q, k) => (q[0] < Hl[a][0] ? k : a), 0);
      const south = B.filter((q) => q[1] < 21.98).sort((a, b) => a[0] - b[0]), north = start <= n ? Hl.slice(start, n + 1) : Hl.slice(n, start + 1).reverse();
      F.stroke(g, pts([[29, 22], [B[west][0], 22], [36.88, 22]]), C.navy, 13 / zoom, F.seg(t, y99 - 0.1, y99 + 0.9));
      F.stroke(g, pts([B[west], ...south, ...north]), C.red, 13 / zoom, F.seg(t, y02 - 0.4, y02 + 0.4));
    }
    if (!base) {
      const P = (q) => zoomed(proj(q), s);
      if (!s.kv.lines) ids.forEach((id) => { const c = d3.geoCentroid({ type: "Polygon", coordinates: [LANDS[id].slice().reverse()] }), [x, y] = P(id === "bir-tawil" ? [33.67, 21.72] : [35.3, 22.42]); if (c) tag(g, LAND_NAMES[id], x, y + (id === "bir-tawil" ? 74 : 14), F.seg(t, at + 0.2, at + 0.8), C.navy, 50); });
      else { const y99 = F.cue(s, "1899", at + 0.6), y02 = F.cue(s, "1902", at + 1.8), [x1, yy1] = P([32.95, 22]), [x2, yy2] = P([34.75, 22.5]); tag(g, "1899", x1, yy1 - 26, F.seg(t, y99, y99 + 0.4), C.navy, 58); tag(g, "1902", x2, yy2 - 70, F.seg(t, y02 - 0.25, y02), C.red, 58); }
    }
  };
  let zoomed = (q) => q;

  // ---------------------------------------------------------------- schematic enclaves (same layout in every shot)
  const blob = (cx, cy, r, seed, n = 12) => { const pts = []; for (let k = 0; k < n; k++) { const a = (k / n) * TAU, rr = r * (0.72 + 0.4 * F.noise(k * 0.9, seed)); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.9]); } return pts; };
  const LAYOUT = (() => { const R = F.rng(1843), out = [];
    for (let k = 0; out.length < 30 && k < 900; k++) { const a = R() * TAU, d = Math.sqrt(R()) * 290, x = W / 2 + Math.cos(a) * d, y = CY + Math.sin(a) * d * 1.15, r = 22 + R() * 34;
      if (out.every((o) => Math.hypot(o.x - x, o.y - y) > o.r + r + 16)) out.push({ x, y, r, seed: k, inner: R() < 0.4 }); }
    out.forEach((o, k) => (o.inner = k < 22 && k % 3 === 0 && k <= 18));   // exactly 7 counter-enclaves among the 22
    return out; })();
  const host = blob(W / 2, CY, 410, 3, 22);
  const schematic = (g, t, o) => {
    const hp = o.host == null ? 1 : o.host;
    hatchClip(g, (c) => F.spline(c, host, true), F.rgba(C.harbor, 0.45), 11, -0.7, 2, hp);
    F.stroke(g, F.spline ? host.concat([host[0]]) : host, C.navy, 4, hp);
    const n = o.n || 0, show = o.show == null ? 1 : o.show;
    LAYOUT.slice(0, n).forEach((b, k) => {
      const q = F.clamp(show * n - k); if (q <= 0) return; const pts = blob(b.x, b.y, b.r * (0.6 + 0.4 * E.back(q)), b.seed);
      g.save(); g.beginPath(); F.spline(g, pts, true); g.fillStyle = o.lit ? F.mix(C.red, C.paper, 0.15) : C.paper; g.fill(); g.restore();
      hatchClip(g, (c) => F.spline(c, pts, true), F.rgba(C.red, 0.8), 7, 0.7, 2, q);
      g.strokeStyle = C.red; g.lineWidth = 3; g.beginPath(); F.spline(g, pts, true); g.stroke();
      if (o.inner && b.inner) { const ip = F.clamp(o.inner * 8 - k * 0.3); if (ip > 0) { const ipts = blob(b.x + 3, b.y - 2, b.r * 0.42 * E.back(ip), b.seed + 9, 9);
        g.fillStyle = C.paper; g.beginPath(); F.spline(g, ipts, true); g.fill(); hatchClip(g, (c) => F.spline(c, ipts, true), F.rgba(C.harbor, 0.9), 5, -0.7, 2, ip);
        g.strokeStyle = C.navy; g.lineWidth = 2.5; g.beginPath(); F.spline(g, ipts, true); g.stroke(); } }
    });
  };
  const innerList = () => LAYOUT.slice(0, 22).filter((b) => b.inner);
  const counter = (g, v, label, x, y, col, p) => { if (p <= 0) return; g.save(); g.globalAlpha = F.clamp(p * 2);
    F.text(g, String(v), x, y, { family: FONT.d, size: 170, weight: 900, color: col, align: "center", stroke: C.paper, lw: 18 });
    tag(g, label, x, y + 60, F.seg(p, 0.3, 1), C.navy, 30); g.restore(); };

  // ---------------------------------------------------------------- shots
  const shots = {};
  /** [locate: Baarle-Hertog | Belgian town ; lon=4.93 ; lat=51.44 ; focus=Belgium,Netherlands] */
  /** a country keeps its colour through the whole film (by the order the film names them), so the viewer never relearns the map */
  let SIDE = null;
  const sides = (names) => {
    if (!F.look) return (n, k) => k % 2;
    if (!SIDE) {   // two countries shown against each other always get two colours; the others alternate
      SIDE = {}; const sets = F.data.shots.map((q) => [...new Set([...list(q.kv.focus || ""), q.kv.a, q.kv.b].map((n) => { const f = n && byName(n); return f && f.properties.name; }).filter(Boolean))]);
      const pairs = sets.filter((x) => x.length === 2); let grew = true;
      while (grew) { grew = false; for (const [a, b] of pairs) { if (SIDE[a] == null && SIDE[b] == null) continue; if (SIDE[a] == null) { SIDE[a] = 1 - SIDE[b]; grew = true; } else if (SIDE[b] == null) { SIDE[b] = 1 - SIDE[a]; grew = true; } }
        if (!grew) { const p = pairs.find(([a]) => SIDE[a] == null); if (p) { SIDE[p[0]] = 0; SIDE[p[1]] = 1; grew = true; } } }
      let n = 0; for (const x of sets) for (const c of x) if (SIDE[c] == null) SIDE[c] = n++ % 2;
    }
    const of = (n) => { const f = byName(n); return SIDE[f ? f.properties.name : n]; }, all = names.map(of), same = names.length > 1 && all.every((v) => v === all[0]);
    return (n, k) => (same || of(n) == null ? k % 2 : of(n));
  };
  /** line=France,Brazil: the border the two share, plotted over the map in one thick stroke while it is being named */
  const SHARED = {};
  const shared = (g, s, t, key, proj, from, z) => {
    const [a, b] = list(F.kv(s, "line", "")).map(byName).map((f) => f && f.properties.name); if (!F.look || !a || !b || !topo.mesh) return;
    const k = key + a + b, ls = SHARED[k] || (SHARED[k] = topo.mesh(window.WORLD, window.WORLD.objects.countries, (p, q) => p !== q && [a, b].includes(p.properties.name) && [a, b].includes(q.properties.name)).coordinates.map((l) => l.map((c) => proj(c)).filter(Boolean)).filter((l) => l.length > 1));
    const at = Math.max(from, F.cue(s, String(s.kv.hit || "border").split(" ")[0], from + 0.3) - 0.5), p = F.seg(t, at, at + 1.3); if (p <= 0) return;
    plot(g, ls, C.paper, 24 / z, p); plot(g, ls, C.red, (14 + 3 * Math.sin(t * 5)) / z, p);
  };
  shots.locate = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), focus = list(F.kv(s, "focus", "")), cols = [F.mix(C.red, C.paper, 0.3), C.harbor], sd = sides(focus);
    paper(g, t); if (!d3 || !feats().length) return;
    const [lon, lat] = place(s) || [0, 20];
    // a place next to one the film has already flown to: the map is there at once, the globe does not spin again
    const been = F.look && F.data.shots.some((q) => q.i < s.i && q.kind === "locate" && place(q) && Math.hypot(place(q)[0] - lon, place(q)[1] - lat) < 6);
    const cut = been ? s.t0 - 0.6 : F.lerp(s.t0, sp1, 0.42), phase = t < cut ? 0 : 1;
    if (!phase) {
      const p = F.seg(t, s.t0, cut), sc = F.lerp(420, 1500, E.in3(p)), rot = F.lerp(70, 0, E.out3(p));
      g.save(); globe(g, t, lon, lat, rot, sc, p, focus.map((n, k) => [n, cols[sd(n, k)]])); g.restore();
      compass(g, W - 150, 360, t, 1 - p);
    } else {
      const R = region(s.i + ":" + focus.join(), focus, lon, lat, F.clamp(num(s, "span", 2.2), 0.05, 60)), p = F.seg(t, cut, sp1), z = F.lerp(1.35, 1.0, E.out3(F.seg(t, cut, cut + 0.9)));
      const [px, py] = R.proj([lon, lat]);
      g.save(); g.translate(px, py); g.scale(z * (1 + 0.15 * p), z * (1 + 0.15 * p)); g.translate(-px, -py);
      land(g, "loc" + R.key, R.proj, F.look ? 1 : F.seg(t, cut, cut + 0.6));
      if (!R.fs.length) {   // no country asked for: the ones in view still get their own tints, or the map is one flat colour
        R.near = R.near || [...new Set([[540, 500], [200, 700], [880, 700], [300, 1100], [800, 1100], [540, 860]].map((q) => { const c = R.proj.invert(q); return c && feats().find((f) => d3.geoContains(f, c)); }).filter(Boolean))].slice(0, 4);
        R.near.forEach((f, k) => { const rs = rings(`${R.key}:n${k}`, f, R.proj); g.save(); g.globalAlpha = 0.3 * F.seg(t, cut + 0.2, cut + 0.9); g.fillStyle = [C.red, C.harbor, C.navy, C.red][k]; g.beginPath(); ringsPath(rs)(g); g.fill(); g.restore(); plot(g, rs, C.navy, 5, F.seg(t, cut, cut + 1.3)); });
      }
      R.fs.forEach((f, k) => { const q = sd(f.properties.name, k), rs = rings(`${R.key}:${k}`, f, R.proj); g.save(); g.beginPath(); ringsPath(rs)(g); g.fillStyle = F.look ? F.mix(C.paper, cols[q], q ? 0.5 : 0.62) : C.paper; g.fill(); g.restore();   // the dive lands on the colours the globe had, never on a blank page
        hatchClip(g, ringsPath(rs), F.rgba(q ? C.harbor : C.red, 0.4), 12, q ? -0.7 : 0.7, 2, F.seg(t, cut + (F.look ? 0 : 0.3), cut + (F.look ? 0.8 : 1.4))); plot(g, rs, C.navy, F.look ? 7 : 4, F.seg(t, cut - (F.look ? 0.6 : 0), cut + (F.look ? 0.6 : 1.3))); });
      const Z = z * (1 + 0.15 * p), landAt = Math.max(s.t0, cut) + 0.2; zoomed = (q) => [px + (q[0] - px) * Z, py + (q[1] - py) * Z];
      lands(g, s, t, R.proj, landAt, Z, true);
      shared(g, s, t, "loc" + R.key, R.proj, landAt, Z);
      g.restore();
      if (!e.still) R.fs.forEach((f, k) => { const [cx, cy] = R.proj(inView(f, R.proj)), [sx, sy0] = safe(px + (cx - px) * Z, py + (cy - py) * Z), sy = F.look && Math.abs(sy0 - (py + 80)) < 95 ? py + (cy >= py ? 210 : -190) : sy0;   // never on the line of the place name
        tag(g, f.properties.name, sx, sy, F.look ? F.seg(t, cut + 0.3, cut + 0.9) : F.seg(t, cut + 0.8, cut + 1.6), F.look ? C.navy : sd(f.properties.name, k) ? C.harbor : C.red, F.look ? 38 : 34); });
      if (s.kv.land) lands(g, s, t, R.proj, landAt, Z, false);
      else { const [sx, sy] = [px, py]; pin(g, sx, sy, F.seg(t, F.cueText(s, F.arg(s, 0, "").split(/[ -]/)[0], cut + 0.8), F.cueText(s, F.arg(s, 0, "").split(/[ -]/)[0], cut + 0.8) + 0.7), t, F.arg(s, 0, ""), 58); }
      compass(g, W - 150, 360, t);
    }
    if (s.i === 0) tag(g, F.arg(s, 1, ""), W / 2, 300, F.seg(t, s.t0 + 0.2, s.t0 + 1.2), C.navy, 40);
  };
  /** [count: 22 | Belgian exclaves in the Netherlands ; mode=inner] — pieces of one country inside another */
  shots.count = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), n = Math.max(0, Math.round(F.pnum(F.arg(s, 0, "1")).v || 0)), inner = F.kv(s, "mode", "") === "inner";
    paper(g, t);
    const show = inner ? 1 : F.tw(t, sp0 + 0.3, F.lerp(sp0, sp1, 0.75), E.lin), ip = inner ? F.tw(t, sp0 + 0.4, F.lerp(sp0, sp1, 0.55), E.lin) : 0;
    // inner mode: zoom into one enclave until the nesting fills the frame
    const target = innerList()[0] || LAYOUT[0], zp = inner ? F.tw(t, F.lerp(sp0, sp1, 0.55), sp1, E.io3) : 0, z = Math.exp(F.lerp(0, Math.log(5.2), zp)) * F.lerp(1, 1.05, e.p);
    g.save(); g.translate(W / 2, CY); g.scale(z, z); g.translate(-F.lerp(W / 2, target.x, zp), -F.lerp(CY, target.y, zp));
    schematic(g, t, { n: 22, show: inner ? 1 : show, inner: ip });
    g.restore();
    const shown = inner ? Math.min(n, Math.round(ip * n * 1.05)) : Math.min(n, Math.round(show * n));
    counter(g, shown, F.arg(s, 1, ""), W / 2, 380, inner ? C.harbor : C.red, F.seg(t, sp0, sp0 + 0.4) * (1 - zp * 0.0));
    if (inner && zp > 0.6) { const a = F.seg(zp, 0.6, 1); (F.kv(s, "a", "") && F.kv(s, "b", "") ? [F.kv(s, "a", ""), F.kv(s, "b", ""), F.kv(s, "a", "")] : []).forEach((x, k) => tag(g, x, W / 2, 1120 + k * 52 - 0, F.seg(a, k * 0.3, k * 0.3 + 0.4), k === 1 ? C.red : C.harbor, 30)); }
    legend(g, F.seg(t, s.t0 + 0.5, s.t0 + 1.2));
  };
  /** [swap: Medieval treaties | Land swaps | Sales] — parcels change hands one step at a time */
  shots.swap = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), steps = s.args.filter(Boolean), cues = steps.map((x, k) => F.cueText(s, x.split(" ")[0], F.lerp(sp0, sp1, k / steps.length)));
    paper(g, t);
    const cols = 6, rows = 8, cw = 136, ch = 118, x0 = W / 2 - (cols * cw) / 2, y0 = 360, R = F.rng(77);
    const cells = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push({ c, r, j: [R() * 26 - 13, R() * 20 - 10], step: Math.floor(R() * steps.length), flip: R() < 0.45 });
    const z = F.lerp(1.0, 1.06, e.p); g.save(); g.translate(W / 2, CY); g.scale(z, z); g.translate(-W / 2, -CY);
    for (const k of cells) {
      const x = x0 + k.c * cw + k.j[0] * 0.4, y = y0 + k.r * ch + k.j[1] * 0.4, quad = [[x + k.j[0] * 0.2, y], [x + cw, y + k.j[1] * 0.2], [x + cw - k.j[1] * 0.2, y + ch], [x, y + ch + k.j[0] * 0.15]];
      const turned = k.flip && t > cues[k.step] + 0.2 + ((k.c + k.r) % 4) * 0.08, pulse = k.flip ? F.env(t, cues[k.step], cues[k.step] + 0.8, 0.15, 0.4) : 0;
      g.save(); g.beginPath(); F.poly(g, quad); g.fillStyle = pulse > 0 ? F.rgba(C.red, 0.15 * pulse) : C.paper; g.fill(); g.restore();
      hatchClip(g, (c) => F.poly(c, quad), F.rgba(turned ? C.red : C.harbor, 0.55), turned ? 8 : 12, turned ? 0.7 : -0.7, 2);
      g.strokeStyle = C.navy; g.lineWidth = 2.5; g.beginPath(); F.poly(g, quad); g.stroke();
    }
    g.restore();
    steps.forEach((st, k) => { const p = F.seg(t, cues[k], cues[k] + 0.4), y = 1430 - (steps.length - 1 - k) * 0; if (p <= 0) return;
      const yy = 300 - 0; g.save(); g.globalAlpha = p; const bx = 160 + k * 270; F.rrect(g, bx - 10, 232, 250, 84, 6); g.fillStyle = C.paper; g.fill(); g.strokeStyle = C.navy; g.lineWidth = 3; g.stroke();
      F.text(g, String(k + 1), bx + 20, 290, { family: FONT.d, size: 44, weight: 900, color: C.red }); const o = { family: FONT.d, size: 24, weight: 800, ls: 2 };
      F.text(g, st.toUpperCase(), bx + 62, 284, { ...o, size: F.fit(g, st.toUpperCase(), 170, o), color: C.navy }); g.restore(); });
  };
  /** [seal: 1843 | Treaty of Maastricht] — the dashed border is inked solid and sealed */
  shots.seal = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s); paper(g, t);
    const z = F.lerp(1.15, 1.0, E.io2(e.p)); g.save(); g.translate(W / 2, CY); g.scale(z, z); g.translate(-W / 2, -CY);
    schematic(g, t, { n: 22, show: 1, inner: 1 });
    // the treaty line: every enclave outline gets inked over in navy, one after another
    const ink = F.tw(t, sp0 + 0.3, sp1, E.lin);
    LAYOUT.slice(0, 22).forEach((b, k) => { const q = F.clamp(ink * 22 - k); if (q > 0) F.stroke(g, blob(b.x, b.y, b.r, b.seed).concat([blob(b.x, b.y, b.r, b.seed)[0]]), C.navy, 6, q); });
    g.restore();
    const sp = F.seg(t, F.cueText(s, F.arg(s, 0, ""), sp0), F.cueText(s, F.arg(s, 0, ""), sp0) + 0.3);
    if (sp > 0) { g.save(); g.translate(W / 2 + 230, 450); g.rotate(-0.2); const k = F.lerp(1.8, 1, E.out3(sp)); g.scale(k, k);
      const pts = blob(0, 0, 150, 5, 18); g.fillStyle = C.red; g.beginPath(); F.spline(g, pts, true); g.fill(); F.circle(g, 0, 0, 112, null, F.rgba(C.paper, 0.7), 4);
      F.text(g, F.arg(s, 0, ""), 0, 22, { family: FONT.d, size: 72, weight: 900, color: C.paper, align: "center" }); g.restore(); }
    tag(g, F.arg(s, 1, ""), W / 2, 1330, F.seg(t, sp0 + 0.8, sp0 + 2.0), C.navy, 40);
    legend(g, 1);
  };
  /** [border: Move to the Belgian side ; a=Netherlands ; b=Belgium] — a border line through a restaurant, seen from above */
  shots.border = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), A = F.kv(s, "a", ""), B = F.kv(s, "b", ""); paper(g, t); const sd = sides([A || B, B || A]), flip = F.look && A && sd(A, 0) === 0, CA = flip ? C.red : C.harbor, CB = flip ? C.harbor : C.red;   // the colours the two countries have on the maps
    const z = F.lerp(1.25, 1.0, E.io3(F.tw(t, s.t0, sp0 + 1.2))); g.save(); g.translate(W / 2, CY); g.scale(z, z); g.rotate(-0.05); g.translate(-W / 2, -CY);
    // floor tiles
    for (let y = 300; y < 1400; y += 90) for (let x = 60; x < W - 60; x += 90) { g.strokeStyle = F.rgba(C.navy, 0.12); g.lineWidth = 2; g.strokeRect(x, y, 90, 90); }
    const bx = W / 2 + 40, wig = (y) => bx + Math.sin(y * 0.01) * 30;
    hatchClip(g, (c) => c.rect(0, 280, bx, 1140), F.rgba(CA, 0.18), 18, -0.7, 2); hatchClip(g, (c) => c.rect(bx, 280, W, 1140), F.rgba(CB, 0.16), 18, 0.7, 2);
    const scene = String(s.kv.scene || "").trim() || (/\b(ice|frozen|froze)\b/i.test(s.text) ? "ice" : /\b(road|highway|bridge|drive|car|cars|truck|trucks|checkpoint|customs)\b/i.test(s.text) ? "road" : "town");
    if (scene !== "town") {   // the road crosses the line: a frozen lake with cracks, or tarmac with a gate
      const ice = scene === "ice", ry = 800, rx = (x) => ry + Math.sin(x * 0.004) * 90, line = []; for (let x = -200; x <= W + 200; x += 30) line.push([x, rx(x)]);
      if (ice) { g.fillStyle = F.mix(C.paper, "#FFFFFF", 0.55); g.fillRect(-200, 280, W + 400, 1140); F.each(16, 11, (i, a, b, c2) => { const x = a * W, y = 330 + b * 1040, q = 60 + c2 * 150, r = i * 1.7; F.stroke(g, [[x, y], [x + Math.cos(r) * q, y + Math.sin(r) * q * 0.6], [x + Math.cos(r + 0.7) * q * 1.6, y + Math.sin(r + 0.7) * q]], F.rgba(C.harbor, 0.55), 3); }); F.stroke(g, line, F.rgba(C.navy, 0.25), 290); }
      const wet = F.look && !ice && /\b(bridge|river)\b/i.test(s.text);   // a bridge crosses water: the border runs down the middle of the river
      if (wet) { const bank = []; for (let y = -400; y <= 2300; y += 20) bank.push([wig(y), y]); F.stroke(g, bank, C.navy, 452); F.stroke(g, bank, F.mix(C.harbor, C.paper, 0.35), 440);
        F.each(50, 23, (i, a, b, c2) => { const y = -200 + ((b * 2300 + t * (50 + c2 * 40)) % 2300), x = wig(y) - 170 + a * 280; F.stroke(g, [[x, y], [x + 22, y - 8], [x + 46, y]], F.rgba("#FFFFFF", 0.75), 5); });
        F.stroke(g, line, C.navy, 306); F.stroke(g, line, F.mix(C.paper, "#FFFFFF", 0.5), 292); }   // the deck and its two railings
      F.stroke(g, line, ice ? F.mix(C.harbor, "#FFFFFF", 0.62) : C.navy, ice ? 270 : 250); F.stroke(g, line, "#FFFFFF", 8, 1, { dash: [44, 40] });
      const car = (x, y, dir, col, k) => { const an = Math.atan(Math.cos(x * 0.004) * 0.36); g.save(); g.translate(x, y); g.rotate(an + (dir < 0 ? Math.PI : 0)); g.scale(k, k);
        g.fillStyle = F.rgba(C.navy, 0.25); F.rrect(g, -84, -42, 180, 96, 24); g.fill(); g.fillStyle = col; F.rrect(g, -90, -48, 180, 96, 26); g.fill(); g.strokeStyle = C.navy; g.lineWidth = 5; g.stroke();
        g.fillStyle = F.mix(C.paper, "#FFFFFF", 0.4); F.rrect(g, -34, -36, 78, 72, 14); g.fill(); g.stroke(); g.fillStyle = "#FFE9A8"; g.fillRect(80, -36, 12, 18); g.fillRect(80, 18, 12, 18); g.restore(); };
      const u = t - s.t0; for (let i = 0; i < 3; i++) { const x = ((u * 330 + i * 620 + 420) % 1760) - 340; car(x, rx(x) + 66, 1, [C.red, "#FFFFFF", C.sand][i], 1); const x2 = W + 340 - ((u * 260 + i * 700 + 160) % 1760); car(x2, rx(x2) - 66, -1, [C.harbor, C.sand, "#FFFFFF"][i], 0.95); }
      if (!ice && !wet) for (const q of [-1, 1]) { g.fillStyle = "#FFFFFF"; g.strokeStyle = C.navy; g.lineWidth = 5; F.rrect(g, bx - 60 + q * 10, ry + q * 235 - 50, 120, 100, 14); g.fill(); g.stroke(); }
    } else {
    // tables: the border cuts straight through them
      const tables = [[W / 2 - 10, 560], [W / 2 + 80, 980]];
      for (const [tx, ty] of tables) { F.circle(g, tx, ty, 150, "#FFFFFF", C.navy, 5); F.each(6, tx, (i) => { const a = (i / 6) * TAU; F.circle(g, tx + Math.cos(a) * 95, ty + Math.sin(a) * 95, 30, C.sand, C.navy, 3); }); }
    }
    const long = F.look && scene === "road", bl = []; for (let y = long ? -400 : 280; y <= (long ? 2300 : 1420); y += 20) bl.push([wig(y), y]);
    F.stroke(g, bl, C.red, 8, F.tw(t, s.t0, s.t0 + 1.2), { dash: [26, 16] });
    if (scene === "town") {
    // diners: heads seen from above, shuffle across the line at the cue
    const mv = F.tw(t, F.cueText(s, "moved", F.lerp(sp0, sp1, 0.55)), F.cueText(s, "moved", F.lerp(sp0, sp1, 0.55)) + 1.6, E.io3);
    F.each(7, 5, (i, a, b) => { const y = 470 + i * 110 + (b - 0.5) * 40, x0 = 210 + a * 150, x1 = bx + 120 + a * 200; const x = F.lerp(x0, x1, F.clamp(mv * 1.4 - i * 0.06));
      F.circle(g, x + 6, y + 6, 34, F.rgba(C.navy, 0.2)); F.circle(g, x, y, 34, i % 2 ? C.navy : C.harbor); F.circle(g, x - 8, y - 8, 10, F.rgba("#fff", 0.35)); });
    }
    g.restore();
    // each name keeps to its own half of the page, so a long one never runs into the other
    const half = (txt, x, p, col) => { const o = { family: FONT.d, size: txt === "?" ? 190 : F.look ? 44 : 34, weight: 800, ls: 4 }, ws = txt.toUpperCase().split(" "), rows = []; for (const w of ws) { const q = rows.length ? rows[rows.length - 1] + " " + w : w; if (rows.length && F.measure(g, q, o) > 420) rows.push(w); else if (rows.length) rows[rows.length - 1] = q; else rows.push(w); }
      if (p > 0) rows.forEach((r, k) => F.text(g, F.typed(r, p), x, 330 + k * 42, { ...o, size: F.fit(g, r, 440, o), color: col, align: "center", stroke: C.paper, lw: 10 })); };
    if (A) half(A, 270, F.seg(t, s.t0 + 0.2, s.t0 + 0.8), CA); if (B) half(B, W - 270, F.seg(t, s.t0 + 0.3, s.t0 + 0.9), CB);
    // closing-time clock
    const cp = !F.look || (scene === "town" && /\b(clos\w+|hours?|midnight|o'clock|time zones?)\b/i.test(s.text)) ? F.seg(t, sp0 + 0.8, sp0 + 1.4) : 0; if (cp > 0) { g.save(); g.globalAlpha = cp; g.translate(W - 180, 1270); F.circle(g, 0, 0, 74, C.paper, C.navy, 5);
      const hh = (t * 0.6) % TAU; F.stroke(g, [[0, 0], [Math.cos(hh - 1.6) * 52, Math.sin(hh - 1.6) * 52]], C.red, 6); F.stroke(g, [[0, 0], [Math.cos(-0.6) * 36, Math.sin(-0.6) * 36]], C.navy, 7); g.restore(); }
  };
  /** [reveal: 26 Pieces, One Town ; n=26] — every piece lights up, then the map pulls back to the region */
  shots.reveal = (g, s, t, e) => {
    if (F.kv(s, "n", "") === "") return globeReveal(g, s, t, e);
    const [sp0, sp1] = F.spoken(s), n = F.clamp(Math.round(F.pnum(F.kv(s, "n", "22"), 22).v), 1, 60); paper(g, t);
    const lit = F.tw(t, sp0 + 0.2, F.lerp(sp0, sp1, 0.6), E.lin), back = F.tw(t, F.lerp(sp0, sp1, 0.6), s.t1, E.io2);
    const z = F.lerp(1.0, 0.55, back); g.save(); g.translate(W / 2, CY); g.scale(z, z); g.rotate(back * 0.08); g.translate(-W / 2, -CY);
    schematic(g, t, { n: Math.min(n, 22), show: Math.min(1, lit * n / 22), inner: 1, lit: true });
    // the rest of the parcels sit across the border, in the home country
    const extra = Math.max(0, n - 22), home = F.kv(s, "home", "");
    if (extra) { hatchClip(g, (c) => c.rect(120, CY + 440, W - 240, 170), F.rgba(C.red, 0.25), 12, 0.7, 2); F.stroke(g, [[120, CY + 440], [W - 120, CY + 440]], C.navy, 4);
      if (home) tag(g, home, 150, CY + 480, 1, C.red, 26, "left");
      for (let k = 0; k < extra; k++) { const q = F.clamp(lit * n - 22 - k); if (q <= 0) continue; const pts = blob(300 + k * (480 / Math.max(1, extra - 1)), CY + 540, 50 * E.back(q), 50 + k);
        g.fillStyle = F.mix(C.red, C.paper, 0.15); g.beginPath(); F.spline(g, pts, true); g.fill(); g.strokeStyle = C.red; g.lineWidth = 4; g.stroke(); } }
    g.restore();
    counter(g, Math.round(lit * n), F.arg(s, 0, ""), W / 2, 380, C.red, F.seg(t, sp0, sp0 + 0.4));
    compass(g, W - 150, 1260, t, back);
    legend(g, 1 - back);
  };
  /** fit a Mercator view on a geo object, rotated to its centre so routes across the date line stay whole */
  const fitView = (obj, mid, minSpan = 6) => {
    const pad = { type: "MultiPoint", coordinates: [[mid[0] - minSpan, mid[1] - minSpan * 0.6], [mid[0] + minSpan, mid[1] + minSpan * 0.6]] };
    const feat = (o) => (o.type === "FeatureCollection" ? o.features : o.type === "Feature" ? [o] : [{ type: "Feature", properties: {}, geometry: o }]);
    return d3.geoMercator().rotate([-mid[0], 0]).fitExtent([[150, 420], [W - 150, 1290]], { type: "FeatureCollection", features: [...feat(obj), ...feat(pad)] });
  };
  const VIEWS = {};
  /** [route: Lisbon to Rio | 7,700 km ; from=-9.14,38.72 ; to=-43.2,-22.9 ; a=Lisbon ; b=Rio ; focus=Portugal,Brazil] — a dashed path is plotted between two places */
  shots.route = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s); paper(g, t); if (!d3 || !feats().length) return;
    const focus = list(F.kv(s, "focus", "")), A = lonlat(s, "from") || centre(focus[0]) || [0, 0], B = lonlat(s, "to") || centre(focus[1]) || [A[0] + 30, A[1]];
    const key = "route" + s.i, V = VIEWS[key] || (VIEWS[key] = (() => {
      const ip = d3.geoInterpolate(A, B), coords = []; for (let k = 0; k <= 90; k++) coords.push(ip(k / 90));
      const line = { type: "LineString", coordinates: coords }, proj = fitView(line, ip(0.5));
      return { proj, pts: coords.map((c) => proj(c)).filter((p) => p && isFinite(p[0]) && isFinite(p[1])) };
    })());
    const z = F.lerp(1.08, 1.0, E.out3(F.seg(t, s.t0, s.t0 + 1.2))) * F.lerp(1, 1.04, e.p);
    g.save(); g.translate(W / 2, CY); g.scale(z, z); g.translate(-W / 2, -CY);
    land(g, key, V.proj, F.seg(t, s.t0, s.t0 + 0.6));
    focus.map(byName).filter(Boolean).forEach((f, k) => { const rs = rings(`${key}:f${k}`, f, V.proj), q = sides(focus)(f.properties.name, k); g.save(); g.beginPath(); ringsPath(rs)(g); g.fillStyle = F.look ? F.mix(C.paper, q ? C.harbor : F.mix(C.red, C.paper, 0.3), q ? 0.45 : 0.55) : C.paper; g.fill(); g.restore();
      hatchClip(g, ringsPath(rs), F.rgba(k ? C.harbor : C.red, 0.4), 12, k ? -0.7 : 0.7, 2, F.seg(t, s.t0 + 0.3, s.t0 + 1.3)); plot(g, rs, C.navy, 3, F.seg(t, s.t0, s.t0 + 1.2)); });
    const dp = F.tw(t, sp0 + 0.3, F.lerp(sp0, sp1, 0.8), E.io2);
    if (V.pts.length > 1) {
      F.stroke(g, V.pts, F.rgba(C.navy, 0.25), 10, 1);
      F.stroke(g, V.pts, C.red, 7, dp, { dash: [22, 14] });
      const [mx, my] = F.along(V.pts, Math.max(0.001, dp)), [nx, ny] = F.along(V.pts, Math.min(1, dp + 0.01)), ang = Math.atan2(ny - my, nx - mx);
      if (dp > 0 && dp < 1) { g.save(); g.translate(mx, my); g.rotate(ang); g.fillStyle = C.navy; g.beginPath(); g.moveTo(26, 0); g.lineTo(-18, -16); g.lineTo(-10, 0); g.lineTo(-18, 16); g.closePath(); g.fill(); g.restore(); }
      const [ax, ay] = V.pts[0], [bx, by] = V.pts[V.pts.length - 1];
      F.circle(g, ax, ay, 14, C.paper, C.navy, 5);
      g.restore();
      const [sax, say] = safe(...zs(ax, ay, z)), [sbx, sby] = safe(...zs(bx, by, z));
      if (F.kv(s, "a", "")) tag(g, F.kv(s, "a", ""), sax, say + 56, F.seg(t, s.t0 + 0.6, s.t0 + 1.4), C.navy, 32);
      pin(g, sbx, sby, F.seg(t, F.lerp(sp0, sp1, 0.8), F.lerp(sp0, sp1, 0.8) + 0.7), t, F.kv(s, "b", ""), 44);
    } else g.restore();
    tag(g, F.arg(s, 0, ""), W / 2, 300, F.seg(t, s.t0 + 0.2, s.t0 + 1.2), C.navy, 40);
    const big = F.arg(s, 1, ""); if (big) { const bp = F.seg(t, F.lerp(sp0, sp1, 0.82), F.lerp(sp0, sp1, 0.82) + 0.6); if (bp > 0) F.text(g, big, W / 2, [470, 1370].sort((u, v) => Math.min(...[V.pts[0][1], V.pts[V.pts.length - 1][1]].map((y) => Math.abs(y - v))) - Math.min(...[V.pts[0][1], V.pts[V.pts.length - 1][1]].map((y) => Math.abs(y - u))))[0], { family: FONT.d, size: F.fit(g, big, W - 200, { family: FONT.d, size: 110, weight: 900 }), weight: 900, color: C.red, align: "center", alpha: bp, stroke: C.paper, lw: 16 }); }
    compass(g, W - 150, 360, t);
  };
  /** [area: Greenland vs Africa | true size ; a=Greenland ; b=Dem. Rep. Congo] — country a slides onto b at true scale (equal-area) */
  shots.area = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s); paper(g, t); if (!d3 || !feats().length) return;
    const fa = mainland(byName(F.kv(s, "a", ""))), fb = mainland(byName(F.kv(s, "b", "")));
    if (!fa || !fb) return shots.highlight(g, s, t, e);
    const key = "area" + s.i, Q = VIEWS[key] || (VIEWS[key] = (() => {
      const ca = d3.geoCentroid(fa), cb = d3.geoCentroid(fb);
      const pa = d3.geoAzimuthalEqualArea().rotate([-ca[0], -ca[1]]).scale(1).translate([0, 0]), pb = d3.geoAzimuthalEqualArea().rotate([-cb[0], -cb[1]]).scale(1).translate([0, 0]);
      const ba = d3.geoPath(pa).bounds(fa), bb = d3.geoPath(pb).bounds(fb), rad = Math.PI / 180;
      // Mercator draws a place 1/cos(lat) wider: the start size of a, relative to b, as most wall maps show it
      const k0 = F.clamp(Math.cos(cb[1] * rad) / Math.max(0.05, Math.cos(ca[1] * rad)), 0.3, 4);
      const wa = ba[1][0] - ba[0][0], ha = ba[1][1] - ba[0][1], wb = bb[1][0] - bb[0][0], hb = bb[1][1] - bb[0][1];
      // end: both at true size, as large as the frame allows; start: a at its wall-map size, the camera further out
      const Se = Math.min(820 / Math.max(wa, wb, 1e-6), 700 / Math.max(ha, hb, 1e-6)), Ss = Math.min(Se, 820 / Math.max(wa * k0, wb, 1e-6), 560 / Math.max(ha * k0, 1e-6));
      pa.scale(1000); pb.scale(1000);
      return { A: new Path2D(d3.geoPath(pa)(fa) || ""), B: new Path2D(d3.geoPath(pb)(fb) || ""), k0, Ss: Ss / 1000, Se: Se / 1000 };
    })());
    const mv = F.tw(t, F.lerp(sp0, sp1, 0.35), F.lerp(sp0, sp1, 0.75), E.io3), k = F.lerp(Q.k0, 1, mv), Z = F.lerp(Q.Ss, Q.Se, mv), ay = F.lerp(600, 900, mv), by = F.lerp(1080, 900, mv);
    g.fillStyle = C.glass; g.fillRect(0, 280, W, 1110);
    g.save(); g.translate(W / 2, by); g.scale(Z, Z); g.fillStyle = C.paper; g.fill(Q.B); g.restore();
    g.save(); g.translate(W / 2, by); g.scale(Z, Z); g.clip(Q.B); g.setTransform(1, 0, 0, 1, 0, 0); hatchClip(g, (c) => c.rect(0, 0, W, H), F.rgba(C.harbor, 0.5), 12, -0.7, 2, F.seg(t, s.t0 + 0.2, s.t0 + 1)); g.restore();
    g.save(); g.translate(W / 2, ay); g.scale(Z * k, Z * k); g.globalAlpha = 0.85; g.fillStyle = F.mix(C.red, C.paper, 0.35); g.fill(Q.A); g.globalAlpha = 1; g.strokeStyle = C.red; g.lineWidth = 5 / (Z * k); g.stroke(Q.A); g.restore();
    g.save(); g.translate(W / 2, by); g.scale(Z, Z); g.strokeStyle = C.navy; g.lineWidth = 4 / Z; g.setLineDash([14 / Z, 10 / Z]); g.stroke(Q.B); g.restore();
    tag(g, F.kv(s, "a", ""), W / 2, 380, F.seg(t, s.t0 + 0.3, s.t0 + 1.0), C.red, 34);
    tag(g, F.kv(s, "b", ""), W / 2, 1340, F.seg(t, s.t0 + 0.5, s.t0 + 1.2), C.harbor, 34);
    tag(g, mv < 0.5 ? "as most wall maps draw it" : F.arg(s, 1, "true size"), W / 2, 310, mv < 0.5 ? 1 - F.seg(mv, 0.3, 0.5) : F.seg(mv, 0.5, 0.8), C.navy, 28);
    tag(g, F.arg(s, 0, ""), W / 2, 250, F.seg(t, s.t0, s.t0 + 0.8), C.navy, 40);
  };
  /** [highlight: Landlocked | two countries ; focus=Bolivia,Paraguay] — the countries are plotted and hatched among their neighbours */
  shots.highlight = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s); paper(g, t); if (!d3 || !feats().length) return;
    const focus = list(F.kv(s, "focus", F.kv(s, "a", ""))).slice(0, 8), fs = focus.map(byName).filter(Boolean), key = "hl" + s.i;
    const V = VIEWS[key] || (VIEWS[key] = (() => {
      const pl = place(s); const obj = fs.length ? { type: "FeatureCollection", features: fs.map(mainland) } : { type: "Sphere" };
      const mid = pl || (fs.length ? d3.geoCentroid(obj) : [0, 20]);
      return { proj: fs.length ? fitView(obj, mid, F.clamp(num(s, "span", 4), 0.5, 60)) : d3.geoMercator().fitExtent([[60, 420], [W - 60, 1290]], { type: "Sphere" }) };
    })());
    const z = F.lerp(1.1, 1.0, E.out3(F.seg(t, s.t0, s.t0 + 1.4))) * F.lerp(1, 1.05, e.p);
    g.save(); g.translate(W / 2, CY); g.scale(z, z); g.translate(-W / 2, -CY);
    land(g, key, V.proj, F.seg(t, s.t0, s.t0 + 0.6));
    fs.forEach((f, k) => { const at = F.cueText(s, f.properties.name, F.lerp(sp0, sp1, 0.2 + 0.5 * k / Math.max(1, fs.length))), rs = rings(`${key}:${k}`, f, V.proj);
      g.save(); g.beginPath(); ringsPath(rs)(g); const q = sides(focus)(f.properties.name, k); g.fillStyle = F.look ? F.mix(C.paper, q ? C.harbor : F.mix(C.red, C.paper, 0.3), (q ? 0.25 : 0.3) + (q ? 0.28 : 0.35) * F.seg(t, at - 0.1, at + 0.5)) : C.paper; g.fill(); g.restore();
      hatchClip(g, ringsPath(rs), F.rgba(sides(focus)(f.properties.name, k) ? C.harbor : C.red, 0.55), 10, sides(focus)(f.properties.name, k) ? -0.7 : 0.7, 2.5, F.seg(t, at, at + 0.8)); plot(g, rs, C.navy, 4, F.seg(t, at - 0.2, at + 0.8)); });
    shared(g, s, t, key, V.proj, s.t0 + 0.2, z);
    g.restore();
    fs.forEach((f, k) => { const at = F.cueText(s, f.properties.name, F.lerp(sp0, sp1, 0.2 + 0.5 * k / Math.max(1, fs.length))), [cx, cy] = V.proj(d3.geoCentroid(mainland(f))), [sx, sy] = safe(...zs(cx, cy, z));
      tag(g, f.properties.name, sx, sy, F.seg(t, at + 0.3, at + 1.0), F.look ? C.navy : k % 2 ? C.harbor : C.red, F.look ? 38 : 32); });
    const again = (x) => F.look && x && focus.some((n) => (n.toLowerCase() + " ").startsWith(x.toLowerCase() + " "));   // the country already carries its name
    if (!again(F.arg(s, 0, ""))) tag(g, F.arg(s, 0, ""), W / 2, 300, F.seg(t, s.t0 + 0.2, s.t0 + 1.2), C.navy, 40);
    const l = F.arg(s, 1, ""); if (l && !again(l)) tag(g, l, W / 2, 1340, F.seg(t, F.lerp(sp0, sp1, 0.5), F.lerp(sp0, sp1, 0.5) + 1), C.red, 36);
    compass(g, W - 150, 360, t);
  };
  /** reveal without pieces: the globe pulls back from the film's place, its countries filled, and the line is set */
  const globeReveal = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s); paper(g, t); if (!d3 || !feats().length) return;
    const prev = F.data.shots.filter((x) => x.i < s.i), withPlace = prev.map((x) => place(x) || lonlat(x, "to") || lonlat(x, "from")).filter(Boolean);
    const [lon, lat] = place(s) || withPlace[withPlace.length - 1] || [0, 20];
    const focus = list(F.kv(s, "focus", "")).concat(...prev.map((x) => list(F.kv(x, "focus", "")))).filter((v, k, a) => a.indexOf(v) === k).slice(0, 6);
    const p = F.tw(t, s.t0, F.lerp(sp0, sp1, 0.7), E.io3), sc = F.lerp(1500, 470, p), rot = F.lerp(0, -40, E.io2(F.seg(t, s.t0, s.t1)));
    globe(g, t, lon, lat, rot, sc, 1, focus.map((n, k) => [n, sides(focus)(n, k) ? C.harbor : F.mix(C.red, C.paper, 0.3)]));
    const pr = d3.geoOrthographic().rotate([-lon - rot, -lat]).scale(sc).translate([W / 2, CY]).clipAngle(90), q = pr([lon, lat]);
    if (q && d3.geoDistance([lon, lat], [lon + rot, lat]) < 1.5) pin(g, q[0], q[1], F.seg(t, s.t0 + 0.2, s.t0 + 0.8), t, "", 56);
    tag(g, F.arg(s, 0, ""), W / 2, 330, F.seg(t, F.lerp(sp0, sp1, 0.4), F.lerp(sp0, sp1, 0.4) + 1.2), C.red, 46);
    compass(g, W - 150, 1260, t, p);
  };
  shots.title = shots.locate;

  // ---------------------------------------------------------------- the map folds to the next panel
  const transition = (g, A, B, p) => {
    const hw = W / 2, c = Math.cos(Math.PI * p);
    g.drawImage(B, hw, 0, hw, H, hw, 0, hw, H);
    g.drawImage(A, 0, 0, hw, H, 0, 0, hw, H);
    if (c > 0) { const w = hw * c; g.drawImage(A, hw, 0, hw, H, hw, 0, w, H); g.fillStyle = `rgba(29,53,87,${0.35 * (1 - c)})`; g.fillRect(hw, 0, w, H); }
    else { const w = hw * -c; g.drawImage(B, 0, 0, hw, H, hw - w, 0, w, H); g.fillStyle = `rgba(29,53,87,${0.35 * (1 + c)})`; g.fillRect(hw - w, 0, w, H); }
    const gr = g.createLinearGradient(hw - 30, 0, hw + 30, 0); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.5, `rgba(0,0,0,${0.25 * Math.sin(Math.PI * p)})`); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(hw - 30, 0, 60, H);
  };
  const overlay = (g, t) => {
    F.captions(g, t, { family: FONT.d, size: 50, weight: 900, color: C.navy, hi: C.red, y: 1520, maxWords: 3, maxChars: 18, enter: "rise", upper: true, ls: 1, stroke: C.paper, lw: 14 });
    F.grain(g, t, 0.04, 17);
  };
  F.kits["ch07-maps"] = { theme: { bg: C.paper, ink: C.navy, hot: C.red, family: FONT.d, weight: 900, upper: true, text: FONT.d, textWeight: 800 },
    shots, transition, overlay, fallback: "locate", xfade: 0.55, ground: C.paper };
})();
