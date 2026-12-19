/* ch01-space prop "methane-rain": a storm on Titan seen through the lens. Big, slow, pale-blue methane drops
   fall through the darkened orange haze and splash in rings on the icy ground.
   Contract: film_catalog.PROP_API["ch01-space"] — (g, r, t, api), centred on 0,0 inside radius r. */
F.prop("ch01-space", "methane-rain", (g, r, t, api) => {
  const { C } = api, TAU = Math.PI * 2;
  api.sphere(g, "titan", 0, 0, r, t);                       // the same surface, now under a storm
  if (r < 40) return;
  g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip();
  // storm deck: the sky darkens and lowers, a soft grey-blue curtain of rain hangs in it
  const sd = g.createLinearGradient(0, -r, 0, r * 0.2);
  sd.addColorStop(0, "rgba(18,12,22,0.72)"); sd.addColorStop(0.6, "rgba(40,30,40,0.38)"); sd.addColorStop(1, "rgba(40,30,40,0)");
  g.fillStyle = sd; g.fillRect(-r, -r, 2 * r, r * 1.2);
  for (let k = 0; k < 5; k++) {   // rain shafts drifting under the clouds
    const x = ((k * 0.43 + t * 0.012) % 1) * 2.4 * r - 1.2 * r, w = r * (0.18 + 0.08 * (k % 3));
    const cg = g.createLinearGradient(x - w, 0, x + w, 0);
    cg.addColorStop(0, "rgba(150,180,220,0)"); cg.addColorStop(0.5, "rgba(150,180,220,0.10)"); cg.addColorStop(1, "rgba(150,180,220,0)");
    g.fillStyle = cg; g.fillRect(x - w, -r, 2 * w, r * 1.05);
  }
  // drops: each has its own landing spot on the plain; nearer ones are bigger and fall further
  const ground0 = r * 0.14, N = 64, lw = Math.max(1, r * 0.004);
  for (let i = 0; i < N; i++) {
    const R = F.rng(9001 + i * 13), d = Math.pow(R(), 0.8), lx = (R() * 2 - 1) * r * 0.95, ly = ground0 + d * r * 0.8;
    if (lx * lx + ly * ly > r * r * 0.95) continue;
    const s = r * (0.006 + d * 0.022), T = 2.6 + R() * 1.6, ph = ((t / T + R()) % 1 + 1) % 1;
    const fall = 0.82, top = -r - s * 4, wind = r * 0.06;
    if (ph < fall) {   // falling slowly (low gravity, thick air): a little teardrop with a faint trail
      const u = ph / fall, y = F.lerp(top, ly, u), x = lx + (1 - u) * wind;
      F.stroke(g, [[x + wind * 0.08, y - s * 9], [x, y - s * 1.2]], "rgba(170,205,255,0.14)", s * 0.9);
      g.beginPath(); g.moveTo(x, y - s * 2.2);
      g.bezierCurveTo(x + s * 0.9, y - s * 0.6, x + s, y + s, x, y + s);
      g.bezierCurveTo(x - s, y + s, x - s * 0.9, y - s * 0.6, x, y - s * 2.2);
      g.fillStyle = "rgba(160,200,255,0.42)"; g.fill(); g.strokeStyle = "rgba(205,228,255,0.55)"; g.lineWidth = lw; g.stroke();
      F.circle(g, x - s * 0.35, y - s * 0.1, s * 0.3, "rgba(255,255,255,0.7)");
    } else {           // the splash: a ring spreading on the frozen ground and a little crown of droplets
      const u = (ph - fall) / (1 - fall), a = 1 - u, rr = s * (1.5 + u * 5);
      g.beginPath(); g.ellipse(lx, ly, rr, rr * 0.3, 0, 0, TAU); g.strokeStyle = F.rgba("#BFDBFF", 0.6 * a); g.lineWidth = Math.max(lw, s * 0.35); g.stroke();
      g.beginPath(); g.ellipse(lx, ly, rr * 0.55, rr * 0.16, 0, 0, TAU); g.strokeStyle = F.rgba("#E6F1FF", 0.4 * a); g.stroke();
      for (let k = 0; k < 5; k++) {
        const an = Math.PI * (0.15 + 0.7 * (k / 4)), h = Math.sin(u * Math.PI) * s * 3.2;
        F.circle(g, lx - Math.cos(an) * rr * 0.9, ly - Math.sin(an) * h, s * 0.28 * a + 0.3, F.rgba("#CFE4FF", 0.75 * a));
      }
    }
  }
  // wet sheen pooling between the pebbles
  for (let k = 0; k < 6; k++) {
    const R = F.rng(777 + k), x = (R() * 2 - 1) * r * 0.7, y = ground0 + r * (0.15 + R() * 0.55), w = r * (0.08 + R() * 0.1);
    g.beginPath(); g.ellipse(x, y, w, w * 0.18, 0, 0, TAU); g.fillStyle = F.rgba("#9FBEE6", 0.12 + 0.04 * Math.sin(t * 1.5 + k)); g.fill();
  }
  g.restore();
  F.circle(g, 0, 0, r, null, F.rgba(C.cyan, 0.45), Math.max(1, r * 0.006));
});
