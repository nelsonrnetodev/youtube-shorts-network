/* ch01-space prop "satellite": a small geometric satellite, two solar wings extended, gold-foil body and a dish.
   The orbit shot carries it round the black hole at a fixed radius; here it only holds a slow, steady attitude.
   Contract: film_catalog.PROP_API["ch01-space"] — (g, r, t, api), centred on 0,0 inside radius r. */
F.prop("ch01-space", "satellite", (g, r, t, api) => {
  const { C } = api, TAU = Math.PI * 2, fine = r >= 90;      // small slots keep only the bold shapes
  const lw = Math.max(1.2 / r, 0.018);
  g.save(); g.rotate(-0.32 + Math.sin(t * 0.4) * 0.1); g.scale(r, r); g.lineJoin = "round"; g.lineCap = "round";

  // boom through the body, then the two wings
  F.stroke(g, [[-0.4, 0], [0.4, 0]], "#9AA3C8", 0.05);
  const turn = 0.92 + 0.08 * Math.sin(t * 0.5), hh = 0.2 * turn;   // wings feather slowly toward the light
  const glint = ((t * 0.16) % 1) * 3.4 - 1.7;                    // one soft reflection crosses both wings
  for (const sx of [-1, 1]) {
    const x0 = sx < 0 ? -0.95 : 0.35, w = 0.6;
    const pg = g.createLinearGradient(x0, -hh, x0 + w, hh);
    pg.addColorStop(0, "#4A66CC"); pg.addColorStop(0.5, "#2B3F8F"); pg.addColorStop(1, "#1A2763");
    g.fillStyle = pg; g.fillRect(x0, -hh, w, 2 * hh);
    g.save(); g.beginPath(); g.rect(x0, -hh, w, 2 * hh); g.clip();
    const gg = g.createLinearGradient(glint - 0.22, -0.1, glint + 0.22, 0.1);
    gg.addColorStop(0, "rgba(200,235,255,0)"); gg.addColorStop(0.5, "rgba(200,235,255,0.5)"); gg.addColorStop(1, "rgba(200,235,255,0)");
    g.fillStyle = gg; g.fillRect(x0, -hh, w, 2 * hh);
    g.restore();
    const cols = fine ? 6 : 3;
    for (let k = 1; k < cols; k++) F.stroke(g, [[x0 + w * k / cols, -hh], [x0 + w * k / cols, hh]], F.rgba(C.cyan, 0.6), lw * 0.7);
    F.stroke(g, [[x0, 0], [x0 + w, 0]], F.rgba(C.cyan, 0.6), lw * 0.7);
    g.strokeStyle = C.cyan; g.lineWidth = lw * 1.3; g.strokeRect(x0, -hh, w, 2 * hh);
  }

  // dish on its mast, facing up
  F.stroke(g, [[0, -0.28], [0, -0.44]], "#C9CFE6", 0.045);
  g.beginPath(); g.moveTo(-0.24, -0.56); g.quadraticCurveTo(0, -0.3, 0.24, -0.56); g.closePath();
  const dg = g.createLinearGradient(-0.24, 0, 0.24, 0);
  dg.addColorStop(0, "#FFFFFF"); dg.addColorStop(1, "#8E97BE"); g.fillStyle = dg; g.fill();
  g.beginPath(); g.ellipse(0, -0.56, 0.24, 0.07, 0, 0, TAU); g.fillStyle = "#B4BCDB"; g.fill();
  g.strokeStyle = "#EEF2FF"; g.lineWidth = lw; g.stroke();
  F.stroke(g, [[0, -0.55], [0, -0.7]], "#EEF2FF", 0.025); F.circle(g, 0, -0.71, 0.035, C.amber);

  // body: a gold-foil box lit from the upper left, white equipment deck on top
  const bg = g.createLinearGradient(-0.24, -0.28, 0.24, 0.3);
  bg.addColorStop(0, "#FFE0A0"); bg.addColorStop(0.45, "#E8B04A"); bg.addColorStop(1, "#7A4A1C");
  F.rrect(g, -0.24, -0.28, 0.48, 0.58, 0.05); g.fillStyle = bg; g.fill();
  if (fine) {   // creases in the foil
    F.stroke(g, [[-0.22, 0.02], [-0.08, -0.04], [0.06, 0.03], [0.22, -0.03]], "rgba(255,240,200,0.4)", 0.01);
    F.stroke(g, [[-0.22, 0.23], [-0.05, 0.19], [0.1, 0.24], [0.22, 0.2]], "rgba(90,50,15,0.45)", 0.01);
  }
  F.rrect(g, -0.24, -0.28, 0.48, 0.17, 0.05);
  const tg = g.createLinearGradient(-0.24, 0, 0.24, 0); tg.addColorStop(0, "#F4F6FF"); tg.addColorStop(1, "#9AA3C8");
  g.fillStyle = tg; g.fill();
  F.circle(g, 0, 0.1, 0.105, "#101736", "#EEF2FF", lw * 1.3);  // instrument lens
  F.circle(g, -0.035, 0.065, 0.032, F.rgba(C.cyan, 0.9));

  // beacon, breathing softly
  const b = 0.5 + 0.5 * Math.sin(t * 2.4);
  F.circle(g, 0.15, -0.195, 0.07, F.rgba(C.flare, 0.35 * b)); F.circle(g, 0.15, -0.195, 0.032, F.mix("#8A3A10", C.flare, b));
  g.restore();
});
