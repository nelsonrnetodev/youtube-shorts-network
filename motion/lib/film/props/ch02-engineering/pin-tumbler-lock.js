/* ch02-engineering prop "pin-tumbler-lock": a pin tumbler cylinder lock, cut open along its pin stacks.
   Contract (film_catalog.PROP_API["ch02-engineering"]): (api) => ({ parts }); each part is drawn in true
   axonometric 3D around its anchor (x, y). Pins rise and settle so the shear line is visibly met or missed. */
F.prop("ch02-engineering", "pin-tumbler-lock", (api) => {
  const { C, F, box, prism, disc, line3 } = api;
  const lift = (t, k) => 0.5 + 0.5 * Math.sin(t * 1.4 + k * 0.9);           // pins bob as the key moves
  const cuts = [34, 12, 46, 20, 40];                                            // key-pin lengths (the key's bitting)
  return { parts: [
    { name: "Housing", kind: "tank", draw(g, x, y, t, st) {
      box(g, x - 200, y - 120, -80, x + 200, y + 120, 80, st.xray ? st.style : { fill: st.hl ? st.base : "#D9D4C8" });
      prism(g, disc(x, y + 30, 74, 36), 80, 86, { fill: "#B8BEC8" });                         // the plug's round face
      box(g, x - 10, y - 10, 86, x + 10, y + 80, 88, { fill: C.ink, flat: true });              // keyway
    } },
    { name: "Plug", kind: "rod", draw(g, x, y, t, st) {
      prism(g, disc(x, y, 78, 36), -110, 110, st.xray ? st.style : { fill: st.hl ? st.base : "#C9CED6" });
      box(g, x - 12, y - 40, 110, x + 12, y + 60, 114, { fill: C.ink, flat: true });
      line3(g, [x - 78, y, 112], [x + 78, y, 112], "rgba(38,41,46,0.35)", 1.5);
    } },
    { name: "Key pins", kind: "valve", draw(g, x, y, t, st) {
      cuts.forEach((c, k) => { const px = x - 160 + k * 80, up = lift(t * (st.spin || 1), k) * 18;
        box(g, px - 14, y + 40 - c - up, -14, px + 14, y + 60 - up, 14, { fill: st.hl ? st.base : "#D9A441" }); });
    } },
    { name: "Driver pins", kind: "valve", draw(g, x, y, t, st) {
      cuts.forEach((c, k) => { const px = x - 160 + k * 80, up = lift(t * (st.spin || 1), k) * 18;
        box(g, px - 14, y - 40 - up, -14, px + 14, y + 10 - up, 14, { fill: st.hl ? st.base : C.safe }); });
    } },
    { name: "Springs", kind: "coil", draw(g, x, y, t, st) {
      for (let k = 0; k < 5; k++) { const px = x - 160 + k * 80, sq = lift(t * (st.spin || 1), k) * 18, pts = [];
        for (let j = 0; j <= 10; j++) pts.push([px + (j % 2 ? 12 : -12), y - 60 + j * ((70 - sq) / 10)]);
        for (let j = 1; j < pts.length; j++) line3(g, [pts[j - 1][0], pts[j - 1][1], 0], [pts[j][0], pts[j][1], 0], st.hl ? st.base : C.ink2, 3); }
      box(g, x - 200, y - 76, -20, x + 200, y - 60, 20, { fill: "#BFC6D0" });
    } },
    { name: "Shear line", kind: "panel", draw(g, x, y, t, st) {
      box(g, x - 200, y - 6, -90, x + 200, y + 6, 90, { fill: st.hl ? st.base : "#F2D7D3", alpha: 0.8 });
      line3(g, [x - 220, y, 92], [x + 220, y, 92], C.fail, 4, [18, 10]);
    } },
  ] };
});
