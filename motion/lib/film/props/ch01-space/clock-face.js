/* ch01-space prop "clock-face": Mercury's day against its year on one instrument dial. The short fast hand carries
   Mercury around a little sun (one lap = one year); the long slow hand carries a half-lit day/night disc (one lap =
   one sunrise to the next). The gearing is the real one: two laps of the year hand for each lap of the day hand.
   Contract: film_catalog.PROP_API["ch01-space"] — (g, r, t, api), centred on 0,0 inside radius r. */
F.prop("ch01-space", "clock-face", (g, r, t, api) => {
  const { C } = api, TAU = Math.PI * 2, UP = -Math.PI / 2, LAP = 5;           // seconds per Mercury year
  const yr = (t / LAP) % 2, day = yr / 2, ya = UP + (yr % 1) * TAU, da = UP + day * TAU;
  const at = (a, d) => [Math.cos(a) * d * r, Math.sin(a) * d * r];
  g.save(); g.lineCap = "round"; g.lineJoin = "round";
  // brass bezel, lit from the upper left like every world of the channel
  const bz = g.createLinearGradient(-r * 0.7, -r * 0.7, r * 0.7, r * 0.7);
  bz.addColorStop(0, "#FFF0CC"); bz.addColorStop(0.35, C.amber); bz.addColorStop(0.75, "#8A5320"); bz.addColorStop(1, "#4A2C14");
  F.circle(g, 0, 0, r, bz); F.circle(g, 0, 0, r * 0.915, "#050817");
  const fc = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.05, 0, 0, r * 0.9);
  fc.addColorStop(0, "#2B3A84"); fc.addColorStop(0.6, C.ring1); fc.addColorStop(1, C.deep);
  F.circle(g, 0, 0, r * 0.895, fc);
  // twelve hour marks and the minute ticks between them
  for (let k = 0; k < 60; k++) { const big = k % 5 === 0, q = k % 15 === 0, a = UP + k / 60 * TAU; if (!big && r < 80) continue;
    F.stroke(g, [at(a, big ? (q ? 0.73 : 0.77) : 0.825), at(a, 0.85)], big ? C.cream : C.mist, r * (q ? 0.036 : big ? 0.024 : 0.008)); }
  // laps as tracks: cyan = the year, amber = the day; each fills behind its hand
  const track = (d, a, col, w) => { F.circle(g, 0, 0, d * r, null, F.rgba(col, 0.2), r * w); g.beginPath(); g.arc(0, 0, d * r, UP, a); g.strokeStyle = F.rgba(col, 0.85); g.lineWidth = r * w; g.stroke(); };
  track(0.36, ya, C.cyan, 0.03); track(0.66, da, C.amber, 0.03);
  const hand = (a, len, w, col) => {
    g.save(); g.rotate(a); g.beginPath(); g.moveTo(-r * 0.13, -r * w * 0.6); g.lineTo(r * len * 0.55, -r * w); g.lineTo(r * len, 0); g.lineTo(r * len * 0.55, r * w); g.lineTo(-r * 0.13, r * w * 0.6); g.closePath();
    g.save(); g.translate(r * 0.012, r * 0.02); g.fillStyle = "rgba(0,0,8,0.45)"; g.fill(); g.restore();
    g.fillStyle = col; g.fill(); g.strokeStyle = "rgba(5,8,23,0.8)"; g.lineWidth = Math.max(1, r * 0.008); g.stroke(); g.restore(); };
  // the slow day hand: a disc half in daylight, half in night
  hand(da, 0.6, 0.042, C.amber);
  const [dx, dy] = at(da, 0.66), dr = r * 0.105;
  F.circle(g, dx, dy, dr * 1.12, "#050817"); F.circle(g, dx, dy, dr, "#1B2350");
  g.beginPath(); g.arc(dx, dy, dr, Math.PI / 2, Math.PI * 1.5); g.closePath(); g.fillStyle = C.sun; g.fill(); F.circle(g, dx, dy, dr, null, C.cream, r * 0.012);
  // the fast year hand: Mercury itself, trailing light, circling the sun at the hub
  for (let k = 9; k > 0; k--) { const [x, y] = at(ya - k * 0.075, 0.36); F.circle(g, x, y, r * 0.07 * (1 - k / 11), F.rgba(C.cyan, 0.22 * (1 - k / 10))); }
  hand(ya, 0.31, 0.034, C.cyan);
  const [mx, my] = at(ya, 0.36); F.circle(g, mx, my, r * 0.088, "#050817"); api.sphere(g, "rocky", mx, my, r * 0.078, t);
  // the hub is the Sun
  const gl = g.createRadialGradient(0, 0, r * 0.05, 0, 0, r * 0.22); gl.addColorStop(0, F.rgba(C.sun, 0.6)); gl.addColorStop(1, F.rgba(C.sun, 0)); F.circle(g, 0, 0, r * 0.22, gl);
  const su = g.createRadialGradient(-r * 0.03, -r * 0.03, 0, 0, 0, r * 0.1); su.addColorStop(0, "#FFF6D8"); su.addColorStop(0.6, C.sun); su.addColorStop(1, C.flare); F.circle(g, 0, 0, r * 0.1, su);
  // glass: one soft highlight
  g.beginPath(); g.arc(0, 0, r * 0.87, Math.PI * 1.08, Math.PI * 1.42); g.strokeStyle = "rgba(255,255,255,0.20)"; g.lineWidth = r * 0.03; g.stroke();
  g.restore();
});
