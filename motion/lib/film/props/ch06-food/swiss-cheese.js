/* ch06-food prop "swiss-cheese": a pale wedge with big round eyes on its cut face, as one riso silhouette. The eyes are
   wound the other way, so the ink leaves them open and the misregistered shadow shows inside as depth. How many there
   are follows the narration (F.data words): "losing" and "fewer" shrink them to a few small ones, the puff shot blows
   them up from nothing, "restore" brings them back. In the reveal the bowl is full of holed pieces (r 80) and the
   circled one on the rim (r 220) is blind. In a split shot only the cut face (the kit's smaller, second path) has eyes.
   Contract: film_catalog.PROP_API["ch06-food"] — (api) => ({ path(c, r), skin, flesh }). */
F.prop("ch06-food", "swiss-cheese", (api) => {
  const { TAU } = api, E = F.ease;
  const A = [-1.12, -0.1], B = [0.36, -0.86], C1 = [1.12, -0.32], D = [1.12, 0.58], G = [-1.12, 0.74];   // thin edge, back, rind top, rind foot, foot
  // [x, y, rx, ry, size when only few are left]
  const EYES = [[0.36, 0.33, 0.26, 0.26, 0.5], [-0.64, 0.36, 0.23, 0.23, 0.45], [-0.13, 0.07, 0.17, 0.17, 0], [0.84, 0.0, 0.17, 0.17, 0.5], [-0.16, 0.52, 0.11, 0.11, 0.7],
    [0.87, 0.4, 0.12, 0.12, 0], [-0.92, 0.04, 0.085, 0.085, 0], [0.4, -0.08, 0.09, 0.09, 0], [0.36, -0.52, 0.17, 0.075, 0], [-0.2, -0.34, 0.11, 0.05, 0], [0.74, -0.41, 0.1, 0.045, 0]];
  /** how open the eyes are: 1 many, 0 few, -1 none */
  const state = (r) => {
    const t = F.now || 0, s = ((F.data && F.data.shots) || []).filter((q) => t >= q.t0).pop();
    if (!s) return 1;
    const w = (re, def) => { const m = (s.words || []).find((x) => re.test(String(x.text).toLowerCase())); return m ? m.start : def; };
    if (s.kind === "reveal") return r > 150 ? -1 : 1;
    if (s.kind === "puff") return -1 + 2 * E.io2(F.seg(t, s.t0, w(/blows/, F.lerp(s.t0, s.t1, 0.75)) + 0.5));
    if (s.kind === "inside") { if (r > 200) return -1; const a = w(/restore/, -1); return a < 0 ? 1 : E.io2(F.seg(t, a - 0.2, a + 0.9)); }
    const a = w(/losing|fewer/, -1); return a < 0 ? 1 : 1 - E.io2(F.seg(t, a - 0.1, Math.min(a + 2.6, s.t1 - 0.6)));
  };
  return {
    skin: "#FBE08A",
    flesh: "#FFF0B8",
    path(c, r) {
      const k = state(r), O = [A, B, C1, D, G], mix = (p, q, u) => [(p[0] + (q[0] - p[0]) * u) * r, (p[1] + (q[1] - p[1]) * u) * r];
      O.forEach((p, i) => { const q = O[(i + 1) % 5], n = O[(i + 2) % 5], a = mix(p, q, 0.06), e = mix(p, q, 0.94), o = mix(q, n, 0.06);   // rounded corners, clockwise
        if (!i) c.moveTo(a[0], a[1]); c.lineTo(e[0], e[1]); c.quadraticCurveTo(q[0] * r, q[1] * r, o[0], o[1]); });
      c.closePath();
      // the front edge of the top, out and back along one line: it prints but does not fill
      c.moveTo((A[0] + 0.03) * r, A[1] * r); c.lineTo((C1[0] - 0.03) * r, (C1[1] + 0.01) * r); c.lineTo((A[0] + 0.03) * r, A[1] * r);
      EYES.forEach(([x, y, rx, ry, few], i) => {
        if (r < 120 && i > 3 && i !== 8) return;                                        // small pieces keep only the big eyes
        const breathe = 1 + 0.03 * Math.sin((F.now || 0) * 2 + i * 1.7), z = (k >= 0 ? few + (1 - few) * k : few * (1 + k)) * breathe; if (z * rx < 0.02) return;
        c.moveTo((x + rx * z) * r, y * r); c.ellipse(x * r, y * r, rx * z * r, ry * z * r, 0, TAU, 0, true); c.closePath(); });
    },
  };
});
