/* ch06-food prop "paneer": a pressed white block with a cube cut from it, as one riso silhouette. Each solid is a
   rounded outline plus the three edges that meet at its near corner, so the print line reads as a slab with smooth
   faces. It softens as time runs: corners round off and the sides belly out a little, but the block keeps its shape.
   Contract: film_catalog.PROP_API["ch06-food"] — (api) => ({ path(c, r), skin, flesh }). */
F.prop("ch06-food", "paneer", (api) => ({
  skin: "#FFFDF6",
  flesh: "#FFF3DC",
  path(c, r) {
    const soft = 0.5 - 0.5 * Math.cos((F.now || 0) * 1.5);                    // 0 firm .. 1 softened
    const mix = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
    /** a solid block: front face x..x+w, y..y+h, its depth going up and to the right */
    const block = (x, y, w, h, dx, dy) => {
      const s = 0.05 * soft * h, b = (0.006 + 0.05 * soft) * h, rr = (0.09 + 0.09 * soft) * Math.min(w, h); y += s; h -= s;
      // the silhouette, clockwise from the front top-left corner; [corner, how far the next edge bows out]
      const O = [[[x, y], 0], [[x + dx, y - dy], b * 0.4], [[x + w + dx, y - dy], b], [[x + w + dx, y + h - dy], 0], [[x + w, y + h], b * 0.3], [[x, y + h], b]];
      O.forEach(([p, bow], k) => {
        const q = O[(k + 1) % 6][0], n = O[(k + 2) % 6][0], L = Math.hypot(q[0] - p[0], q[1] - p[1]), M = Math.hypot(n[0] - q[0], n[1] - q[1]);
        const a = mix(p, q, Math.min(0.4, rr / L)), e = mix(p, q, 1 - Math.min(0.4, rr / L)), o = mix(q, n, Math.min(0.4, rr / M));
        const mx = (p[0] + q[0]) / 2 + ((q[1] - p[1]) / L) * bow * 2, my = (p[1] + q[1]) / 2 - ((q[0] - p[0]) / L) * bow * 2;
        if (!k) c.moveTo(a[0] * r, a[1] * r);
        c.quadraticCurveTo(mx * r, my * r, e[0] * r, e[1] * r); c.quadraticCurveTo(q[0] * r, q[1] * r, o[0] * r, o[1] * r);
      });
      c.closePath();
      // the inner edges from the near top corner: out and back along the same line, so they print but do not fill
      const v = [x + w, y + b * 0.6], edge = (q, u) => { const m = mix(v, q, 0.5), e = mix(v, q, u); c.moveTo(v[0] * r, v[1] * r);
        c.quadraticCurveTo(m[0] * r, (m[1] - b * 0.4) * r, e[0] * r, e[1] * r); c.quadraticCurveTo(m[0] * r, (m[1] - b * 0.4) * r, v[0] * r, v[1] * r); };
      edge([x, y], 1 - rr * 0.35 / w); edge([x + w + dx, y - dy], 0.92); edge([x + w, y + h], 0.985);
    };
    block(-1.02, -0.46, 1.62, 1.02, 0.42, 0.36);
    block(0.5, 0.74, 0.34, 0.34, 0.14, 0.11);                                 // a cube cut from it, lying in front
  },
}));
