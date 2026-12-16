/* ch02-engineering prop "zipper": two rows of interlocking teeth and the slider whose Y-shaped channel
   meshes them going up and wedges them apart going down. Contract: film_catalog.PROP_API["ch02-engineering"]. */
F.prop("ch02-engineering", "zipper", (api) => {
  const { C, F, box, prism, line3 } = api;
  const row = (g, x, y, t, st, side) => {
    const shift = ((t * (st.spin || 1) * 30) % 44);
    for (let k = -4; k <= 4; k++) {
      const px = x + k * 44 + (side > 0 ? 22 : 0) - shift + 22, open = Math.max(0, (px - x) / 200);   // teeth part to the right
      const py = y + side * (18 + open * 70);
      box(g, px - 16, py - 14, -10, px + 16, py + 14, 10, st.xray ? st.style : { fill: st.hl ? st.base : side > 0 ? "#C9CED6" : "#B8BEC8" });
      box(g, px - 6, py - side * 14 - 8, -12, px + 6, py - side * 14 + 8, 12, { fill: "#9EA6B2" });              // the hook that interlocks
    }
    box(g, x - 220, y + side * 60 - 12, -4, x + 220, y + side * 60 + 12, 4, { fill: "#E2DED4", lw: 1.4 });   // the tape
  };
  return { parts: [
    { name: "Left teeth", kind: "rod", draw: (g, x, y, t, st) => row(g, x, y, t, st, -1) },
    { name: "Right teeth", kind: "rod", draw: (g, x, y, t, st) => row(g, x, y, t, st, 1) },
    { name: "Slider", kind: "valve", draw(g, x, y, t, st) {
      const body = [[x - 110, y - 90], [x + 110, y - 60], [x + 110, y + 60], [x - 110, y + 90]];
      prism(g, body, -40, 40, st.xray ? st.style : { fill: st.hl ? st.base : "#AEB6C4" });
    } },
    { name: "Y channel", kind: "panel", draw(g, x, y, t, st) {
      const col = st.hl ? C.load : C.motion;
      line3(g, [x - 120, y - 60, 42], [x, y, 42], col, 10); line3(g, [x - 120, y + 60, 42], [x, y, 42], col, 10);
      line3(g, [x, y, 42], [x + 140, y, 42], col, 10);
      const ph = (t * 0.8) % 1; F.circle(g, ...api.P(x - 120 + ph * 260, y + (ph < 0.46 ? (1 - ph / 0.46) * 60 : 0), 44).slice(0, 2), 9, C.load);
    } },
    { name: "Pull tab", kind: "panel", draw(g, x, y, t, st) {
      const sw = Math.sin(t * 1.2) * 30;
      box(g, x - 40, y - 20 + sw * 0.2, -8, x + 40, y + 120 + sw, 8, st.xray ? st.style : { fill: st.hl ? st.base : "#C4CAD3" });
      box(g, x - 16, y + 70 + sw, 8, x + 16, y + 100 + sw, 10, { fill: C.ink, flat: true });
    } },
  ] };
});
