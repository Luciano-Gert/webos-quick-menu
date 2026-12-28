/* A QR code for an address: as large as the text needs (up to 1270 letters), level L, mask 0. Returns rows of true and false. */
function qr(text) {
  // Per size (version 1 to 25): bytes of error correction in each block, and how many blocks
  var EC = [7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26], BLOCKS = [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12];
  var v = 0, m = [], fixed = [], N, total, data, i, r, c;
  function marks() { return v < 2 ? 0 : Math.floor(v / 7) + 2; }
  do {
    if (++v > 25) throw new Error('too long');
    var a = marks(), room = (16 * v + 128) * v + 64 - (a ? (25 * a - 10) * a - 55 : 0) - (v >= 7 ? 36 : 0);
    total = room >> 3; data = total - EC[v - 1] * BLOCKS[v - 1];
  } while (text.length + (v < 10 ? 2 : 3) > data);
  N = v * 4 + 17;
  for (r = 0; r < N; r++) { m.push([]); fixed.push([]); }
  function set(r, c, on) { if (r >= 0 && c >= 0 && r < N && c < N) { m[r][c] = !!on; fixed[r][c] = true; } }
  for (i = 8; i < N - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  [[3, 3], [3, N - 4], [N - 4, 3]].forEach(function (at) {   // the three corners, with their white edge
    for (r = -4; r <= 4; r++) for (c = -4; c <= 4; c++) { var d = Math.max(Math.abs(r), Math.abs(c)); set(at[0] + r, at[1] + c, d !== 2 && d !== 4); }
  });
  var step = a ? Math.ceil((v * 4 + 4) / (a * 2 - 2)) * 2 : 0, line = a ? [6] : [];
  for (i = a - 2; i >= 0; i--) line.push(N - 7 - i * step);
  line.forEach(function (y, k) { line.forEach(function (x, n) {
    if ((!k && (!n || n === a - 1)) || (!n && k === a - 1)) return;   // the corners are there already
    for (r = -2; r <= 2; r++) for (c = -2; c <= 2; c++) set(y + r, x + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
  }); });
  '111011111000100'.split('').forEach(function (b, i) {   // level and mask, twice
    b = b === '1';
    if (i < 8) set(8, i < 6 ? i : i + 1, b); else set(i === 8 ? 7 : 14 - i, 8, b);
    if (i < 7) set(N - 1 - i, 8, b); else set(8, N - 15 + i, b);
  });
  set(N - 8, 8, true);
  if (v >= 7) {   // the size, twice
    var rest = v; for (i = 0; i < 12; i++) rest = (rest << 1) ^ ((rest >> 11) * 0x1F25);
    var size = v << 12 | rest;
    for (i = 0; i < 18; i++) { var on = size >> i & 1; set(Math.floor(i / 3), N - 11 + i % 3, on); set(N - 11 + i % 3, Math.floor(i / 3), on); }
  }
  // The text as bytes, filled up, cut into blocks that each get their error correction
  function binary(n, digits) { n = n.toString(2); while (n.length < digits) n = '0' + n; return n; }
  var bits = '0100' + binary(text.length, v < 10 ? 8 : 16), bytes = [], pad = 0;
  for (i = 0; i < text.length; i++) bits += binary(text.charCodeAt(i), 8);
  bits += '0000';
  for (i = 0; i < bits.length; i += 8) bytes.push(parseInt((bits.slice(i, i + 8) + '0000000').slice(0, 8), 2));
  while (bytes.length < data) bytes.push(pad++ % 2 ? 17 : 236);
  function times(a, b) { var p = 0; while (b) { if (b & 1) p ^= a; a = a & 128 ? (a << 1) ^ 285 : a << 1; b >>= 1; } return p; }
  var g = [1], root = 1, ecs = EC[v - 1], count = BLOCKS[v - 1], blocks = [], checks = [], all = [], from = 0, short = Math.floor(data / count);
  for (i = 0; i < ecs; i++) { g = g.concat(0).map(function (x, k) { return x ^ (k ? times(g[k - 1], root) : 0); }); root = times(root, 2); }
  for (var b = 0; b < count; b++) {
    var part = bytes.slice(from, from += short + (b >= count - data % count ? 1 : 0)), ec = part.concat(g.slice(1).map(function () { return 0; }));
    for (i = 0; i < part.length; i++) if (ec[i]) { var f = ec[i]; g.forEach(function (x, k) { ec[i + k] ^= times(x, f); }); }
    blocks.push(part); checks.push(ec.slice(part.length));
  }
  for (i = 0; i <= short; i++) blocks.forEach(function (p) { if (i < p.length) all.push(p[i]); });
  for (i = 0; i < ecs; i++) checks.forEach(function (p) { all.push(p[i]); });
  var n = 0, up = true;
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
qr.draw = function (c, text, size) {
  var g = c.getContext('2d'), m = qr(text), z = Math.floor(size / (m.length + 8));   // four empty squares around it, as phones expect
  c.width = c.height = z * (m.length + 8);
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000';
  m.forEach(function (row, y) { row.forEach(function (on, x) { if (on) g.fillRect((x + 4) * z, (y + 4) * z, z, z); }); });
};
