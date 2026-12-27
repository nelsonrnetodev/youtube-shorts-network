/* Film engine core (P-31). The picture is a pure function of time: FILM.render(t) draws the
 * frame at film time t on one canvas, from window.FILM_DATA (shots + narration words) and the
 * channel's kit (motion/lib/film/<channel>.js). Nothing is carried from the previous frame and
 * every random draw comes from a seed, so HyperFrames can seek to any frame in any order.
 *
 * This file is shared mechanics only (maths, camera, drawing helpers, shot clock, transitions
 * compositor, captions). Every look, layout and motion rule lives in the channel kit.
 */
(function () {
  "use strict";
  const W = 1080, H = 1920;
  const F = (window.F = { W, H, kits: {} });

  // ------------------------------------------------------------------ maths
  F.clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  F.lerp = (a, b, t) => a + (b - a) * t;
  F.seg = (t, a, b) => (b === a ? (t >= b ? 1 : 0) : F.clamp((t - a) / (b - a)));
  F.smooth = (x) => x * x * (3 - 2 * x);
  const E = (F.ease = {
    lin: (x) => x,
    in2: (x) => x * x,
    out2: (x) => 1 - (1 - x) * (1 - x),
    io2: (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2),
    in3: (x) => x * x * x,
    out3: (x) => 1 - Math.pow(1 - x, 3),
    io3: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
    out5: (x) => 1 - Math.pow(1 - x, 5),
    io5: (x) => (x < 0.5 ? 16 * Math.pow(x, 5) : 1 - Math.pow(-2 * x + 2, 5) / 2),
    expo: (x) => (x === 1 ? 1 : 1 - Math.pow(2, -10 * x)),
    back: (x) => { const s = 1.70158, c = s + 1; return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); },
    spring: (x) => (x >= 1 ? 1 : 1 - Math.exp(-5.5 * x) * Math.cos(9.5 * x)),
  });
  /** eased progress of t between times a and b */
  F.tw = (t, a, b, e = E.io3) => e(F.seg(t, a, b));
  /** 0→1 over [a,a+inD], hold, 1→0 over [b-outD,b] */
  F.env = (t, a, b, inD = 0.4, outD = 0.4, e = E.io3) =>
    Math.min(e(F.seg(t, a, a + inD)), 1 - e(F.seg(t, b - outD, b)));

  F.rng = (seed) => {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  F.hash = (s) => {
    let h = 2166136261;
    for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return h >>> 0;
  };
  const h2 = (i, j, s) => {
    let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 2147483647)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  F.noise = (x, y = 0, s = 0) => {
    const i = Math.floor(x), j = Math.floor(y), fx = F.smooth(x - i), fy = F.smooth(y - j);
    const a = h2(i, j, s), b = h2(i + 1, j, s), c = h2(i, j + 1, s), d = h2(i + 1, j + 1, s);
    return F.lerp(F.lerp(a, b, fx), F.lerp(c, d, fx), fy);
  };
  /** fractal noise, -1..1 */
  F.fbm = (x, y = 0, s = 0, oct = 3) => {
    let v = 0, amp = 0.5, f = 1;
    for (let k = 0; k < oct; k++) { v += amp * (F.noise(x * f, y * f, s + k) * 2 - 1); amp *= 0.5; f *= 2.03; }
    return v;
  };

  // ------------------------------------------------------------------ colour
  const parse = (c) => {
    if (Array.isArray(c)) return c;
    c = String(c || "#000").trim();
    const m = c.match(/^rgba?\(([^)]+)\)/i);   // rgb()/rgba() from F.mix and F.shade can be mixed again
    if (m) return m[1].split(",").slice(0, 3).map((v) => Math.round(parseFloat(v)) || 0);
    c = c.replace("#", "");
    if (c.length === 3) c = c.split("").map((x) => x + x).join("");
    return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)];
  };
  F.rgb = parse;
  F.rgba = (c, a = 1) => { const [r, g, b] = parse(c); return `rgba(${r},${g},${b},${a})`; };
  F.mix = (a, b, t) => {
    const x = parse(a), y = parse(b);
    return `rgb(${Math.round(F.lerp(x[0], y[0], t))},${Math.round(F.lerp(x[1], y[1], t))},${Math.round(F.lerp(x[2], y[2], t))})`;
  };
  F.shade = (c, k) => (k >= 0 ? F.mix(c, "#ffffff", k) : F.mix(c, "#000000", -k));

  // ------------------------------------------------------------------ geometry & drawing
  F.TAU = Math.PI * 2;
  F.circle = (g, x, y, r, fill, stroke, lw = 2) => {
    if (r <= 0) return;
    g.beginPath(); g.arc(x, y, r, 0, F.TAU);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
  };
  F.rrect = (g, x, y, w, h, r) => {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  };
  F.poly = (g, pts, closed = true) => {
    g.beginPath(); pts.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (closed) g.closePath();
  };
  /** Catmull-Rom spline through pts */
  F.spline = (g, pts, closed = false, tension = 0.5) => {
    const n = pts.length; if (n < 2) return;
    const P = (k) => (closed ? pts[(k + n) % n] : pts[F.clamp(k, 0, n - 1)]);
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    const segs = closed ? n : n - 1;
    for (let k = 0; k < segs; k++) {
      const p0 = P(k - 1), p1 = P(k), p2 = P(k + 1), p3 = P(k + 2);
      g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * tension / 3, p1[1] + (p2[1] - p0[1]) * tension / 3,
        p2[0] - (p3[0] - p1[0]) * tension / 3, p2[1] - (p3[1] - p1[1]) * tension / 3, p2[0], p2[1]);
    }
    if (closed) g.closePath();
  };
  F.plen = (pts) => { let L = 0; for (let k = 1; k < pts.length; k++) L += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); return L; };
  /** first fraction p of a polyline (by length) */
  F.part = (pts, p) => {
    if (p >= 1) return pts.slice();
    const L = F.plen(pts) * Math.max(0, p), out = [pts[0]]; let acc = 0;
    for (let k = 1; k < pts.length; k++) {
      const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
      if (acc + d >= L) { const f = (L - acc) / (d || 1); out.push([F.lerp(pts[k - 1][0], pts[k][0], f), F.lerp(pts[k - 1][1], pts[k][1], f)]); return out; }
      acc += d; out.push(pts[k]);
    }
    return out;
  };
  /** the point at fraction p along a polyline, with its heading */
  F.along = (pts, p) => {
    const q = F.part(pts, F.clamp(p, 0.0005, 1)), a = q[q.length - 2] || q[0], b = q[q.length - 1];
    return [b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0])];
  };
  F.stroke = (g, pts, color, lw, p = 1, opts = {}) => {
    const q = F.part(pts, p); if (q.length < 2) return;
    g.save(); g.strokeStyle = color; g.lineWidth = lw; g.lineCap = opts.cap || "round"; g.lineJoin = "round";
    if (opts.dash) g.setLineDash(opts.dash);
    if (opts.smooth) F.spline(g, q, false); else F.poly(g, q, false);
    g.stroke(); g.restore();
  };
  F.arcPts = (cx, cy, r, a0, a1, n = 64) => Array.from({ length: n + 1 }, (_, k) => {
    const a = F.lerp(a0, a1, k / n); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
  /** wobbly hand-drawn version of a polyline (seeded, stable over time unless `t` is given) */
  F.wobble = (pts, amp, seed, t = 0, freq = 0.02) => pts.map(([x, y], k) => [
    x + F.fbm(x * freq + k * 0.13, y * freq, seed, 2) * amp + (t ? F.fbm(t * 4, k, seed + 7, 1) * amp * 0.3 : 0),
    y + F.fbm(y * freq + 3.1, x * freq + k * 0.11, seed + 1, 2) * amp,
  ]);

  // ------------------------------------------------------------------ text
  F.font = (size, family, weight = 700, style = "normal") => `${style} ${weight} ${Math.round(size)}px "${family}"`;
  F.text = (g, s, x, y, o = {}) => {
    s = s == null ? "" : String(s);
    if (F.inShot && s && !o.keep && F.lost(g, x, y, F.measure(g, s, o), o.align || "left", o.size || 48)) return 0;   // F.text writes from the left unless told otherwise
    if (/NaN|undefined|Infinity|\[object/.test(s)) { F.fail("bad text", s); s = s.replace(/NaN|undefined|Infinity|\[object \w+\]/g, "").trim(); }
    if (!isFinite(x) || !isFinite(y)) { F.fail("bad text position", s); return; }
    g.save();
    g.font = F.font(o.size || 48, o.family || "sans-serif", o.weight || 700, o.style || "normal");
    g.textAlign = o.align || "left"; g.textBaseline = o.base || "alphabetic";
    if (o.ls) g.letterSpacing = `${o.ls}px`;
    g.globalAlpha *= o.alpha == null ? 1 : o.alpha;
    const w = g.measureText(s).width;
    if (s && !o.free) {   // safety: text anchored on screen never runs off it; too wide shrinks, then slides in
      const m = g.getTransform(), A = m.a * x + m.c * y + m.e, Ay = m.b * x + m.d * y + m.f, sc = Math.hypot(m.a, m.b) || 1;
      if (A >= 0 && A <= W && Ay >= 0 && Ay <= H) {
        const al = g.textAlign, x0 = al === "center" ? x - w / 2 : al === "right" || al === "end" ? x - w : x;
        const M = 40, room = W - 2 * M, ws = w * sc, k = ws > room ? room / ws : 1;
        let lo = A + (m.a * x0 + m.c * y + m.e - A) * k, hi = lo + ws * k, dx = 0;
        if (lo < M) dx = M - lo; else if (hi > W - M) dx = W - M - hi;
        if (k < 1 || dx) g.setTransform(new DOMMatrix().translate(dx, 0).translate(A, Ay).scale(k, k).translate(-A, -Ay).multiply(m));
      }
    }
    if (o.shadow) { g.shadowColor = o.shadow; g.shadowBlur = o.blur || 0; g.shadowOffsetX = o.sx || 0; g.shadowOffsetY = o.sy || 0; }
    // a label that floats over the picture keeps an edge of the ground colour (kit.edge), so it reads over light and dark parts
    const edge = F.inShot && !o.stroke && F.edge && o.color !== F.edge ? F.edge : null;
    if (o.stroke || edge) { g.lineJoin = "round"; g.strokeStyle = o.stroke || edge; g.lineWidth = o.stroke ? o.lw || 8 : Math.max(5, (o.size || 48) * 0.16); g.strokeText(s, x, y); }
    g.fillStyle = o.color || "#fff"; g.fillText(s, x, y);
    if (F.watch && s && g.globalAlpha > 0.2 && !(o.free && F.reframed)) {   // preflight: text cut by the frame edge (a walk along the letters of a word is meant to crop)
      const m = g.getTransform(), al = g.textAlign, x0 = al === "center" ? x - w / 2 : al === "right" || al === "end" ? x - w : x;
      const a = m.a * x0 + m.c * y + m.e, b = m.a * (x0 + w) + m.c * y + m.e, sy = m.b * x0 + m.d * y + m.f;
      const lo = Math.min(a, b), hi = Math.max(a, b); if ((lo < -6 && hi > 6) || (lo < W - 6 && hi > W + 6)) F.warns.push({ kind: "offscreen", text: s, t: F.now, x0: Math.round(Math.min(a, b)), x1: Math.round(Math.max(a, b)), y: Math.round(sy) });
    }
    g.restore(); return w;
  };
  F.measure = (g, s, o = {}) => {
    g.save(); g.font = F.font(o.size || 48, o.family || "sans-serif", o.weight || 700, o.style || "normal");
    if (o.ls) g.letterSpacing = `${o.ls}px`;
    const w = g.measureText(s).width; g.restore(); return w;
  };
  /** size that fits s in width w (from base down to lo) */
  F.fit = (g, s, w, o) => { let z = o.size; while (z > (o.lo || 24) && F.measure(g, s, { ...o, size: z }) > w) z -= 2; return z; };
  /** greedy word wrap */
  F.wrap = (g, s, w, o) => {
    const words = String(s).split(/\s+/), lines = []; let cur = "";
    for (const wd of words) { const t = cur ? cur + " " + wd : wd; if (cur && F.measure(g, t, o) > w) { lines.push(cur); cur = wd; } else cur = t; }
    if (cur) lines.push(cur); return lines;
  };
  /** text that rises out of its own baseline through a clip (p 0→1), exits when p goes back */
  /** while a beat has re-framed the picture (P-44): is this label cut by the frame edge, or under the captions? Then it is
   *  not drawn; it comes back with the wide view. Kits ask it before they draw the plate of a label. */
  F.reframed = false; F.inShot = false; F.frame = null; F.capLine = 1500;
  F.lost = (g, x, y, w = 0, align = "center", size = 48) => {
    if (!F.reframed && !F.inShot) return false;
    const m = g.getTransform(); 
    const Z = size * Math.hypot(m.a, m.b), x0 = align === "center" ? x - w / 2 : align === "right" || align === "end" ? x - w : x;
    const at = (u) => [m.a * u + m.c * y + m.e, m.b * u + m.d * y + m.f], [ax, ay] = at(x0), [bx, by] = at(x0 + w), lo = Math.min(ax, bx), hi = Math.max(ax, bx);
    if (Math.max(ay, by) > F.capLine - 100 && Math.min(ay, by) - Z * 0.74 < F.capLine + 24) return true;   // under the captions, in any view
    if (F.frame && Z <= 130) { const f = F.frame; if ((f[0] > 1 && (lo < f[0] || hi > f[2])) || Math.min(ay, by) - Z * 0.74 < f[1] || Math.max(ay, by) > f[3]) return true; }   // cut by the edge of the card it is shown on
    if (!F.reframed) return false;
    if (Math.min(ay, by) - Z * 0.74 < 12) return true;   // cut by the top edge
    if (Z > 130) return false;                            // type this big is the picture itself: it may run off the sides
    return lo < 14 || hi > W - 14 || (Math.max(ay, by) > 1320 && Math.min(ay, by) < 1640);
  };
  F.rise = (g, s, x, y, p, o = {}) => {
    if (p <= 0) return 0;
    const size = o.size || 48, w = F.measure(g, s, o);
    const x0 = o.align === "center" ? x - w / 2 : o.align === "right" ? x - w : x;
    g.save(); g.beginPath(); g.rect(x0 - 240, y - size * 1.15, w + 480, size * 1.45); g.clip();
    F.text(g, s, x, y + (1 - E.out3(p)) * size * 1.2, o); g.restore(); return w;
  };
  F.typed = (s, p) => s.slice(0, Math.round(String(s).length * F.clamp(p)));
  F.num = (v, dec = 0, grouped = true) => !isFinite(v) ? "" :
    grouped ? v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) : v.toFixed(dec);
  /** parse "1.3 million" → {v:1.3, dec:1, tail:" million"} */
  F.parseNum = (s) => {
    const m = String(s).match(/-?\d[\d,]*(?:\.\d+)?/);
    if (!m) return null;
    const raw = m[0].replace(/,/g, "");
    if (!isFinite(parseFloat(raw))) return null;
    return { v: parseFloat(raw), dec: raw.includes(".") ? raw.split(".")[1].length : 0, head: String(s).slice(0, m.index), tail: String(s).slice(m.index + m[0].length) };
  };

  /** parseNum that never returns null: a direction without a number shows the default */
  /** first whole number in x (a year, a count), or d when there is none */
  F.int = (x, d = 0) => { const m = String(x == null ? "" : x).replace(/,/g, "").match(/-?\d+/), v = m ? parseInt(m[0], 10) : NaN; return isFinite(v) ? v : d; };
  F.pnum = (x, d = 0) => F.parseNum(x) || { v: d, dec: 0, head: "", tail: "" };

  // ------------------------------------------------------------------ camera
  /** Run fn inside a camera: world point (cx,cy) at screen centre, zoom z, rotation r.
   *  depth d < 1 makes a far layer (parallax: it takes a fraction of the move and of the zoom). */
  F.cam = (g, cam, d, fn) => {
    const z = Math.pow(cam.z || 1, d), ox = cam.ox == null ? W / 2 : cam.ox, oy = cam.oy == null ? H / 2 : cam.oy;
    g.save(); g.translate(ox, oy); if (cam.r) g.rotate(cam.r * d); g.scale(z, z); g.translate(-(cam.x || 0) * d, -(cam.y || 0) * d);
    fn(z); g.restore();
  };
  F.toScreen = (cam, d, x, y) => {
    const z = Math.pow(cam.z || 1, d), ox = cam.ox == null ? W / 2 : cam.ox, oy = cam.oy == null ? H / 2 : cam.oy;
    let dx = (x - (cam.x || 0) * d) * z, dy = (y - (cam.y || 0) * d) * z;
    if (cam.r) { const c = Math.cos(cam.r * d), s = Math.sin(cam.r * d); [dx, dy] = [dx * c - dy * s, dx * s + dy * c]; }
    return [ox + dx, oy + dy];
  };
  /** camera keyframes [{t, x, y, z, r, e}] → camera at time t (zoom in log space) */
  F.path = (keys, t) => {
    if (t <= keys[0].t) return { ...keys[0] };
    for (let k = 1; k < keys.length; k++) {
      const a = keys[k - 1], b = keys[k];
      if (t <= b.t) {
        const p = (b.e || E.io3)(F.seg(t, a.t, b.t)), o = {};
        for (const key of ["x", "y", "r", "ox", "oy"]) if (a[key] != null || b[key] != null) o[key] = F.lerp(a[key] || 0, b[key] == null ? a[key] || 0 : b[key], p);
        o.z = Math.exp(F.lerp(Math.log(a.z || 1), Math.log(b.z == null ? a.z || 1 : b.z), p));
        return o;
      }
    }
    return { ...keys[keys.length - 1] };
  };
  /** slow handheld drift (pixels, radians) */
  F.drift = (t, amp = 6, seed = 1, speed = 0.35) => ({
    x: F.fbm(t * speed, 0.5, seed, 2) * amp, y: F.fbm(t * speed, 9.5, seed + 3, 2) * amp, r: F.fbm(t * speed * 0.7, 3.3, seed + 5, 2) * amp * 0.0007,
  });

  // ------------------------------------------------------------------ deterministic particles
  /** n particles, each with stable random props; fn(i, r1, r2, r3, r4) per particle */
  F.each = (n, seed, fn) => { const R = F.rng(seed); for (let i = 0; i < n; i++) fn(i, R(), R(), R(), R()); };

  // ------------------------------------------------------------------ offscreen textures (built once, seeded)
  F.canvas = (w = W, h = H) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const texCache = {};
  F.texture = (key, w, h, draw) => {
    if (!texCache[key]) { const c = F.canvas(w, h); draw(c.getContext("2d"), w, h); texCache[key] = c; }
    return texCache[key];
  };
  /** fine paper/print grain texture (static per film, moved by offset to avoid a frozen screen) */
  F.grain = (g, t, amount = 0.06, seed = 3, scale = 1, fps = 12) => {
    const tex = F.texture("grain" + seed, 512, 512, (c, w, h) => {
      const img = c.createImageData(w, h), R = F.rng(seed);
      for (let k = 0; k < w * h; k++) { const v = (R() * 255) | 0; img.data[k * 4] = img.data[k * 4 + 1] = img.data[k * 4 + 2] = v; img.data[k * 4 + 3] = 255; }
      c.putImageData(img, 0, 0);
    });
    const f = Math.floor(t * fps), R = F.rng(f * 7919 + seed);
    g.save(); g.globalAlpha = amount; g.globalCompositeOperation = "overlay";
    const pat = g.createPattern(tex, "repeat"), ox = (R() * 512) | 0, oy = (R() * 512) | 0;
    g.translate(-ox, -oy); g.scale(scale, scale); g.fillStyle = pat; g.fillRect(0, 0, W / scale + 1024, H / scale + 1024); g.restore();
  };
  F.vignette = (g, strength = 0.5, color = "#000", inner = 0.45) => {
    const gr = g.createRadialGradient(W / 2, H / 2, H * inner * 0.5, W / 2, H / 2, H * 0.75);
    gr.addColorStop(0, F.rgba(color, 0)); gr.addColorStop(1, F.rgba(color, strength));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  };

  // ------------------------------------------------------------------ shots and words
  const D = (F.data = window.FILM_DATA || { total: 1, shots: [], words: [] });
  const norm = (w) => String(w).toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9×]/g, "");
  F.norm = norm;
  /** time the narration says a word starting with needle, inside shot s (or default) */
  F.cue = (s, needle, def, which = "start") => {
    const n = norm(needle); if (!n) return def == null ? s.t0 : def;
    const short = n.length > 5 ? n.slice(0, Math.max(4, n.length - 2)) : n;
    for (const w of s.words) if (norm(w.text).startsWith(short)) return w[which];
    return def == null ? s.t0 : def;
  };
  /** first cue found among the words of a phrase (longest words first) */
  F.cueText = (s, phrase, def) => {
    const stop = new Set("the a an of and to in on is it its that this for with was are by as at from or be you your but not than into about".split(" "));
    const ws = String(phrase).split(/[^A-Za-z0-9']+/).filter((w) => w && !stop.has(w.toLowerCase())).sort((a, b) => b.length - a.length);
    for (const w of ws.slice(0, 3)) { const t = F.cue(s, w, -1); if (t >= 0) return t; }
    return def == null ? s.t0 + 0.3 : def;
  };
  /** n evenly spread beat times inside the spoken part of a shot */
  F.beats = (s, n, a = 0.05, b = 0.85) => {
    const t0 = s.words.length ? s.words[0].start : s.t0, t1 = s.words.length ? s.words[s.words.length - 1].end : s.t1;
    return Array.from({ length: n }, (_, k) => F.lerp(t0, t1, F.lerp(a, b, n === 1 ? 0 : k / (n - 1))));
  };
  F.spoken = (s) => [s.words.length ? s.words[0].start : s.t0, s.words.length ? s.words[s.words.length - 1].end : s.t1];
  F.arg = (s, k, def = "") => (s.args[k] != null && s.args[k] !== "" ? s.args[k] : def);
  F.kv = (s, k, def = "") => (s.kv[k] != null && s.kv[k] !== "" ? s.kv[k] : def);

  // ------------------------------------------------------------------ captions (style comes from the kit)
  let groups = null;
  const capGroups = (maxWords, maxChars) => {
    if (groups) return groups;
    groups = []; let cur = [];
    for (const w of D.words) {
      cur.push(w); const txt = cur.map((x) => x.text).join(" ");
      if (cur.length >= maxWords || txt.length >= maxChars || /[.?!,:;—]$/.test(w.text)) { groups.push(cur); cur = []; }
    }
    if (cur.length) groups.push(cur);
    return groups;
  };
  /** st: {family, size, weight, color, hi, y, box, boxColor, upper, maxWords, maxChars, align, x, enter: 'rise'|'pop'|'type'|'cut', stroke, lw} */
  F.captions = (g, t, st) => {
    if (F.quiet && F.quiet(t)) return;
    if (F.capStyle) st = F.capStyle(st, t);
    F.capLine = st.y || 1450;
    const gs = capGroups(st.maxWords || 5, st.maxChars || 28);
    let gi = -1;
    for (let k = 0; k < gs.length; k++) if (t >= gs[k][0].start - 0.06) gi = k;
    if (gi < 0) return;
    const grp = gs[gi], end = gi + 1 < gs.length ? gs[gi + 1][0].start - 0.06 : D.total;
    if (t > end || t > grp[grp.length - 1].end + 1.2) return;
    const o = { family: st.family, size: st.size || 54, weight: st.weight || 700, ls: st.ls || 0 };
    const words = grp.map((w) => ({ ...w, s: (st.upper ? w.text.toUpperCase() : w.text) }));
    const wide = () => words.reduce((n, w) => n + F.measure(g, w.s, o), 0) + F.measure(g, " ", o) * (words.length - 1);
    if (st.align !== "left") { const room = W - 180, w0 = wide(); if (w0 > room) o.size = Math.floor(o.size * room / w0); }   // a long line shrinks, it is never cut
    const space = F.measure(g, " ", o) * (st.tag ? 1.25 : 1), widths = words.map((w) => F.measure(g, w.s, o));
    const total = widths.reduce((a, b) => a + b, 0) + space * (words.length - 1);
    const cx = st.x == null ? W / 2 - 40 : st.x, x0 = st.align === "left" ? cx : cx - total / 2, y = st.y || 1450;
    if (st.box) {
      const pad = st.pad || 22, a = st.box === "auto" ? 1 : st.box;
      g.save(); g.globalAlpha *= a; g.fillStyle = st.boxColor || "rgba(0,0,0,0.6)";
      F.rrect(g, x0 - pad, y - o.size * 0.95 - pad * 0.55, total + pad * 2, o.size * 1.25 + pad * 1.1, st.radius == null ? 10 : st.radius); g.fill(); g.restore();
    }
    let x = x0;
    words.forEach((w, k) => {
      const appear = F.seg(t, w.start - 0.05, w.start + 0.12), lit = t >= w.start && t <= w.end + 0.15;
      if (st.enter === "type" ? t < w.start - 0.02 : false) { x += widths[k] + space; return; }
      const p = st.enter === "cut" ? 1 : E.out3(appear);
      const dy = st.enter === "rise" || !st.enter ? (1 - p) * o.size * 0.35 : 0;
      const pop = st.enter === "pop" ? 1 + 0.3 * (1 - p) : 1;
      if (lit && st.tag) { g.fillStyle = st.tag; F.rrect(g, x - 12, y - o.size * 0.86, widths[k] + 24, o.size * 1.14, 12); g.fill(); }
      if (pop !== 1) { g.save(); g.translate(x + widths[k] / 2, y); g.scale(pop, pop); g.translate(-x - widths[k] / 2, -y); }
      F.text(g, w.s, x, y + dy, { ...o, color: lit ? (st.tag ? st.tagInk : st.hi || st.color) : st.color, alpha: st.enter === "cut" ? 1 : 0.25 + 0.75 * p,
        stroke: lit && st.tag ? null : st.stroke, lw: st.lw, shadow: lit && st.tag ? null : st.shadow, blur: st.blur });
      if (pop !== 1) g.restore();
      if (lit && st.underline) { g.fillStyle = st.underline; g.fillRect(x, y + 10, widths[k] * E.out3(F.seg(t, w.start, w.start + 0.18)), 6); }
      x += widths[k] + space;
    });
  };

  // ------------------------------------------------------------------ the frame
  let cv = null, g = null, bufA = null, bufB = null;
  F.ctx = () => g;
  const shotIndex = (t) => { let i = 0; for (let k = 0; k < D.shots.length; k++) if (t >= D.shots[k].t0) i = k; return i; };
  F.drawShot = (ctx, kit, s, t, still = false) => {
    const fn = kit.shots[s.kind] || kit.shots[kit.fallback];
    const dur = Math.max(0.01, s.t1 - s.t0), real = t;
    // with a look, no scene opens on an empty page: its entrance starts 0.4 s in and gives the time back over the next second
    if (F.look && s.i > 0 && !still) t += Math.min(0.4, dur * 0.12) * (1 - F.seg(t, s.t0 + 0.1, s.t0 + 1.1));
    ctx.save();
    const z = F.punch && !still ? F.punch(s, real) : 1;   // the show layer's punch-ins (P-43)
    const [fz, fr, fx, fy] = F.framing ? F.framing(s, real, still) : [1, 0];
    if (z * fz !== 1 || fr) { ctx.translate(W / 2, 800); if (fr) ctx.rotate(fr); ctx.scale(z * fz, z * fz); ctx.translate(-(fx == null ? W / 2 : fx), -(fy == null ? 800 : fy)); }
    const e = { lt: t - s.t0, dur, p: F.clamp((t - s.t0) / dur), kit, F, still };
    F.frame = F.look && !still && F.cardFrame ? F.cardFrame(s, real) : null;
    F.reframed = !!(F.isReframed && !still && F.isReframed(s, real)); F.inShot = !!F.look && !still;
    try { fn(ctx, s, t, e); }
    catch (err) {   // never leave a stale or empty frame: redraw with the kit's fallback shot, else its ground
      F.fail("shot " + s.i + " " + s.kind, err);
      ctx.restore(); ctx.save(); ctx.fillStyle = kit.ground || "#000"; ctx.fillRect(0, 0, W, H);
      const fb = kit.shots[kit.fallback];
      if (fb && fb !== fn) { try { fb(ctx, { ...s, kind: kit.fallback, args: s.args.slice(0, 1), kv: {} }, t, e); } catch (err2) { F.fail("fallback " + s.i, err2); } }
    }
    F.reframed = F.inShot = false; F.frame = null;
    ctx.restore();
  };
  /** every error is recorded once (window.__FILM_ERRORS) so the preflight check can refuse the film before rendering */
  F.errors = (window.__FILM_ERRORS = window.__FILM_ERRORS || []);
  F.warns = (window.__FILM_WARNS = window.__FILM_WARNS || []);
  F.watch = !!window.__FILM_WATCH;
  // ------------------------------------------------------------------ props (developer agent, P-35)
  F.props = {};
  /** F.prop("ch03-business", "lighthouse", fn): a drawing in the channel's own idiom (see film_catalog.PROP_API) */
  F.prop = (ch, name, fn) => {
    const n = String(name == null ? "" : name).toLowerCase().trim();
    if (!/^[a-z][a-z0-9-]{1,31}$/.test(n) || typeof fn !== "function") { F.fail("prop " + n, "needs a lowercase id and a function"); return; }
    (F.props[ch] = F.props[ch] || {})[n] = fn;
  };
  /** a prop never breaks its shot: its canvas state is isolated and an error is logged (preflight then fails) */
  F.guardProp = (n, fn) => (...a) => {
    const g = a[0] && typeof a[0].save === "function" ? a[0] : null;
    if (g) g.save();
    try { return fn(...a); } catch (e) { F.fail("prop " + n, e); return undefined; } finally { if (g) g.restore(); }
  };
  F.fail = (where, err) => {
    const msg = where + ": " + (err && err.message ? err.message : String(err));
    if (!F.errors.includes(msg)) { F.errors.push(msg); console.error(msg); }
  };
  F.render = (t) => {
    const kit = F.kits[D.channel];
    F.edge = kit && kit.edge;
    if (!kit || !g) return;
    t = F.clamp(t, 0, D.total - 0.001); F.now = t;
    if (!kit._adopted) {   // drawings the developer agent added for this channel join the kit's own library
      kit._adopted = true;
      for (const [n, fn] of Object.entries(F.props[D.channel] || {})) {
        if (!kit.adopt) { F.fail("prop " + n, "this channel takes no props"); break; }
        try { kit.adopt(n, F.guardProp(n, fn), kit.api || {}); } catch (e) { F.fail("prop " + n, e); }
      }
    }
    if (kit.prepare && !kit._prepared) { kit.prepare(D); kit._prepared = true; }
    const i = shotIndex(t), s = D.shots[i], X = kit.xfade == null ? 0.6 : kit.xfade;
    const nx = D.shots[i + 1], pv = D.shots[i - 1];
    let A = null, B = null, p = 0;
    if (nx && t > nx.t0 - X / 2) { A = s; B = nx; p = F.seg(t, nx.t0 - X / 2, nx.t0 + X / 2); }
    else if (pv && t < s.t0 + X / 2) { A = pv; B = s; p = F.seg(t, s.t0 - X / 2, s.t0 + X / 2); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    g.fillStyle = kit.ground || "#000"; g.fillRect(0, 0, W, H);
    const cut = (B && F.cutFor && F.cutFor(B)) || kit.transition;   // this film's cut, or the kit's own
    if (A && cut && p > 0 && p < 1) {
      const a = bufA.getContext("2d"), b = bufB.getContext("2d");
      a.setTransform(1, 0, 0, 1, 0, 0); b.setTransform(1, 0, 0, 1, 0, 0);
      a.clearRect(0, 0, W, H); b.clearRect(0, 0, W, H);
      F.drawShot(a, kit, A, t); F.drawShot(b, kit, B, t);
      g.save(); try { cut(g, bufA, bufB, E.io3(p), { A, B, t, p }); } catch (err) { F.fail("transition " + A.i, err); g.drawImage(p < 0.5 ? bufA : bufB, 0, 0); } g.restore();
    } else {
      F.drawShot(g, kit, p >= 1 && B ? B : s, t);
    }
    if (F.compose) { g.save(); try { F.compose(g, t); } catch (err) { F.fail("compose", err); } g.restore(); }   // under the captions
    if (kit.overlay) { g.save(); try { kit.overlay(g, t, s); } catch (err) { F.fail("overlay", err); } g.restore(); }
    if (F.show) { g.save(); try { F.show(g, t); } catch (err) { F.fail("show", err); } g.restore(); }
  };
  F.start = () => {
    cv = document.getElementById("film");
    g = cv.getContext("2d");
    bufA = F.canvas(); bufB = F.canvas();
    F.render(0);
  };
  /** default transitions a kit can pick from (A, B are full-frame canvases) */
  F.T = {
    cross: (g, A, B, p) => { g.drawImage(A, 0, 0); g.globalAlpha = p; g.drawImage(B, 0, 0); },
    iris: (g, A, B, p, cx = W / 2, cy = H / 2) => {
      g.drawImage(A, 0, 0); g.save(); g.beginPath(); g.arc(cx, cy, Math.hypot(W, H) * p, 0, F.TAU); g.clip(); g.drawImage(B, 0, 0); g.restore();
    },
    wipe: (g, A, B, p, angle = 0) => {
      g.drawImage(A, 0, 0); g.save(); g.translate(W / 2, H / 2); g.rotate(angle);
      const L = Math.hypot(W, H); g.beginPath(); g.rect(-L / 2, -L / 2, L * p, L); g.clip(); g.rotate(-angle); g.translate(-W / 2, -H / 2);
      g.drawImage(B, 0, 0); g.restore();
    },
    push: (g, A, B, p, dir = 1) => { g.drawImage(A, -dir * W * p, 0); g.drawImage(B, dir * W * (1 - p), 0); },
    zoom: (g, A, B, p) => {
      const za = 1 + p * 2.2; g.save(); g.globalAlpha = 1 - F.smooth(F.seg(p, 0.35, 0.8));
      g.translate(W / 2, H / 2); g.scale(za, za); g.drawImage(A, -W / 2, -H / 2); g.restore();
      const zb = 0.6 + 0.4 * p; g.save(); g.globalAlpha = F.smooth(F.seg(p, 0.3, 0.75));
      g.translate(W / 2, H / 2); g.scale(zb, zb); g.drawImage(B, -W / 2, -H / 2); g.restore();
    },
  };
})();
