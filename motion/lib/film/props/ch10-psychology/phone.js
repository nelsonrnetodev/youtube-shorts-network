/* ch10-psychology prop "phone": a smartphone lighting up with a notification (attention studies).
   Contract: film_catalog.PROP_API["ch10-psychology"]. */
F.prop("ch10-psychology", "phone", (g, t, api) => {
  const { C } = api, buzz = Math.sin(t * 1.7) > 0.6 ? Math.sin(t * 60) * 2 : 0;
  g.save(); g.translate(buzz, 0);
  g.fillStyle = "#3A3442"; g.strokeStyle = C.ink; g.lineWidth = 5; F.rrect(g, -22, -66, 44, 66, 9); g.fill(); g.stroke();
  g.fillStyle = buzz ? "#BDE7F2" : "#7E7A90"; F.rrect(g, -16, -58, 32, 48, 4); g.fill();
  if (buzz) { g.fillStyle = C.rose; F.rrect(g, -12, -52, 24, 10, 4); g.fill(); }
  g.restore();
});
