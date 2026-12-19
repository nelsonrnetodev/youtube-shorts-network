/* ch01-space prop "titan": a lens-round view of Titan's surface. Thick orange haze over a frosty plain of
   rounded ice pebbles, a dark methane lake under far hills; the haze drifts and lightning flickers in it.
   Contract: film_catalog.PROP_API["ch01-space"] — (g, r, t, api), centred on 0,0 inside radius r. */
F.prop("ch01-space", "titan", (g, r, t, api) => {
  const { C } = api, TAU = Math.PI * 2;
  // far away (a small slot) it reads as the hazy orange world itself
  if (r < 40) {
    const sg = g.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r);
    sg.addColorStop(0, "#F2B766"); sg.addColorStop(0.7, "#C9792E"); sg.addColorStop(1, "#5E3212");
    F.circle(g, 0, 0, r, sg); F.circle(g, 0, 0, r * 1.06, null, F.rgba("#FFC27A", 0.5), Math.max(1, r * 0.08)); return;
  }
  // lightning: rare, brief flashes; which flash and where comes from the flash index (stable per frame)
  const ft = t * 0.55, fi = Math.floor(ft), fp = ft - fi, fh = F.hash("bolt" + fi) / 4294967296;
  const flash = fh > 0.6 ? Math.max(0, 1 - fp * 7) * (0.6 + 0.4 * Math.abs(Math.sin(fp * 90))) : 0;
  g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip();
  // sky: deep umber up high, glowing tangerine haze at the horizon
  const HZ = -0.04 * r;
  const sk = g.createLinearGradient(0, -r, 0, HZ);
  sk.addColorStop(0, "#3B200C"); sk.addColorStop(0.55, "#9A5520"); sk.addColorStop(1, "#E7A55A");
  g.fillStyle = sk; g.fillRect(-r, -r, 2 * r, r + HZ + 2);
  if (flash > 0) {   // the haze lights up from inside, then the bolt itself
    const bx = (fh * 2 - 1.4) * r * 0.6, lg = g.createRadialGradient(bx, -r * 0.45, 0, bx, -r * 0.45, r * 1.1);
    lg.addColorStop(0, F.rgba("#FFF0D2", 0.55 * flash)); lg.addColorStop(1, F.rgba("#FFF0D2", 0));
    g.fillStyle = lg; g.fillRect(-r, -r, 2 * r, 2 * r);
    const R = F.rng(fi * 7919 + 3), bolt = [[bx, -r]]; let x = bx;
    for (let k = 1; k <= 9; k++) { x += (R() - 0.5) * r * 0.12; bolt.push([x, -r + (k / 9) * (r * 0.78 + HZ)]); }
    F.stroke(g, bolt, F.rgba("#FFF6E4", 0.9 * flash), Math.max(1.5, r * 0.008));
    F.stroke(g, bolt, F.rgba("#FFD9A0", 0.35 * flash), Math.max(4, r * 0.03));
  }
  // drifting haze bands in the sky
  for (let L = 0; L < 4; L++) {
    g.fillStyle = F.rgba(L % 2 ? "#F4C27E" : "#B86A2A", 0.16 + 0.05 * L); g.beginPath(); g.moveTo(-r, -r);
    for (let k = 0; k <= 40; k++) { const u = k / 40, x = -r + u * 2 * r;
      g.lineTo(x, -r * (0.85 - L * 0.2) + F.fbm(u * 2.2 + t * 0.03 * (L + 1), L * 1.7, 41, 3) * r * 0.14); }
    g.lineTo(r, -r); g.closePath(); g.fill();
  }
  // far hills, two ranges washed out by the haze (aerial perspective)
  [["#B7743A", 0.16, 0], ["#8C5428", 0.1, 1]].forEach(([col, hgt, L]) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(-r, HZ + r * 0.12);
    for (let k = 0; k <= 48; k++) { const u = k / 48; g.lineTo(-r + u * 2 * r, HZ + r * 0.02 * L - Math.max(0, F.fbm(u * (3 + L * 2) + L * 9, 1, 52, 4) + 0.25) * r * hgt); }
    g.lineTo(r, HZ + r * 0.12); g.closePath(); g.fill();
  });
  // methane lake: dark, glassy, catching the haze glow
  const ly0 = HZ + r * 0.03, ly1 = HZ + r * 0.16;
  const lk = g.createLinearGradient(0, ly0, 0, ly1); lk.addColorStop(0, "#5A3A22"); lk.addColorStop(1, "#24160E");
  g.fillStyle = lk; g.fillRect(-r, ly0, 2 * r, ly1 - ly0);
  for (let k = 0; k < 5; k++) { const y = ly0 + (k + 0.5) * (ly1 - ly0) / 5, w = r * (0.25 + 0.12 * k), x = Math.sin(t * 0.2 + k) * r * 0.1;
    g.fillStyle = F.rgba("#E7A55A", 0.22 + 0.4 * flash); g.fillRect(x - w / 2, y, w, Math.max(1, r * 0.004)); }
  // near plain: frosty brown ground rising to the viewer
  const gy = ly1 - r * 0.01, gr = g.createLinearGradient(0, gy, 0, r);
  gr.addColorStop(0, "#7E5A3C"); gr.addColorStop(0.5, "#6A4A33"); gr.addColorStop(1, "#3C2A1E");
  g.fillStyle = gr; g.beginPath(); g.moveTo(-r, r);
  for (let k = 0; k <= 30; k++) { const u = k / 30; g.lineTo(-r + u * 2 * r, gy + F.fbm(u * 4, 3, 61, 3) * r * 0.025); }
  g.lineTo(r, r); g.closePath(); g.fill();
  // rounded ice pebbles (water ice, hard as rock at -179 C), bigger as they come closer; frost on their tops
  const R = F.rng(4421);
  for (let k = 0; k < 70; k++) {
    const d = Math.pow(R(), 1.6), y = gy + r * 0.03 + d * r * 0.95, x = (R() * 2 - 1) * r, s = r * (0.012 + d * 0.07) * (0.6 + R() * 0.8);
    if (x * x + y * y > r * r * 1.05) continue;
    g.beginPath(); g.ellipse(x, y + s * 0.25, s * 1.1, s * 0.35, 0, 0, TAU); g.fillStyle = "rgba(20,10,4,0.35)"; g.fill();
    g.beginPath(); g.ellipse(x, y, s, s * 0.62, 0, 0, TAU); g.fillStyle = F.mix("#8E7A68", "#CFC6BC", R() * 0.6); g.fill();
    g.beginPath(); g.ellipse(x - s * 0.2, y - s * 0.22, s * 0.6, s * 0.28, -0.2, 0, TAU); g.fillStyle = F.rgba("#E8EEF8", 0.55 + 0.3 * flash); g.fill();
  }
  // low ground haze sliding across the plain
  for (let L = 0; L < 3; L++) {
    const y = HZ + r * (0.1 + L * 0.22), hz = g.createLinearGradient(0, y - r * 0.12, 0, y + r * 0.12);
    hz.addColorStop(0, F.rgba("#E9A862", 0)); hz.addColorStop(0.5, F.rgba("#E9A862", 0.22 - L * 0.05)); hz.addColorStop(1, F.rgba("#E9A862", 0));
    g.fillStyle = hz; g.save(); g.translate(((t * 6 * (L + 1)) % (r * 0.5)) - r * 0.25, 0); g.fillRect(-r * 1.5, y - r * 0.12, r * 3, r * 0.24); g.restore();
  }
  // orange cast over everything, then the planetarium lens: limb darkening
  g.fillStyle = F.rgba("#FF9A3C", 0.08); g.fillRect(-r, -r, 2 * r, 2 * r);
  const ld = g.createRadialGradient(0, 0, r * 0.55, 0, 0, r);
  ld.addColorStop(0, "rgba(0,0,0,0)"); ld.addColorStop(1, "rgba(10,4,0,0.55)");
  g.fillStyle = ld; g.fillRect(-r, -r, 2 * r, 2 * r);
  g.restore();
  // thick atmosphere glow around the round view, and the cyan instrument ring
  g.save(); g.globalCompositeOperation = "lighter";
  const ag = g.createRadialGradient(0, 0, r * 0.97, 0, 0, r * 1.14); ag.addColorStop(0, F.rgba("#FFB45E", 0.4)); ag.addColorStop(1, F.rgba("#FFB45E", 0));
  g.fillStyle = ag; g.beginPath(); g.arc(0, 0, r * 1.14, 0, TAU); g.arc(0, 0, r, 0, TAU, true); g.fill(); g.restore();   // a ring only
  F.circle(g, 0, 0, r, null, F.rgba(C.cyan, 0.45), Math.max(1, r * 0.006));
});
