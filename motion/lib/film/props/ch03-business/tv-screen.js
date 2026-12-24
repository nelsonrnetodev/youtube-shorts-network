/* ch03-business prop "tv-screen": a thin widescreen television as a paper model on a slim gilt stand. It rises, the
   panel flickers on, and paper-cut film clips cycle on it (a night ridge, a car chase, a rocket launch) under a round
   play button, with a playback bar. Generic: no service name, logo or interface.
   Contract: film_catalog.PROP_API["ch03-business"] — (g, p, t, api), centred on 0,0 inside about 700 × 700 px. */
F.prop("ch03-business", "tv-screen", (g, p, t, api) => {
  const { C } = api, E = F.ease, TAU = Math.PI * 2, W = 660, H = 384, X = -W / 2, Y = -330;
  const up = E.back(F.seg(p, 0, 0.55)), on = F.seg(p, 0.5, 0.95);
  const flick = on <= 0 ? 0 : on < 1 ? on * (0.45 + 0.55 * Math.abs(Math.sin(on * 19))) : 1;
  const poly = (pts, col) => { g.beginPath(); pts.forEach((q, k) => (k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fillStyle = col; g.fill(); };
  g.save(); g.translate(0, 110); api.shadow(g, 420, 60, 0.05, 12); g.restore();
  g.save(); g.translate(0, 120); g.scale(1, up); g.translate(0, -120);
  // stand: a neck and a wide low foot
  poly([[-34, 50], [34, 50], [44, 104], [-44, 104]], C.gilt2);
  F.rrect(g, -190, 98, 380, 24, 12); g.fillStyle = C.gilt; g.fill(); g.fillStyle = "rgba(0,0,0,0.18)"; F.rrect(g, -190, 112, 380, 10, 5); g.fill();
  // the panel: thin gilt edge, ink bezel
  F.rrect(g, X - 7, Y - 7, W + 14, H + 14, 18); g.fillStyle = C.gilt; g.fill();
  F.rrect(g, X, Y, W, H, 12); g.fillStyle = "#0F0D0C"; g.fill();
  const sx = X + 14, sy = Y + 14, sw = W - 28, sh = H - 28;
  g.save(); F.rrect(g, sx, sy, sw, sh, 6); g.clip();
  if (flick > 0) {
    const LEN = 2.6, n = Math.floor(t / LEN), u = t / LEN - n, clip = ((n % 3) + 3) % 3;
    g.globalAlpha = flick; g.save(); g.translate(sx + sw / 2, sy + sh / 2); const z = 1.03 + u * 0.06; g.scale(z, z);
    const sky = (a, b) => { const s = g.createLinearGradient(0, -190, 0, 190); s.addColorStop(0, a); s.addColorStop(1, b); g.fillStyle = s; g.fillRect(-340, -200, 680, 400); };
    if (clip === 0) {           // a rider crossing a ridge under a big moon
      sky("#1D3A4C", "#E9A45C"); F.circle(g, 130, -50, 82, "#FFE9BE");
      poly([[-340, 60], [-210, -60], [-90, 50], [30, -20], [180, 70], [340, 0], [340, 200], [-340, 200]], C.jade);
      poly([[-340, 130], [-120, 84], [120, 104], [340, 66], [340, 200], [-340, 200]], "#142420");
      const rx = -270 + u * 170, ry = 88 + Math.abs(Math.sin(t * 9)) * -5; g.fillStyle = "#0B1412";
      F.rrect(g, rx - 34, ry - 36, 68, 24, 11); g.fill(); poly([[rx + 22, ry - 32], [rx + 44, ry - 66], [rx + 62, ry - 54], [rx + 36, ry - 18]], "#0B1412");
      for (const [dx, ph] of [[-28, 0], [-18, 2], [18, 1], [28, 3]]) F.stroke(g, [[rx + dx, ry - 18], [rx + dx + Math.sin(t * 9 + ph) * 12, ry + 14]], "#0B1412", 7);
      F.rrect(g, rx - 12, ry - 78, 22, 46, 9); g.fill(); F.circle(g, rx - 1, ry - 90, 13, "#0B1412"); g.fillRect(rx - 24, ry - 98, 46, 6);
    } else if (clip === 1) {    // a car chase through a lit city
      sky("#3B1230", "#D9594C");
      for (let k = 0; k < 11; k++) { const h = 90 + ((k * 67) % 130), x = ((k * 78 - u * 190) % 860 + 860) % 860 - 420; g.fillStyle = "#24101F"; g.fillRect(x, 90 - h, 66, h);
        for (let j = 0; j < 6; j++) if ((k * 3 + j) % 4) { g.fillStyle = F.rgba(C.lamp, 0.8); g.fillRect(x + 12 + (j % 2) * 26, 102 - h + Math.floor(j / 2) * 26, 14, 14); } }
      g.fillStyle = "#17121A"; g.fillRect(-340, 90, 680, 120); for (let k = 0; k < 7; k++) { g.fillStyle = C.gilt; g.fillRect(((k * 120 - u * 900) % 840 + 840) % 840 - 420, 142, 62, 8); }
      const cx = -30 + Math.sin(u * 5) * 50, cy = 104 + Math.sin(t * 24) * 1.5;
      poly([[cx + 110, cy - 14], [cx + 330, cy - 44], [cx + 330, cy + 40]], F.rgba(C.lamp, 0.35));
      F.rrect(g, cx - 120, cy - 34, 240, 46, 16); g.fillStyle = C.ivory; g.fill(); poly([[cx - 74, cy - 32], [cx - 42, cy - 72], [cx + 34, cy - 72], [cx + 74, cy - 32]], C.ivory);
      poly([[cx - 56, cy - 34], [cx - 34, cy - 62], [cx - 6, cy - 62], [cx - 6, cy - 34]], C.ink); poly([[cx + 4, cy - 34], [cx + 4, cy - 62], [cx + 28, cy - 62], [cx + 54, cy - 34]], C.ink);
      for (const w of [-70, 72]) { F.circle(g, cx + w, cy + 12, 25, "#0B0A0C"); F.circle(g, cx + w, cy + 12, 11, C.gilt); }
    } else {                    // a rocket climbing through stars
      sky("#101A3A", "#5B7FA6"); for (let k = 0; k < 26; k++) F.circle(g, ((k * 137) % 660) - 330, ((k * 89 + u * 260) % 380) - 190, 2 + (k % 3), F.rgba(C.ivory, 0.85));
      F.circle(g, 230, 90, 62, C.gilt); g.save(); g.translate(-170, 30 - u * 40); g.rotate(0.3); g.scale(1.15, 1.15); const f = 60 + 16 * Math.sin(t * 30);
      poly([[-20, 58], [0, 58 + f], [20, 58]], "#FF9A3C"); poly([[-10, 58], [0, 58 + f * 0.6], [10, 58]], "#FFF0C4");
      poly([[-28, 20], [-58, 70], [-24, 58]], C.bord); poly([[28, 20], [58, 70], [24, 58]], C.bord);
      g.beginPath(); g.moveTo(0, -100); g.bezierCurveTo(44, -50, 34, 30, 24, 60); g.lineTo(-24, 60); g.bezierCurveTo(-34, 30, -44, -50, 0, -100); g.fillStyle = C.ivory; g.fill();
      F.circle(g, 0, -22, 15, C.ink); F.circle(g, 0, -22, 9, "#8FC7E8"); g.restore();
    }
    g.restore();
    const cut = 1 - F.seg(u, 0, 0.07); if (cut > 0) { g.fillStyle = F.rgba(C.ivory, 0.75 * cut); g.fillRect(sx, sy, sw, sh); }          // flicker between clips
    // playback bar
    g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(sx, sy + sh - 46, sw, 46);
    F.stroke(g, [[sx + 30, sy + sh - 22], [sx + sw - 30, sy + sh - 22]], F.rgba(C.ivory, 0.45), 8); const q = sx + 30 + (sw - 60) * (0.12 + ((t * 0.05) % 0.8));
    F.stroke(g, [[sx + 30, sy + sh - 22], [q, sy + sh - 22]], C.gilt, 8); F.circle(g, q, sy + sh - 22, 11, C.gilt);
    // the play button
    const k = E.back(F.seg(p, 0.75, 1)) * (1 + 0.03 * Math.sin(t * 3)), by = sy + sh / 2 - 14;
    if (k > 0.01) { F.circle(g, 0, by, 66 * k, "rgba(20,14,12,0.62)", C.ivory, 7 * k); poly([[-20 * k, by - 33 * k], [38 * k, by], [-20 * k, by + 33 * k]], C.ivory); }
    g.globalAlpha = 1;
  }
  poly([[sx, sy], [sx + sw * 0.34, sy], [sx + sw * 0.12, sy + sh], [sx, sy + sh]], "rgba(255,255,255,0.06)");   // glass
  g.restore(); g.restore();
});
