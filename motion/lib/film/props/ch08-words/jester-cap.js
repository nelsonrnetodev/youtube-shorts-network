/* ch08-words prop "jester-cap": a fool's cap with bells in one pencil line ("nice" once meant foolish).
   Contract: film_catalog.PROP_API["ch08-words"]. */
F.prop("ch08-words", "jester-cap", (api) => {
  const pts = [[-280, 160], [280, 160], [260, 80], [-260, 80], [-280, 160]];
  const tip = (x0, x1, tx, ty) => { pts.push([x0, 80]); for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push([x0 + (tx - x0) * u, 80 + (ty - 80) * u + Math.sin(u * Math.PI) * -60]); }
    for (let k = 0; k <= 14; k++) { const a = (k / 14) * Math.PI * 2; pts.push([tx + Math.cos(a) * 26, ty + 26 + Math.sin(a) * 26]); }
    for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push([tx + (x1 - tx) * u, ty + (80 - ty) * u]); } };
  tip(-260, -60, -420, -60); tip(-80, 80, 0, -300); tip(60, 260, 420, -60);
  return pts;
});
