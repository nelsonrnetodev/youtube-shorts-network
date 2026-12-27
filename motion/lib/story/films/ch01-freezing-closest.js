/* sound: {"music":"wonder","turn":"leaning","air":[["start","pull back","wind",1.2],["pull back","sweating","space",1],["sweating","look at","summer",1.2],["look at","sun stays low","space",1],["sun stays low","end","wind",1]],
  "fx":[["pull back+1","long",1],["ride along","long",0.7],["july","chime",0.6],["sweating","long",0.8],["what changed","pop",0.6],["world leans","long",0.7],["lands","chime",0.5],["six months#2","long",0.8],["sun stays low","long",0.7],["leaning","bell",0.6]]} */
STORY((S, q) => {
  const { T, E, group, at, box, ball, cyl, seg, lerp, clamp, tw, mix } = S, TAU = Math.PI * 2, R = 9, LAT = 47, TILT = 23.4 * Math.PI / 180;
  // ---------------------------------------------------------------- the world: a Sun, a small Earth, one yard on it
  const orb = S.add(group()), sun = group(S.star(5.5)); orb.add(sun);
  const planet = S.earth(R), axisG = group(planet); axisG.rotation.z = -TILT; const mover = group(axisG); orb.add(mover);
  const pole = S.mat("#FFFFFF", { own: 1, glow: 0.7, glowColor: "#FFFFFF" }); axisG.add(at(cyl(0.16, 0.16, R * 2.75, pole, { cast: false }), [0, 0, 0])); axisG.add(at(S.cone(0.5, 1.1, pole, { cast: false }), [0, R * 1.43, 0]));
  const stars = S.stars(900, 1200); S.scene.add(stars);
  const orbR = (a) => 31 * (1 - 0.15 * Math.cos(a)), where = (a) => new T.Vector3(Math.cos(a) * orbR(a), 0, Math.sin(a) * orbR(a));
  const dots = S.many(120, new T.SphereGeometry(0.17, 8, 6), S.mat("#9FC4FF", { basic: 1, fog: 0 }), (i) => { const p = where(i / 120 * TAU); return [[p.x, 0, p.z]]; }, { cast: false, receive: false }); orb.add(dots);
  // the measuring line: the January distance in white, what July adds in yellow
  const near = cyl(0.16, 0.16, 1, S.mat("#FFFFFF", { basic: 1, fog: 0 }), { cast: false }), far = cyl(0.3, 0.3, 1, S.mat("#FFD166", { basic: 1, fog: 0 }), { cast: false }); orb.add(near, far);
  // ---------------------------------------------------------------- the yard, facing south
  const yard = group(), n = S.onGlobe(1, -90, LAT), south = new T.Vector3(0, -1, 0).addScaledVector(n, n.y).normalize(), east = new T.Vector3().crossVectors(n, south);
  yard.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(east, n, south)); yard.position.copy(n).multiplyScalar(R); planet.add(yard);
  const put = (o, x, z, ry = 0, y = 0) => { const d = new T.Vector3(x, R, z).normalize(); const h = group(o); o.rotation.y = ry; o.position.y = y; h.position.copy(d).multiplyScalar(R).add(new T.Vector3(0, -R, 0)); h.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); yard.add(h); return h; };
  const ground = S.mat("#FFFFFF", { own: 1 }), cap = S.mesh(new T.SphereGeometry(R + 0.03, 72, 30, 0, TAU, 0, 0.66), ground, { cast: false }), cp = cap.geometry.attributes.position; { const v = new T.Vector3(); for (let i = 0; i < cp.count; i++) { v.fromBufferAttribute(cp, i); const th = Math.acos(clamp(v.y / (R + 0.03), -1, 1)), a = Math.atan2(v.z, v.x), k = 1 + 0.2 * S.noise(Math.cos(a) * 3 + 9, Math.sin(a) * 3 + 9, 2), t2 = th * k; v.set(Math.sin(t2) * Math.cos(a), Math.cos(t2), Math.sin(t2) * Math.sin(a)).multiplyScalar(R + 0.03 - (th > 0.63 ? 0.05 : 0)); cp.setXYZ(i, v.x, v.y, v.z); } cap.geometry.computeVertexNormals(); }
  yard.add(at(cap, [0, -R, 0]));
  const house = S.house({ snow: true, wall: "#F2DDB8", roof: "#B8503C", door: "#2F6F73" }); put(house, -0.5, -1.9);
  const pines = [[-3.2, -1.4, 3.1], [2.3, -2.4, 3.6], [3.5, -1.3, 2.6], [-2.7, -3, 3.8]].map(([x, z, h]) => { const p = S.pine(h, "#2F7D54", { snow: true }); put(p, x, z); return p; });
  put(S.fence(5), -2.5, 1.7, 0.25); put(S.fence(4), 2.95, 1.6, -0.4);
  const snowballs = [ball(0.42, "#FFFFFF"), ball(0.31, "#FFFFFF"), ball(0.22, "#FFFFFF")], man = group(at(snowballs[0], [0, 0.36, 0]), at(snowballs[1], [0, 0.93, 0]), at(group(snowballs[2], at(S.cone(0.045, 0.24, "#F28C28"), [0, 0, 0.3], [Math.PI / 2, 0, 0]), at(ball(0.026, "#22252E"), [0.075, 0.07, 0.2]), at(ball(0.026, "#22252E"), [-0.075, 0.07, 0.2]), at(cyl(0.15, 0.15, 0.2, "#2B2F3A"), [0, 0.27, 0]), at(cyl(0.25, 0.25, 0.02, "#2B2F3A"), [0, 0.18, 0])), [0, 1.36, 0]), at(S.tube([[0.27, 1, 0], [0.5, 1.12, 0], [0.66, 1.32, 0]], 0.018, "#6B4B35"), [0, 0, 0]), at(S.tube([[-0.27, 1, 0], [-0.5, 1.08, 0], [-0.64, 1.3, 0]], 0.018, "#6B4B35"), [0, 0, 0]), S.contact(1.4)); put(man, 2.9, 3.7, -0.5);
  const puddle = at(S.disc(0.7, S.mat("#7CC3EC", { opacity: 0.85 })), [0, 0.045, 0], [-Math.PI / 2, 0, 0]); put(group(puddle), 2.9, 3.7);
  const flowers = [[-1.5, 1.5, "#FF6B8B"], [-1.15, 1.95, "#FFFFFF"], [1.75, 1.6, "#FF9F43"], [0.9, 1.7, "#C77DFF"], [-2, 0.6, "#FFD84D"], [2.2, 0.5, "#FF6B8B"], [-0.95, 0.35, "#FFFFFF"], [1.35, 2.2, "#FF6B8B"]].map(([x, z, c]) => { const f = S.flower(c); put(f, x, z); return f; });
  const flakes = S.flakes({ n: 240, size: 0.03, area: [8, 5, 7], speed: 0.55 }); put(flakes, 0, 1);
  // the same person twice: dressed for January, dressed for July
  const coat = S.person({ shirt: "#D8433B", coat: "#D8433B", pants: "#34405C", hat: ["beanie", "#2F6F73"], scarf: "#FFD166", gloves: "#2F6F73", hair: "#5A3825", shoes: "#4A3226", buttons: "#FFFFFF" }), tee = S.person({ shirt: "#FFC93C", pants: "#3F7CAC", shorts: true, short: true, hair: "#5A3825", shoes: "#E8E4DA" });
  put(coat.root, 0, 2.6); put(tee.root, 0, 2.6); const ice = group(at(S.cone(0.05, 0.16, "#D99A52"), [0, 0, 0], [Math.PI, 0, 0]), at(ball(0.068, "#FF9EB5"), [0, 0.11, 0])); tee.give("L", ice, [0, -0.09, 0.06], [-0.9, 0, 0]);
  const drops = S.flakes({ n: 14, size: 0.022, area: [0.75, 0.9, 0.5], speed: 0.5, color: "#7CD0FF", sway: 0, stretch: 1.6, seed: 4 }); drops.position.set(0, 1.0, 0.1); tee.root.add(drops);
  // the sunbeam that falls on the yard
  const beam = S.mesh(new T.CylinderGeometry(1.5, 1.5, 1, 32, 1, true), S.mat("#FFE08A", { basic: 1, opacity: 0.3, side: 1, fog: 0, own: 1 }), { cast: false, receive: false }); beam.material.blending = T.AdditiveBlending; orb.add(beam);
  const spot = at(S.disc(1.55, S.mat("#FFE27A", { basic: 1, opacity: 0.5, own: 1 }), { receive: false }), [0, 0.07, 2.6], [-Math.PI / 2, 0, 0]); yard.add(spot);

  // ---------------------------------------------------------------- when things happen
  const t = { pull: q("pull back"), closer: q("closer"), year: q.end("year"), ride: q("ride along"), july: q("july"), three: q("three million"), away: q.end("away"), sweat: q("sweating"), look: q("look at"), leans: q("leans"), toward: q("leans toward"), lands: q("lands"), six: q("six months", 2), leansAway: q("leans away"), low: q("sun stays"), early: q("leaves early"), graze: q("grazes"), never: q("never about"), leaning: q("leaning"), honest: q("be honest") };
  const angle = (x) => Math.PI * (S.tw(x, t.ride, t.july - t.ride + 0.2, E.io2) + S.tw(x, t.six - 0.7, t.leansAway - t.six + 0.5, E.io2));
  // the winter afternoon: the Earth turns, the Sun slides down to the horizon ("leaves early"), then it is noon again
  const hour = (x) => (0.5 * S.tw(x, t.low - 0.6, 1.2, E.io2) + 0.46 * S.tw(x, t.early - 0.2, t.never - t.early - 0.5, E.lin)) * (1 - S.tw(x, t.never - 0.2, 1.4, E.io2));
  const space = (x) => clamp(S.tw(x, t.pull, 2.4, E.io2) - S.tw(x, t.sweat - 1.1, 1.5, E.io2) + S.tw(x, t.look - 0.2, 1.7, E.io2) - S.tw(x, t.low - 0.35, 1.3, E.io2));
  const yardAt = () => yard.getWorldPosition(new T.Vector3()), mid = (k) => () => sun.getWorldPosition(new T.Vector3()).lerp(mover.getWorldPosition(new T.Vector3()), k), planetAt = () => mover.getWorldPosition(new T.Vector3());
  const face = (y = 1.05, z = 1.2, x = 0) => () => yard.localToWorld(new T.Vector3(x, y - 0.1, z));
  const qa = new T.Quaternion(), up = new T.Vector3(0, 1, 0), dir = new T.Vector3(), wq = new T.Quaternion(), vv = new T.Vector3();
  const line = (m, a, b) => { m.position.copy(a).lerp(b, 0.5); const L = a.distanceTo(b); m.visible = L > 0.05; m.scale.y = L; m.quaternion.setFromUnitVectors(up, dir.copy(b).sub(a).normalize()); };
  const cam = [
    { t: 0, at: face(1.28, 2.6, 0.12), az: 0.42, el: 0.08, d: 4.9, f: 36 },
    { t: t.pull, at: face(1.25, 2.6, 0.12), az: 0.25, el: 0.12, d: 5.6 },
    { t: t.closer + 0.2, at: mid(0.74), az: 0.95, el: 0.62, d: 92, e: E.io2 },
    { t: t.ride, at: mid(0.8), az: 0.66, el: 0.5, d: 80 },
    { t: (t.ride + t.july) / 2, at: mid(0.66), az: -0.1, el: 0.72, d: 120, e: E.lin },
    { t: t.july + 0.3, at: mid(0.66), az: -0.75, el: 0.58, d: 112 },
    { t: t.away - 0.1, at: mid(0.68), az: -0.92, el: 0.5, d: 100 },
    { t: t.sweat + 0.55, at: face(1.2, 2.6, 0), az: -0.42, el: 0.1, d: 5.2, e: E.io3 },
    { t: t.look - 0.1, at: face(1.18, 2.6, 0.05), az: -0.1, el: 0.1, d: 4.4 },
    { t: t.leans + 0.9, at: mid(0.58), az: -0.42, el: 0.16, d: 122, e: E.io2 },
    { t: t.lands - 0.2, at: mid(0.62), az: -0.38, el: 0.17, d: 108 }, { t: t.lands + 1.5, at: () => planetAt().lerp(yardAt(), 0.95), az: -0.3, el: 0.16, d: 42, e: E.io2 },
    { t: t.six - 0.35, at: () => planetAt().lerp(yardAt(), 0.95), az: -0.24, el: 0.16, d: 38 },
    { t: t.leansAway - 0.1, at: mid(0.66), az: 0.36, el: 0.2, d: 96, e: E.io2 }, { t: t.low - 0.3, at: mid(0.68), az: 0.42, el: 0.19, d: 90 },
    { t: t.low + 0.75, at: face(1.12, 2.9, -0.4), az: 2.6, el: 0.2, d: 4.7, f: 50, e: E.io3 }, { t: t.graze + 0.3, at: face(1.12, 2.9, -0.4), az: 2.24, el: 0.19, d: 4.6, f: 50, e: E.lin },
    { t: t.never - 0.1, at: face(1.12, 2.9, -0.4), az: 2.2, el: 0.19, d: 4.5, f: 50 },
    { t: t.leaning, at: face(1.1, 2.6, 0.0), az: 0.9, el: 0.1, d: 4.7, f: 36, e: E.io2 },
    { t: q.total, at: face(0.86, 2.6, 0.12), az: 0.42, el: 0.08, d: 4.9, e: E.io2 }];
  const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return {
    title: "You're freezing.\nSo why is the\nSun this close?", titleUntil: t.pull - 0.1, camera: cam,
    look: {},
    update(x) {
      const a = angle(x), w = space(x), summer = clamp((1 - Math.cos(a)) / 2 * 1.5 - 0.25), day = w * 0.02;
      const turns = (S.tw(x, t.ride, t.july - t.ride + 0.2, E.io2) * 3 + S.tw(x, t.six - 0.7, t.leansAway - t.six + 0.5, E.io2) * 3) * TAU + hour(x);
      mover.position.copy(where(a)); planet.rotation.y = Math.PI / 2 - a - Math.PI + turns + 0.12 * (1 - w); planet.clouds.visible = w > 0.2; planet.air.visible = w > 0.2;
      // on the ground the yard is level; out in space the Sun's plane is
      S.root.quaternion.identity(); S.root.updateMatrixWorld(true); yard.getWorldQuaternion(qa).invert(); S.root.quaternion.copy(qa).slerp(wq.identity(), E.io2(w)); S.root.updateMatrixWorld(true);
      const sp = sun.getWorldPosition(new T.Vector3()), yp = yardAt(), k = clamp((w - 0.3) / 0.5); dir.copy(sp).sub(k > 0.5 ? planetAt() : yp).normalize();
      S.light({ at: w > 0.5 ? planetAt().toArray() : yp.toArray(), dir: dir.toArray(), area: w > 0.5 ? 14 : 6.5, far: 60, color: mix(mix("#FFD9A8", "#FFF4DA", summer), "#FFF1D6", k), power: lerp(lerp(2.5, 3.1, summer), 3.4, k), sky: mix(mix("#CFE3FF", "#DDF0FF", summer), "#9DB2EE", k), ground: mix(mix("#B9C6DD", "#8DAA62", summer), "#5A6AA8", k), fill: lerp(lerp(1.75, 1.6, summer), 1.55, k) });
const dusk = x > t.low - 0.4 ? 0.9 * S.on(x, t.low - 0.2, t.never + 1, 0.9, 1) : 0, night = E.io2(clamp(w * 1.5));
      S.sky(mix(mix("#86B4E6", "#3FA3F0", summer), "#070A1F", night), mix(mix(mix("#F6E3D3", "#D8F1FF", summer), "#FFB26B", dusk), "#141B45", night), 0.7); stars.material.opacity = E.io2(clamp((w - 0.35) * 2)); stars.visible = w > 0.35; stars.rotation.y = x * 0.004;
      sun.children[0].tick(x); dots.visible = w > 0.3; sun.scale.setScalar(lerp(x > t.look ? 0.34 : 0.9, 1, k));
      // seasons
      ground.color.set(mix("#F8FBFF", "#7CC454", summer)); const sn = clamp(1 - summer * 1.25); house.snow.concat(...pines.map((p) => p.snow)).forEach((m) => { m.visible = sn > 0.03; m.scale.setScalar(0.3 + 0.7 * sn); if (m.geometry.type !== "ConeGeometry") m.scale.set(1, Math.max(0.05, sn), 1); });
      man.scale.set(1 + (1 - sn) * 0.5, Math.max(0.03, sn), 1 + (1 - sn) * 0.5); man.visible = sn > 0.06; puddle.scale.setScalar(clamp((1 - sn) * 1.3) * clamp(1 - (summer - 0.8) * 1.5) + 0.001); flowers.forEach((f, i) => f.scale.setScalar(Math.max(0.001, E.back(clamp((summer - 0.45 - i * 0.03) * 3.2)) * 1.15))); flakes.tick(x, sn > 0.6 && w < 0.4 ? 0.75 : 0, 0.25);
      // the lines and the light
      const showLine = S.on(x, t.closer - 0.1, t.ride + 0.2, 0.6, 0.4) + S.on(x, t.july - 0.2, t.sweat - 0.6, 0.5, 0.3), c0 = mover.position, u = vv.copy(c0).normalize(), L0 = orbR(0) - R - 5.5, grow = S.tw(x, t.three - 0.2, 1.1, E.out3), a0 = u.clone().multiplyScalar(5.5), b0 = u.clone().multiplyScalar(5.5 + L0 * clamp(showLine * 1.05)), b1 = u.clone().multiplyScalar(c0.length() - R); near.visible = far.visible = showLine > 0.02; if (near.visible) { line(near, a0, b0); if (x > t.three - 0.2 && c0.length() - R - 5.5 > L0 + 0.5) line(far, b0, b0.clone().lerp(b1, grow)); else far.visible = false; }
      const bk = S.on(x, t.toward + 0.1, t.six - 0.2, 0.6, 0.3) + S.on(x, t.leansAway - 0.35, t.low - 0.1, 0.35, 0.4); beam.visible = bk > 0.02; spot.visible = false; if (beam.visible) { const y0 = orb.worldToLocal(yardAt()), s0 = y0.clone().multiplyScalar(5.6 / y0.length()), g2 = S.tw(x, x < t.six - 0.3 ? t.toward + 0.1 : t.leansAway - 0.35, 0.6, E.io2); line(beam, s0, s0.clone().lerp(y0, g2)); beam.material.opacity = 0.34 * bk; }
      pole.opacity = 1; axisG.children[1].visible = axisG.children[2].visible = w > 0.55; const pg = S.on(x, t.leans - 0.3, t.low - 0.6, 0.4, 0.4); pole.color.set(mix("#DCE6FF", "#FF6B5E", pg)); pole.emissive.set(mix("#8FA6E8", "#FF6B5E", pg));
      house.lights.forEach((m) => (m.emissiveIntensity = 0.75 * (1 - summer)));
      // the cast
      const isTee = summer > 0.5; tee.root.visible = isTee; coat.root.visible = !isTee; const sunPt = sp.clone();
      coat.act(x, [[0, "shiver"], [t.pull + 0.4, "stand"], [t.low - 1, "shiver"], [t.graze + 0.1, "stand"], [t.never, "shrug"], [t.leaning - 0.3, "stand"], [t.honest, "point"], [q.s(8), "wave"]]).mood(x, [[0, "cold"], [t.pull, "shock"], [t.low - 1, "cold"], [t.never, "doubt"], [t.leaning, "happy"], [q.s(8), "joy"]]);
      coat.root.rotation.y = x < t.low - 1 ? 0.12 : lerp(0, -0.2, S.tw(x, t.never - 0.6, 1)) + 0.4 * S.tw(x, t.honest, 2); if (x > t.low - 0.8 && x < t.never) coat.look(sunPt, S.on(x, t.low - 0.6, t.never - 0.1, 0.6, 0.6)); const cw = S.on(x, q.s(8), q.total + 1, 0.4, 0.1) || S.on(x, t.never - 0.2, q.total + 1, 0.6); if (x > t.never - 0.3) coat.look(S.cam.position, cw * 0.85); else if (x < t.pull + 0.4) coat.look(S.cam.position, 0.5);
      tee.act(x, [[0, "fan"], [t.sweat + 1.0, "wipe"], [q("so what"), "shrug"], [t.look, "stand"]]).mood(x, [[0, "hot"], [q("so what"), "doubt"], [t.look, "worry"]]); tee.root.rotation.y = -0.1; tee.look(S.cam.position, 0.6); drops.tick(x, 0.8);
      if (coat.root.visible && x > t.pull && x < t.pull + 2) coat.look(S.cam.position, 0.9);
    },
    labels: [
      { text: "closest: early January", to: () => mover.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, R, 0)), from: t.closer, until: t.ride + 0.2, dy: -230, dx: -30 },
      { text: "+3 million miles", to: () => far.getWorldPosition(new T.Vector3()), from: t.three, until: t.sweat - 0.7, dy: -260, dx: 0, bg: "#FFD166" },
      { text: "leans toward", to: () => axisG.localToWorld(new T.Vector3(0, R * 1.45, 0)), from: t.toward, until: t.lands + 0.4, dy: -140, dx: 0, bg: "#FF6B5E", color: "#FFFFFF" },
      { text: "leans away", to: () => axisG.localToWorld(new T.Vector3(0, R * 1.45, 0)), from: t.leansAway - 0.3, until: t.low, dy: -140, dx: 0, bg: "#FF6B5E", color: "#FFFFFF" },
      { text: "low sun,\nlong shadows", to: () => sun.getWorldPosition(new T.Vector3()), from: t.low + 0.9, until: t.graze + 0.6, dy: 250, dx: 40, bg: "#FFD166" }],
    over(g, x) {   // the month, riding on the planet
      const k = Math.max(S.on(x, t.ride + 0.25, t.three - 0.35, 0.3, 0.3), S.on(x, t.six - 0.4, t.leansAway - 0.25, 0.3, 0.3)); if (k <= 0) return; const a = angle(x) % TAU, m = MON[Math.floor((a / TAU * 12 + 0.5)) % 12], [px, py] = S.screen(planetAt().add(new T.Vector3(0, R + 6, 0)));
      const o = { family: S.font.d, size: 84, weight: S.font.dw, color: "#FFFFFF", align: "center", shadow: "rgba(0,0,0,0.6)", blur: 20, alpha: k }; S.F.text(g, m, clamp(px, 260, 760), clamp(py - 70, 330, 1250), o); },
  };
});
