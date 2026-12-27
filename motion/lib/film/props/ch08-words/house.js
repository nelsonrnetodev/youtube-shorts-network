/* ch08-words prop "house": a house in one pencil line: ground, wall, roof, chimney, door, window, ground. */
F.prop("ch08-words", "house", (api) => {
  const out = [], K = [[-480, 260], [-280, 260], [-280, -40], [-340, -40], [0, -330], [150, -202], [150, -300], [220, -300], [220, -142], [340, -40], [280, -40], [280, 260], [70, 260], [70, 70], [-50, 70], [-50, 260], [70, 260], [70, 180], [130, 180], [130, 60], [230, 60], [230, 160], [130, 160], [130, 110], [230, 110], [180, 110], [180, 60], [180, 160], [180, 260], [480, 260]];
  for (let k = 1; k < K.length; k++) { const [a, b] = [K[k - 1], K[k]], n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14)); for (let i = 0; i < n; i++) { const u = i / n; out.push([a[0] + (b[0] - a[0]) * u + Math.sin(out.length * 0.7) * 1.6, a[1] + (b[1] - a[1]) * u + Math.cos(out.length * 0.9) * 1.6]); } }
  out.push(K[K.length - 1]); return out;
});
