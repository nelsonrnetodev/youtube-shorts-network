/* ch04-futuretech prop "hyperpod": a hyperloop passenger pod inside a sealed, ring-ribbed tube, as a point cloud.
   The tube runs along x: rib rings and a few long seams; the pod is a bullet capsule (blunt tail, pointed nose)
   with a window band and a rail under it; air-pressure rings ahead of the nose thin out with distance.
   The cloud is built once, so the motion is the kit's camera orbit plus the pod sitting forward of centre. */
F.prop("ch04-futuretech", "hyperpod", (P, R, ring, api) => {
  const TR = 130, L = 300, PX = -40;   // tube radius, tube half-length, pod centre offset (nudged back so the ripples show ahead)
  // the tube: rib rings every 40 px, each thicker rib doubled
  for (let x = -L; x <= L; x += 40) { ring(54, (a) => [x, TR * Math.cos(a), TR * Math.sin(a)]); if (Math.abs(x) % 120 === 0) ring(54, (a) => [x + 6, (TR + 8) * Math.cos(a), (TR + 8) * Math.sin(a)]); }
  // long seams of the transparent tube (sparse so it reads as glass)
  for (let k = 0; k < 8; k++) { const a = k / 8 * api.TAU; for (let m = 0; m <= 60; m++) { if (m % 2 && R() < 0.5) continue; P.push([-L + m * (2 * L) / 60, TR * Math.cos(a), TR * Math.sin(a)]); } }
  // the pod: sections along x, radius profile = blunt rounded tail, straight body, long tapering nose
  const prof = (u) => u < 0.12 ? 72 * Math.sqrt(u / 0.12) : u < 0.62 ? 72 : 72 * Math.sqrt(Math.max(0, 1 - ((u - 0.62) / 0.38) ** 2));
  for (let j = 0; j <= 30; j++) {
    const u = j / 30, x = PX - 160 + u * 320, r = prof(u), n = Math.max(6, Math.round(r * 0.55));
    for (let k = 0; k < n; k++) { const a = k / n * api.TAU; P.push([x, r * Math.cos(a) * 0.86, r * Math.sin(a)]); }
  }
  // window band along the upper flank, dense so it glows
  for (let m = 0; m <= 70; m++) { const x = PX - 120 + m * 3.4; for (const z of [-1, 1]) P.push([x, -40, z * 52], [x, -30, z * 56]); }
  // nose cone tip and a centre spine
  for (let m = 0; m <= 40; m++) P.push([PX - 160 + m * 8, 0, 0]);
  // the guide rail on the tube floor and the pod's skid
  for (let m = 0; m <= 120; m++) { const x = -L + m * (2 * L) / 120; P.push([x, TR - 6, -12], [x, TR - 6, 12]); }
  for (let m = 0; m <= 40; m++) P.push([PX - 110 + m * 5.5, 78, 0]);
  // air-pressure rings ahead of the nose, fewer points the further out they are
  for (let i = 0; i < 4; i++) { const x = PX + 180 + i * 32, n = Math.round(60 * (1 - i * 0.22)), r = 70 + i * 16;
    for (let k = 0; k < n; k++) { const a = k / n * api.TAU + R() * 0.08; P.push([x + (R() - 0.5) * 6, r * Math.cos(a), r * Math.sin(a)]); } }
  // a faint wake of particles trailing the tail
  for (let k = 0; k < 120; k++) { const d = R(); P.push([PX - 170 - d * 120, (R() - 0.5) * 120 * (1 - d * 0.5), (R() - 0.5) * 120 * (1 - d * 0.5)]); }
});
