/* ch10-psychology — "Blob Lab" (docs/production/art-direction/ch10-psychology.md)
 * Studies are acted out by soft cut-paper blob people in a pastel lab. A study is people, so
 * data is people too: the crowd walks into place and becomes the chart (a scatter, a split, a
 * row of timers), and the trend line is drawn through them. Everything wobbles a little and
 * blinks; nothing is a static diagram. Plots are labelled as illustrations when they are not
 * the paper's data. Cuts are rounded shutters that drop like lab blinds.
 */
(function () {
  const F = window.F, E = F.ease, W = F.W, H = F.H, TAU = F.TAU;
  // the channel's own colours, then this channel's other looks (P-43: films rotate them)
  const C = F.palette({ blush: "#FFD6E0", sky: "#C1E1FF", butter: "#FFF1B5", mint: "#B5EAD7", ink: "#2D2A32", rose: "#D9346B", wall: "#F6F1FA", floor: "#EDE4F2", panel: "#E9F0FD" }, {
    sunny: { wall: "#FFD84F", floor: "#F5B82E", panel: "#FFF0B8", sky: "#8FD3FF", rose: "#D81E5B" },
    pool: { wall: "#7FD1F5", floor: "#4FB3E0", panel: "#D2F1FF", sky: "#FFFFFF", rose: "#E0245E" },
    coral: { wall: "#FF9C8A", floor: "#F27A68", panel: "#FFD3CA", sky: "#9ADBFF", rose: "#8E1547" },
    grape: { wall: "#A78BE8", floor: "#8A6AD4", panel: "#D9CBFA", sky: "#9BE3FF", rose: "#C2185B" },
  });
  const BODY = [C.blush, C.sky, C.butter, C.mint, "#E5D4FF", "#FFE0C2"];
  const FONT = { d: "Baloo 2", t: "Nunito" };
  const FLOOR = 1180;

  // ---------------------------------------------------------------- the lab
  const room = (g, t, o = {}) => {
    g.fillStyle = o.wall || C.wall; g.fillRect(0, 0, W, H);
    // soft wall panels and a floor
    for (let k = 0; k < 4; k++) { g.fillStyle = C.panel; F.rrect(g, 60 + k * 250, 330, 210, 560, 40); g.fill(); }
    g.fillStyle = C.floor; g.fillRect(0, FLOOR, W, H - FLOOR);
    g.strokeStyle = C.ink; g.lineWidth = 6; g.beginPath(); g.moveTo(0, FLOOR); g.lineTo(W, FLOOR); g.stroke();
    // a floating dust of dots so the room is never frozen
    F.each(14, 4, (i, a, b) => { const y = 300 + ((b + t * 0.03) % 1) * 850; F.circle(g, a * W, y, 4, F.rgba(C.ink, 0.08)); });
  };
  const shadowEl = (g, x, y, w) => { g.fillStyle = "rgba(45,42,50,0.14)"; g.beginPath(); g.ellipse(x, y, w, w * 0.22, 0, 0, TAU); g.fill(); };
  /** a blob person: soft body, dot eyes that blink and look, a squash when it lands */
  const blob = (g, x, y, size, col, t, o = {}) => {
    const k = o.seed || 0, br = Math.sin(t * 2.4 + k) * 0.025, sq = o.squash || 0, look = o.look == null ? Math.sin(t * 0.7 + k) * 0.4 : o.look;
    const w = size * (1 + br + sq), h = size * 1.25 * (1 - br - sq);
    shadowEl(g, x, y, w * 0.8);
    g.save(); g.translate(x, y); g.rotate(o.tilt || 0);
    g.fillStyle = col; g.strokeStyle = C.ink; g.lineWidth = Math.max(3, size * 0.07);
    g.beginPath(); g.moveTo(-w, 0); g.bezierCurveTo(-w, -h * 1.15, w, -h * 1.15, w, 0); g.quadraticCurveTo(0, h * 0.12, -w, 0); g.closePath(); g.fill(); g.stroke();
    const blink = (Math.sin(t * 1.3 + k * 2.1) > 0.97) ? 0.15 : 1, ey = -h * 0.55;
    for (const sx of [-1, 1]) { g.fillStyle = C.ink; g.beginPath(); g.ellipse(sx * w * 0.3 + look * w * 0.2, ey, size * 0.09, size * 0.13 * blink, 0, 0, TAU); g.fill(); }
    if (o.mouth) { g.strokeStyle = C.ink; g.lineWidth = size * 0.05; g.beginPath(); g.arc(look * w * 0.2, ey + size * 0.28, size * 0.14, 0.2, Math.PI - 0.2, o.mouth < 0); g.stroke(); }
    if (o.coat) { g.save(); g.beginPath(); g.moveTo(-w, 0); g.bezierCurveTo(-w, -h * 1.15, w, -h * 1.15, w, 0); g.closePath(); g.clip(); g.fillStyle = "#FFFFFF"; g.fillRect(-w, -h * 0.32, w * 2, h); g.restore();
      g.strokeStyle = C.ink; g.lineWidth = Math.max(3, size * 0.05); g.beginPath(); g.moveTo(-w * 0.95, -h * 0.32); g.lineTo(0, -h * 0.05); g.lineTo(w * 0.95, -h * 0.32); g.stroke(); F.circle(g, 0, -h * 0.15 + h * 0.12, size * 0.05, C.rose); }
    g.restore();
  };
  const marsh = (g, x, y, s, t) => { g.save(); g.translate(x, y); shadowEl(g, 0, 4, 40 * s); g.fillStyle = "#FFFFFF"; g.strokeStyle = C.ink; g.lineWidth = 5;
    F.rrect(g, -32 * s, -54 * s, 64 * s, 54 * s, 18 * s); g.fill(); g.stroke(); g.fillStyle = F.rgba(C.blush, 0.8); F.rrect(g, -32 * s, -54 * s, 64 * s, 16 * s, 12 * s); g.fill(); g.restore(); };
  // the treat of the film: the marshmallow, or a prop (g, t, api) drawn standing on y = 0 inside about 70 × 60 px
  const TREATS = {}; let treat = marsh;
  const THING = (n) => (TREATS[n] ? (g, x, y, sc, t) => { g.save(); g.translate(x, y); shadowEl(g, 0, 4, 40 * sc); g.scale(sc, sc); TREATS[n](g, t, API); g.restore(); } : marsh);
  const prepare = (D) => {
    if (!shots.byShot) { for (const n of Object.keys(shots)) { const fn = shots[n]; shots[n] = (g, s, t, e) => { const film = treat, own = String(s.kv.item || "").toLowerCase().trim(); if (own) treat = THING(own); try { fn(g, s, t, e); } finally { treat = film; } }; } Object.defineProperty(shots, "byShot", { value: true }); }   // a scene may be about another object than the film
    const k = D.shots.map((x) => x.kv.item || x.kv.treat).find(Boolean), n = String(k || "").toLowerCase().trim();
    treat = THING(n); };
  const pill = (g, txt, x, y, p, col = C.butter, size = 52, rot = -0.03) => {
    if (p <= 0) return; const o = { family: FONT.d, size, weight: 800 }, w = F.measure(g, txt, o) + 70; if (F.lost(g, x, y, w)) return; const k = E.back(F.clamp(p));
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.fillStyle = col; g.strokeStyle = C.ink; g.lineWidth = 5;
    F.rrect(g, -w / 2, -size * 0.85, w, size * 1.4, size * 0.7); g.fill(); g.stroke(); F.text(g, txt, 0, size * 0.22, { ...o, keep: true, color: C.ink, align: "center" }); g.restore();
  };
  const timerDial = (g, x, y, r, frac, t, col = C.rose) => {
    F.circle(g, x, y, r, "#FFFFFF", C.ink, 6);
    g.fillStyle = F.rgba(col, 0.85); g.beginPath(); g.moveTo(x, y); g.arc(x, y, r - 10, -Math.PI / 2, -Math.PI / 2 + TAU * F.clamp(frac)); g.closePath(); g.fill();
    g.fillStyle = C.ink; g.fillRect(x - 10, y - r - 26, 20, 20);
  };
  // crowd: stable people with home spots; each frame we place them by a target function
  const PEOPLE = (() => { const R = F.rng(1972), out = []; for (let k = 0; k < 120; k++) out.push({ k, col: BODY[Math.floor(R() * BODY.length)], r1: R(), r2: R(), r3: R(), wait: R() }); return out; })();
  const walkIn = (p, a, b, t, k) => { const q = E.io3(F.clamp(p)); return [F.lerp(a[0], b[0], q), F.lerp(a[1], b[1], q) - Math.abs(Math.sin((q * 6 + k) * Math.PI)) * 24 * (q > 0 && q < 1 ? 1 : 0)]; };

  // ---------------------------------------------------------------- shots
  const shots = {};
  /** [test: label ; item=marshmallow] — one child, one treat, one timer */
  shots.test = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), who = F.kv(s, "who", "").toLowerCase(), solo = who === "alone" || !who && /\b(alone|one person|by yourself|on your own)\b/i.test(s.text + " " + F.arg(s, 0, "")), duo = who === "two" || !who && /\b(strangers?|two people|someone else|face to face)\b/i.test(s.text + " " + F.arg(s, 0, "")),
      v = who === "crowd" ? 1 : solo ? (F.vary(s, 2) ? 3 : 0) : duo ? 2 : F.vary(s, 4); room(g, t);   // "alone" is drawn alone, "strangers" together
    // the mood is the writer's (mood=happy|sad|neutral), else it changes from shot to shot
    const mood = { happy: 1, sad: -1, neutral: 0 }[F.kv(s, "mood", "")], mouth = mood == null ? (F.look ? [1, -1, 0][(s.i + v) % 3] : -1) : mood;
    const z = F.lerp(1.25, 1.0, E.io2(e.p)), wob = Math.sin(t * 5) * 0.06 * F.seg(t, sp0 + 0.8, sp1), look = 0.9 + Math.sin(t * 3) * 0.1;
    const table = (x, w) => { g.fillStyle = C.mint; g.strokeStyle = C.ink; g.lineWidth = 6; F.rrect(g, x, 960, w, 60, 24); g.fill(); g.stroke(); for (const lx of [x + 60, x + w - 90]) { g.fillRect(lx, 1020, 30, 160); g.strokeRect(lx, 1020, 30, 160); } };
    const dial = (x, y) => { const k = F.kv(s, "timer", F.look ? "" : "yes").toLowerCase(); if (k === "yes" || (k !== "no" && s.words.some((w) => /^(second|minute|hour|timer|clock|wait)/i.test(w.text)))) timerDial(g, x, y, 90, F.tw(t, sp0, sp1, E.lin) * 0.6, t); };
    const thought = (x0, x1, y) => F.each(5, 3, (i) => { const p = F.seg(t, sp0 + 0.6 + i * 0.12, sp0 + 0.9 + i * 0.12); if (p > 0) F.circle(g, F.lerp(x0, x1, i / 4), y - Math.sin(i / 4 * Math.PI) * 60, 9 * E.back(p), C.ink); });
    g.save(); g.translate(W / 2, FLOOR); g.scale(z, z); g.translate(-W / 2, -FLOOR);
    if (v === 1) {          // the thing is the hero: huge, and small people look up at it
      treat(g, W / 2, 1000 + 8 * Math.sin(t * 2), 5.6 * (0.9 + 0.1 * E.back(F.seg(t, s.t0, s.t0 + 0.5))), t);
      [170, 400, 690, 920].forEach((x, k) => blob(g, x, FLOOR + 40 + (k % 2) * 26 - Math.abs(Math.sin(t * 4 + k)) * 14, 74, BODY[(k + s.i) % BODY.length], t, { seed: k + 3, look: (W / 2 - x) / 420, mouth: k % 2 ? mouth : 0 }));
    } else if (v === 2) {   // face to face over the table
      table(170, 740); blob(g, F.look ? 285 : 230, 960, 124, C.sky, t, { look: 0.9, tilt: wob, seed: 1, mouth }); blob(g, F.look ? 795 : 850, 960, 124, C.blush, t, { look: -0.9, tilt: -wob, seed: 4, mouth: mood == null ? -mouth : mouth }); treat(g, W / 2, 960, F.look ? 2.3 : 2.6, t); dial(W / 2, 560);
    } else if (v === 3) {   // close-up, mirrored: the face fills one side
      blob(g, 790, FLOOR + 60, 270, C.butter, t, { look: -0.9 + Math.sin(t * 3) * 0.1, tilt: wob * 0.6, seed: 2, mouth }); treat(g, 290, FLOOR - 10, 4.6, t); thought(640, 400, 700); dial(F.look ? 290 : 210, 470);
    } else {
      table(200, 680); blob(g, 380, 960, 150, C.sky, t, { look, tilt: wob, seed: 1, mouth }); treat(g, 720, 960, 3, t); dial(F.look ? 770 : 850, 540); thought(490, 650, 720);
    }
    g.restore();
    pill(g, F.arg(s, 0, ""), W / 2, 340, F.seg(t, sp0 + 0.3, sp0 + 0.8), C.butter === C.wall ? C.mint : C.butter, 64);
  };
  /** [date: 1972 | label] — the calendar on the lab wall flips to the year; the researcher arrives */
  shots.date = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), y1 = F.int(F.arg(s, 0, "1970"), 1970), y0 = F.int(F.kv(s, "from", ""), y1 - 6);
    room(g, t);
    const cue = F.cueText(s, F.arg(s, 0, ""), F.lerp(sp0, sp1, 0.6)), fl = F.tw(t, s.t0 + 0.2, cue, E.io2), yr = Math.round(F.lerp(y0, y1, fl));
    const mir = F.vary(s, 2) ? -1 : 1, X = (x) => (mir < 0 ? W - x : x);
    g.save(); g.translate(X(W / 2 + 90), 640); g.rotate(-0.04 * mir); g.scale(1.32, 1.32);
    g.fillStyle = "#FFFFFF"; g.strokeStyle = C.ink; g.lineWidth = 6; F.rrect(g, -230, -230, 460, 420, 30); g.fill(); g.stroke();
    g.fillStyle = C.rose; F.rrect(g, -230, -230, 460, 90, 30); g.fill(); g.stroke();
    for (const x of [-120, 120]) { F.circle(g, x, -230, 16, C.ink); }
    F.text(g, String(yr), 0, 90, { family: FONT.d, size: 170, weight: 800, color: C.ink, align: "center" });
    // pages flying off while it flips
    if (fl > 0 && fl < 1) F.each(4, Math.floor(fl * 20), (i, a) => { const k = (fl * 4 + i * 0.25) % 1; g.save(); g.translate(k * 300, -k * 260); g.rotate(k * 2); g.globalAlpha = 1 - k; g.fillStyle = "#FFFFFF"; F.rrect(g, -120, -100, 240, 200, 20); g.fill(); g.stroke(); g.restore(); });
    g.restore();
    const arrive = F.tw(t, s.t0, s.t0 + 1.2, E.out3);
    blob(g, X(F.lerp(-160, F.look ? 275 : 230, arrive)), FLOOR, 165, C.butter, t, { coat: true, seed: 3, look: 0.6 * mir, mouth: 1 });
    // clipboard
    g.save(); g.translate(X(F.lerp(-160, F.look ? 275 : 230, arrive) + 135), FLOOR - 160); g.rotate(0.2 * mir); g.scale(1.5, 1.5); g.fillStyle = "#FFFFFF"; g.strokeStyle = C.ink; g.lineWidth = 5; F.rrect(g, -30, -45, 60, 80, 8); g.fill(); g.stroke(); g.restore();
    treat(g, X(620), FLOOR, 2.1 * F.seg(t, cue, cue + 0.3), t); treat(g, X(830), FLOOR, 2.1 * F.seg(t, cue + 0.1, cue + 0.4), t);
    pill(g, F.arg(s, 1, ""), W / 2, 1300, F.seg(t, cue + 0.2, cue + 0.7), C.mint, 46, 0.02);
  };
  /** [link: Waited longer | Higher scores ; note=illustration] — the children walk into a scatter plot */
  shots.link = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s); room(g, t, {});
    const x0 = 170, x1 = W - 120, y0 = 1120, y1 = 420, n = 26, go = F.tw(t, s.t0, F.lerp(sp0, sp1, 0.6), E.lin);
    F.stroke(g, [[x0, y1 - 40], [x0, y0], [x1 + 30, y0]], C.ink, 7, F.seg(t, s.t0, s.t0 + 0.8));
    F.text(g, F.arg(s, 0, "").toUpperCase(), (x0 + x1) / 2, y0 + 70, { family: FONT.d, size: 36, weight: 800, color: C.ink, align: "center", alpha: F.seg(t, s.t0 + 0.5, s.t0 + 1) });
    g.save(); g.translate(x0 - 50, (y0 + y1) / 2); g.rotate(-Math.PI / 2); F.text(g, F.arg(s, 1, "").toUpperCase(), 0, 0, { family: FONT.d, size: 36, weight: 800, color: C.ink, align: "center", alpha: F.seg(t, s.t0 + 0.7, s.t0 + 1.2) }); g.restore();
    PEOPLE.slice(0, n).forEach((pp, k) => { const wx = F.lerp(x0 + 60, x1 - 40, pp.wait), wy = F.lerp(y0 - 50, y1 + 60, F.clamp(pp.wait * 0.75 + (pp.r1 - 0.5) * 0.45 + 0.12));
      const [x, y] = walkIn(go * 1.6 - (k / n) * 0.6, [-80 - pp.r2 * 200, FLOOR + 60], [wx, wy], t, k); blob(g, x, y, 30, pp.col, t, { seed: k }); });
    const tl = F.seg(t, F.lerp(sp0, sp1, 0.65), sp1);
    F.stroke(g, [[x0 + 40, y0 - 80], [x1 - 20, y1 + 120]], C.rose, 10, tl, { cap: "round" });
    pill(g, F.kv(s, "year", ""), 260, 330, F.seg(t, sp0, sp0 + 0.5), C.butter, 46);
    F.text(g, F.kv(s, "note", "illustration"), x1, 330, { family: FONT.t, size: 28, weight: 700, color: F.rgba(C.ink, 0.55), align: "right" });
  };
  /** [crowd: Bigger sample | More diverse | Half the effect ; times=10] — the study grows, the line flattens */
  shots.crowd = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), steps = s.args.filter(Boolean), cues = steps.map((x, k) => F.cueText(s, x.split(" ")[0], F.lerp(sp0, sp1, k / steps.length)));
    room(g, t);
    const big = F.look ? F.tw(t, Math.min(cues[0], s.t0 + 0.2), cues[0] + 1.2, E.out3) : F.tw(t, cues[0], cues[0] + 1.6, E.io2),   // people arrive from the first moment, not when the first label is said
      div = F.seg(t, cues[1] || sp1, (cues[1] || sp1) + 1.0), half = F.tw(t, cues[2] || sp1, (cues[2] || sp1) + 1.0, E.io3);
    const z = F.lerp(1.6, 0.85, big); g.save(); g.translate(W / 2, 900); g.scale(z, z); g.translate(-W / 2, -900);
    const n = Math.round(F.lerp(10, 110, big));
    PEOPLE.slice(0, n).forEach((pp, k) => {
      const col = k < 10 ? C.sky : (div > pp.r3 ? pp.col : C.sky), row = Math.floor(k / 11), cx = 140 + (k % 11) * 82 + (row % 2) * 40, cy = 560 + row * 64;
      const arrive = k < 10 ? 1 : F.clamp(big * 2.2 - (k / n) * 1.2); if (arrive <= 0) return;
      blob(g, cx, cy - (1 - E.out3(arrive)) * 400, 30, col, t, { seed: k, squash: arrive < 1 ? 0 : Math.max(0, Math.sin((t - cues[0]) * 8)) * 0.0 });
    });
    g.restore();
    // the effect: a bar that halves
    if (!F.look || steps.length > 2) {   // only when the script states what happened to the effect
    const bw = F.lerp(640, 320, half); g.fillStyle = C.rose; g.strokeStyle = C.ink; g.lineWidth = 6; F.rrect(g, 220, 1250, bw * F.seg(t, s.t0, s.t0 + 0.8), 70, 35); g.fill(); g.stroke();
    if (half > 0) { g.setLineDash([16, 12]); g.strokeRect(220, 1250, 640, 70); g.setLineDash([]); }
    F.text(g, "EFFECT", 220, 1225, { family: FONT.d, size: 30, weight: 800, color: C.ink }); }
    steps.forEach((st, k) => pill(g, F.look ? st : `${k + 1}. ${st}`, W / 2 + (k - 1) * 0, 330 + k * 0, F.seg(t, cues[k], cues[k] + 0.4) * (k === steps.length - 1 || t < (cues[k + 1] || 1e9) - 0.1 ? 1 : 0), [C.butter, C.mint, C.blush][k % 3], 50));
    const tm = F.kv(s, "times", ""); if (tm) pill(g, `×${tm}`, W - 170, 470, F.seg(t, cues[0] + 0.6, cues[0] + 1), "#FFFFFF", 44, 0.08);
  };
  /** [scale: Economic background | Willpower] — a balance tips toward what explains more */
  shots.scale = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s); room(g, t);
    const tip = F.tw(t, F.lerp(sp0, sp1, 0.45), F.lerp(sp0, sp1, 0.75), E.spring) * 0.28, cx = W / 2, cy = 640, L = 330;
    g.strokeStyle = C.ink; g.lineWidth = 10; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, FLOOR - 10); g.stroke(); F.rrect(g, cx - 120, FLOOR - 30, 240, 30, 14); g.fillStyle = C.ink; g.fill();
    g.save(); g.translate(cx, cy); g.rotate(tip); g.fillStyle = C.ink; F.rrect(g, -L - 20, -10, 2 * L + 40, 20, 10); g.fill(); g.restore();
    const ends = [-1, 1].map((sd) => [cx + Math.cos(tip) * L * sd, cy + Math.sin(tip) * L * sd]);
    ends.forEach(([x, y], k) => { F.stroke(g, [[x, y], [x - 80, y + 200]], C.ink, 4); F.stroke(g, [[x, y], [x + 80, y + 200]], C.ink, 4);
      g.fillStyle = k ? C.butter : C.mint; g.strokeStyle = C.ink; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y + 205, 120, 26, 0, 0, TAU); g.fill(); g.stroke(); });
    // left pan: little houses of different sizes; right pan: a flexing blob (willpower)
    const [lx, ly] = ends[1], [rx, ry] = ends[0];
    if (s.kv.item) treat(g, lx, ly + 192, 1.9, t);   // the thing itself lies on the pan
    else [[-60, 70], [10, 100], [70, 55]].forEach(([dx, h], k) => { const x = lx + dx, y = ly + 190; g.fillStyle = BODY[k + 1]; g.strokeStyle = C.ink; g.lineWidth = 4; g.fillRect(x - 26, y - h, 52, h); g.strokeRect(x - 26, y - h, 52, h);
      g.beginPath(); g.moveTo(x - 34, y - h); g.lineTo(x, y - h - 34); g.lineTo(x + 34, y - h); g.closePath(); g.fillStyle = C.rose; g.fill(); g.stroke(); });
    blob(g, rx, ry + 190, F.look ? 66 : 56, C.blush, t, { seed: 2, mouth: { sad: -1, neutral: 0 }[F.kv(s, "mood", "")] || (s.kv.mood === "neutral" ? 0 : 1) });
    const inX = (txt, x) => { const h = F.measure(g, txt, { family: FONT.d, size: 40, weight: 800 }) / 2 + 195; return F.clamp(x, h, W - h); };   // the whole label stays in the frame, in any view
    pill(g, F.arg(s, 0, ""), inX(F.arg(s, 0, ""), lx), ly + 320, F.seg(t, F.cueText(s, F.arg(s, 0, "").split(" ")[0], sp0), F.cueText(s, F.arg(s, 0, "").split(" ")[0], sp0) + 0.4), C.mint, 40, 0.02);
    pill(g, F.arg(s, 1, ""), inX(F.arg(s, 1, ""), rx), ry + 320, F.seg(t, F.cueText(s, F.arg(s, 1, "").split(" ")[0], sp1 - 0.6), F.cueText(s, F.arg(s, 1, "").split(" ")[0], sp1 - 0.6) + 0.4), C.blush, 40, -0.02);
    pill(g, F.kv(s, "q", "And the other half?"), W / 2, 340, F.seg(t, sp0, sp0 + 0.4), C.butter, 54);
  };
  /** [wait: 12 | minutes waited ; suffix= min ; ratio=4 ; a=Promise kept ; b=Promise broken] — two timers race */
  shots.wait = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s), n = F.pnum(F.arg(s, 0, "10")), ratio = F.clamp(F.pnum(F.kv(s, "ratio", "4"), 4).v || 4, 1, 50), suf = F.kv(s, "suffix", "");
    room(g, t);
    const [sa, sb] = String(s.kv.share || "").split("/").map(Number), part = sa > 0 && sb > sa ? sa / sb : 0;   // share=5/8: both bars are parts of one whole
    const run = F.tw(t, sp0 + 0.3, F.lerp(sp0, sp1, 0.85), E.lin);
    const rows = [{ lbl: F.kv(s, "a", "Promise kept"), frac: part ? run * part : run, col: C.mint, y: 620 }, { lbl: F.kv(s, "b", "Promise broken"), frac: part ? run * (1 - part) : Math.min(run, 1 / ratio), col: C.blush, y: 960 }];
    rows.forEach((r, k) => {
      const done = k === 1 && (part ? run > 0.95 : run >= 1 / ratio);
      blob(g, 200, r.y + 60, 70, r.col, t, { seed: 5 + k, look: done ? -0.5 : 0.6, tilt: done ? -0.15 : Math.sin(t * 4 + k) * 0.04, mouth: done ? 1 : -1 });
      treat(g, 330, r.y + 60, done ? 0 : 0.9, t);
      g.fillStyle = "#FFFFFF"; g.strokeStyle = C.ink; g.lineWidth = 6; F.rrect(g, 400, r.y - 20, 560, 70, 35); g.fill(); g.stroke();
      g.fillStyle = F.rgba(k ? C.rose : "#3BA77B", 0.9); F.rrect(g, 406, r.y - 14, Math.max(30, 548 * r.frac), 58, 29); g.fill();
      F.text(g, r.lbl.toUpperCase(), 400, r.y - 40, { family: FONT.d, size: 34, weight: 800, color: C.ink });
      if (k === 1 && done && !part && F.kv(s, "ratio", F.look ? "" : "4")) pill(g, `1/${ratio}`, 400 + 548 / ratio + 80, r.y + 14, F.seg(t, 0, 1), "#FFFFFF", 36, 0.05);
    });
    const np = F.seg(t, F.lerp(sp0, sp1, 0.85), F.lerp(sp0, sp1, 0.95));
    if (np > 0) pill(g, `${F.num(n.v, n.dec)}${suf}`, 820, 520, np, C.butter, 64, -0.06);
    pill(g, F.arg(s, 1, ""), W / 2, 340, F.seg(t, sp0, sp0 + 0.4), "#FFFFFF", 44);
  };
  /** [reveal: Partly replicated ; left=one marshmallow ; right=a whole future] — the scale that never tips */
  shots.reveal = (g, s, t, e) => {
    const [sp0, sp1] = F.spoken(s); room(g, t, {});
    const w0 = F.arg(s, 0, "").split(" ")[0], st0 = F.cueText(s, w0, sp0 + 0.8), stamp = F.seg(t, st0, st0 + 0.3);
    const rp = F.tw(t, F.lerp(sp0, sp1, 0.5), F.lerp(sp0, sp1, 0.8), E.io2), lt = t - s.t0;
    // slow push toward the treat while the road opens, then a gentle pull back to show the whole crowd
    const z = F.lerp(1, 1.14, E.io2(F.seg(t, s.t0, F.lerp(sp0, sp1, 0.5)))) - 0.1 * E.io2(rp), dr = F.drift(t, 14, 7, 0.4);
    F.cam(g, { x: W / 2 + dr.x, y: 980 + dr.y - 40 * rp, z, oy: 980 }, 1, () => {
      // a sun that rises at the end of the road: "a whole future", bigger than one treat
      const end = F.look ? (F.look.n || 0) % 3 : 0;   // three endings: the open road, a podium, a party
      if (end === 1) { g.fillStyle = C.mint; g.strokeStyle = C.ink; g.lineWidth = 6; F.rrect(g, W / 2 - 190, 960, 380, 230, 20); g.fill(); g.stroke(); F.rrect(g, W / 2 - 230, 930, 460, 50, 20); g.fill(); g.stroke(); }
      if (end === 2) F.each(46, 12, (i, a, b, c) => { const y = ((b + lt * (0.12 + c * 0.1)) % 1) * FLOOR; g.save(); g.translate(a * W + Math.sin(t * 2 + i) * 20, y); g.rotate(t * 2 + i); g.fillStyle = [C.rose, C.mint, C.sky, "#FFFFFF"][i % 4]; g.fillRect(-12, -7, 24, 14); g.restore(); });
      if (rp > 0 && end === 0) { g.fillStyle = F.rgba(C.butter, 0.9 * rp); F.circle(g, W / 2, 640 - 90 * rp, 120 + 40 * rp + 6 * Math.sin(t * 3)); g.fill();
        g.strokeStyle = F.rgba(C.butter, 0.6 * rp); g.lineWidth = 8; for (let k = 0; k < 12; k++) { const an = k / 12 * Math.PI * 2 + lt * 0.3, r0 = 190 + 40 * rp; g.beginPath(); g.moveTo(W / 2 + Math.cos(an) * r0, 550 + Math.sin(an) * r0 - 90 * rp + 90); g.lineTo(W / 2 + Math.cos(an) * (r0 + 50), 550 + Math.sin(an) * (r0 + 50) - 90 * rp + 90); g.stroke(); }
        g.fillStyle = F.rgba(C.sky, 0.75); g.beginPath(); g.moveTo(W / 2 - 340 * rp, FLOOR); g.lineTo(W / 2 + 340 * rp, FLOOR); g.lineTo(W / 2 + 22, FLOOR - 560 * rp); g.lineTo(W / 2 - 22, FLOOR - 560 * rp); g.closePath(); g.fill();
        g.strokeStyle = "#FFFFFF"; g.lineWidth = 8; g.setLineDash([40, 40]); g.lineDashOffset = -lt * 120; g.beginPath(); g.moveTo(W / 2, FLOOR); g.lineTo(W / 2, FLOOR - 540 * rp); g.stroke(); g.setLineDash([]); }
      treat(g, W / 2, (end === 1 ? 930 : 960) + 8 * Math.sin(t * 2.2) * (end === 1 ? 0 : 1), (end ? 3.8 : 2.2) + 0.05 * Math.sin(t * 2), t);
      // the crowd from the study hops in from both sides, all looking at the treat, then up the road
      PEOPLE.slice(0, 11).forEach((pp, k) => {
        const side = k < 6 ? -1 : 1, hx = 90 + k * 92, enter = E.out3(F.seg(t, s.t0 + 0.15 * (k % 6), s.t0 + 1.1 + 0.15 * (k % 6)));
        const x = F.lerp(hx + side * 700, hx, enter), hop = Math.abs(Math.sin(lt * 5 + k)) * 26 * (1 - enter * 0.75);
        blob(g, x, FLOOR + (k % 2) * 30 - hop, 34, pp.col, t, { seed: k, look: (W / 2 - hx) / 600 - 0.4 * rp });
      });
    });
    if (stamp > 0 && !F.lost(g, W / 2, 370, 740, "center", 120)) { g.save(); g.translate(W / 2, 340); g.rotate(-0.08 + 0.015 * Math.sin(t * 1.5)); const k = F.lerp(1.6, 1, E.out3(stamp)); g.scale(k, k); g.globalAlpha = stamp;
      g.strokeStyle = C.rose; g.lineWidth = 10; F.rrect(g, -360, -80, 720, 140, 70); g.stroke(); F.text(g, F.arg(s, 0, "").toUpperCase(), 0, 22, { family: FONT.d, size: 76, weight: 800, color: C.rose, align: "center" }); g.restore(); }
    const q = F.kv(s, "line", ""); if (q) pill(g, q, W / 2, 1320, F.seg(t, sp1 - 2.2, sp1 - 1.6), C.butter, 44);
  };
  shots.title = shots.test;

  // ---------------------------------------------------------------- rounded lab blinds drop and lift
  const transition = (g, A, B, p) => {
    const n = 6, bw = W / n;
    g.drawImage(p < 0.5 ? A : B, 0, 0);
    for (let k = 0; k < n; k++) {
      const q = F.clamp(p * 1.6 - k * 0.1), cover = q < 0.5 ? E.out3(q * 2) : 1 - E.in3((q - 0.5) * 2);
      if (cover <= 0) continue; g.fillStyle = BODY[k % BODY.length]; g.strokeStyle = C.ink; g.lineWidth = 6;
      const top = p < 0.5 ? -40 : H - (H + 80) * cover; F.rrect(g, k * bw + 4, p < 0.5 ? -40 : top, bw - 8, (H + 80) * (p < 0.5 ? cover : cover), (bw - 8) / 2); g.fill(); g.stroke();
    }
  };
  const overlay = (g, t) => {
    F.captions(g, t, { family: FONT.d, size: 58, weight: 800, color: C.ink, hi: C.rose, y: 1510, maxWords: 3, maxChars: 20, enter: "rise", box: 1, boxColor: "#FFFFFF", radius: 40, pad: 26 });
    F.grain(g, t, 0.035, 2);
  };
  const API = { C, FONT, blob, shadowEl };
  const adopt = (n, fn) => { TREATS[n] = fn; };
  F.kits["ch10-psychology"] = { dull: ["date", "scale"], theme: { bg: C.wall, ink: C.ink, hot: C.rose, family: FONT.d, weight: 800, text: FONT.d, textWeight: 800 },
    shots, transition, overlay, prepare, adopt, api: API, fallback: "test", xfade: 0.5, ground: C.wall };
})();
