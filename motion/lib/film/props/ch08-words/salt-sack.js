/* ch08-words prop "salt-sack": a tied sack of salt spilling grains, one pencil line (salarium, salary).
   Contract: film_catalog.PROP_API["ch08-words"]. */
F.prop("ch08-words", "salt-sack", (api) => {
  const pts = [[-80, -240], [-40, -200], [40, -200], [80, -240], [40, -200], [60, -170]];
  for (let k = 0; k <= 30; k++) { const a = -Math.PI / 2 + 0.5 + (k / 30) * (Math.PI * 2 - 1); pts.push([Math.cos(a) * 230, 40 + Math.sin(a) * 210]); }
  pts.push([-60, -170], [-40, -200]);
  pts.push([-40, -200], [60, -170], [200, 230]);
  for (let k = 0; k < 9; k++) pts.push([240 + k * 26, 230 + (k % 2) * 16], [252 + k * 26, 246]);
  return pts;
});
