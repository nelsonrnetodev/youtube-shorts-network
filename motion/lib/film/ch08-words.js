/* ch08-words — "Living Letterpress" (docs/production/art-direction/ch08-words.md)
 * The word is the actor. Letters are physical type: they lift off the paper with a shadow,
 * slide, drop out and are re-set as the word travels between languages, and settle back into
 * the paper as an ink impression. The world around the word is drawn with a single unbroken
 * pencil line. Hidden parts of a word are pulled out in vermilion. Cuts open through the shape
 * of the next letter.
 */
(function () {
  const F = window.F, E = F.ease, W = F.W, H = F.H, TAU = F.TAU;
  // the channel's own colours, then this channel's other looks (P-43: films rotate them)
  const C = F.palette({ cream: "#F7F3E9", ink: "#111111", red: "#D7263D", pencil: "#6B6B6B", rule: "#D9D2C2" }, {
    ink: { cream: "#16161A", ink: "#F7F3E9", red: "#FF5A4D", pencil: "#A9A6A0", rule: "#3A3A42" },
    poster: { cream: "#E63B2E", ink: "#FFF6E6", red: "#FFD84D", pencil: "#FFC9BC", rule: "#C22C20" },
    cobalt: { cream: "#1D3FBB", ink: "#F4F6FF", red: "#FFCE3A", pencil: "#B2C2FF", rule: "#1A3699" },
    butter: { cream: "#FFD95A", ink: "#1B1A17", red: "#C2185B", pencil: "#7A6A2E", rule: "#EBC23B" },
  });
  const FONT = { d: "Fraunces", m: "DM Mono" };
  const CY = 820;

  // ---------------------------------------------------------------- paper
  const paper = (g, t) => {
    g.fillStyle = C.cream; g.fillRect(0, 0, W, H);
    g.strokeStyle = F.rgba(C.pencil, 0.12); g.lineWidth = 1.5;
    for (let y = 300; y < 1400; y += 64) { g.beginPath(); g.moveTo(70, y); g.lineTo(W - 70, y); g.stroke(); }
    g.strokeStyle = F.rgba(C.red, 0.25); g.beginPath(); g.moveTo(130, 230); g.lineTo(130, 1420); g.stroke();
  };
  /** a giant pencil outline of a letter drifting behind everything */
  const ghost = (g, t, ch, seed = 1) => {
    if (!ch) return; g.save(); g.translate(W / 2 + 150 + Math.sin(t * 0.2 + seed) * 40, CY + 420); g.rotate(-0.12 + Math.sin(t * 0.15) * 0.03);
    g.font = F.font(1250, FONT.d, 900); g.textAlign = "center"; g.fillStyle = F.rgba(C.red, 0.05); g.fillText(ch, 0, 0); g.lineWidth = 3; g.strokeStyle = F.rgba(C.pencil, 0.34); g.setLineDash([3, 7]); g.lineDashOffset = -t * 30; g.strokeText(ch, 0, 0);
    g.setLineDash([]); g.strokeStyle = F.rgba(C.red, 0.12); g.lineWidth = 2; g.strokeText(ch, 14, 10); g.restore();
  };
  const note = (g, txt, x, y, p, col = C.pencil, size = 30, align = "left") => { if (p > 0) F.text(g, F.typed(txt, p), x, y, { family: FONT.m, size, weight: 500, color: col, align, ls: 1 }); };

  // ---------------------------------------------------------------- type
  const tfont = (size, style = "normal") => ({ family: FONT.d, size, weight: 900, style });
  /** letter positions of a word set at size, centred on cx */
  const layout = (g, word, size, cx) => {
    const o = tfont(size), total = F.measure(g, word, o); let x = cx - total / 2; const out = [];
    for (let k = 0; k < word.length; k++) { const w = F.measure(g, word[k], o); out.push({ ch: word[k], x: x + w / 2, w }); x += w; }
    return out;
  };
  /** one sort of type: lifted letters cast a shadow and sit on a faint slug */
  const sort = (g, ch, x, y, size, o = {}) => {
    const lift = o.lift || 0, col = o.color || C.ink, a = o.alpha == null ? 1 : o.alpha, rot = o.rot || 0;
    if (a <= 0) return;
    g.save(); g.translate(x, y - lift * 40); g.rotate(rot); g.globalAlpha *= a; const sc = 1 + lift * 0.08; g.scale(sc, sc);
    if (lift > 0.02) { F.text(g, ch, 0, 0, { ...tfont(size), free: true, keep: true, color: col, align: "center", shadow: `rgba(0,0,0,${0.28 * lift})`, blur: 10 + 30 * lift, sx: 8 * lift, sy: 26 * lift }); g.restore(); return; }
    // the impression: a light rim under the ink, as if pressed into the paper
    if (lift < 0.5) F.text(g, ch, 2, 3, { ...tfont(size), free: true, keep: true, color: F.rgba("#FFFFFF", 0.7 * (1 - lift * 2)), align: "center" });
    F.text(g, ch, 0, 0, { ...tfont(size), free: true, keep: true, color: col, align: "center" });
    g.restore();
  };
  /** set a word with an optional marked substring that lifts and turns red */
  const setWord = (g, word, y, size, t, o = {}) => {
    const L = layout(g, word, size, o.cx || W / 2), mk = o.mark ? word.toLowerCase().indexOf(o.mark.toLowerCase()) : -1, mlen = o.mark ? o.mark.length : 0;
    L.forEach((l, k) => {
      const inMark = mk >= 0 && k >= mk && k < mk + mlen, arrive = o.arrive == null ? 1 : F.clamp(o.arrive * L.length - k * 0.6);
      const drop = (1 - E.out3(arrive)) * -260, lift = (inMark ? (o.markP || 0) : 0) + (1 - arrive) * 0.8;
      sort(g, l.ch, l.x, y + drop + (inMark ? -(o.markP || 0) * 20 : 0), size, { lift, color: inMark && (o.markP || 0) > 0.3 ? C.red : C.ink, alpha: F.clamp(arrive * 3), rot: (1 - arrive) * (k % 2 ? 0.2 : -0.2) });
    });
    return L;
  };
  /** align two words letter by letter (longest common subsequence) */
  const align2 = (a, b) => {
    const n = a.length, m = b.length, dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i].toLowerCase() === b[j].toLowerCase() ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    const pairs = []; let i = 0, j = 0;
    while (i < n && j < m) { if (a[i].toLowerCase() === b[j].toLowerCase()) { pairs.push([i, j]); i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++; }
    return pairs;
  };
  /** morph word a into word b: shared letters slide, lost letters fall, new letters drop in */
  const morph = (g, a, b, y, size, p, t, sizeB = size) => {   // sizeB: the new word is set at its own size, so a short one is not tiny because the first was long
    const La = layout(g, a, size, W / 2), Lb = layout(g, b, sizeB, W / 2), pairs = align2(a, b), ka = new Set(pairs.map((q) => q[0])), kb = new Set(pairs.map((q) => q[1]));
    const slide = E.io3(F.seg(p, 0.15, 0.75));
    La.forEach((l, k) => { if (ka.has(k)) return; const f = F.seg(p, 0, 0.45); sort(g, l.ch, l.x + f * 30, y + E.in2(f) * 520, size, { lift: F.clamp(f * 3), alpha: 1 - F.seg(f, 0.6, 1), rot: f * (k % 2 ? 0.9 : -0.9), color: C.pencil }); });
    pairs.forEach(([i, j], k) => { const x = F.lerp(La[i].x, Lb[j].x, slide), arc = Math.sin(slide * Math.PI) * 40; sort(g, b[j], x, y - arc, F.lerp(size, sizeB, slide), { lift: Math.sin(slide * Math.PI) }); });
    Lb.forEach((l, k) => { if (kb.has(k)) return; const f = F.seg(p, 0.55, 1); sort(g, l.ch, l.x, y - (1 - E.out3(f)) * 420, sizeB, { lift: 1 - f, alpha: F.clamp(f * 3), color: C.red }); });
  };

  // ---------------------------------------------------------------- one-line drawings (a single unbroken pencil stroke)
  const LINES = {};
  LINES.ship = () => {
    const pts = [[-480, 160]];
    for (let k = 0; k <= 12; k++) pts.push([-480 + k * 30, 160 + Math.sin(k * 1.4) * 12]);
    pts.push([-120, 160], [-200, 40], [260, 40], [190, 160], [-120, 160], [40, 160], [40, -360], [40, -300], [230, 0], [40, 0], [40, -300], [-170, 0], [40, 0], [40, -360], [110, -330], [40, -300], [40, 160]);
    for (let k = 0; k <= 16; k++) pts.push([40 + k * 30, 160 + Math.sin(k * 1.4 + 1) * 12]);
    return pts;
  };
  LINES.harbor = () => {
    const pts = [[-500, 200]]; for (let k = 0; k < 10; k++) { const x = -500 + k * 100, h = 120 + ((k * 37) % 5) * 40; pts.push([x, 200], [x, 200 - h], [x + 50, 200 - h - 50], [x + 100, 200 - h], [x + 100, 200]); }
    pts.push([500, 200], [500, 260], [-500, 260]); return pts;
  };
  LINES.hourglass = () => [[-160, -300], [160, -300], [20, 0], [160, 300], [-160, 300], [-20, 0], [-160, -300]];
  const oneLine = (g, name, p, t, col = C.ink, lw = 5) => { const pts = (LINES[name] || LINES.hourglass)(); F.stroke(g, F.wobble(pts, 3, 4, t), col, lw, p, { cap: "round", smooth: true }); };
  const tally = (g, n, x0, y0, p, t) => {
    for (let k = 0; k < n; k++) {
      const q = F.clamp(p * n - k); if (q <= 0) break; const grp = Math.floor(k / 5), m = k % 5, gx = x0 + (grp % 4) * 210, gy = y0 + Math.floor(grp / 4) * 170;
      if (m < 4) F.stroke(g, F.wobble([[gx + m * 34, gy], [gx + m * 34 + 6, gy + 120]], 2, k), C.ink, 6, q, { cap: "round" });
      else F.stroke(g, F.wobble([[gx - 20, gy + 90], [gx + 140, gy + 30]], 2, k), C.red, 6, q, { cap: "round" });
    }
  };

  // ---------------------------------------------------------------- shots
  const shots = {};
  /** [word: quarantine | a number in disguise ; mark=quarant] — the word is set in type; the hidden part lifts out */
  shots.word = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), word = F.arg(s, 0, "word"), mark = F.kv(s, "mark", "");
    paper(g, t); ghost(g, t, word[0], s.i);
    const z = F.lerp(1.12, 1.0, E.io2(e.p)), d = F.drift(t, 6, s.i + 2);
    g.save(); g.translate(W / 2 + d.x, CY + d.y); g.scale(z, z); g.rotate(d.r * 4 - 0.03); g.translate(-W / 2, -CY);
    const size = F.fit(g, word, W - 270, tfont(260));
    const mp = F.tw(t, F.lerp(sp0, sp1, 0.35), F.lerp(sp0, sp1, 0.55), E.back);
    const L = setWord(g, word, CY + 60, size, t, { arrive: F.seg(t, s.t0 - 0.1, s.t0 + 0.9), mark, markP: mp });
    // bracket and pencil note under the marked letters
    if (mark && mp > 0) { const k0 = word.toLowerCase().indexOf(mark.toLowerCase()), a = L[k0], b = L[k0 + mark.length - 1], x0 = a.x - a.w / 2, x1 = b.x + b.w / 2;
      F.stroke(g, [[x0, CY + 110], [x0, CY + 140], [x1, CY + 140], [x1, CY + 110]], C.red, 5, F.clamp(mp));
      note(g, F.kv(s, "gloss", "?"), (x0 + x1) / 2, CY + 210, F.seg(mp, 0.5, 1), C.red, 42, "center"); }
    g.restore();
    if (s.kv.draw) {   // what the word is about, drawn under it in one pencil line while it is said
      const q = F.tw(t, F.cueText(s, F.kv(s, "gloss", s.kv.draw), F.lerp(sp0, sp1, 0.3)) - 0.5, sp1 - 0.1, E.io2); if (q > 0) { g.save(); g.translate(W / 2 + d.x, CY + 410 + Math.sin(t * 1.5) * 6); g.scale(0.5, 0.5); g.rotate(Math.sin(t * 1.1) * 0.02); oneLine(g, s.kv.draw, q, t, C.ink, 9); g.restore(); }
    }
    const l = F.arg(s, 1, ""); if (l) F.text(g, l, W / 2, 470, { family: FONT.d, size: 54, weight: 600, style: "italic", color: C.ink, align: "center", alpha: F.seg(t, sp0 + 0.8, sp0 + 1.5) });
  };
  /** [scene: Wait before docking ; draw=ship|harbor|hourglass ; days=40] — a one-line pencil drawing with a day counter */
  shots.scene = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s); paper(g, t); ghost(g, t, String(F.kv(s, "days", "?")), s.i);
    const p = F.lerp(F.look ? 0.35 : 0, 1, F.tw(t, s.t0 - 0.2, F.lerp(sp0, sp1, 0.6), E.io2)), bob = Math.sin(t * 1.6) * 10;
    const z = F.lerp(1.0, 1.15, E.io2(e.p));
    g.save(); g.translate(W / 2 - 40, CY + 40 + bob); g.scale(z, z); g.rotate(Math.sin(t * 1.2) * 0.02); oneLine(g, F.kv(s, "draw", "ship"), p, t); g.restore();
    // the quay on the right, far away: the ship has to wait
    if (/ship|harbou?r|boat/.test(F.kv(s, "draw", "ship"))) { g.save(); g.translate(W - 120, CY + 220); F.stroke(g, F.wobble([[-60, -20], [-60, -200], [40, -200], [40, -260], [140, -260]], 2, 9), C.pencil, 4, F.seg(p, 0.5, 1)); g.restore(); }
    F.rise(g, F.arg(s, 0, ""), W / 2, 420, F.seg(t, sp0 + 0.3, sp0 + 1.0), { family: FONT.d, size: 78, weight: 900, color: C.ink, align: "center" });
    const q = F.cueText(s, "long", F.lerp(sp0, sp1, 0.8)), qp = F.seg(t, q - 0.2, q + 0.3);
    if (qp > 0 && F.look) { g.save(); g.font = F.font(220 * E.back(qp), FONT.d, 900); g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = 46; g.strokeStyle = C.cream; g.strokeText("?", W / 2 + 380, 610); g.restore(); }   // the drawing stops short of the mark
    if (qp > 0) F.text(g, "?", W / 2 + (F.look ? 380 : 330), F.look ? 610 : 1170, { family: FONT.d, size: 220 * E.back(qp), weight: 900, color: C.red, align: "center" });
  };
  /** [tally: 1377 | Ragusa | 30 ; word=trentine ; mark=trent] — days are counted in pencil tallies, then the word that counts them */
  shots.tally = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), n = F.int(F.arg(s, 2, "30"), 30), word = F.kv(s, "word", ""), mark = F.kv(s, "mark", "");
    paper(g, t); ghost(g, t, String(n), s.i);
    const yp = F.seg(t, s.t0, s.t0 + 0.5);
    F.text(g, F.arg(s, 0, ""), 170, 380, { family: FONT.d, size: 120 * (0.9 + 0.1 * E.back(yp)), weight: 900, color: C.red, alpha: yp });
    note(g, F.arg(s, 1, ""), 180, 440, F.seg(t, sp0 + 0.4, sp0 + 1.2), C.ink, 36);
    const tp = F.tw(t, sp0 + 0.6, F.lerp(sp0, sp1, word ? 0.6 : 0.9), E.lin), rows = Math.ceil(n / 20);
    const wt = word ? F.cueText(s, word, F.lerp(sp0, sp1, 0.75)) : s.t1, wp = word ? F.seg(t, wt - 0.3, wt + 0.6) : 0;
    const d = F.drift(t, 8, s.i + 5), z = 1 + 0.06 * E.io2(e.p);
    g.save(); g.translate(W / 2 + d.x, CY + d.y); g.scale(z, z); g.translate(-W / 2, -CY);
    // the ship waits at anchor; one sun crosses its sky for every day that is counted
    const day = tp * n, ph = day % 1, sx = W / 2 + Math.cos(Math.PI * (1 - ph)) * 380, sy = 1080 - Math.sin(Math.PI * ph) * 300;
    if (tp > 0 && tp < 1) { g.save(); g.globalAlpha = 0.55 * Math.sin(Math.PI * ph); F.circle(g, sx, sy, 34, null, C.red, 5);
      for (let k = 0; k < 8; k++) { const an = k / 8 * F.TAU + t; F.stroke(g, [[sx + Math.cos(an) * 46, sy + Math.sin(an) * 46], [sx + Math.cos(an) * 62, sy + Math.sin(an) * 62]], C.red, 4); }
      g.restore(); }
    const leave = E.in2(wp), bob = Math.sin(t * 1.6) * 8;
    g.save(); g.translate(W / 2 - 60 + leave * 700, 1110 + bob); g.scale(0.4, 0.4); g.rotate(Math.sin(t * 1.2) * 0.03); g.globalAlpha = 1 - leave;
    oneLine(g, "ship", F.seg(t, s.t0 - 0.2, s.t0 + 1.2), t); g.restore();
    F.stroke(g, F.wobble(Array.from({ length: 25 }, (_, k) => [60 + k * 40, 1215 + Math.sin(k * 1.3 + t * 2) * 6]), 2, 3), F.rgba(C.pencil, 1 - leave), 3, F.seg(t, s.t0, s.t0 + 0.8));
    const zoom = 1 - 0.18 * Math.max(0, rows - 2) * tp;
    g.save(); g.translate(W / 2, 700); g.scale(zoom, zoom); g.translate(-W / 2, -700);
    tally(g, n, 160, 540, tp, t); g.restore();
    g.restore();
    note(g, `${Math.round(tp * n)} days`, W - 140, 440, F.seg(t, sp0 + 0.7, sp0 + 1.1), C.red, 40, "right");
    if (word && wp > 0) { const size = F.fit(g, word, W - 200, tfont(170));
      setWord(g, word, 1300, size, t, { arrive: wp, mark, markP: F.seg(t, wt + 0.5, wt + 1.0) }); }
  };
  /** [morph: quarantaine | quarantena | quarantine ; lang=French,Italian,English] — the word travels between languages */
  shots.morph = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), words = s.args.filter(Boolean), langs = F.kv(s, "lang", "").split(",").map((x) => x.trim());
    paper(g, t); ghost(g, t, words[0][0], s.i);
    const cues = words.map((w, k) => F.cueText(s, w, F.lerp(sp0, sp1, k / words.length)));
    let k = 0; for (let j = 0; j < words.length; j++) if (t >= cues[j] - 0.6) k = j;
    const each = words.map((w) => F.fit(g, w, W - 270, tfont(240))), sizes = F.look ? each : each.map(() => Math.min(...each));
    const d = F.drift(t, 5, 8); g.save(); g.translate(d.x, d.y);
    if (k === 0) setWord(g, words[0], CY + 60, sizes[0], t, { arrive: F.seg(t, s.t0 - 0.1, s.t0 + 0.8) });
    else morph(g, words[k - 1], words[k], CY + 60, sizes[k - 1], F.seg(t, cues[k] - 0.6, cues[k] + 0.5), t, sizes[k]);
    g.restore();
    // the route: a pencil line advances a stop at each language
    const xs = words.map((_, j) => 220 + j * ((W - 440) / Math.max(1, words.length - 1)));
    F.stroke(g, F.wobble([[xs[0], 1180], [xs[xs.length - 1], 1180]], 2, 3), C.pencil, 3, F.seg(t, cues[0], cues[cues.length - 1] + 0.5), { dash: [12, 10] });
    xs.forEach((x, j) => { const a = F.seg(t, cues[j] - 0.4, cues[j]); if (a <= 0) return; F.circle(g, x, 1180, 14 * E.back(a), j === k ? C.red : C.ink);
      note(g, langs[j] || "", x, 1240, a, j === k ? C.red : C.ink, F.look ? 36 : 32, "center"); });
    const c = F.kv(s, "century", ""); if (c) note(g, c, W / 2, 470, F.seg(t, cues[cues.length - 1], cues[cues.length - 1] + 0.8), C.red, 38, "center");
  };
  /** [reveal: Forty days ; word=quarantine ; mark=quarant] — the hidden part is pulled out and translated */
  shots.reveal = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), word = F.kv(s, "word", "word"), mark = F.kv(s, "mark", ""); paper(g, t); ghost(g, t, F.kv(s, "ghost", "40"), s.i);
    // the page keeps breathing: a slow push and drift that carries to the last frame
    const dr = F.drift(t, 10, 21, 0.5), zc = 1 + 0.08 * E.io2(e.p); g.save(); g.translate(W / 2 + dr.x, CY + dr.y); g.scale(zc, zc); g.rotate(dr.r * 3); g.translate(-W / 2, -CY);
    const size = F.fit(g, word, W - 270, tfont(F.look ? 270 : 200)), mp = F.tw(t, sp0 + 0.6, sp0 + 1.4, E.back), up = F.tw(t, F.lerp(sp0, sp1, 0.5), F.lerp(sp0, sp1, 0.7), E.io3);
    g.save(); g.translate(0, -up * 160); setWord(g, word, CY, size, t, { arrive: F.seg(t, s.t0 - 0.1, s.t0 + 0.7), mark, markP: mp }); g.restore();
    const eq = F.seg(t, F.lerp(sp0, sp1, 0.6), F.lerp(sp0, sp1, 0.75));
    if (eq > 0) { F.text(g, "=", W / 2, CY + 120, { family: FONT.d, size: 120, weight: 900, color: C.pencil, align: "center", alpha: eq });
      const fw = F.arg(s, 0, ""), fs = F.fit(g, fw, W - 270, tfont(170)); setWord(g, fw, CY + 330, fs, t, { arrive: F.seg(t, F.lerp(sp0, sp1, 0.66), F.lerp(sp0, sp1, 0.85)) }); }
    // the pencil underline keeps being drawn and redrawn at the end
    const ul = F.seg(t, F.lerp(sp0, sp1, 0.85), sp1); if (ul > 0) F.stroke(g, F.wobble([[200, CY + 360], [W - 200, CY + 350]], 4, Math.floor(t * 2)), C.red, 9, ul, { cap: "round" });
    g.restore();
  };
  shots.title = shots.word;

  // ---------------------------------------------------------------- the next letter opens the frame
  const transition = (g, A, B, p, info) => {
    g.drawImage(A, 0, 0);
    const b = info.B, ch = (b.args && b.args[0] ? String(b.kv.word || b.args[0]).replace(/[^A-Za-z0-9]/g, "")[0] : "o") || "o";
    const z = 0.2 + E.in3(p) * 26;
    // the letter as a mask: B shows only inside it
    const m = mask || (mask = F.canvas()); const mg = m.getContext("2d"); mg.setTransform(1, 0, 0, 1, 0, 0); mg.clearRect(0, 0, W, H);
    mg.drawImage(B, 0, 0); mg.globalCompositeOperation = "destination-in"; mg.save(); mg.translate(W / 2, CY); mg.scale(z, z);
    mg.font = F.font(400, FONT.d, 900); mg.textAlign = "center"; mg.textBaseline = "middle"; mg.fillStyle = "#000"; mg.fillText(ch.toLowerCase(), 0, 0); mg.restore(); mg.globalCompositeOperation = "source-over";
    g.drawImage(m, 0, 0);
    if (p > 0.8) { g.globalAlpha = F.seg(p, 0.8, 1); g.drawImage(B, 0, 0); g.globalAlpha = 1; }
  };
  let mask = null;
  const overlay = (g, t) => {
    F.captions(g, t, { family: FONT.m, size: 48, weight: 500, color: C.ink, hi: C.red, y: 1500, maxWords: 4, maxChars: 26, enter: "type", underline: C.red });
    F.grain(g, t, 0.045, 13);
  };
  const API = { C, FONT };
  const adopt = (n, fn) => { LINES[n] = () => { const pts = fn(API); return Array.isArray(pts) && pts.length > 1 && pts.every((q) => q && isFinite(q[0]) && isFinite(q[1])) ? pts : LINES.hourglass(); }; };
  /** how close a view may go with the whole word still on the page */
  const fitZoom = (g, s) => { const ws = s.kind === "morph" ? s.args.filter(Boolean) : [s.kind === "word" ? F.arg(s, 0, "") : ""], cap = s.kind === "morph" ? 240 : 260; if (!ws[0]) return 1.12;
    const w = Math.max(...ws.map((x) => F.measure(g, x, tfont(F.fit(g, x, W - 270, tfont(cap)))))); return F.clamp((W - 130) / (w * 1.12), 1.04, 1.75); };
  F.kits["ch08-words"] = { fitZoom, dull: ["reveal", "scene"], theme: { bg: C.cream, ink: C.ink, hot: C.red, family: FONT.d, weight: 900, text: FONT.d, textWeight: 900 },
    shots, transition, overlay, adopt, api: API, fallback: "word", xfade: 0.5, ground: C.cream };
})();
