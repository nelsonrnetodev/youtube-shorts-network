/* The cast of the story engine: jointed toy people. S.person({...}) builds one; person.act(t, [[time, "pose", {options}], ...]) poses it:
 * each entry starts at its time and blends in over half a second. person.reach("L"|"R", target, weight) puts a hand on a thing,
 * person.look(target, weight) turns the head to it, person.walk(t, [[time, x, z], ...]) moves it along the ground with a real step,
 * person.mood(t, [[time, "happy"], ...]) changes the face. Call act / walk first, then look and reach. */
(() => {
  "use strict";
  const S = window.S, { T, E, F } = S, H2 = Math.PI / 2, Y = new T.Vector3(0, -1, 0);
  const UP = 0.25, LO = 0.23;

  // every pose is a flat list of joint angles; what a pose does not name rests at 0
  const POSE = {
    stand: (t) => ({ aLs: 0.12, aRs: 0.12, eL: 0.18, eR: 0.18, sp: Math.sin(t * 1.7) * 0.012, up: Math.sin(t * 1.7) * 0.004 }),
    shiver: (t) => ({ aLf: 0.75, aRf: 0.75, aLs: -0.32, aRs: -0.32, eL: 1.75, eR: 1.75, sp: 0.14, hx: 0.12, up: -0.02 + Math.sin(t * 46) * 0.004, sz: Math.sin(t * 41) * 0.016, kL: 0.12, kR: 0.12, lL: 0.08, lR: 0.08, hz: Math.sin(t * 37) * 0.025 }),
    wave: (t) => ({ ...POSE.stand(t), aRs: 2.55, aRf: 0.1, eR: 0.55 + Math.sin(t * 9) * 0.35, sz: -0.05, hz: 0.08 }),
    point: (t) => ({ ...POSE.stand(t), aRf: 1.5, aRs: 0.08, eR: 0.06, sp: 0.04 }),
    pointup: (t) => ({ ...POSE.stand(t), aRf: 2.5, aRs: 0.15, eR: 0.06, hx: -0.35, sp: -0.06 }),
    shrug: (t) => ({ aLs: 0.55, aRs: 0.55, aLf: 0.35, aRf: 0.35, eL: 1.35, eR: 1.35, up: 0.012, hz: 0.14, tw: 0 }),
    cheer: (t) => ({ aLs: 2.5, aRs: 2.5, eL: 0.3, eR: 0.3, up: Math.abs(Math.sin(t * 7)) * 0.1, kL: 0.1, kR: 0.1, hx: -0.15 }),
    think: (t) => ({ ...POSE.stand(t), aRf: 0.75, aRs: -0.28, eR: 2.25, aLf: 0.55, aLs: -0.35, eL: 1.5, hx: 0.06, hz: -0.1 }),
    hips: (t) => ({ ...POSE.stand(t), aLs: 0.75, aRs: 0.75, aLf: -0.25, aRf: -0.25, eL: 1.5, eR: 1.5, inn: 1 }),
    head: (t) => ({ aLs: 1.9, aRs: 1.9, aLf: 0.55, aRf: 0.55, eL: 2.05, eR: 2.05, hx: 0.1, sp: 0.05, inn: 1 }),
    face: (t) => ({ aLf: 1.25, aRf: 1.25, aLs: -0.12, aRs: -0.12, eL: 2.2, eR: 2.2, hx: 0.3, sp: 0.15 }),
    carry: (t) => ({ aLf: 0.85, aRf: 0.85, aLs: 0.05, aRs: 0.05, eL: 0.85, eR: 0.85, sp: -0.05 }),
    hold: (t) => ({ ...POSE.stand(t), aRf: 0.65, eR: 1.25 }),
    offer: (t) => ({ ...POSE.stand(t), aRf: 1.15, eR: 0.5, sp: 0.06 }),
    fan: (t) => ({ ...POSE.stand(t), aRf: 0.95, aRs: 0.05, eR: 1.7 + Math.sin(t * 16) * 0.3, hx: -0.12, hz: 0.06 }),
    wipe: (t) => ({ ...POSE.stand(t), aRf: 1.35, aRs: 0.1 + Math.sin(t * 5) * 0.14, eR: 2.0, hx: -0.08 }),
    push: (t) => ({ aLf: 1.35, aRf: 1.35, eL: 0.3, eR: 0.3, sp: 0.35, lL: 0.35, kL: 0.35, lR: -0.45, kR: 0.1 }),
    sit: (t) => ({ up: -0.3, lL: H2, lR: H2, kL: H2, kR: H2, aLf: 0.55, aRf: 0.55, eL: 0.75, eR: 0.75, sp: Math.sin(t * 1.7) * 0.012 }),
    type: (t) => ({ ...POSE.sit(t), aLf: 0.8, aRf: 0.8, eL: 0.95 + Math.sin(t * 19) * 0.09, eR: 0.95 + Math.sin(t * 23 + 1) * 0.09, hx: 0.1, sp: 0.08 }),
    slump: (t) => ({ ...POSE.sit(t), sp: 0.3, hx: 0.35, aLf: 0.35, aRf: 0.35 }),
    write: (t) => ({ ...POSE.sit(t), aRf: 0.95, aRs: -0.12 + Math.sin(t * 5) * 0.05, eR: 0.9 + Math.sin(t * 17) * 0.06, hx: 0.28, sp: 0.16, aLf: 0.7, eL: 1.2, aLs: -0.1 }),
    kneel: (t) => ({ up: -0.28, lL: 1.45, kL: 1.5, lR: -0.05, kR: 1.55, aRf: 0.9, eR: 0.5, sp: 0.15, hx: 0.2 }),
    pedal: (t, o) => { const a = t * (o.rate || 6); return { up: 0, lL: 0.95 + Math.sin(a) * 0.38, kL: 1.15 - Math.cos(a) * 0.4, lR: 0.95 - Math.sin(a) * 0.38, kR: 1.15 + Math.cos(a) * 0.4, sp: 0.62, hx: -0.5, aLf: 1.2, aRf: 1.2, eL: 0.25, eR: 0.25 }; },
    lie: (t) => ({ up: 0, aLs: 0.2, aRs: 0.2 }),
    scared: (t) => ({ aLf: 1.1, aRf: 1.1, aLs: 0.1, aRs: 0.1, eL: 1.9, eR: 1.9, sp: -0.16, hx: -0.05, kL: 0.2, kR: 0.2, lL: 0.12, lR: 0.12, up: -0.03 + Math.sin(t * 40) * 0.003 }),
    listen: (t) => ({ ...POSE.stand(t), aRs: 1.35, aRf: 0.4, eR: 2.3, hz: -0.24, sp: 0.05, inn: 1 }),
    crouch: (t) => ({ up: -0.24, lL: 1.2, lR: 1.2, kL: 1.75, kR: 1.75, sp: 0.35, aLf: 0.9, aRf: 0.9, eL: 0.5, eR: 0.5 }),
    none: () => ({}),
  };
  S.POSE = POSE;
  const gait = (ph, run) => { const s = Math.sin(ph), c = Math.cos(ph), k = run ? 1.5 : 1; return { lL: s * 0.5 * k, lR: -s * 0.5 * k, kL: Math.max(0, c) * 0.85 * k + 0.08, kR: Math.max(0, -c) * 0.85 * k + 0.08, aLf: -s * 0.5 * k, aRf: s * 0.5 * k, aLs: 0.12, aRs: 0.12, eL: run ? 1.4 : 0.35, eR: run ? 1.4 : 0.35, up: Math.abs(c) * 0.03 * k - 0.02, sp: run ? 0.2 : 0.05, tw: s * 0.08 }; };

  // moods: brow height and slant, eye opening, mouth curve (+ smile), mouth opening, mouth width
  const MOOD = { calm: [0, 0, 1, 0.35, 0, 1], happy: [0.012, 0.05, 1, 1, 0, 1.15], joy: [0.02, 0.05, 0.75, 1, 0.75, 1.25], sad: [0.004, 0.42, 0.85, -0.8, 0, 0.9], cold: [0.004, 0.34, 0.8, -0.45, 0.22, 1.05], worry: [0.014, 0.36, 1.08, -0.5, 0.05, 0.8],
    shock: [0.05, 0.1, 1.3, 0, 1, 0.6], angry: [-0.018, -0.45, 0.85, -0.7, 0, 1], doubt: [0.012, -0.12, 0.8, -0.2, 0, 0.75], sleepy: [-0.01, 0.1, 0.22, 0, 0, 0.7], hot: [0, 0.25, 0.65, -0.1, 0.6, 0.95], scared: [0.04, 0.4, 1.28, -0.4, 0.5, 0.75], smug: [0.012, -0.1, 0.7, 0.8, 0, 0.9], closed: [0, 0.1, 0.06, 0.4, 0, 0.8] };

  /** a face on anything round (an apple, a box, a planet): S.face({ r, brow, ink }) returns a group for a ball of radius r, with .mood(t, list, talk) */
  S.face = (o = {}) => {
    const { ball, cap, group, at } = S, R0 = 0.3, head = group(), k0 = (o.r || 0.3) / R0; head.scale.setScalar(k0);
    const on = (x, y, k = 1) => { const z = Math.sqrt(Math.max(0.001, 1 - (x / R0) ** 2 - (y / R0) ** 2)) * R0 * k; return [x, y, z]; }, ex = o.gap || 0.1;
    const eyes = [1, -1].map((s) => { const e = group(ball(0.042, o.ink || "#1B1B22", { s: [0.88, 1.18, 0.5], mat: { noRim: 1 } }), at(S.mesh(new T.SphereGeometry(0.0135, 10, 8), S.mat("#FFFFFF", { basic: 1, fog: 0 }), { cast: false }), [0.012, 0.02, 0.019])); at(e, on(s * ex, 0.02), [0, s * 0.34, 0]); head.add(e); return e; });
    const brows = [1, -1].map((s) => { const e = at(cap(0.012, 0.066, o.brow || "#3A2418"), on(s * ex, 0.11, 1.02), [0, s * 0.34, H2]); head.add(e); return e; });
    const N = 18, mg = new T.BufferGeometry(), mp = new Float32Array((N + 1) * 6), idx = []; for (let k = 0; k < N; k++) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2); mg.setIndex(idx); mg.setAttribute("position", new T.BufferAttribute(mp, 3)); const mouth = new T.Mesh(mg, S.mat(o.lip || "#4A141B", { basic: 1, side: 1, fog: 0 })); mouth.frustumCulled = false; head.add(mouth);
    const y0 = o.mouthY == null ? -0.09 : o.mouthY; let last = null; head.mood = (t, list, talk = false) => { let k = 0; for (let i = 0; i < list.length; i++) if (t >= list[i][0]) k = i; const f = (n) => MOOD[n] || MOOD.calm, b2 = f(list[k][1]), a = k ? f(list[k - 1][1]) : b2, p1 = k ? E.io2(F.seg(t, list[k][0], list[k][0] + 0.25)) : 1, m = b2.map((v, i) => F.lerp(a[i], v, p1)), c = (t + (o.seed || 0)) % 3.1, blink = c < 0.14 ? 1 - Math.sin(c / 0.14 * Math.PI) : 1;
      eyes.forEach((e) => (e.scale.y = Math.max(0.07, m[2] * blink))); brows.forEach((e, i) => { const s = i ? -1 : 1; e.position.y = 0.11 + m[0]; e.rotation.set(0, s * 0.34, H2 - s * m[1]); }); const say = talk ? Math.max(0, Math.sin(t * 17) * 0.5 + Math.sin(t * 11.3) * 0.4) : 0, open = Math.max(m[4], say * 0.7), w = 0.075 * m[5];
      for (let j = 0; j <= N; j++) { const u = j / N * 2 - 1, r = Math.sqrt(Math.max(0, 1 - u * u)), mid = y0 - m[3] * 0.03 * (1 - u * u) + m[3] * 0.012, h = 0.0085 * (0.35 + 0.65 * r) + open * 0.045 * r; [mid + h * (open > 0.05 ? 0.75 : 1), mid - h].forEach((y, i) => mp.set(on(u * w, y, 1.013 + open * 0.014), (j * 2 + i) * 3)); } mg.attributes.position.needsUpdate = true; return head; };
    head.eyes = eyes; head.mood(0, [[0, o.mood || "calm"]]); return head;
  };

  S.person = (o = {}) => {
    o = { skin: "#F2C29B", shirt: "#E4572E", pants: "#33415C", shoes: "#2B2B33", hair: "#4A2F22", style: "short", size: 1, ...o };
    const { cap, ball, box, group, at, lathe, cyl, ring } = S, root = group(), body = group(), hips = group(), spine = group(), neck = group(), head = group(), b = o.build || 1;
    root.add(body); body.add(hips); hips.position.y = 0.56; hips.add(spine); spine.add(neck); neck.position.y = 0.5; neck.add(head); head.position.y = 0.27; root.scale.setScalar(o.size);
    root.add(S.contact(0.85, 0.7, 0.8));
    // body: one turned shape, a little wider at the bottom, like a wooden toy
    const coat = !!o.coat; spine.add(lathe([[0.001, -0.06], [0.17 * b, -0.055], [0.195 * b, 0], [0.19 * b, 0.12], [0.175 * b, 0.28], [0.16, 0.4], [0.115, 0.48], [0.06, 0.515], [0.001, 0.52]], o.shirt));
    hips.add(at(ball(0.18 * b, o.pants, { s: [1, 0.72, 0.92] }), [0, -0.03, 0]));
    if (coat) spine.add(lathe([[0.2 * b, 0], [0.235 * b, -0.22], [0.245 * b, -0.22], [0.235 * b, -0.16], [0.215 * b, 0], [0.2 * b, 0.1]], o.coat === true ? o.shirt : o.coat));
    if (o.dress) spine.add(lathe([[0.19 * b, 0], [0.285 * b, -0.32], [0.3 * b, -0.32], [0.27 * b, -0.2], [0.21 * b, 0], [0.17 * b, 0.16]], o.dress === true ? o.shirt : o.dress));
    if (o.buttons) for (let k = 0; k < 3; k++) spine.add(at(ball(0.017, o.buttons), [0, 0.08 + k * 0.12, 0.185 - k * 0.008]));
    if (o.apron) spine.add(at(lathe([[0.2 * b, -0.18], [0.205 * b, 0], [0.198 * b, 0.14], [0.184 * b, 0.29], [0.176 * b, 0.29], [0.19 * b, 0]], o.apron), [0, 0, 0.012], null, [0.93, 1, 1]));
    if (o.tie) spine.add(at(box(0.055, 0.22, 0.02, o.tie, { r: 0.01 }), [0, 0.27, 0.178], [-0.1, 0, 0]));
    if (o.vest) spine.add(at(lathe([[0.2 * b, -0.02], [0.197 * b, 0.12], [0.183 * b, 0.28], [0.168, 0.4], [0.16, 0.4], [0.18 * b, 0]], o.vest), [0, 0, 0]));
    if (o.scarf) { spine.add(at(ring(0.115, 0.055, o.scarf), [0, 0.5, 0.01], [H2 + 0.1, 0, 0])); spine.add(at(box(0.09, 0.26, 0.045, o.scarf, { r: 0.02 }), [0.07, 0.36, 0.175], [-0.1, 0, 0.12])); }
    // arms and legs
    const limb = (s) => {
      const arm = group(), el = group(), hand = group(), sleeve = o.sleeve || (coat && o.coat !== true ? o.coat : o.shirt); arm.position.set(s * 0.185 * Math.max(1, b * 0.96), 0.415, 0); arm.add(at(ball(0.068, sleeve), [0, 0, 0]), at(cap(0.056, UP - 0.03, sleeve), [0, -UP / 2, 0]));
      el.position.y = -UP; arm.add(el); el.add(at(cap(0.05, LO - 0.05, o.short ? o.skin : sleeve), [0, -LO / 2 + 0.01, 0]), hand); hand.position.y = -LO; hand.add(ball(0.062, o.gloves || o.skin)); spine.add(arm);
      const leg = group(), kn = group(), foot = group(); leg.position.set(s * 0.09 * b, -0.04, 0); leg.add(at(cap(0.072, 0.18, o.pants), [0, -0.13, 0])); kn.position.y = -0.26; leg.add(kn); kn.add(at(cap(0.062, 0.16, o.shorts ? o.skin : o.pants), [0, -0.11, 0]), foot); foot.position.y = -0.225; foot.add(at(ball(0.082, o.shoes, { s: [0.86, 0.62, 1.4] }), [0, 0.012, 0.035])); hips.add(leg);
      return { arm, el, hand, leg, kn, foot, s };
    };
    const L = limb(1), R = limb(-1), P = { L, R };
    // head
    const R0 = 0.3; head.add(ball(R0, o.skin, { s: [1, 1.02, 0.95], seg: 36, rows: 26 })); head.add(at(ball(0.036, S.mix(o.skin, "#D9603B", 0.22)), [0, -0.035, 0.288]));
    for (const s of [1, -1]) head.add(at(ball(0.06, o.skin, { s: [0.55, 1, 0.8] }), [s * 0.292, -0.02, 0]));
    const on = (x, y, k = 1) => { const z = Math.sqrt(Math.max(0.001, 1 - (x / R0) ** 2 - (y / (R0 * 1.02)) ** 2)) * R0 * 0.95 * k; return [x, y, z]; };
    const eyes = [1, -1].map((s) => { const e = group(ball(0.04, "#1B1B22", { s: [0.88, 1.18, 0.5], mat: { noRim: 1 } }), at(S.mesh(new T.SphereGeometry(0.0125, 10, 8), S.mat("#FFFFFF", { basic: 1, fog: 0 }), { cast: false }), [0.012, 0.02, 0.019])); at(e, on(s * 0.108, 0.025), [0, s * 0.36, 0]); head.add(e); return e; });
    const brows = [1, -1].map((s) => { const e = at(cap(0.0125, 0.072, o.brow || (o.style === "bald" ? "#5A4636" : o.hair)), on(s * 0.108, 0.118, 1.02), [0, s * 0.36, H2]); head.add(e); return e; });
    for (const s of [1, -1]) head.add(at(S.disc(0.046, S.mat("#F0634A", { opacity: o.blush == null ? 0.26 : o.blush, noRim: 1 }), { receive: false }), on(s * 0.17, -0.07, 1.012), [0.18, s * 0.62, 0]));
    // the mouth: a ribbon that bends (smile, frown) and opens
    const N = 18, mg = new T.BufferGeometry(), mp = new Float32Array((N + 1) * 2 * 3), idx = []; for (let k = 0; k < N; k++) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2); mg.setIndex(idx); mg.setAttribute("position", new T.BufferAttribute(mp, 3));
    const mouth = new T.Mesh(mg, S.mat("#5B1A22", { basic: 1, side: 1, fog: 0 })); mouth.frustumCulled = false; head.add(mouth);
    const setMouth = (curve, open, wide) => { const w = 0.085 * wide; for (let k = 0; k <= N; k++) { const u = k / N * 2 - 1, x = u * w, r = Math.sqrt(Math.max(0, 1 - u * u)), mid = -0.128 - curve * 0.03 * (1 - u * u) + curve * 0.012, h = 0.0085 * (0.35 + 0.65 * r) + open * 0.05 * r; [mid + h * (open > 0.05 ? 0.75 : 1), mid - h].forEach((y, j) => { const p = on(x, y, 1.013 + open * 0.014); mp.set(p, (k * 2 + j) * 3); }); } mg.attributes.position.needsUpdate = true; };
    // hair, hats, glasses
    const hc = o.hair, dome = (r, th, c, tilt, op = {}) => { const m = S.mesh(new T.SphereGeometry(r, 36, 18, 0, Math.PI * 2, 0, th), S.mat(c, { side: 1 }), op); m.scale.z = 0.97; m.rotation.x = tilt; return m; };
    const HAIR = { bald: () => [], short: () => [dome(0.322, 1.42, hc, -0.42), at(ball(0.13, hc, { s: [1.5, 0.5, 0.75] }), [0.05, 0.265, 0.15], [0.25, 0, -0.2])], side: () => [dome(0.324, 1.5, hc, -0.4), at(ball(0.15, hc, { s: [1.45, 0.62, 0.8] }), [0.09, 0.25, 0.15], [0.2, 0, -0.34])],
      long: () => [dome(0.33, 1.62, hc, -0.44), at(ball(0.3, hc, { s: [1.02, 1.25, 0.62] }), [0, -0.12, -0.13]), at(ball(0.13, hc, { s: [1.6, 0.5, 0.7] }), [-0.06, 0.262, 0.155], [0.25, 0, 0.2])], bun: () => [dome(0.324, 1.55, hc, -0.44), at(ball(0.13, hc), [0, 0.3, -0.17])],
      pony: () => [dome(0.324, 1.55, hc, -0.42), at(ball(0.1, hc, { s: [0.9, 2.1, 0.9] }), [0, -0.02, -0.36], [0.25, 0, 0]), at(ball(0.12, hc, { s: [1.6, 0.5, 0.7] }), [0.05, 0.268, 0.15], [0.25, 0, -0.2])], curly: () => { const g = []; F.each(34, 5, (i, a, c) => { const th = a * 6.283, ph = c * 1.25, r = 0.3; const x = Math.sin(ph) * Math.cos(th) * r, y = Math.cos(ph) * r + 0.02, z = Math.sin(ph) * Math.sin(th) * r - 0.05; if (z < 0.17 || y > 0.22) g.push(at(ball(0.095, hc, { seg: 12, rows: 10 }), [x, y, z])); }); return g; },
      grey: () => [dome(0.32, 1.35, hc, -0.75)] };
    (HAIR[o.style] || HAIR.short)().forEach((m, k) => { if (o.hat && k && m.position.y > 0.2) return; if (o.hat) { m.scale.multiplyScalar(k ? 1 : 0.985); } head.add(m); });   // nothing pokes through a hat
    if (o.beard) { const m = dome(0.318, 1.02, o.beard === true ? hc : o.beard, 0); m.rotation.x = 2.45; head.add(m); }
    if (o.moustache) for (const s of [1, -1]) head.add(at(ball(0.05, o.moustache === true ? hc : o.moustache, { s: [1.25, 0.5, 0.6] }), [s * 0.048, -0.088, 0.282], [0, s * 0.3, -s * 0.22]));
    if (o.glasses) { for (const s of [1, -1]) { head.add(at(ring(0.072, 0.0095, o.glasses === true ? "#23242C" : o.glasses), on(s * 0.108, 0.02, 1.1), [0, s * 0.3, 0])); head.add(at(cap(0.007, 0.24, o.glasses === true ? "#23242C" : o.glasses), [s * 0.235, 0.03, 0.14], [H2, 0, s * 0.42])); } head.add(at(cap(0.008, 0.05, o.glasses === true ? "#23242C" : o.glasses), [0, 0.03, 0.312], [0, 0, H2])); }
    const HAT = { beanie: (c) => [dome(0.342, 1.28, c, -0.22), at(ring(0.318, 0.045, S.mix(c, "#FFFFFF", 0.25)), [0, 0.075, -0.02], [H2 - 0.22, 0, 0]), at(ball(0.075, "#FFFFFF"), [0, 0.375, -0.08])], hard: (c) => [dome(0.35, 1.35, c, -0.12), at(cyl(0.4, 0.4, 0.025, c), [0, 0.075, 0.04], [-0.12, 0, 0]), at(box(0.07, 0.05, 0.56, c, { r: 0.02 }), [0, 0.325, 0], [-0.12, 0, 0])],
      bowler: (c) => [dome(0.32, 1.4, c, 0), at(cyl(0.42, 0.42, 0.025, c), [0, 0.1, 0]), at(cyl(0.325, 0.325, 0.06, S.mix(c, "#000", 0.4)), [0, 0.13, 0])].map((m, k) => { m.position.y += k ? 0.03 : 0.07; return m; }), top: (c) => [at(cyl(0.27, 0.25, 0.42, c), [0, 0.42, -0.02]), at(cyl(0.4, 0.4, 0.025, c), [0, 0.22, -0.02]), at(cyl(0.256, 0.253, 0.07, "#8B2635"), [0, 0.27, -0.02])],
      cap: (c) => [dome(0.335, 1.4, c, -0.2), at(ball(0.2, c, { s: [1.1, 0.12, 1] }), [0, 0.11, 0.32], [0.15, 0, 0])], tricorn: (c) => [dome(0.31, 1.2, c, 0), ...[0, 1, 2].map((k) => { const a = k * 2.094 + H2; return at(ball(0.24, c, { s: [1.5, 0.62, 0.2] }), [Math.cos(a + 1.047) * 0.27, 0.2, Math.sin(a + 1.047) * 0.27], [0, -a - 1.047 + H2, 0]); })].map((m, k) => { if (!k) m.position.y = 0.06; return m; }),
      sailor: (c) => [at(cyl(0.3, 0.26, 0.1, c), [0, 0.24, -0.02]), at(ring(0.26, 0.03, "#22365E"), [0, 0.19, -0.02], [H2, 0, 0])], helmet: (c) => [dome(0.36, 1.5, c, -0.25), at(ring(0.34, 0.018, S.mix(c, "#000", 0.35)), [0, 0.02, -0.01], [H2 - 0.25, 0, 0])], sun: (c) => [dome(0.33, 1.3, c, 0), at(cyl(0.56, 0.58, 0.02, c), [0, 0.13, 0]), at(cyl(0.335, 0.335, 0.05, "#D6455D"), [0, 0.15, 0])], bandana: (c) => [dome(0.332, 1.35, c, -0.35), at(ball(0.05, c), [0.05, 0.05, -0.34])] };
    if (o.hat) (HAT[o.hat[0]] || HAT.cap)(o.hat[1]).forEach((m) => head.add(m));

    const p = { root, body, hips, spine, neck, head, L, R, eyes, opts: o }; let seed = F.hash(JSON.stringify(o)) % 100;
    const set = (a, up = 0) => {
      const g = (k) => a[k] || 0; hips.position.y = 0.56 + g("up"); spine.rotation.set(g("sp"), g("tw"), g("sz")); neck.rotation.set(g("hx") - g("sp") * 0.6, g("hy") - g("tw") * 0.6, g("hz"));
      for (const k of ["L", "R"]) { const m = P[k]; m.arm.rotation.set(-g("a" + k + "f"), 0, m.s * g("a" + k + "s"), "ZXY"); m.el.rotation.set(-g("e" + k), 0, 0); if (g("inn")) m.el.rotation.set(0, 0, -m.s * g("e" + k) * g("inn")); m.leg.rotation.set(-g("l" + k), 0, m.s * 0.02); m.kn.rotation.set(g("k" + k), 0, 0); m.foot.rotation.set(g("l" + k) - g("k" + k) - 0 > 0.9 ? 0 : Math.max(-0.5, Math.min(0.6, (g("l" + k) - g("k" + k)) * 0.9)), 0, 0); }
    };
    p.set = set;
    p.act = (t, list, o2 = {}) => {
      let k = 0; for (let i = 0; i < list.length; i++) if (t >= list[i][0]) k = i; const f = (e) => (typeof e[1] === "function" ? e[1](t) : (POSE[e[1]] || POSE.stand)(t, e[2] || {})), cur = f(list[k]), p1 = k ? E.io2(F.seg(t, list[k][0], list[k][0] + ((list[k][2] || {}).in || 0.5))) : 1; let a = cur;
      if (p1 < 1) { const prev = f(list[k - 1]); a = {}; for (const n of new Set([...Object.keys(prev), ...Object.keys(cur)])) a[n] = F.lerp(prev[n] || 0, cur[n] || 0, p1); }
      if (p._gait) { const w = p._gait.w; if (w > 0.001) { const gg = p._gait.a, keep = o2.keep || []; const m = {}; for (const n of new Set([...Object.keys(a), ...Object.keys(gg)])) m[n] = keep.includes(n) ? a[n] || 0 : F.lerp(a[n] || 0, gg[n] || 0, w); a = m; } p._gait = null; }
      p.a = a; set(a); return p;
    };
    /** path [[time, x, z], ...] on the ground; the body turns to where it goes, unless opts.face (an angle) is given at rest */
    p.walk = (t, path, w = {}) => {
      let k = 0; for (let i = 0; i < path.length - 1; i++) if (t >= path[i][0]) k = i; const A = path[k], B = path[Math.min(k + 1, path.length - 1)], u = E.io2(F.seg(t, A[0], B[0])); const dist = Math.hypot(B[1] - A[1], B[2] - A[2]); let len = 0; for (let i = 0; i < k; i++) len += Math.hypot(path[i + 1][1] - path[i][1], path[i + 1][2] - path[i][2]);
      root.position.x = F.lerp(A[1], B[1], u); root.position.z = F.lerp(A[2], B[2], u); const moving = dist > 0.05 && t > A[0] && t < B[0], ang = (i) => { const a = path[i], b2 = path[i + 1]; return b2 && Math.hypot(b2[1] - a[1], b2[2] - a[2]) > 0.05 ? Math.atan2(b2[1] - a[1], b2[2] - a[2]) : null; };
      const rest = (i) => { for (let j = i; j >= 0; j--) { if (path[j] && path[j][3] != null) return path[j][3]; const g2 = j > 0 ? ang(j - 1) : null; if (g2 != null) return g2; } const f0 = ang(0); return f0 == null ? 0 : f0; };
      const turn = (from, to, p1) => { let d = (to - from) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return from + d * p1; }; const go = ang(k), r0 = rest(k), r1 = rest(k + 1);
      root.rotation.y = go == null ? turn(r0, B[3] == null ? r0 : B[3], E.io2(F.seg(t, B[0] - 0.4, B[0]))) : t < A[0] ? r0 : turn(turn(r0, go, E.io2(F.seg(t, A[0], A[0] + 0.35))), r1, E.io2(F.seg(t, B[0] - 0.25, B[0] + 0.0)));
      const step = w.run ? 1.25 : 0.72, ph = (len + dist * u) / step * Math.PI, ease = moving ? Math.min(1, F.seg(t, A[0], A[0] + 0.3), 1 - F.seg(t, B[0] - 0.3, B[0])) : 0; p._gait = { a: gait(ph, w.run), w: ease }; return p;
    };
    p.place = (x, y, z, ry) => { root.position.set(x, y, z); if (ry != null) root.rotation.y = ry; return p; };
    const v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), v4 = new T.Vector3();
    const point = (tg, v) => (tg.isObject3D ? tg.getWorldPosition(v) : tg.isVector3 ? v.copy(tg) : v.set(...tg));
    p.look = (tg, w = 1) => { if (w <= 0) return p; root.updateWorldMatrix(true, true); point(tg, v1); spine.worldToLocal(v1); v1.sub(neck.position); v1.y -= 0.27; const yaw = Math.max(-1.25, Math.min(1.25, Math.atan2(v1.x, v1.z))), pit = Math.max(-0.75, Math.min(0.7, -Math.atan2(v1.y, Math.hypot(v1.x, v1.z)))); neck.rotation.x = F.lerp(neck.rotation.x, pit, w); neck.rotation.y = F.lerp(neck.rotation.y, yaw, w); return p; };
    p.reach = (side, tg, w = 1) => {
      if (w <= 0) return p; const m = P[side]; root.updateWorldMatrix(true, true); point(tg, v1); spine.worldToLocal(v1); v1.sub(m.arm.position); const A = UP, B = LO, d = Math.min(A + B - 0.004, Math.max(0.09, v1.length())); v1.normalize(); const ca = (A * A + d * d - B * B) / (2 * A * d), al = Math.acos(Math.max(-1, Math.min(1, ca)));
      v2.set(m.s * 0.55, -1, -0.45); v2.addScaledVector(v1, -v2.dot(v1)).normalize(); v3.copy(v1).multiplyScalar(Math.cos(al)).addScaledVector(v2, Math.sin(al)).normalize(); q1.setFromUnitVectors(Y, v3); v4.copy(v1).multiplyScalar(d).addScaledVector(v3, -A).normalize().applyQuaternion(q2.copy(q1).invert()); q2.setFromUnitVectors(Y, v4); m.arm.quaternion.slerp(q1, w); m.el.quaternion.slerp(q2, w); return p;
    };
    p.hand = (side) => { root.updateWorldMatrix(true, true); return P[side].hand.getWorldPosition(new T.Vector3()); };
    /** put a thing in a hand: it follows the hand from then on */
    p.give = (side, thing, pos, rot) => { S.at(thing, pos || [0, -0.05, 0.02], rot); P[side].hand.add(thing); return thing; };
    p.mood = (t, list, talk = false) => {
      let k = 0; for (let i = 0; i < list.length; i++) if (t >= list[i][0]) k = i; const f = (n) => MOOD[n] || MOOD.calm, b2 = f(list[k][1]), a = k ? f(list[k - 1][1]) : b2, p1 = k ? E.io2(F.seg(t, list[k][0], list[k][0] + 0.25)) : 1, m = b2.map((v, i) => F.lerp(a[i], v, p1));
      const c = (t + seed * 0.37) % 3.4, blink = c < 0.14 ? 1 - Math.sin(c / 0.14 * Math.PI) : 1; eyes.forEach((e, i) => { e.scale.y = Math.max(0.07, m[2] * blink); e.scale.x = 0.9 + 0.1 * m[2]; }); brows.forEach((e, i) => { const s = i ? -1 : 1; e.position.y = 0.118 + m[0]; e.rotation.set(0, s * 0.36, H2 - s * m[1]); });
      const say = talk ? Math.max(0, Math.sin(t * 17) * 0.5 + Math.sin(t * 11.3) * 0.4) : 0; setMouth(m[3], Math.max(m[4], say * 0.7), m[5]); return p;
    };
    set(POSE.stand(0)); p.mood(0, [[0, o.mood || "calm"]]); root.traverse((x) => { x.userData.person = p; }); (S.people = S.people || []).push(p); return p;
  };
})();
