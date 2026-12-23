/* A QR code for one short address (up to 53 letters): version 3, level L, mask 0. Returns rows of true and false. */
function qr(text) {
  var N = 29, m = [], fixed = [], i, r, c;
  for (r = 0; r < N; r++) { m.push([]); fixed.push([]); }
  function set(r, c, on) { if (r >= 0 && c >= 0 && r < N && c < N) { m[r][c] = !!on; fixed[r][c] = true; } }
  [[3, 3], [3, N - 4], [N - 4, 3]].forEach(function (at) {   // the three corners, with their white edge
    for (r = -4; r <= 4; r++) for (c = -4; c <= 4; c++) { var d = Math.max(Math.abs(r), Math.abs(c)); set(at[0] + r, at[1] + c, d !== 2 && d !== 4); }
  });
  for (r = -2; r <= 2; r++) for (c = -2; c <= 2; c++) set(22 + r, 22 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
  for (i = 8; i < N - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  '111011111000100'.split('').forEach(function (b, i) {   // level and mask, twice
    b = b === '1';
    if (i < 8) set(8, i < 6 ? i : i + 1, b); else set(i === 8 ? 7 : 14 - i, 8, b);
    if (i < 7) set(N - 1 - i, 8, b); else set(8, N - 15 + i, b);
  });
  set(N - 8, 8, true);
  // The text as bytes, filled up to 55, then 15 bytes of error correction
  var bits = '0100' + ('0000000' + text.length.toString(2)).slice(-8), bytes = [], ec = [], pad = 0;
  for (i = 0; i < text.length; i++) bits += ('0000000' + text.charCodeAt(i).toString(2)).slice(-8);
  bits += '0000';
  for (i = 0; i < bits.length; i += 8) bytes.push(parseInt((bits.slice(i, i + 8) + '0000000').slice(0, 8), 2));
  if (bytes.length > 55) throw new Error('too long');
  while (bytes.length < 55) bytes.push(pad++ % 2 ? 17 : 236);
  function times(a, b) { var p = 0; while (b) { if (b & 1) p ^= a; a = a & 128 ? (a << 1) ^ 285 : a << 1; b >>= 1; } return p; }
  var g = [1], root = 1;
  for (i = 0; i < 15; i++) { g = g.concat(0).map(function (x, k) { return x ^ (k ? times(g[k - 1], root) : 0); }); root = times(root, 2); }
  ec = bytes.concat(g.slice(1).map(function () { return 0; }));
  for (i = 0; i < 55; i++) if (ec[i]) { var f = ec[i]; g.forEach(function (x, k) { ec[i + k] ^= times(x, f); }); }
  var all = bytes.concat(ec.slice(55)), n = 0, up = true;
  for (c = N - 1; c > 0; c -= 2, up = !up) {
    if (c === 6) c--;
    for (i = 0; i < N; i++) [c, c - 1].forEach(function (x) {
      var y = up ? N - 1 - i : i;
      if (fixed[y][x]) return;
      m[y][x] = ((all[n >> 3] >> (7 - n % 8)) & 1) === 1; n++;
      if ((y + x) % 2 === 0) m[y][x] = !m[y][x];
    });
  }
  return m;
}
