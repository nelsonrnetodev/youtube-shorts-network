/* The show layer of every film (P-43): what makes two Shorts of one channel look different and keeps
 * a viewer watching. It is drawn over the channel kit's shots, in the kit's own fonts and colours:
 *
 *   look     the film's palette, caption treatment and set of cuts (FILM_DATA.look, rotated per film)
 *   opening  the hook in giant type over a picture of the film, from the very first frame (~2 s)
 *   turn     the spoken twist ("But ...") slammed on screen when it is said
 *   beats    a new view of the picture every ~2.5 s: re-framed, on a card, in bands, marked, or with the word being
 *            said in giant type (FILM_DATA.beats, see core/production/motion/beats.py, P-44)
 *   payoff   the closing line as a poster (some films; the others keep the kit's own ending)
 *   follow   the subscribe call, over the closing picture, with a button that gets pressed
 *
 * A film without FILM_DATA.look (older scripts) is drawn exactly as before. Like core.js, everything
 * is a pure function of time.
 */
(function () {
  "use strict";
  const F = window.F, E = F.ease, W = F.W, H = F.H, D = F.data, L = D.look || null;
  F.look = L;

  // the subscribe call is not a shot of the kit: it plays over the last picture
  const follow = D.shots.find((s) => s.kind === "follow") || null;
  if (follow) D.shots = D.shots.filter((s) => s !== follow);
  F.followShot = follow;
  const talk = (L && D.talk) || null, storyEnd = talk ? talk.t0 : follow ? follow.t0 : D.total;
  const last = D.shots[D.shots.length - 1] || null;

  /** a kit's palette for this film: its own colours, or one of its named variants */
  F.palette = (base, alts = {}) => Object.assign({}, base, (L && alts[L.palette]) || {});
  /** which of k compositions this shot uses: changes from shot to shot and from film to film (0 without a look) */
  F.vary = (s, k) => (L ? ((L.n || 0) + (s ? s.i : 0)) % k : 0);
  /** one of the values listed per palette name, or the default */
  F.byLook = (def, map) => (L && map[L.palette] != null ? map[L.palette] : def);

  // ------------------------------------------------------------------ theme and big type
  const lum = (c) => { const [r, g, b] = F.rgb(c); return (0.3 * r + 0.59 * g + 0.11 * b) / 255; };
  const on = (c) => (lum(c) > 0.55 ? "#111111" : "#FFFFFF");
  const theme = () => {
    const k = F.kits[D.channel] || {}, T = { bg: "#111111", ink: "#FFFFFF", hot: "#E63946", family: "sans-serif", weight: 700, ...(k.theme || {}) };
    T.hotInk = T.hotInk || on(T.hot); return T;
  };
  /** the biggest size at which s fits in w × h, wrapped */
  const layout = (g, s, w, h, o) => {
    const lh = o.lh || 1.02;
    for (let z = o.max || 240; z > 44; z -= 6) {
      const q = { ...o, size: z }, lines = F.wrap(g, s, w, q);
      if (lines.length * z * lh <= h && lines.every((l) => F.measure(g, l, q) <= w)) return { size: z, lines, lh: z * lh };
    }
    return { size: 44, lines: F.wrap(g, s, w, { ...o, size: 44 }), lh: 44 * lh };
  };
  /** the same, but no line is left with one tiny word ("Room / 9") while a smaller size would hold it together */
  const whole = (g, s, w, h, o) => { const lone = (l) => l.lines.length > 1 && l.lines.some((x) => x.replace(/[^\p{L}\p{N}]/gu, "").length < 3); let lay = layout(g, s, w, h, o); if (!lone(lay)) return lay;
    for (let m = lay.size - 6; m > Math.max(100, lay.size * 0.55); m -= 6) { const l = layout(g, s, w, h, { ...o, max: m }); if (!lone(l)) return l; } return lay; };
  const plain = (s) => F.norm(s);
  const STOP = new Set("the a an of and to in on is it its that this for with was are by as at from or be you your but not than into about why how what who when did does do so then".split(" "));
  /** the word worth colouring: a figure, else the longest one */
  const keyWord = (s) => {
    const ws = String(s).split(/\s+/); const n = ws.find((w) => /\d/.test(w)); if (n) return plain(n);
    return plain(ws.filter((w) => !STOP.has(plain(w))).sort((a, b) => plain(b).length - plain(a).length)[0] || "");
  };
  /** big type in a box: words land one after the other. With o.full every word is there from the first frame
   *  (the opening: that frame is what the feed shows) and each one bumps in turn */
  let full = false;
  const big = (g, s, t, box, o) => {
    const T = theme(), q = { family: T.family, weight: T.weight, style: T.style || "normal", ls: T.ls || 0, max: o.max, lh: o.lh };
    o.full = o.full || full;
    s = T.upper || o.upper ? String(s).toUpperCase() : String(s);
    const lay = whole(g, s, box.w, box.h, q), key = o.key === false ? "" : keyWord(s), space = F.measure(g, " ", { ...q, size: lay.size });
    const top = box.y + (box.h - lay.lines.length * lay.lh) * (o.valign == null ? 0.5 : o.valign);
    let n = 0; const total = s.split(/\s+/).length, step = Math.min(0.09, 0.5 / total);
    lay.lines.forEach((line, r) => {
      const ws = line.split(/\s+/), wd = ws.map((w) => F.measure(g, w, { ...q, size: lay.size })), lw = wd.reduce((a, b) => a + b, 0) + space * (ws.length - 1);
      let x = o.align === "left" ? box.x : box.x + (box.w - lw) / 2; const y = top + r * lay.lh + lay.size * 0.8;
      ws.forEach((w, k) => {
        const p = F.seg(t + 0.16, n * step, n * step + 0.2), z = o.full ? 1 + 0.1 * Math.sin(Math.PI * F.seg(t, 0.12 + n * step, 0.3 + n * step)) : 1 + 0.45 * (1 - E.out3(p)); n++;
        if (p > 0 || o.full) {
          g.save(); g.translate(x + wd[k] / 2, y - lay.size * 0.35); g.scale(z, z); if (!o.full) g.globalAlpha *= F.clamp(p * 2);
          if (o.each) o.each(g, w, wd[k], lay.size);
          F.text(g, w, -wd[k] / 2, lay.size * 0.35, { ...q, size: lay.size, free: true, color: plain(w) === key ? o.hi || o.color : o.color, stroke: o.stroke, lw: o.lw, shadow: o.shadow, blur: o.blur });
          g.restore();
        }
        x += wd[k] + space;
      });
    });
    return { ...lay, top };
  };

  // ------------------------------------------------------------------ buffers
  const bufs = {};
  const buf = (k) => { const c = bufs[k] || (bufs[k] = F.canvas()), x = c.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, W, H); return [c, x]; };
  /** the film's picture at time t of shot s (what the posters show in their window) */
  const picture = (s, t) => { const kit = F.kits[D.channel], [c, x] = buf("pic"), w = F.watch; F.watch = false; F.posing = true; x.fillStyle = kit.ground || "#000"; x.fillRect(0, 0, W, H); F.drawShot(x, kit, s, t, true); F.watch = w; F.posing = false; return c; };
  const cover = (g, c, x, y, w, h, z = 1, fy = 0.42) => {   // draw c so it covers the box, centred on its subject
    const s = Math.max(w / W, h / H) * z, dw = W * s, dh = H * s; g.drawImage(c, x + (w - dw) / 2, F.clamp(y + h / 2 - dh * fy, y + h - dh, y), dw, dh);
  };

  // ------------------------------------------------------------------ posters: the layouts of the opening and of the payoff
  // each draws a full frame: text s, local time t, pic = canvas of the film's picture
  const P = {};
  P.slam = (g, s, t, pic, T) => {
    g.fillStyle = T.hot; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2, 830); for (let k = 0; k < 24; k++) { g.rotate(F.TAU / 24); g.fillStyle = F.rgba(T.hotInk, 0.06); g.beginPath(); g.moveTo(0, 0); g.lineTo(-110, -1500); g.lineTo(110, -1500); g.fill(); g.rotate(t * 0.01); } g.restore();
    big(g, s, t, { x: 80, y: 290, w: W - 160, h: 1080 }, { color: T.hotInk, max: 270, key: false });
  };
  P.window = (g, s, t, pic, T) => {
    g.fillStyle = T.bg; g.fillRect(0, 0, W, H);
    const r = 395 * (0.94 + 0.06 * E.out3(F.seg(t, 0, 0.4))), cy = 600;
    g.save(); g.beginPath(); g.arc(W / 2, cy, r, 0, F.TAU); g.clip(); cover(g, pic, W / 2 - r, cy - r, 2 * r, 2 * r, 1.12 + t * 0.05); g.restore();
    F.circle(g, W / 2, cy, r, null, T.hot, 18);
    big(g, s, t, { x: 80, y: 1050, w: W - 160, h: 400 }, { color: T.ink, hi: T.hotText || T.hot, max: 170, valign: 0.2 });
  };
  P.split = (g, s, t, pic, T) => {
    cover(g, pic, 0, 760, W, H - 760, 1.02 + t * 0.03);
    const k = 1 + 0.05 * (1 - E.out3(F.seg(t, 0, 0.3)));
    g.fillStyle = T.hot; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, 860 * k); g.lineTo(0, 1060 * k); g.closePath(); g.fill();
    g.strokeStyle = T.bg; g.lineWidth = 20; g.beginPath(); g.moveTo(-20, 1064 * k); g.lineTo(W + 20, 856 * k); g.stroke();
    big(g, s, t, { x: 70, y: 200, w: W - 150, h: 640 }, { color: T.hotInk, max: 220, align: "left", key: false });
  };
  P.tape = (g, s, t, pic, T) => {
    if (D.channel === "ch08-words") { g.fillStyle = T.bg; g.fillRect(0, 0, W, H); }   // there the picture is a word: letters behind letters read as noise
    else { cover(g, pic, 0, 0, W, H, 1.06 + t * 0.05, 0.5); g.fillStyle = F.rgba(lum(T.bg) > 0.5 ? T.ink : T.bg, 0.45); g.fillRect(0, 0, W, H); }
    const q = { family: T.family, weight: T.weight, style: T.style || "normal", max: 190, lh: 1.42 }, txt = T.upper ? s.toUpperCase() : s, lay = layout(g, txt, W - 230, 900, q);
    const y0 = 820 - (lay.lines.length * lay.lh) / 2;
    lay.lines.forEach((l, k) => {
      const p = full ? 1 : E.out5(F.seg(t + 0.2, k * 0.09, k * 0.09 + 0.3)), w = F.measure(g, l, { ...q, size: lay.size }), h = lay.size * 1.22, d = k % 2 ? 1 : -1;
      g.save(); g.translate(W / 2 + (1 - p) * W * 1.1 * d, y0 + k * lay.lh + h / 2); g.rotate((k % 2 ? 0.022 : -0.03)); g.fillStyle = k % 2 ? T.ink : T.hot; g.fillRect(-w / 2 - 46, -h / 2, w + 92, h);
      F.text(g, l, 0, lay.size * 0.34, { ...q, size: lay.size, align: "center", free: true, color: k % 2 ? T.bg : T.hotInk }); g.restore();
    });
  };
  P.echo = (g, s, t, pic, T) => {
    g.fillStyle = T.bg; g.fillRect(0, 0, W, H);
    const q = { family: T.family, weight: T.weight, style: T.style || "normal" }, txt = (T.upper ? s.toUpperCase() : s) + "  ", z = 128, w = F.measure(g, txt, { ...q, size: z });
    for (let r = 0; r < 13; r++) { const y = 130 + r * 150, dir = r % 2 ? 1 : -1, off = ((t * 90 * dir) % w + w) % w; for (let x = -w * 2 + off; x < W; x += w) F.text(g, txt, x, y, { ...q, size: z, free: true, color: T.ink, alpha: 0.1 }); }
    g.fillStyle = T.hot; g.save(); g.translate(W / 2, 800); g.rotate(-0.035); g.fillRect(-W, -470, 2 * W, 940); g.restore();
    big(g, s, t, { x: 90, y: 400, w: W - 180, h: 800 }, { color: T.hotInk, max: 230, key: false });
  };
  P.quiz = (g, s, t, pic, T, o) => {
    g.fillStyle = T.bg; g.fillRect(0, 0, W, H);
    big(g, s, t, { x: 80, y: 190, w: W - 160, h: 480 }, { color: T.ink, hi: T.hotText || T.hot, max: 165 });
    const r = 330, cy = 1050, left = 1 - F.clamp(t / Math.max(0.5, o.dur - 0.25));
    g.save(); g.beginPath(); g.arc(W / 2, cy, r, 0, F.TAU); g.clip(); cover(g, pic, W / 2 - r, cy - r, 2 * r, 2 * r, 1.35); g.fillStyle = F.rgba(T.bg, 0.35); g.fillRect(0, 0, W, H); g.restore();
    F.circle(g, W / 2, cy, r + 22, null, F.rgba(T.ink, 0.18), 34);
    g.save(); g.strokeStyle = T.hot; g.lineWidth = 34; g.lineCap = "round"; g.beginPath(); g.arc(W / 2, cy, r + 22, -Math.PI / 2, -Math.PI / 2 + F.TAU * Math.max(0.001, left)); g.stroke(); g.restore();
    const z = 1 + 0.08 * Math.max(0, Math.sin(t * F.TAU * 1.5)); g.save(); g.translate(W / 2, cy + 130); g.scale(z, z); F.text(g, "?", 0, 0, { family: T.family, weight: T.weight, size: 400, align: "center", free: true, color: "#FFFFFF", stroke: T.hot, lw: 34 }); g.restore();
  };
  P.myth = (g, s, t, pic, T) => {
    g.fillStyle = T.bg; g.fillRect(0, 0, W, H);
    const h = 560; g.save(); g.beginPath(); g.rect(0, H - h - 170, W, h + 170); g.clip(); cover(g, pic, 0, H - h - 170, W, h + 170, 1.05 + t * 0.03); g.restore(); g.fillStyle = T.hot; g.fillRect(0, H - h - 182, W, 16);
    big(g, s, t, { x: 80, y: 190, w: W - 160, h: 640 }, { color: T.ink, max: 200, key: false });
    const p = E.out3(F.seg(t, 0.45, 0.6)), a = F.seg(t, 0.42, 0.5);
    if (a > 0) { g.save(); g.globalAlpha = a; g.translate(W / 2 + 40, 1010); g.rotate(-0.11); g.scale(2.2 - 1.2 * p, 2.2 - 1.2 * p); g.fillStyle = T.hot; F.rrect(g, -330, -120, 660, 220, 16); g.fill(); g.strokeStyle = T.hotInk; g.lineWidth = 8; F.rrect(g, -312, -102, 624, 184, 10); g.stroke(); F.text(g, "MYTH?", 0, 42, { family: T.family, weight: T.weight, size: 160, align: "center", free: true, color: T.hotInk }); g.restore(); }
  };
  // the horror channel's poster: no bright ground, the lamp fails and one word stays red
  P.dread = (g, s, t, pic, T) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, W, H); const k = F.noise(t * 14, 5) > 0.24 ? 1 : 0.45;
    g.save(); g.globalAlpha = 0.95 * k; cover(g, pic, 0, 0, W, H, 1.35 + t * 0.09, 0.42); g.restore();
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "rgba(0,0,0,0.35)"); gr.addColorStop(0.45, "rgba(0,0,0,0.15)"); gr.addColorStop(0.62, "rgba(0,0,0,0.8)"); gr.addColorStop(1, "#000"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    big(g, s, t, { x: 70, y: 860, w: W - 140, h: 560 }, { color: "#F4EDE0", hi: "#FF3B3B", max: 190, shadow: "#000", blur: 30 });
  };
  P.number = (g, s, t, pic, T) => {
    const ws = s.split(/\s+/), i = ws.findIndex((w) => /\d/.test(w)); if (i < 0) return P.slam(g, s, t, pic, T);
    cover(g, pic, 0, 0, W, H, 1.1 + t * 0.04, 0.5); g.fillStyle = T.hot; g.fillRect(0, 0, W, H);
    const num = ws[i], z = F.fit(g, num, W - 110, { family: T.family, weight: T.weight, size: 620, lo: 160 }), k = 1 + 0.3 * (1 - E.out5(F.seg(t + 0.12, 0, 0.35)));
    g.save(); g.translate(W / 2 + Math.sin(t * 60) * 9 * (1 - F.seg(t, 0, 0.35)), 660); g.scale(k, k); F.text(g, num, 0, z * 0.35, { family: T.family, weight: T.weight, size: z, align: "center", free: true, color: T.hotInk }); g.restore();
    const pre = ws.slice(0, i).join(" "), post = ws.slice(i + 1).join(" ");
    if (pre) big(g, pre, t, { x: 90, y: 200, w: W - 180, h: 190 }, { color: T.hotInk, max: 110, key: false });
    if (post) big(g, post, t - 0.12, { x: 90, y: 960, w: W - 180, h: 400 }, { color: T.hotInk, max: 150, key: false, valign: 0 });
  };
  P.versus = (g, s, t, pic, T) => {
    const m = s.split(/\s+(?:vs\.?|versus|or)\s+/i); if (m.length !== 2) return P.split(g, s, t, pic, T);
    const k = 1 - E.out3(F.seg(t + 0.12, 0, 0.3)), q = { family: T.family };
    g.fillStyle = T.hot; g.fillRect(0, 0, W, 830); g.fillStyle = T.bg; g.fillRect(0, 830, W, H - 830);
    big(g, m[0], t, { x: 90 - k * 300, y: 230, w: W - 180, h: 430 }, { color: T.hotInk, max: 230, key: false }); big(g, m[1].replace(/\?$/, ""), t, { x: 90 + k * 300, y: 980, w: W - 180, h: 430 }, { color: T.ink, max: 230, key: false });
    g.save(); g.translate(W / 2, 830); g.rotate(-0.08); const z = 1.6 - 0.6 * E.out3(F.seg(t, 0.12, 0.32)); g.scale(z, z); F.circle(g, 0, 0, 118, T.ink, T.bg, 12); F.text(g, "VS", 0, 38, { ...q, weight: T.weight, size: 108, align: "center", free: true, color: T.bg }); g.restore();
  };
  F.posters = Object.keys(P);

  /** how a poster leaves (p 0→1): the film below shows through */
  const leave = (g, c, style, p) => {
    if (p <= 0) { g.drawImage(c, 0, 0); return; }
    const q = E.in3(p);
    g.save();
    if (style === "slam" || style === "quiz" || style === "window") { g.beginPath(); g.rect(0, 0, W, H); g.arc(W / 2, style === "quiz" ? 1050 : style === "window" ? 600 : 830, 1500 * q + (style === "slam" ? 0 : 330 * (1 - q)), 0, F.TAU, true); g.clip("evenodd"); g.drawImage(c, 0, 0); }
    else if (style === "myth") for (const sd of [0, 1]) { g.save(); g.translate(sd ? W * q : -W * q, 0); g.rotate((sd ? 1 : -1) * q * 0.12); g.beginPath(); for (let k = 0; k <= 16; k++) g.lineTo(W / 2 + (k % 2 ? 26 : -26), (k / 16) * H); g.lineTo(sd ? W : 0, H); g.lineTo(sd ? W : 0, 0); g.closePath(); g.clip(); g.drawImage(c, 0, 0); g.restore(); }
    else if (style === "tape" || style === "echo") for (let k = 0; k < 8; k++) { const h = H / 8, d = k % 2 ? 1 : -1, qq = E.in3(F.clamp(p * 1.35 - k * 0.045)); g.drawImage(c, 0, k * h, W, h + 1, d * W * qq, k * h, W, h + 1); }
    else if (style === "number" || style === "dread") { g.globalAlpha = 1 - F.seg(p, 0.5, 1); g.translate(W / 2, 700); g.scale(1 + 3 * q, 1 + 3 * q); g.drawImage(c, -W / 2, -700); }
    else for (const sd of [0, 1]) g.drawImage(c, 0, sd * 960, W, 960, 0, sd * 960 + (sd ? 1 : -1) * 1000 * q, W, 960);   // split, versus
    g.restore();
  };

  // ------------------------------------------------------------------ opening
  const open = L && L.open && P[L.open.style] && L.open.text ? L.open : null;
  const openEnd = (() => {
    if (!open || !D.shots.length) return 0;
    const ws = D.words; let best = 2.0, d = 9;   // leave on a breath of the narration near 2 s
    for (const w of ws) if (w.end > 1.4 && w.end < 2.6) { const c = Math.abs(w.end - 2.0) - (/[.,?!:;—]$/.test(w.text) ? 0.7 : 0); if (c < d) { d = c; best = w.end; } }
    return Math.min(best + 0.05, Math.max(1.2, D.shots[0].t1 - 0.8));
  })();
  const near = (pic, z) => { if (z === 1) return pic; const [c, x] = buf("near"); x.drawImage(pic, W / 2 - (W / 2) * z, 800 - 800 * z, W * z, H * z); return c; };
  const drawOpening = (g, t) => {
    if (!open || t >= openEnd) return false;
    const s = D.shots[0], [c, x] = buf("post"), OUT = 0.32, from = L.open.from != null && D.shots[L.open.from] ? D.shots[L.open.from] : D.shots.find((x) => !((F.kits[D.channel] || {}).dull || []).includes(x.kind)) || s;   // the first shot with something to see
    // the second blow (P-44): most viewers decide in these two seconds, so on a word the poster changes ground and picture at once
    const at = D.openHit && D.openHit < openEnd - OUT - 0.25 ? D.openHit : 99, two = t >= at, lt = t - at, T = theme(), dread = D.channel === "ch09-horror";
    const U = two && !dread ? { ...T, bg: T.hot, ink: T.hotInk, hot: T.bg, hotInk: T.ink, hotText: T.hotInk } : T;
    const same = dread || D.channel === "ch08-words", other = two && !same ? D.shots.filter((q) => q !== from && !((F.kits[D.channel] || {}).dull || []).includes(q.kind) && q.kind !== "follow")[0] || from : from;
    full = true; P[open.style](x, open.text, t, near(picture(other, F.lerp(other.t0, other.t1, 0.62) + t * 0.6), two && dread ? 1.55 + 0.1 * lt : 1), U, { dur: openEnd - OUT }); full = false;
    if (dread && lt > -0.09 && lt < 0.02) { x.fillStyle = "#000"; x.fillRect(0, 0, W, H); }   // the lamp blinks and shows something else
    const push = 1 + 0.03 * F.seg(t, 0, openEnd) + (two ? 0.05 * (1 - E.out3(F.seg(lt, 0, 0.3))) : 0), sh = two ? 16 * (1 - F.seg(lt, 0, 0.3)) : 0;
    g.save(); g.translate(W / 2 + Math.sin(t * 95) * sh, 800 + Math.cos(t * 83) * sh); g.scale(push, push); g.translate(-W / 2, -800);
    leave(g, c, open.style, F.seg(t, openEnd - OUT, openEnd)); g.restore(); return true;
  };

  // ------------------------------------------------------------------ turn: the spoken twist
  const turn = (() => {
    if (!L || !D.turn) return null;   // found by film.py (variety.twist), so the sound and the picture agree
    const grp = D.words.slice(D.turn.a, D.turn.b + 1), one = grp[0]; if (!one) return null;
    if (!D.turn.whole) { const text = one.text.replace(/[^A-Za-z]+$/, "") + "…"; return { t0: one.start - 0.08, t1: one.start + 0.85, words: [{ ...one, text }], text }; }
    return { t0: one.start - 0.08, t1: Math.max(grp[grp.length - 1].end + 0.22, one.start + 0.9), words: grp, text: grp.map((w) => w.text).join(" ").replace(/[,;:—]$/, "") };
  })();
  F.turnAt = turn ? turn.t0 : -1;
  const drawTurn = (g, t) => {
    if (!turn || t < turn.t0 || t > turn.t1) return false;
    const T = theme(), a = E.out5(F.seg(t, turn.t0, turn.t0 + 0.16)), b = E.in3(F.seg(t, turn.t1 - 0.14, turn.t1)), v = L.turn || 0, lt = t - turn.t0;
    if (v % 3 === 0) {   // a tilted band sweeps across
      g.save(); g.translate((1 - a) * -W * 1.2 + b * W * 1.2, 0); g.translate(W / 2, 800); g.rotate(-0.06); g.fillStyle = T.hot; g.fillRect(-W, -235, 2 * W, 470); g.fillStyle = T.bg; g.fillRect(-W, -262, 2 * W, 14); g.fillRect(-W, 248, 2 * W, 14);
      big(g, turn.text, lt, { x: -440, y: -190, w: 880, h: 380 }, { color: T.hotInk, max: 190, key: false }); g.restore();
    } else if (v % 3 === 1) {   // full flash: the sentence builds up as it is said (a lone "THE" on the whole screen says nothing)
      g.save(); g.globalAlpha = Math.min(1, a * 2) * (1 - b); g.fillStyle = T.hot; g.fillRect(0, 0, W, H);
      const q = { family: T.family, weight: T.weight, style: T.style || "normal", ls: T.ls || 0, max: 330, lh: 1.04 }, txt = T.upper ? turn.text.toUpperCase() : turn.text, lay = layout(g, txt, 900, 1000, q), z = lay.size, sp = F.measure(g, " ", { ...q, size: z });
      let n = 0; lay.lines.forEach((line, r) => { const ws = line.split(/\s+/), wd = ws.map((w) => F.measure(g, w, { ...q, size: z })); let x = (W - wd.reduce((m, w) => m + w, 0) - sp * (ws.length - 1)) / 2;
        const y = 800 - (lay.lines.length * lay.lh) / 2 + r * lay.lh + z * 0.8;
        ws.forEach((w, k) => { const said = turn.words[Math.min(n, turn.words.length - 1)], p = E.out3(F.seg(t, said.start - 0.05, said.start + 0.12)), last = n >= turn.words.length - 1 || t < turn.words[n + 1].start - 0.05; n++;
          if (p > 0) { g.save(); g.translate(x + wd[k] / 2, y - z * 0.34); const m = 1 + 0.1 * (1 - p); g.scale(m, m); F.text(g, w, 0, z * 0.34, { ...q, size: z, align: "center", free: true, color: T.hotInk, alpha: p * (last ? 1 : 0.62) }); g.restore(); }
          x += wd[k] + sp; }); });
      g.restore();
    } else {   // a card drops in and is thrown out
      g.save(); g.fillStyle = `rgba(0,0,0,${0.5 * a * (1 - b)})`; g.fillRect(0, 0, W, H); g.translate(W / 2, 800 - (1 - a) * 1200 + b * 1500); g.rotate(0.05 - 0.09 * a + b * 0.3); g.fillStyle = T.bg; F.rrect(g, -455, -290, 910, 580, 28); g.fill(); g.strokeStyle = T.hot; g.lineWidth = 16; g.stroke();
      big(g, turn.text, lt, { x: -400, y: -240, w: 800, h: 480 }, { color: T.ink, hi: T.hotText || T.hot, max: 190 }); g.restore();
    }
    return true;
  };

  // ------------------------------------------------------------------ payoff poster over the closing shot
  const pay = (() => {
    if (!L || !L.payoff || !P[L.payoff] || !last || last.kind !== "reveal") return null;
    const text = F.arg(last, 0, ""); if (!text || text.split(/\s+/).length > 9) return null;
    const [a, b] = F.spoken(last), end = storyEnd, t0 = F.clamp(F.cueText(last, text, F.lerp(a, b, 0.5)) - 0.12, Math.max(last.t0 + 0.9, end - 3), Math.max(last.t0 + 0.9, end - 1.5));   // a phrase said early in a long last scene must not freeze the film
    // the picture beside the closing line is the scene that talks about it, else the film's first scene (never whatever sat in the middle)
    const key = new Set(text.toLowerCase().match(/[a-z0-9]{4,}/g) || []), rate = (s) => new Set(((s.text + " " + s.args.join(" ")).toLowerCase().match(/[a-z0-9]{4,}/g) || []).filter((w) => key.has(w))).size;
    const pool = D.shots.filter((s) => s !== last && s.kind !== "follow"), pic = pool.reduce((m, s) => (rate(s) > rate(m) || (rate(m) > 0 && rate(s) === rate(m)) ? s : m), pool[0] || last);
    return { text, t0, pic };
  })();
  const drawPayoff = (g, t) => {
    if (!pay || t < pay.t0) return false;
    const [c, x] = buf("post"), mid = pay.pic, p = E.out5(F.seg(t, pay.t0, pay.t0 + 0.28));
    P[L.payoff](x, pay.text, t - pay.t0 - 0.05, picture(mid, F.lerp(mid.t0, mid.t1, 0.7) + (t - pay.t0) * 0.5), theme(), { dur: 9 });
    g.save(); if (L.payoff === "window" || L.payoff === "slam") { g.beginPath(); g.arc(W / 2, 800, 1500 * p, 0, F.TAU); g.clip(); g.drawImage(c, 0, 0); } else g.drawImage(c, 0, H * (1 - p)); g.restore(); return true;
  };

  // ------------------------------------------------------------------ talk: the line the viewer answers or passes on (P-46)
  /** drawn as what it asks for: a comment being typed under the film, or a message being sent to somebody */
  const drawTalk = (g, t) => {
    if (!talk || t < talk.t0 || (follow && t > follow.t0 + 0.4)) return false;
    const T = theme(), lt = t - talk.t0, a = E.out5(F.seg(lt, 0, 0.26)), dark = lum(T.bg) < 0.5, fill = D.channel === "ch09-horror" ? "#D9CDB4" : dark ? "#FFFFFF" : "#111111", ink = on(fill), hot = lum(T.hot) > 0.72 && !dark ? T.ink : T.hot;
    const [c, x] = buf("talk"); x.drawImage(g.canvas, 0, 0); g.fillStyle = T.bg; g.fillRect(0, 0, W, H); g.save(); g.globalAlpha = 1 - 0.88 * a; const z = 1 + 0.12 * a; g.translate(W / 2, 800); g.scale(z, z); g.drawImage(c, -W / 2, -800); g.restore();
    const q = { family: T.family, weight: T.weight, style: T.style || "normal", ls: T.ls || 0, max: 150, lh: 1.12 }, txt = T.upper ? talk.text.toUpperCase() : talk.text, lone = (l) => l.lines.length > 1 && l.lines.some((s) => s.length < 4);
    let lay = layout(g, txt, 790, 620, q); for (let m = lay.size - 6; m > 88 && lone(lay); m -= 6) { const l = layout(g, txt, 790, 620, { ...q, max: m }); if (!lone(l)) lay = l; }   // no line of one tiny word
    const h = lay.lines.length * lay.lh + 150, y0 = 700 - h / 2, side = L.n % 2 ? 1 : -1;
    const live = 1 + 0.045 * F.seg(lt, 0.2, 3.4);   // the bubble keeps coming closer and breathes while it is read
    g.save(); g.translate(W / 2 + side * (1 - a) * 900, 700 + Math.sin(lt * 2.4) * 9 * a); g.rotate(side * (0.02 + 0.12 * (1 - a)) + Math.sin(lt * 1.7) * 0.012 * a); g.scale(live, live); g.translate(-W / 2, -700);
    g.shadowColor = "rgba(0,0,0,0.35)"; g.shadowBlur = 40; g.shadowOffsetY = 16; g.fillStyle = fill; F.rrect(g, 90, y0, 900, h, 70); g.fill();
    const tx = side > 0 ? 800 : 280; g.beginPath(); g.moveTo(tx - 60, y0 + h - 4); g.lineTo(tx + side * 70, y0 + h + 96); g.lineTo(tx + 60, y0 + h - 4); g.closePath(); g.fill(); g.shadowColor = "transparent";
    let n = 0; const sp = F.measure(g, " ", { ...q, size: lay.size });   // every word is there to be read, and lights up as it is said
    lay.lines.forEach((line, r) => {
      const ws = line.split(/\s+/), wd = ws.map((w) => F.measure(g, w, { ...q, size: lay.size })); let wx = (W - wd.reduce((p, w) => p + w, 0) - sp * (ws.length - 1)) / 2;
      ws.forEach((w, k) => { const at = talk.at[n++] || 0, on1 = F.seg(t, at - 0.04, at + 0.08), k1 = 1 + 0.12 * F.env(t, at - 0.04, at + 0.22, 0.08, 0.16);
        g.save(); g.translate(wx + wd[k] / 2, y0 + 75 + r * lay.lh + lay.size * 0.5); g.scale(k1, k1); F.text(g, w, -wd[k] / 2, lay.size * 0.35, { ...q, size: lay.size, free: true, color: ink, alpha: 0.32 + 0.68 * on1 }); g.restore(); wx += wd[k] + sp; });
    });
    g.restore();
    // underneath: the field where the answer goes, or the message on its way
    const p = E.out3(F.seg(lt, 0.22, 0.5)), y = 1240 + (1 - p) * 500, lo = { family: T.text || T.family, weight: T.textWeight || T.weight };
    g.save(); g.globalAlpha = p; g.fillStyle = fill; F.rrect(g, 90, y - 74, 900, 148, 74); g.fill(); F.circle(g, 172, y, 48, hot);
    F.circle(g, 172, y - 13, 17, T.hotInk); g.fillStyle = T.hotInk; g.beginPath(); g.arc(172, y + 33, 28, Math.PI, 0); g.fill();
    if (talk.send) {
      const go = E.io3(F.seg(t, talk.at[talk.at.length - 1] - 0.1, talk.at[talk.at.length - 1] + 0.7)); F.text(g, go >= 1 ? "Sent" : "Send to a friend", 256, y + 20, { ...lo, size: 58, free: true, color: ink, alpha: go >= 1 ? 1 : 0.75 });
      g.save(); g.translate(900 + go * 260, y - go * 420); g.rotate(-0.2 - go * 0.5); g.fillStyle = hot; g.beginPath(); g.moveTo(-44, -34); g.lineTo(52, 0); g.lineTo(-44, 36); g.lineTo(-26, 0); g.closePath(); g.fill(); g.restore();
    } else {
      F.text(g, "Your answer", 268, y + 20, { ...lo, size: 58, free: true, color: ink, alpha: 0.6 }); if (Math.floor(lt * 2.6) % 2 === 0) { g.fillStyle = hot; g.fillRect(250, y - 36, 7, 72); }
      for (let k = 0; k < 3; k++) { const b = Math.max(0, Math.sin(lt * 7 - k * 0.8)); F.circle(g, 836 + k * 42, y - b * 16, 13, hot); }
    }
    g.restore(); return true;
  };

  // ------------------------------------------------------------------ follow: the subscribe call
  const bell = (g, x, y, s, col, a) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.fillStyle = col; g.beginPath(); g.moveTo(-26, 16); g.quadraticCurveTo(-18, 8, -18, -8); g.bezierCurveTo(-18, -34, 18, -34, 18, -8); g.quadraticCurveTo(18, 8, 26, 16); g.closePath(); g.fill(); g.beginPath(); g.arc(0, 21, 7, 0, Math.PI); g.fill(); g.restore(); };
  const hand = (g, x, y, s) => { g.save(); g.translate(x, y); g.rotate(-0.25); g.scale(s, s); g.fillStyle = "#FFFFFF"; g.strokeStyle = "#111111"; g.lineWidth = 7; g.lineJoin = "round"; g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(0, -18, 14, 0); g.lineTo(14, 62); g.quadraticCurveTo(58, 62, 62, 90); g.lineTo(56, 150); g.quadraticCurveTo(20, 178, -26, 150); g.lineTo(-54, 92); g.quadraticCurveTo(-48, 70, -14, 96); g.closePath(); g.fill(); g.stroke(); g.restore(); };
  const button = (g, x, y, z, lt, click, T, ground = T.bg) => {
    const done = lt >= click, press = 1 - 0.09 * F.env(lt, click - 0.1, click + 0.16, 0.1, 0.16), k = z * press * (0.7 + 0.3 * E.back(F.seg(lt, 0.05, 0.38)));
    g.save(); g.translate(x, y); g.scale(k, k);
    if (done) { const r = F.seg(lt, click, click + 0.55); F.each(16, 7, (i, a, b) => { const an = (i / 16) * F.TAU + a * 0.3, d = 250 + r * (190 + b * 130); F.circle(g, Math.cos(an) * d * 1.35, Math.sin(an) * d * 0.7, 13 * (1 - r), i % 2 ? T.hot : T.ink); }); }
    const [r0, g0, b0] = F.rgb(ground), warm = r0 > 150 && g0 < 125 && b0 < 125;   // a red button never sits on a red ground
    const label = done ? "Subscribed" : "Subscribe", fill = warm ? (done ? "#111111" : "#FFFFFF") : done ? (lum(ground) > 0.7 ? "#111111" : "#FFFFFF") : "#E5173F", ink = on(fill);
    g.shadowColor = "rgba(0,0,0,0.35)"; g.shadowBlur = 30; g.shadowOffsetY = 12; g.fillStyle = fill; F.rrect(g, -345, -88, 690, 176, 88); g.fill(); g.shadowColor = "transparent";
    bell(g, -262, 0, 1.45, ink, done ? Math.sin((lt - click) * 22) * 0.4 * Math.exp(-(lt - click) * 2.2) : 0);
    const lo = { family: T.text || T.family, weight: T.textWeight || T.weight }; F.text(g, label, 48, 32, { ...lo, size: F.fit(g, label, 470, { ...lo, size: 94, lo: 40 }), align: "center", free: true, color: ink }); g.restore();
    const hp = E.out3(F.seg(lt, click - 0.55, click - 0.1)), ho = E.in3(F.seg(lt, click + 0.35, click + 0.8)); if (hp > 0 && ho < 1) hand(g, x + 150 + (1 - hp) * 420 + ho * 300, y + 30 + (1 - hp) * 520 + ho * 500, 1.5 * press);
  };
  const drawFollow = (g, t) => {   // the last picture never stands still either: it pushes in to the end
    if (!follow || t < follow.t0 - 0.12) return false;
    const z = 1 + 0.05 * F.seg(t, follow.t0 + 0.2, D.total), r = Math.sin((t - follow.t0) * 1.8) * 0.007 * F.seg(t, follow.t0 + 0.2, follow.t0 + 0.8);
    if (((L && L.follow) || "card") === "mini") return followStage(g, t);   // it films the frame itself, so it moves inside
    const [c, x] = buf("follow"); x.clearRect(0, 0, W, H); x.drawImage(g.canvas, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.translate(W / 2, 960); g.rotate(r); g.scale(z, z); g.translate(-W / 2, -960); followStage(g, t); g.restore(); return true;
  };
  const followStage = (g, t) => {
    const T = theme(), lt = t - follow.t0 + 0.12, dur = D.total - follow.t0, a = E.out5(F.seg(lt, 0, 0.32)), style = (L && L.follow) || "card", line = F.arg(follow, 0, "") || "New video every day";
    const click = F.clamp(Math.max(F.cue(follow, "subscribe", follow.t0 + 0.8) - follow.t0 + 0.62, dur * 0.5), 0.8, Math.max(0.8, dur - 0.9)), name = D.name || "", nm = { family: T.family, weight: T.weight, style: T.style || "normal" };
    const nameZ = (w, z) => F.fit(g, name, w, { ...nm, size: z, lo: 40 });
    if (style === "card") {
      g.fillStyle = `rgba(0,0,0,${0.55 * a})`; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, 800 + (1 - a) * 1300); g.rotate((1 - a) * 0.2 - 0.025); g.fillStyle = T.bg; F.rrect(g, -455, -430, 910, 860, 44); g.fill(); g.fillStyle = T.hot; g.beginPath(); g.rect(-455, -430, 910, 26); g.fill();
      F.text(g, name, 0, -265, { ...nm, size: nameZ(780, 92), align: "center", free: true, color: T.hotText || T.hot }); big(g, line, lt - 0.1, { x: -400, y: -215, w: 800, h: 330 }, { color: T.ink, max: 130, key: false }); button(g, 0, 270, 1, lt, click, T); g.restore();
    } else if (style === "takeover") {
      g.save(); g.beginPath(); g.arc(W / 2, 1090, 1700 * a, 0, F.TAU); g.clip(); g.fillStyle = T.hot; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, 1090); for (let k = 0; k < 5; k++) { const r = ((k / 5 + t * 0.22) % 1); F.circle(g, 0, 0, 200 + r * 1000, null, F.rgba(T.hotInk, 0.16 * (1 - r)), 26); } g.restore();
      F.text(g, name, W / 2, 380, { ...nm, size: nameZ(860, 84), align: "center", color: T.hotInk, alpha: 0.85 }); big(g, line, lt - 0.08, { x: 90, y: 430, w: W - 180, h: 470 }, { color: T.hotInk, max: 190, key: false }); button(g, W / 2, 1090, 1.12, lt, click, { ...T, hot: T.bg, ink: T.hotInk }, T.hot); g.restore();
    } else if (style === "mini") {   // the film shrinks into a window and keeps playing
      const [c, x] = buf("mini"); x.drawImage(g.canvas, 0, 0); g.fillStyle = T.bg; g.fillRect(0, 0, W, H); const grow = 640 + 50 * F.seg(lt, 0.4, dur), w = F.lerp(W, grow, a), h = F.lerp(H, grow, a), xx = (W - w) / 2, y = F.lerp(0, 200 - (grow - 640) * 0.8, a) + Math.sin(lt * 2.2) * 8 * a;
      g.save(); F.rrect(g, xx, y, w, h, 44 * a); g.clip(); cover(g, c, xx, y, w, h, 1, F.lerp(0.5, 0.385, a)); g.restore(); g.strokeStyle = T.hot; g.lineWidth = 14 * a; F.rrect(g, xx, y, w, h, 44); if (a > 0.02) g.stroke();
      g.save(); g.globalAlpha = a; big(g, line, lt - 0.12, { x: 90, y: 880, w: W - 180, h: 250 }, { color: T.ink, hi: T.hotText || T.hot, max: 130 }); g.restore(); button(g, W / 2, 1265, 1.05, lt - 0.05, click, T); F.text(g, name, W / 2, 1440, { ...nm, size: nameZ(800, 58), align: "center", color: T.ink, alpha: 0.75 * a });
    } else {   // "rows": the channel name runs behind the button
      g.save(); g.beginPath(); g.rect(0, H * (1 - a), W, H); g.clip(); g.fillStyle = T.bg; g.fillRect(0, 0, W, H); const s = name + "  •  ", z = 118, w = F.measure(g, s, { ...nm, size: z });
      for (let r = 0; r < 14; r++) { const d = r % 2 ? 1 : -1, off = ((t * 130 * d) % w + w) % w; for (let x = -w + off - w; x < W; x += w) F.text(g, s, x, 120 + r * 140, { ...nm, size: z, free: true, color: T.ink, alpha: 0.13 }); }
      g.fillStyle = T.hot; g.save(); g.translate(W / 2, 620); g.rotate(-0.04); g.fillRect(-W, -230, 2 * W, 460); g.restore(); big(g, line, lt - 0.1, { x: 100, y: 440, w: W - 200, h: 360 }, { color: T.hotInk, max: 160, key: false }); button(g, W / 2, 1080, 1.15, lt, click, T); g.restore();
    }
    return true;
  };

  // ------------------------------------------------------------------ framing, punch-ins and cuts
  // the views of a beat: [zoom, roll, x, y of the point that goes to the middle]
  const VIEWS = { close: [1.62, 0, 540, 800], left: [1.45, 0.02, 400, 770], right: [1.45, 0.02, 680, 770], low: [1.4, 0, 540, 960], roll: [1.16, 0.075, 540, 800], mark: [1.06, 0, 540, 800], near: [1.2, -0.03, 540, 800], tilt: [1.02, 0.04, 540, 800], far: [0.88, 0.03, 540, 800], macro: [2.5, 0.05, 420, 790], macro2: [2.1, 0.04, 670, 790] };
  const beatAt = (t) => { let b = null; for (const x of D.beats || []) { if (t >= x.t0 && t < x.t1) b = x; } return b; };
  const viewOf = (s, t) => { const b = beatAt(t); return b && VIEWS[b.view] && b.t0 >= s.t0 - 0.05 && b.t0 < s.t1 ? b : null; };
  F.isReframed = (s, t) => { const b = L && viewOf(s, t); return !!b && !["mark", "far", "near"].includes(b.view); };
  const cardZoom = (x, b, t) => { const kit = F.kits[D.channel] || {}, sh = D.shots.find((q) => t >= q.t0 && t < q.t1); return b.whole ? (kit.fitZoom && sh ? F.clamp(0.68 * kit.fitZoom(x, sh), 0.704, 0.98) : 0.704) : 0.88 + (t - b.t0) * 0.03; };   // 0.704: the full width of the picture
  const cardY = (b) => (b.whole ? 770 : 800);
  /** the part of the picture a card shows, at its tightest: a label cut by that edge is left out (core F.lost) */
  F.cardFrame = (s, t) => { const b = L && beatAt(t); if (!b || b.view !== "card") return null; const r = (b.whole ? 380 : 372) / cardZoom(F.ctx(), b, b.t1); return [540 - r, cardY(b) - r, 540 + r, cardY(b) + r]; };
  /** a sample time that is not inside a blackout (preflight) */
  F.awake = (t) => { const b = L && beatAt(t); return b && b.view === "blackout" && t < b.t0 + 0.6 ? b.t0 + 0.6 : t; };
  const scribble = (g, x, y, rx, ry, p, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); const N = 90, m = Math.max(2, Math.floor(N * p)); for (let k = 0; k <= m; k++) { const a = -2.2 + (k / N) * F.TAU * 1.12, w = 1 + 0.05 * Math.sin(k * 0.21) + 0.05 * (k / N); g.lineTo(x + Math.cos(a) * rx * w, y + Math.sin(a) * ry * w); } g.stroke(); };
  /** the beat's treatment of the finished picture, under the captions */
  F.compose = (g, t) => {
    const b = L && beatAt(t); if (!b || (open && t < openEnd) || (turn && t > turn.t0 && t < turn.t1) || (follow && t >= follow.t0 - 0.12) || (pay && t >= pay.t0) || (talk && t >= talk.t0)) return;
    const T = theme(), lt = t - b.t0, p = E.out5(F.seg(lt, 0, 0.2)), copy = () => { const [c, x] = buf("beat"); x.clearRect(0, 0, W, H); x.drawImage(g.canvas, 0, 0); return c; };
    if (b.view === "bands") {   // three strips of the picture, sliding against each other
      const c = copy(), n = 3, h = 1290 / n; g.fillStyle = T.hot; g.fillRect(0, 0, W, 1300); g.fillStyle = T.bg; g.fillRect(0, 1300, W, H - 1300);   // the captions keep a clean ground
      for (let k = 0; k < n; k++) { const z = [1.2, 1.6, 1.2][k], d = k % 2 ? 1 : -1, sw = W / z, sh = (h - 18) / z, sx = (W - sw) / 2 + d * (30 - lt * 26), sy = 800 - sh / 2 + (k - 1) * 90; g.drawImage(c, F.clamp(sx, 0, W - sw), sy, sw, sh, (1 - p) * W * d, k * h + 9, W, h - 18); }
    } else if (b.view === "card") {   // the picture on a card, the word above it
      const c = copy(), x = c.getContext("2d"), dy = b.word ? 905 : 790; g.fillStyle = T.bg; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, dy + (1 - p) * 700); g.rotate((b.v % 2 ? 1 : -1) * (0.035 + lt * 0.006)); g.fillStyle = T.hot; g.fillRect(-404, -404, 808, 808); g.beginPath(); g.rect(-380, -380, 760, 760); g.clip(); const z = cardZoom(x, b, t); g.drawImage(c, -540 * z, -cardY(b) * z, W * z, H * z); g.restore();
      if (b.word && t >= (b.wordAt || 0)) big(g, b.word, t - Math.max(b.t0, b.wordAt || 0), { x: 70, y: 190, w: W - 140, h: 290 }, { color: T.hotText || T.hot, max: 230, key: false });
    } else if (b.view === "invert") { g.globalCompositeOperation = "difference"; g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, W, H); }
    else if (b.view === "blackout") {   // the lamp dies and comes back on something closer
      const k = lt < 0.34 ? 1 : lt < 0.42 ? 0.2 : lt < 0.52 ? 0.9 : 0; if (k) { g.fillStyle = `rgba(0,0,0,${k})`; g.fillRect(0, 0, W, H); }
    } else if (b.view === "mark") scribble(g, W / 2, 800, D.channel === "ch07-maps" ? 470 : 400, 380, F.seg(lt, 0.05, 0.5), T.hot, 20);
    drawSlam(g, t, T);
  };
  const slams = (D.beats || []).map((b) => b.slam).filter(Boolean), slamAt = (t) => slams.find((s) => t >= s.at && t <= s.end);
  const drawSlam = (g, t, T) => {
    const s = slamAt(t); if (!s) return; g.globalCompositeOperation = "source-over";
    const q = E.out5(F.seg(t, s.at, s.at + 0.14)), o = 1 - E.in3(F.seg(t, s.end - 0.12, s.end)), st = t - s.at, dread = D.channel === "ch09-horror";
    g.globalAlpha = Math.min(1, q * 3) * o;
    if (dread) { g.fillStyle = "rgba(0,0,0,0.82)"; g.fillRect(0, 0, W, H); big(g, s.text, st, { x: 80, y: 480, w: W - 160, h: 640 }, { color: T.hotText || T.hot, max: 330, key: false, shadow: T.hot, blur: 40 }); }
    else if (s.v === 0) { g.fillStyle = T.hot; g.fillRect(0, 0, W, H); big(g, s.text, st, { x: 60, y: 380, w: W - 120, h: 840 }, { color: T.hotInk, max: 460, key: false }); }
    else if (s.v === 1) { g.fillStyle = F.rgba(T.bg, 0.95); g.fillRect(0, 0, W, H); const c = T.hotText || T.hot; big(g, s.text, st, { x: 60, y: 380, w: W - 120, h: 840 }, { color: c, max: 460, key: false }); }
    else { g.fillStyle = T.bg; g.fillRect(0, 0, W, H); const y = [150, 620, 1090]; y.forEach((yy, k) => { g.save(); g.globalAlpha *= k === 1 ? 1 : 0.22; big(g, s.text, st - k * 0.03, { x: 60, y: yy + (1 - q) * (k - 1) * 300, w: W - 120, h: 440 }, { color: k === 1 ? T.hotText || T.hot : T.ink, max: 360, key: false }); g.restore(); }); }
  };
  const slamOn = (t) => { const s = L && slamAt(t); return !!s && t < s.end - 0.06; };
  const FRAMES = { straight: [1, 0], close: [1.15, 0], tilt: [1.06, -0.026], lean: [1.06, 0.026] };
  F.frames = Object.keys(FRAMES);
  /** this film's framing of every picture: [zoom, roll] (F.text keeps any label on screen) */
  F.framing = (s, t, still) => {
    const f = (L && FRAMES[L.frame]) || FRAMES.straight, b = still || !s ? null : viewOf(s, t);
    if (!b) { const c = still || !L ? null : beatAt(t); if (!c || (c.view === "card" && c.whole)) return c ? [1, 0] : f; const q = F.seg(t, c.t0, c.t1); return [f[0] * (1 + 0.045 * (c.v % 2 ? 1 - q : q)), f[1]]; }   // the card tilts by itself and shows the whole width
    let v = VIEWS[b.view]; const kit = F.kits[D.channel] || {}; if (b.view === "near" && kit.fitZoom) v = [kit.fitZoom(buf("beat")[1], s), v[1], v[2], v[3]];
    const a = E.out5(F.seg(t, b.t0, b.t0 + 0.1)), creep = 1 + (b.view === "near" ? 0.035 : 0.055) * F.seg(t, b.t0, b.t1), sd = b.v % 2 ? 1 : -1;
    return [F.lerp(f[0] * 1.02, v[0] * creep, a), F.lerp(f[1], v[1] * sd, a), F.lerp(W / 2, v[2], a), F.lerp(800, v[3], a)];
  };
  /** zoom of shot s at time t: each new sentence snaps to another framing, and the picture creeps in between */
  F.punch = (s, t) => {
    if (!L || !s.words || !s.words.length) return 1;
    let n = 0, at = s.t0; for (let k = 1; k < s.words.length; k++) if (/[.?!:]$/.test(s.words[k - 1].text) && t >= s.words[k].start - 0.04) { n++; at = s.words[k].start - 0.04; }
    if ((D.beats || []).length) return 1;   // the beats frame the picture now
    const z = (k) => ((k + s.i) % 2 ? 1.045 : 1.0), a = n ? z(n - 1) + 0.012 : z(0), b = z(n);
    return F.lerp(a, b, E.out5(F.seg(t, at, at + 0.16))) + 0.012 * F.seg(t, at, Math.max(at + 1, s.t1));
  };
  const CUTS = {
    own: null, zoom: (g, A, B, p) => F.T.zoom(g, A, B, p), iris: (g, A, B, p) => F.T.iris(g, A, B, p, W / 2, 800), slide: (g, A, B, p) => F.T.push(g, A, B, p, 1), wipe: (g, A, B, p) => F.T.wipe(g, A, B, p, -0.35),
    rise: (g, A, B, p) => { g.drawImage(A, 0, -H * 0.35 * p); g.drawImage(B, 0, H * (1 - p)); },
    blinds: (g, A, B, p) => { g.drawImage(A, 0, 0); for (let k = 0; k < 7; k++) { const h = H / 7, q = F.clamp(p * 1.6 - k * 0.1), w = W * q; if (w > 1) g.drawImage(B, 0, k * h, w, h + 1, k % 2 ? W - w : 0, k * h, w, h + 1); } },
    spin: (g, A, B, p) => { const c = p < 0.5 ? A : B, q = p < 0.5 ? p * 2 : (1 - p) * 2, z = 1 + 0.9 * q; g.translate(W / 2, H / 2); g.rotate((p < 0.5 ? 1 : -1) * q * 0.35); g.scale(z, z); g.drawImage(c, -W / 2, -H / 2); },
  };
  const SETS = { own: ["own"], whip: ["slide", "own", "zoom"], print: ["own", "blinds", "rise"], lens: ["iris", "own", "spin"], fold: ["wipe", "rise", "own"] };
  F.cutSets = Object.keys(SETS);
  /** the transition into shot B, or null for the kit's own */
  F.cutFor = (B) => { const set = L && SETS[L.cuts]; return set ? CUTS[set[(B.i - 1 + set.length) % set.length]] : null; };

  // ------------------------------------------------------------------ captions per film
  const CAPS = { own: { size: 1.16 }, loud: { size: 1.42, maxWords: 2, maxChars: 14, enter: "pop" }, tag: { size: 1.12, maxWords: 3, maxChars: 20, tag: true } };
  F.capLooks = Object.keys(CAPS);
  /** the kit's caption style, treated for this film */
  F.capStyle = (st, t) => {
    const v = L && CAPS[L.captions]; if (!v) return st; const o = { ...st, ...v, size: Math.max(D.channel === "ch09-horror" ? 72 : 78, Math.round((st.size || 54) * (v.size || 1))) };   // read on a phone, at arm's length
    if (!v.maxChars) o.maxChars = Math.min(st.maxChars || 28, 18);
    if (v.tag) { const T = theme(); o.tag = T.hot; o.tagInk = T.hotInk; o.underline = null; }
    if (!o.box && !o.stroke) { o.stroke = F.rgba(lum(o.color || "#FFFFFF") > 0.5 ? "#0B0B10" : "#FFFFFF", 0.55); o.lw = 12; }   // readable over any picture the camera puts behind it
    const b = beatAt(t); if (b && b.view === "invert" && !o.box) { o.color = "#FFFFFF"; o.hi = "#FFFFFF"; o.stroke = "rgba(0,0,0,0.5)"; }
    return o;
  };
  /** true while the show layer has the words on screen itself (no captions under it) */
  F.quiet = (t) => slamOn(t) || (open && t < openEnd - 0.16) || (turn && t > turn.t0 && t < turn.t1 - 0.05) || (follow && t >= follow.t0 - 0.12) || (pay && t >= pay.t0 + 0.1) || (talk && t >= talk.t0);
  F.show = (g, t) => { drawTurn(g, t); drawPayoff(g, t); drawTalk(g, t); drawFollow(g, t); drawOpening(g, t); };
  F.openEnd = openEnd;
})();
