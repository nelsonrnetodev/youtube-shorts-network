/* ch09-horror prop "lantern": an old hurricane lantern, its flame low and unsteady.
   Contract (film_catalog.PROP_API["ch09-horror"]): (g, t, o, api), centred on 0,0, about 700 × 500 px,
   lit from above by the flashlight; o.p is not used here. */
F.prop("ch09-horror", "lantern", (g, t, o, api) => {
  const { C } = api, fl = 0.75 + 0.25 * F.noise(t * 7, 2);
  // wire handle
  g.strokeStyle = "#3A3328"; g.lineWidth = 7; g.beginPath(); g.ellipse(0, -150, 120, 110, 0, Math.PI, 0); g.stroke();
  // top cap and base
  g.fillStyle = "#2A251E"; F.rrect(g, -110, -170, 220, 40, 12); g.fill(); F.rrect(g, -140, 150, 280, 50, 14); g.fill();
  // glass globe with the flame inside
  const glass = g.createRadialGradient(0, 40, 10, 0, 20, 170);
  glass.addColorStop(0, F.rgba("#FFD49A", 0.55 * fl)); glass.addColorStop(0.5, F.rgba("#B98A4E", 0.22)); glass.addColorStop(1, "rgba(30,26,20,0.6)");
  g.fillStyle = glass; g.beginPath(); g.ellipse(0, 10, 120, 145, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = F.rgba(C.bone, 0.25); g.lineWidth = 3; g.stroke();
  g.fillStyle = F.rgba("#FFE6B8", 0.9 * fl); g.beginPath(); g.ellipse(0, 70 - 6 * fl, 14, 34 * fl, 0, 0, Math.PI * 2); g.fill();
  // guard wires
  g.strokeStyle = "#3A3328"; g.lineWidth = 5; for (const x of [-70, 0, 70]) { g.beginPath(); g.moveTo(x * 1.4, -130); g.quadraticCurveTo(x * 1.9, 10, x * 1.5, 150); g.stroke(); }
});
