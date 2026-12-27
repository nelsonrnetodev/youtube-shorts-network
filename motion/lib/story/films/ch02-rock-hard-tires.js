/* sound: {"music":"drive","turn":"bike you","air":[["start","end","summer",1]],
  "fx":[["pump","whoosh",0.5],["rock hard","pop",0.7],["squash","drop",0.5],["you fly","whoosh",1],["road ends","long",0.8],["bump","thud",0.8],["throws","thud",1],["up the wheel","pop",0.7],["through the frame","pop",0.8],["into the saddle","pop",0.9],["bike you","boom",0.8],["every shake","crash",0.4],["rolls right past","whoosh",0.9],["how do you ride","bell",0.6]]} */
STORY((S, q) => {
  const { T, E, group, at, box, ball, cyl, ring, tube, lerp, clamp, mix } = S, TAU = Math.PI * 2;
  // the road runs along +x. Smooth asphalt until x = END, stones after it
  const t = { pump: q("pump"), hard: q("rock hard"), beat: q("beating"), hers: q("hers"), squash: q("squash"), waste: q("wastes"), barely: q("barely"), fly: q("so on"), flyw: q("you fly"), finish: q("finish"), ends: q("then the smooth"), endw: q("road ends"), bump: q("bump"), throws: q("throws"), up: q("up the wheel"), frame: q("through the frame"), saddle: q("into the saddle"), soft: q("something soft"), softest: q("softest"), you: q("bike you"), absorber: q("shock absorber"), shake: q("every shake"), her: q("her tires"), past: q("rolls right past"), too: q("too hard"), ride: q("how do you ride") };
  t.youw = q.end("that bike") + 0.05;
  const END = 74, stone = (x) => clamp((x - END) / 1.5);
  const grass = S.floor(S.plane(700, 260, "#7CC05A")); grass.position.y = -0.03; S.add(grass);
  S.add(at(box(END + 60, 0.05, 5, "#565B69", { r: 0.01, cast: false }), [(END - 60) / 2, 0, 0]));
  S.add(S.many(66, new T.BoxGeometry(1.1, 0.012, 0.11), "#F4F1E6", (i) => [[-58 + i * 2, 0.03, 0]], { cast: false }));
  S.add(at(box(200, 0.05, 5, "#8A7B6A", { r: 0.01, cast: false }), [END + 100, -0.02, 0]));
  const rows = 230, per = 13; S.add(S.many(rows * per, new T.RoundedBoxGeometry(0.36, 0.2, 0.33, 2, 0.08), "#FFFFFF", (i) => { const r = Math.floor(i / per), c = i % per, n = S.F.rng(i + 7), h = n() * 0.055; return [[END + 0.2 + r * 0.4, -0.055 + h, (c - (per - 1) / 2) * 0.375 + (r % 2 ? 0.1 : -0.1)], [n() * 0.12 - 0.06, n() * 0.2 - 0.1, n() * 0.12 - 0.06], 1, mix("#B9A78F", "#7F7466", n())]; }, { cast: false }));
  for (let k = 0; k < 46; k++) { const r = S.F.rng(k + 3), x = -30 + k * 5.2 + r() * 2, z = -(4.6 + r() * 7); S.add(at(r() < 0.6 ? S.tree(3 + r() * 1.6, mix("#5DAE4B", "#9CC24E", r())) : S.bush(0.7 + r() * 0.5), [x, 0, z])); if (k % 2) S.add(at(S.bush(0.45 + r() * 0.3, "#5AA64A"), [x + 2, 0, 5.2 + r() * 2])); }
  for (let k = 0; k < 9; k++) S.add(at(S.hill(26 + (k % 3) * 9, 7 + (k % 4) * 2.2, mix("#6DB356", "#8FCB74", (k % 3) / 2)), [-60 + k * 34, -1, -62 - (k % 2) * 18]));
  const clouds = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => S.add(at(S.cloud(3 + (k % 3)), [-20 + k * 26, 20 + (k % 3) * 5, -60])));
  S.add(at(S.house({ wall: "#F6D9B2", roof: "#B8503C" }), [-1.5, 0, -5.2]), at(S.fence(8), [2.6, 0, -3.4]));
  // a finish line, on the stones
  const FIN = 131, gate = group(at(cyl(0.09, 0.09, 3.4, "#E8E4DA"), [0, 1.7, -2.8]), at(cyl(0.09, 0.09, 3.4, "#E8E4DA"), [0, 1.7, 2.8]), at(S.board(5.7, 0.8, (g, w, h) => { g.fillStyle = "#E4472E"; g.fillRect(0, 0, w, h); S.F.text(g, "FINISH", w / 2, h * 0.74, { family: S.font.d, weight: S.font.dw, size: h * 0.7, color: "#FFF", align: "center", free: true }); }, { lit: false }), [0.05, 2.95, 0], [0, Math.PI / 2, 0])); S.add(at(gate, [FIN, 0, 0]));
  // ---- a bicycle that faces +x; tire soft or hard. wheel radius 0.36
  const RW = 0.36, bike = (col, tire) => {
    const g = group(), fr = group(); g.add(S.contact(2, 0.5)); g.children[0].position.x = 0; g.add(fr); const wheel = (x) => { const w = group(), sq = group(), tr = ring(RW - 0.05, 0.052, tire, { seg: 48 }); sq.add(tr); w.add(sq, ring(RW - 0.1, 0.014, "#D5DAE2"), at(cyl(0.035, 0.035, 0.1, "#8D94A3"), null, [Math.PI / 2, 0, 0])); const sp = group(); for (let k = 0; k < 9; k++) sp.add(at(cyl(0.004, 0.004, (RW - 0.1) * 2, "#C9CED6", { seg: 5, cast: false }), null, [0, 0, k / 9 * Math.PI])); w.add(sp); w.sp = sp; w.sq = sq; w.tr = tr; w.tp = tr.geometry.attributes.position; w.t0 = w.tp.array.slice(); at(w, [x, RW, 0]); g.add(w); return w; };
    const bw = wheel(-0.52), fw = wheel(0.56), P = { bb: [-0.06, 0.34, 0], seat: [-0.2, 0.86, 0], head: [0.4, 0.86, 0], back: [-0.52, RW, 0], front: [0.56, RW, 0] }, bar = (a, b, r = 0.026, c = col) => tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], b], r, c, { n: 4 });
    fr.add(bar(P.bb, P.seat), bar(P.bb, P.head), bar([-0.18, 0.8, 0], [0.39, 0.82, 0]), bar(P.back, [-0.19, 0.78, 0], 0.017), bar(P.back, P.bb, 0.017), bar(P.head, P.front, 0.022), bar([0.4, 0.84, 0], [0.38, 1.0, 0], 0.02, "#2B2F3A"), at(cyl(0.02, 0.02, 0.5, "#2B2F3A"), [0.4, 1.0, 0], [Math.PI / 2, 0, 0]), at(ball(0.1, "#2B2F3A", { s: [1.5, 0.42, 0.95] }), [-0.21, 0.9, 0]));
    const cr = group(at(cyl(0.07, 0.07, 0.02, "#C9CED6"), null, [Math.PI / 2, 0, 0]), at(box(0.03, 0.17, 0.02, "#8D94A3", { r: 0.008 }), [0, 0.085, 0.07]), at(box(0.03, 0.17, 0.02, "#8D94A3", { r: 0.008 }), [0, -0.085, -0.07]), at(box(0.09, 0.02, 0.08, "#2B2F3A", { r: 0.008 }), [0, 0.17, 0.12]), at(box(0.09, 0.02, 0.08, "#2B2F3A", { r: 0.008 }), [0, -0.17, -0.12])); at(cr, P.bb); fr.add(cr); g.fr = fr; g.bw = bw; g.fw = fw; g.cr = cr; g.P = P; return g; };
  // a tire pressed on the road by c metres: a flat foot below, bulging to the sides
  const press = (w, c) => { const a = w.tp.array, b = w.t0, h = RW + 0.002 - c; for (let i = 0; i < a.length; i += 3) { const y = b[i + 1], k = clamp((-y - h + 0.09) / 0.12) * clamp(c * 14); a[i + 1] = Math.max(y, -h); a[i] = b[i] * (1 + 0.12 * k); a[i + 2] = b[i + 2] * (1 + 0.75 * k); } w.tp.needsUpdate = true; };
  const mine = bike("#E4472E", "#23252D"), hers = bike("#2BA6A0", "#7A5138"); S.add(mine, hers);
  const me = S.person({ shirt: "#FFC93C", pants: "#2F4B7C", hat: ["helmet", "#E4472E"], hair: "#4A2F22", short: true, shoes: "#F4F1E6" }), she = S.person({ skin: "#C98A5E", shirt: "#7A5CC4", pants: "#27424B", hat: ["helmet", "#F4F1E6"], hair: "#2B1B14", style: "pony", short: true, shoes: "#F4B942" }); S.add(me.root, she.root);
  const pump = group(at(cyl(0.045, 0.045, 0.5, "#3D7DD8"), [0, 0.25, 0]), at(box(0.24, 0.03, 0.1, "#2B2F3A", { r: 0.01 }), [0, 0.015, 0])), handle = group(at(cyl(0.013, 0.013, 0.4, "#C9CED6"), [0, -0.2, 0]), at(cyl(0.022, 0.022, 0.32, "#2B2F3A"), null, [Math.PI / 2, 0, 0])); pump.add(handle); S.add(at(pump, [-0.98, 0, 0.35])); S.add(tube([[-0.96, 0.06, 0.33], [-0.8, 0.03, 0.42], [-0.64, 0.05, 0.25], [-0.56, 0.1, 0.06]], 0.012, "#2B2F3A"));
  // the kick: a bright ring that climbs from the wheel to the rider
  const kick = [0, 1, 2].map(() => { const m = ring(0.2, 0.028, S.mat("#FFD93D", { basic: 1, own: 1, opacity: 1 }), { cast: false }); S.add(m); return m; });
  // ---- the race: positions along the road
  const start = t.fly - 0.55, v = (x, ks) => S.keys(x, ks);
  const mineX = [[start, 0, E.in2], [t.finish, 40, E.lin], [t.endw + 0.1, END - 1.5, E.lin], [t.soft, 92, E.lin], [t.her, 107.5, E.lin], [t.too, 118, E.lin], [t.ride + 0.6, FIN - 3.0, E.out2], [q.total, FIN - 2.4, E.lin]];
  const herX = [[start, 1.9, E.in2], [t.finish, 33.5, E.lin], [t.endw + 0.1, END - 9, E.lin], [t.soft, 83, E.lin], [t.her, 102.5, E.lin], [t.too, 121, E.lin], [t.ride + 0.6, FIN - 0.2, E.out2], [q.total, FIN + 0.2, E.lin]];
  const pose = (b, p, x, X, soft, tm) => {
    const rough = stone(X), nz = (k) => S.noise(X * 1.7, k * 9.1, 3) - 0.0, amp = rough * (soft ? 0.018 : 0.085), hop = Math.abs(nz(1)) * amp, tilt = nz(2) * amp * 1.1, wob = nz(3) * amp * 0.8;
    const foot = (k) => 0.05 + 0.022 * Math.sin(tm * 5) * (tm < start ? 1 : 0) + rough * 0.03 * nz(4 + k); b.position.set(X, 0.03 * 1 + hop + rough * 0.03 - (soft ? 0.05 + (tm < start ? 0.022 * Math.sin(tm * 5) : 0) : 0), b.lane); b.rotation.set(wob, 0, tilt); [b.bw, b.fw].forEach((w, k) => { w.sp.rotation.z = -X / RW; press(w, soft ? foot(k) : 0.004); }); b.cr.rotation.z = -X / RW * 0.42;
    if (tm < start - 0.1 && b === mine) return; const seat = S.world(b, -0.2, 0.97, 0), a = X / RW * 0.42; p.root.position.copy(seat); p.root.position.y -= 0.56 - 0.0 + 0; const jig = rough * (soft ? 0.006 : 0.05) * nz(6) * 1.4; p.root.position.y += jig; p.root.rotation.set(0, Math.PI / 2, 0);
    p.act(tm, [[0, () => ({ sp: 0.62 + jig * 1.5, hx: -0.42 + jig * 3, hz: rough * (soft ? 0.02 : 0.16) * nz(7), sz: rough * (soft ? 0.01 : 0.06) * nz(8), lL: 1.0, kL: 1.2, lR: 1.0, kR: 1.2, aLf: 1.2, aRf: 1.2, eL: 0.2, eR: 0.2 })]]);
    p.reach("L", S.world(b, 0.4, 1.03, -0.19)); p.reach("R", S.world(b, 0.4, 1.03, 0.19));
    for (const s of ["L", "R"]) { const m = p[s], sg = s === "L" ? -1 : 1, foot = S.world(b, -0.06 + Math.sin(a + (sg > 0 ? 0 : Math.PI)) * 0.17, 0.34 + Math.cos(a + (sg > 0 ? 0 : Math.PI)) * 0.17 + 0.06, sg * 0.1); p.root.updateWorldMatrix(true, true); const h = p.hips.worldToLocal(foot).sub(m.leg.position), d = Math.min(0.475, h.length()), A = 0.26, B = 0.225, ca = clamp((A * A + d * d - B * B) / (2 * A * d), -1, 1), kn = Math.PI - Math.acos(clamp((A * A + B * B - d * d) / (2 * A * B), -1, 1)); const ang = Math.atan2(h.z, -h.y); m.leg.rotation.set(-(ang + Math.acos(ca)), 0, 0); m.kn.rotation.x = kn; m.foot.rotation.x = ang + Math.acos(ca) - kn; }
  };
  mine.lane = 0.75; hers.lane = -0.75;
  let meNow = 0, herNow = 0; const mid = (dx, y, z = 0, w = 1) => () => new T.Vector3(lerp(herNow, meNow, w) + dx, y, z);
  const cam = [
    { t: 0, at: [-0.5, 0.98, 0.5], az: 0.12, el: 0.1, d: 4.7, f: 36 },
    { t: t.hard + 0.1, at: [0.5, 1.0, 0.0], az: 0.12, el: 0.12, d: 12.2 }, { t: t.beat + 0.55, at: [0.5, 1.0, 0.0], az: 0.1, el: 0.11, d: 11.8 },
    { t: t.hers + 0.5, at: [1.8, 0.92, -0.75], az: 0.1, el: 0.07, d: 4.6, e: E.io2 }, { t: t.squash, at: [1.4, 0.26, -0.75], az: 0.22, el: 0.04, d: 1.75 },
    { t: t.barely - 1.0, at: [1.4, 0.25, -0.75], az: 0.3, el: 0.04, d: 1.6 },
    { t: t.barely - 0.2, at: [0.56, 0.26, 0.75], az: 0.22, el: 0.04, d: 1.75, e: E.io2 }, { t: start + 0.1, at: () => new T.Vector3(meNow + 0.56, 0.3, 0.75), az: 0.3, el: 0.05, d: 1.8 },
    { t: t.fly + 0.9, at: mid(0.1, 0.95), az: 0.95, el: 0.12, d: 6.0 },
    { t: t.finish, at: mid(-1.0, 1.0, 0), az: 1.16, el: 0.14, d: 7.4, e: E.lin },
    { t: t.endw, at: mid(0.1, 0.95, 0.6), az: 0.7, el: 0.14, d: 6.4 },
    { t: t.throws, at: mid(-0.1, 0.95, 0.7), az: 0.18, el: 0.07, d: 5.0 },
    { t: t.saddle, at: mid(-0.05, 1.05, 0.7), az: 0.3, el: 0.06, d: 4.6 },
    { t: t.youw, at: mid(0.0, 1.3, 0.7), az: 0.8, el: 0.04, d: 3.6 },
    { t: t.shake + 1.4, at: mid(0.0, 1.2, 0.6), az: 1.0, el: 0.05, d: 3.9 },
    { t: t.her - 0.1, at: () => new T.Vector3(herNow + 0.15, 0.78, -0.75), az: 2.3, el: 0.07, d: 5.0, e: E.io3 }, { t: t.past - 0.5, at: () => new T.Vector3(herNow + 0.2, 0.72, -0.75), az: 2.15, el: 0.06, d: 4.8 },
    { t: t.past + 0.7, at: mid(0.0, 0.95, 0, 0.5), az: 1.75, el: 0.12, d: 7.4 },
    { t: t.too + 0.6, at: mid(0.0, 1.0, 0, 0.45), az: 1.42, el: 0.12, d: 8.4 },
    { t: t.ride, at: mid(0.0, 1.45, 0, 0.45), az: 1.5, el: 0.07, d: 10.4 },
    { t: q.total, at: mid(0.0, 1.3, 0, 0.45), az: 1.5, el: 0.07, d: 9.6 }];
  S.sky("#4BA7F0", "#E4F4FF", 0.7); S.fog("#D6ECFA", 45, 190);
  return {
    title: "You pumped your\ntires rock hard.\nBig mistake?", titleUntil: t.beat + 0.1, camera: cam,
    update(x) {
      meNow = v(x, mineX); herNow = v(x, herX); const at0 = [meNow, 0, 0]; S.light({ at: at0, dir: [-0.55, 0.9, 0.75], color: "#FFF1D8", power: 2.9, sky: "#DDEEFF", ground: "#8CA86A", fill: 1.55, area: 9, far: 40 }); clouds.forEach((c, k) => (c.position.x = -20 + k * 26 + x * 0.5 + meNow * 0.45));
      pose(mine, me, x, meNow, false, x); pose(hers, she, x, herNow, true, x);
      // pumping, then up on the bike
      const pmp = x < start - 0.1; pump.visible = x < start + 2; if (pmp) { const s = (Math.sin(x * 7.5) + 1) / 2, act = 1 - S.tw(x, t.beat - 0.2, 0.5), hy = 0.62 + 0.2 * s * act; handle.position.y = hy; me.place(-1.18, 0, 0.35, Math.PI / 2 - 0.35); me.act(x, [[0, () => ({ sp: 0.42 - 0.2 * s * act, up: -0.04, kL: 0.2, kR: 0.2, lL: 0.12, lR: 0.12, aLf: 1, aRf: 1, eL: 0.4, eR: 0.4, hx: -0.12 })]]); me.reach("L", S.world(pump, 0, hy, -0.12)); me.reach("R", S.world(pump, 0, hy, 0.12)); me.look(x > t.beat - 0.3 ? she.head : S.cam.position, 0.75); } else if (x < start + 0.5) me.look(S.cam.position, 0.3);
      me.mood(x, [[0, "happy"], [t.beat, "smug"], [t.flyw, "joy"], [t.endw, "shock"], [t.throws, "scared"], [t.youw, "shock"], [t.absorber, "sad"], [t.past, "shock"], [t.ride - 0.4, "sad"]]); she.mood(x, [[0, "calm"], [t.hers, "happy"], [t.endw, "calm"], [t.her, "happy"], [t.past, "joy"]]);
      if (x < start) she.look(me.head, 0.7); if (x > t.past - 0.3 && x < t.too) she.look(me.head, S.on(x, t.past - 0.3, t.too, 0.4, 0.4) * 0.8); if (x > t.youw - 0.2 && x < t.her) me.look(S.cam.position, S.on(x, t.youw - 0.2, t.her, 0.3, 0.4) * 0.8); if (x > t.ride - 0.2) { me.look(S.cam.position, 0.8 * S.tw(x, t.ride - 0.2, 0.5)); she.look(S.cam.position, 0.7 * S.tw(x, t.ride, 0.5)); } if (x > q.s(8)) { const w = S.tw(x, q.s(8), 0.5), h = S.world(hers, 0.1, 2.15 + Math.sin(x * 9) * 0.05, 0.45 + Math.sin(x * 9) * 0.12); she.reach("R", h, w); }
      // the kick climbs
      const path = [[-0.52, 0.05], [-0.52, 0.36], [-0.3, 0.6], [-0.2, 0.92], [-0.14, 1.2]], tt = [t.throws, t.up, t.frame, t.saddle, t.youw]; kick.forEach((m, k) => { const y = x - k * 0.09; let i = 0; while (i < 3 && y > tt[i + 1]) i++; const p = E.io2(S.seg(y, tt[i], Math.min(tt[i + 1], tt[i] + 0.55))), a = S.on(x, t.throws, t.youw + 0.4, 0.2, 0.5); m.visible = a > 0.01; const c = S.world(mine, lerp(path[i][0], path[i + 1][0], p), lerp(path[i][1], path[i + 1][1], p), 0.02 + k * 0.02); m.position.copy(c); m.scale.setScalar((0.75 + 0.35 * k + 0.12 * Math.sin(x * 14 - k)) * (i > 2 ? 1.25 : 1)); m.material.opacity = a * (1 - k * 0.25); m.quaternion.copy(S.cam.quaternion); });
    },
    labels: [
      { text: "a bit softer", to: () => S.world(hers, -0.52, 0.1, 0.06), from: t.hers + 0.3, until: t.barely - 0.35, dx: 120, dy: -560 }, { text: "rock hard", to: () => S.world(mine, 0.56, 0.1, 0.06), from: t.barely, until: t.fly - 0.15, dx: 120, dy: -560, bg: "#E4472E", color: "#FFF" },
      { text: "YOU: hard", to: () => me.head, from: t.flyw, until: t.ends + 0.2, dy: -230, bg: "#E4472E", color: "#FFF" },
      { text: "the softest part", to: () => S.world(mine, -0.14, 1.2, 0.1), from: t.youw + 0.3, until: t.youw + 2.9, dy: 150, dx: 250, bg: "#FFD93D" },
      { text: "softer", to: () => S.world(hers, 0.56, 0.2, 0), from: t.past + 0.5, until: t.ride - 0.3, dy: 90, dx: 240, bg: "#2BA6A0", color: "#FFF" }, { text: "rock hard", to: () => S.world(mine, 0.56, 0.2, 0), from: t.past + 0.7, until: t.ride - 0.3, dy: 90, dx: -240, bg: "#E4472E", color: "#FFF" }],
  };
});
