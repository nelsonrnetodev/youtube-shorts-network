/* ch06-food prop "onion": a whole brown onion as one riso silhouette. A round bulb that narrows to a dry pointed
   neck with a short sprout, a tuft of root hairs under its flat base, and nested layers that meet at neck and root:
   printed on the papery skin they read as its striations, on the cut face as the concentric cream rings.
   Contract: film_catalog.PROP_API["ch06-food"] — (api) => ({ path(c, r), skin, flesh }). */
F.prop("ch06-food", "onion", (api) => ({
  skin: "#D08A3C",
  flesh: "#FFF4DA",
  path(c, r) {
    // the bulb: neck tip, right shoulder and belly, the root plate, left belly, back up the neck
    c.moveTo(r * 0.05, -r * 1.16);
    c.quadraticCurveTo(r * 0.07, -r * 0.84, r * 0.32, -r * 0.72);
    c.bezierCurveTo(r * 1.08, -r * 0.48, r * 1.1, r * 0.62, r * 0.26, r * 0.9);
    // root hairs: thin wavy strands hanging from the root plate
    for (let k = 0; k < 7; k++) {
      const x = r * (0.24 - k * 0.08), len = r * (0.2 + 0.1 * ((k * 5) % 3)), lean = r * 0.04 * (k - 3) * 0.6;
      c.lineTo(x, r * 0.92);
      c.quadraticCurveTo(x + r * 0.03, r * 0.92 + len * 0.5, x + lean, r * 0.92 + len);
      c.quadraticCurveTo(x - r * 0.01, r * 0.92 + len * 0.5, x - r * 0.04, r * 0.93);
    }
    c.lineTo(-r * 0.26, r * 0.9);
    c.bezierCurveTo(-r * 1.1, r * 0.62, -r * 1.08, -r * 0.48, -r * 0.32, -r * 0.72);
    c.quadraticCurveTo(-r * 0.07, -r * 0.84, -r * 0.05, -r * 1.16);
    c.closePath();
    // a short green-tipped sprout leaning out of the dry neck
    c.moveTo(-r * 0.03, -r * 1.1);
    c.quadraticCurveTo(-r * 0.02, -r * 1.3, r * 0.16, -r * 1.38);
    c.quadraticCurveTo(r * 0.06, -r * 1.26, r * 0.04, -r * 1.1);
    c.closePath();
    // the layers, nested inside one another, all meeting at the neck and the root plate (same winding: they fill)
    for (const s of [0.74, 0.5, 0.27]) {
      c.moveTo(0, -r * 0.7);
      c.bezierCurveTo(r * s, -r * 0.48, r * s * 1.04, r * 0.6, 0, r * 0.88);
      c.bezierCurveTo(-r * s * 1.04, r * 0.6, -r * s, -r * 0.48, 0, -r * 0.7);
      c.closePath();
    }
  },
}));
