/* ch04-futuretech prop "pong-miss": the same game a moment too late: the ball is already past the bat, and noise fills the field. */
F.prop("ch04-futuretech", "pong-miss", (P, R, ring, api) => {
  const X = 290, Y = 190, line = (x0, y0, x1, y1, n, z = 0) => { for (let k = 0; k <= n; k++) P.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, z]); };
  for (const z of [-10, 10]) { line(-X, -Y, X, -Y, 110, z); line(X, -Y, X, Y, 76, z); line(X, Y, -X, Y, 110, z); line(-X, Y, -X, -Y, 76, z); }
  const bat = (x, y) => { for (let i = 0; i <= 5; i++) line(x - 11 + i * 4.4, y - 58, x - 11 + i * 4.4, y + 58, 34); };
  bat(-X + 44, 40); bat(X - 66, -110);
  for (let k = 0; k < 260; k++) { const a = R() * api.TAU, q = Math.sqrt(R()) * 25; P.push([X + 6 + Math.cos(a) * q, 92 + Math.sin(a) * q, (R() - 0.5) * 8]); }
  for (let k = 1; k < 9; k++) for (let i = 0; i < 26 - k * 2; i++) P.push([X + 6 - k * 38 + (R() - 0.5) * 18, 92 - k * 22 + (R() - 0.5) * 18, 0]);
  for (let k = 0; k < 900; k++) P.push([(R() - 0.5) * 2 * X, (R() - 0.5) * 2 * Y, (R() - 0.5) * 60]);   // the noise the cells get
});
