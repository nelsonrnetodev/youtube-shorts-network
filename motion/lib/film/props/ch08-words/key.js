/* ch08-words prop "key": an old door key in one pencil line. Contract: film_catalog.PROP_API["ch08-words"]. */
F.prop("ch08-words", "key", (api) => {
  const pts = [];
  for (let k = 0; k <= 40; k++) { const a = (k / 40) * Math.PI * 2; pts.push([-280 + Math.cos(a) * 130, Math.sin(a) * 130]); }
  pts.push([-150, -24], [330, -24], [330, 24], [300, 24], [300, 90], [250, 90], [250, 24], [200, 24], [200, 60], [160, 60], [160, 24], [-150, 24]);
  return pts;
});
