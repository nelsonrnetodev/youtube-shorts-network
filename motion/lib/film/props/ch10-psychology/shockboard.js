/* ch10-psychology prop "shockboard": a flat cartoon shock-generator console (the obedience study's prop):
   a grey panel with a row of 30 small lever switches over colour bands from mint (low) to ink (high), a lamp
   over every switch already thrown, and a rose pointer that steps along the row one switch at a time.
   No digits or text. Contract: film_catalog.PROP_API["ch10-psychology"]. */
F.prop("ch10-psychology", "shockboard", (g, t, api) => {
  const { C } = api, N = 30, X0 = -37.5, PITCH = 75 / (N - 1);
  const BANDS = [C.mint, C.sky, C.butter, "#FFC58A", "#FF9F7A", C.rose, "#8E2A55", "#4A3550"];
  const RATE = 1.6, step = t * RATE, cur = Math.floor(step) % (N + 4), f = step - Math.floor(step), go = Math.min(1, f / 0.25);
  const on = Math.min(cur, N - 1), prev = Math.max(0, Math.min(cur - 1, N - 1)), sx = (k) => X0 + k * PITCH;
  const px = F.lerp(sx(prev), sx(on), cur >= N ? 1 : 1 - (1 - go) ** 3);
  g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = C.ink;
  // feet and the console body
  g.fillStyle = "#9E98AB"; g.lineWidth = 4;
  for (const x of [-34, 26]) { F.rrect(g, x, -6, 8, 6, 2); g.fill(); g.stroke(); }
  g.fillStyle = "#D3CFDA"; g.lineWidth = 5; F.rrect(g, -45, -54, 90, 50, 9); g.fill(); g.stroke();
  // darker header strip with a power light
  g.save(); F.rrect(g, -45, -54, 90, 50, 9); g.clip(); g.fillStyle = "#B4AEC0"; g.fillRect(-45, -54, 90, 10); g.restore();
  g.lineWidth = 2; g.beginPath(); g.moveTo(-45, -44); g.lineTo(45, -44); g.stroke();
  F.circle(g, -38, -49, 2.4, F.mix(C.rose, "#FFFFFF", 0.25 + 0.25 * Math.sin(t * 4)), C.ink, 1.2);
  // colour bands under the switches, low to high
  const bw = 79 / BANDS.length;
  for (let b = 0; b < BANDS.length; b++) { g.fillStyle = BANDS[b]; g.fillRect(-39.5 + b * bw, -20, bw, 5); }
  g.lineWidth = 1.4; g.strokeRect(-39.5, -20, 79, 5);
  // the switches: thrown ones flip down and light their lamp
  for (let k = 0; k < N; k++) {
    const x = sx(k), thrown = k < cur, band = BANDS[Math.min(BANDS.length - 1, Math.floor(k / N * BANDS.length))];
    F.circle(g, x, -34, 1.1, thrown ? F.mix(band, "#FFFFFF", 0.2) : "#8F899C");
    g.fillStyle = C.ink; g.fillRect(x - 0.7, -27.5, 1.4, 3);   // the switch base, with gaps between neighbours
    g.strokeStyle = C.ink; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x, -26); g.lineTo(x, thrown ? -22 : -30.5); g.stroke();
    F.circle(g, x, thrown ? -22 : -30.5, 0.95, thrown ? band : "#FFFFFF", C.ink, 0.5);   // lever knob: white up, band colour once thrown
  }
  // the pointer stepping along the row, with a glow on the switch it has reached
  F.circle(g, px, -34, 3.4, F.rgba(C.rose, 0.35));
  g.fillStyle = C.rose; g.lineWidth = 2.2; g.beginPath(); g.moveTo(px - 3.6, -43); g.lineTo(px + 3.6, -43); g.lineTo(px, -37); g.closePath(); g.fill(); g.stroke();
  // two big knobs and a little needle meter on the lower panel
  for (const x of [-34, -24]) { F.circle(g, x, -10, 3.6, "#FFFFFF", C.ink, 2); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, -10); g.lineTo(x + 2, -12.6); g.stroke(); }
  g.fillStyle = "#FFFFFF"; g.lineWidth = 2; F.rrect(g, 18, -14, 20, 8, 2); g.fill(); g.stroke();
  const nd = -2.6 + 2.2 * (on / (N - 1)) + Math.sin(t * 9) * 0.05;
  g.lineWidth = 1.4; g.strokeStyle = C.rose; g.beginPath(); g.moveTo(28, -6.5); g.lineTo(28 + Math.cos(nd) * 7, -6.5 + Math.sin(nd) * 7); g.stroke();
});
