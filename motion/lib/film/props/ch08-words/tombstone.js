/* ch08-words prop "tombstone": a gravestone with its cross, in one pencil line. */
F.prop("ch08-words", "tombstone", (api) => {
  const out = [], K = [[-480, 260], [-190, 260], [-190, -120], [-190, -120], [-185, -162], [-171, -202], [-149, -238], [-118, -269], [-82, -291], [-42, -305], [0, -310], [42, -305], [82, -291], [118, -269], [149, -238], [171, -202], [185, -162], [190, -120], [190, 260], [0, 260], [0, 120], [0, -200], [0, -90], [-80, -90], [80, -90], [0, -90], [0, 120], [0, 260], [250, 260], [262, 200], [274, 260], [288, 190], [300, 260], [480, 260]];
  for (let k = 1; k < K.length; k++) { const [a, b] = [K[k - 1], K[k]], n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14)); for (let i = 0; i < n; i++) { const u = i / n; out.push([a[0] + (b[0] - a[0]) * u + Math.sin(out.length * 0.7) * 1.6, a[1] + (b[1] - a[1]) * u + Math.cos(out.length * 0.9) * 1.6]); } }
  out.push(K[K.length - 1]); return out;
});
