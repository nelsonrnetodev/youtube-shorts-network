/* ch04-futuretech prop "blurry-movie": a monitor showing a coarse picture rebuilt from signals: a tree on a hill in big soft
   blocks, brighter where more points fall. Illustrative scene. The cloud is built once; the kit's camera turns it. */
F.prop("ch04-futuretech", "blurry-movie", (P, R, ring, api) => {
  const X = 290, Y = 205, OY = -60;
  const line = (x0, y0, x1, y1, n, z = 0) => { for (let k = 0; k <= n; k++) P.push([x0 + (x1 - x0) * k / n, OY + y0 + (y1 - y0) * k / n, z]); };
  for (const [q, z] of [[0, -8], [0, 8], [10, 0]]) { line(-X - q, -Y - q, X + q, -Y - q, 116, z); line(-X - q, Y + q, X + q, Y + q, 116, z); line(-X - q, -Y - q, -X - q, Y + q, 82, z); line(X + q, -Y - q, X + q, Y + q, 82, z); }
  for (const x of [-7, 0, 7]) line(x, Y + 12, x, Y + 88, 18); for (const y of [88, 95]) line(-105, Y + y, 105, Y + y, 48);
  // the picture: 0 dark, 1 faint, 2 mid, 3 bright; one letter is one block
  const pic = [
    "0000000000000000",
    "0000012321000000",
    "0000133333100000",
    "0001333333210330",
    "0001233333210330",
    "0000123332100000",
    "0000001310000000",
    "0000000300000000",
    "0000001310001111",
    "1111112321222222",
    "2222222222222222"];
  const bw = (2 * X - 28) / 16, bh = (2 * Y - 28) / 11, count = [1, 5, 11, 25];
  pic.forEach((row, j) => [...row].forEach((v, i) => {
    const n = count[+v], x0 = -X + 14 + i * bw, y0 = OY - Y + 14 + j * bh, c = Math.ceil(Math.sqrt(n));
    for (let k = 0; k < n; k++) P.push([x0 + ((k % c) + 0.5) / c * (bw - 6) + (R() - 0.5) * 3, y0 + (Math.floor(k / c) + 0.5) / c * (bh - 6) + (R() - 0.5) * 3, (R() - 0.5) * 6]);
  }));
  for (const p of P) for (let i = 0; i < 3; i++) p[i] *= 0.82;   // a little smaller than the box, so the swinging camera never cuts the picture
});
