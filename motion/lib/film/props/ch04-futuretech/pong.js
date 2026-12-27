/* ch04-futuretech prop "pong": the oldest video game as a flat sheet of light: a frame, a dashed net, two bats and the ball
   with the trail it left. The cloud is built once; the kit's camera turns it. */
F.prop("ch04-futuretech", "pong", (P, R, ring, api) => {
  const X = 290, Y = 190, line = (x0, y0, x1, y1, n, z = 0) => { for (let k = 0; k <= n; k++) P.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, z]); };
  for (const z of [-10, 10]) { line(-X, -Y, X, -Y, 110, z); line(X, -Y, X, Y, 76, z); line(X, Y, -X, Y, 110, z); line(-X, Y, -X, -Y, 76, z); }
  for (let k = 0; k < 9; k++) line(0, -Y + 14 + k * 41, 0, -Y + 34 + k * 41, 9);
  const bat = (x, y) => { for (let i = 0; i <= 5; i++) line(x - 11 + i * 4.4, y - 58, x - 11 + i * 4.4, y + 58, 34); };
  bat(-X + 44, 40); bat(X - 44, -70);
  const ball = (x, y, r, n) => { for (let k = 0; k < n; k++) { const a = R() * api.TAU, q = Math.sqrt(R()) * r; P.push([x + Math.cos(a) * q, y + Math.sin(a) * q, (R() - 0.5) * 8]); } };
  ball(150, -20, 25, 260); for (let k = 1; k < 9; k++) ball(150 - k * 40, -20 + (k < 5 ? k * 38 : (8 - k) * 38 + 0), 11 - k * 0.8, 30 - k * 2);
});
