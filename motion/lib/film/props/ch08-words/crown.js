/* ch08-words prop "crown": a royal crown in one pencil line, a jewel looped at each tall point.
   Contract (film_catalog.PROP_API["ch08-words"]): (api) => [[x, y], ...], one continuous line within about ±500 px. */
F.prop("ch08-words", "crown", (api) => {
  const pts = [[-300, 160], [-300, -60], [-180, 40], [-90, -200]];
  const jewel = (cx, cy) => { for (let k = 0; k <= 18; k++) { const a = Math.PI / 2 + (k / 18) * Math.PI * 2; pts.push([cx + Math.cos(a) * 24, cy - 24 + Math.sin(a) * 24]); } };
  jewel(-90, -200); pts.push([0, 20], [90, -200]); jewel(90, -200);
  pts.push([180, 40], [300, -60], [300, 160], [-300, 160], [-300, 100], [300, 100]);
  return pts;
});
