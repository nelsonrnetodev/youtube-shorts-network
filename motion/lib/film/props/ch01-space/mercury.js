/* ch01-space prop "mercury": the kit's own rocky world seen close up, with Mercury's cratered face turning slowly.
   Bowl craters and a few young craters with bright rays ride the rotating sphere and fade out past the terminator.
   Contract: film_catalog.PROP_API["ch01-space"] — (g, r, t, api), centred on 0,0 inside radius r. */
F.prop("ch01-space", "mercury", (g, r, t, api) => {
  const TAU = Math.PI * 2, rot = t * 0.09, light = -2.4, lx = Math.cos(light), ly = Math.sin(light);
  api.sphere(g, "rocky", 0, 0, r, t, { rot, light });
  if (r < 14) return;
  g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip();
  // a warm grey-brown cast: Mercury, not the Moon
  g.save(); g.globalCompositeOperation = "multiply"; F.circle(g, 0, 0, r, "rgba(214,190,166,0.55)"); g.restore();
  const R = F.rng(1974), n = r < 60 ? 16 : 54;
  for (let k = 0; k < n; k++) {
    const lon = R() * TAU, lat = (R() - 0.5) * 2.3, young = k % 11 === 0, s = young ? 0.06 + R() * 0.03 : 0.022 + Math.pow(R(), 2.6) * 0.13, sd = R() * 99;
    const a = lon - rot, z = Math.cos(a) * Math.cos(lat); if (z < 0.06) continue;
    const x = Math.sin(a) * Math.cos(lat), y = Math.sin(lat);
    const day = 1 - F.seg((1 - (x * lx + y * ly)) / 2, 0.52, 0.76), al = day * F.seg(z, 0.06, 0.3); if (al < 0.02) continue;
    // stand on the surface: squashed towards the limb, along the direction from the centre
    g.save(); g.translate(x * r, y * r); const dir = Math.atan2(y, x); g.rotate(dir); g.scale(z, 1); g.rotate(-dir); g.globalAlpha = al;
    const c = s * r;
    if (young) {   // bright rays thrown out by the impact
      for (let j = 0; j < 13; j++) { const q = j / 13 * TAU + F.noise(j, sd) * 0.5, L = c * (2.4 + 2.6 * Math.abs(F.noise(j * 2.3, sd + 5))), w = 0.09;
        g.beginPath(); g.moveTo(Math.cos(q - w) * c, Math.sin(q - w) * c); g.lineTo(Math.cos(q) * L, Math.sin(q) * L); g.lineTo(Math.cos(q + w) * c, Math.sin(q + w) * c); g.closePath();
        g.fillStyle = "rgba(255,246,228,0.42)"; g.fill(); }
      F.circle(g, 0, 0, c * 1.35, "rgba(255,246,228,0.28)");
    }
    // the bowl: raised bright rim, floor in shadow on the sunward side, lit on the far side
    F.circle(g, 0, 0, c * 1.1, young ? "#EFE6D6" : "rgba(206,196,184,0.8)");
    const bowl = g.createLinearGradient(lx * c, ly * c, -lx * c, -ly * c);
    bowl.addColorStop(0, "#2E2A30"); bowl.addColorStop(0.45, "#6A6260"); bowl.addColorStop(1, "#C6BAAA");
    F.circle(g, 0, 0, c * 0.95, bowl);
    if (c > r * 0.075 && !young) { F.circle(g, 0, 0, c * 0.14, "#D8CCBA"); F.circle(g, -lx * c * 0.1, -ly * c * 0.1, c * 0.12, "rgba(40,34,38,0.45)"); }   // central peak
    g.restore();
  }
  g.restore();
});
