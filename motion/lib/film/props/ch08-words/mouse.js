/* ch08-words prop "mouse": a small mouse in one pencil line (Latin musculus, "little mouse" -> muscle).
   Contract (film_catalog.PROP_API["ch08-words"]): (api) => [[x, y], ...], one continuous line within about ±500 px. */
F.prop("ch08-words", "mouse", (api) => {
  const pts = [];
  for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push([470 - u * 220, 20 + Math.sin(u * Math.PI * 2) * 30 + u * 40]); }       // tail
  for (let k = 0; k <= 40; k++) { const a = (k / 40) * Math.PI; pts.push([-40 + Math.cos(a) * 290, 60 - Math.sin(a) * 200]); }      // back, up and over to the snout
  pts.push([-360, 50], [-300, 80], [-200, 80]);                                                                                         // snout and chin
  pts.push([-170, 80], [-160, 110], [-130, 80], [100, 80], [110, 110], [140, 80], [250, 60]);                                          // belly and feet
  pts.push([250, 60], [-60, 70], [-170, -60]);                                                                                          // back up to the ear
  for (let k = 0; k <= 22; k++) { const a = Math.PI * 0.75 + (k / 22) * Math.PI * 2; pts.push([-180 + Math.cos(a) * 60, -120 + Math.sin(a) * 60]); }   // ear
  pts.push([-240, -40], [-262, -30], [-250, -18], [-240, -40]);                                                                         // eye
  return pts;
});
