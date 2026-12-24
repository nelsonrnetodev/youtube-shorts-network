/* ch10-psychology prop "pen-face": the 1988 pen test. A round head holds a big blue pen in one of two ways.
   TEETH: the pen lies sideways, bitten between two rows of teeth, and the mouth is stretched into a grin.
   LIPS: one end of the pen sits in pursed lips and the rest points out at us; no smile is possible.
   In a shot whose narration names a hold (teeth/smile, lips/frown) the face follows the words; otherwise it alternates
   every 2.6 s. Contract: film_catalog.PROP_API["ch10-psychology"] — (g, t, api), standing on y = 0, about 70 × 60 px. */
F.prop("ch10-psychology", "pen-face", (g, t, api) => {
  const { C } = api, E = F.ease, TAU = Math.PI * 2, R = 28, HOLD = 2.6;
  // m: 0 = teeth, 1 = lips
  const shots = (F.data && F.data.shots) || [], shot = shots.filter((s) => t >= s.t0).pop();
  const cues = ((shot && shot.words) || []).map((w) => { const x = String(w.text).toLowerCase(); return /^\W*(teeth|smile)/.test(x) ? [w.start, 0] : /^\W*(lips|frown)/.test(x) ? [w.start, 1] : null; }).filter(Boolean);
  let m;
  if (cues.length) { m = cues[0][1]; for (const [at, v] of cues) m = F.lerp(m, v, E.io2(F.seg(t, at - 0.3, at + 0.05))); }
  else { const u = t / HOLD, k = Math.floor(u), q = E.io2(F.seg(u - k, 0.86, 1)); m = k % 2 ? 1 - q : q; }
  const lips = m > 0.5, on = Math.abs(m - 0.5) * 2;                                      // on: how settled the current hold is
  const pen = (len, w) => {                                                              // along +x from the back end to the nib
    g.strokeStyle = C.ink; g.lineWidth = 3.4; g.lineJoin = "round";
    g.beginPath(); g.moveTo(len - 11, -w); g.lineTo(len, 0); g.lineTo(len - 11, w); g.closePath(); g.fillStyle = "#FFE2B8"; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(len - 4, -w * 0.36); g.lineTo(len + 1, 0); g.lineTo(len - 4, w * 0.36); g.closePath(); g.fillStyle = C.ink; g.fill();
    F.rrect(g, 0, -w, len - 11, w * 2, 2.5); g.fillStyle = "#2F7BE8"; g.fill(); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.55)"; g.fillRect(3, -w * 0.62, len - 18, w * 0.42);
    g.fillStyle = "#FFFFFF"; g.fillRect(len - 18, -w + 1.6, 4, w * 2 - 3.2);
  };
  g.save(); g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = C.ink;
  g.translate(0, -R - 3 - Math.abs(Math.sin(t * 2.2)) * 1.2 * (1 - m)); g.rotate(Math.sin(t * 1.6) * 0.035);
  F.circle(g, 0, 0, R, "#FFD84D", C.ink, 5);
  g.beginPath(); g.ellipse(-12, -18, 6, 3.4, -0.7, 0, TAU); g.fillStyle = "rgba(255,255,255,0.75)"; g.fill();
  const blink = Math.sin(t * 1.3 + 1) > 0.975 ? 0.15 : 1;
  for (const s of [-1, 1]) {
    if (!lips) {            // cheeks pushed up, eyes squeezed into happy arcs
      g.beginPath(); g.ellipse(s * 20.5, -3, 4.4, 3.2, 0, 0, TAU); g.fillStyle = "rgba(255,127,156,0.8)"; g.fill();
      g.lineWidth = 3.6; g.beginPath(); g.arc(s * 9.5, -7, 5, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    } else {                // plain open eyes looking down at the pen, uneasy brows
      g.beginPath(); g.ellipse(s * 9.5 - 1, -7, 3.3, 4.6 * blink, 0, 0, TAU); g.fillStyle = C.ink; g.fill(); if (blink === 1) F.circle(g, s * 9.5 - 2, -8.6, 1.3, "#FFFFFF");
      g.lineWidth = 3; g.beginPath(); g.moveTo(s * 15.5, -14.6); g.lineTo(s * 6.5, -17); g.stroke();
    }
  }
  if (!lips) {
    // the grin: corners pulled wide and up, two rows of teeth, the pen clamped across them
    const w = 19 * (0.6 + 0.4 * on), grin = () => { g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(0, 7, w, 0); g.bezierCurveTo(w * 0.85, 29, -w * 0.85, 29, -w, 0); g.closePath(); };
    grin(); g.fillStyle = "#FFFFFF"; g.fill(); g.save(); g.clip(); g.fillStyle = "#8E2440"; g.fillRect(-w, 9.4, w * 2, 5);
    g.strokeStyle = "rgba(45,42,50,0.45)"; g.lineWidth = 1.3; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * 6.2, 2); g.lineTo(k * 6.2, 24); g.stroke(); } g.restore();
    grin(); g.strokeStyle = C.ink; g.lineWidth = 3.4; g.stroke();
    g.save(); g.translate(-40, 9.4 + (1 - on) * 6); g.rotate(0.02 * Math.sin(t * 5)); pen(82, 4.2); g.restore();
    // the front teeth bite over the barrel
    g.lineWidth = 1.8; g.strokeStyle = C.ink; g.fillStyle = "#FFFFFF"; g.globalAlpha = on; for (const x of [-6.2, 0]) { F.rrect(g, x, 3.4, 6.2, 5, 1.6); g.fill(); g.stroke(); }
  } else {
    // pursed lips: a small tight ring, the pen growing towards us as it points out
    const px = -3, py = 9, a = Math.PI * 0.86 + 0.03 * Math.sin(t * 3), L = 43 * (0.7 + 0.3 * on);
    g.lineWidth = 2.6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(px + s * 11, py - 5); g.quadraticCurveTo(px + s * 13.5, py, px + s * 11, py + 6); g.stroke(); }     // cheeks drawn in
    g.beginPath(); g.ellipse(px, py, 8, 8.4, 0, 0, TAU); g.fillStyle = "#F0718F"; g.fill(); g.lineWidth = 3; g.stroke();
    F.circle(g, px, py, 4, "#8E2440");
    g.save(); g.translate(px, py); g.rotate(a); g.scale(1, -1); pen(L, 5.4); g.restore();
    g.beginPath(); g.arc(px, py, 6.6, -1.9, 1.35); g.strokeStyle = "#F0718F"; g.lineWidth = 4.4; g.stroke();                                                               // the lip closes over its end
  }
  g.restore();
});
