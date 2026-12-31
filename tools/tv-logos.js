/* The Dolby and ISF logos are not part of this project: they are drawn here from the font your own TV has.
   usage: node tv-logos.js [font.ttf]   Whatever is missing stays a word in the menu.
   What this TV calls its modes goes into the same file: see lg-names.js. */
'use strict';
var fs = require('fs'), path = require('path'), MINE = path.join(__dirname, '..', 'app', 'mine');
var FONT = process.argv[2] || '/usr/share/fonts/LG_Smart_UI_Dingbat.ttf';
var WHITE = '#ece7df';

function reader(b) {
  var at = {}, n = b.readUInt16BE(4), u16 = function (o) { return b.readUInt16BE(o); }, i16 = function (o) { return b.readInt16BE(o); };
  for (var i = 0; i < n; i++) { var o = 12 + i * 16; at[b.toString('ascii', o, o + 4)] = b.readUInt32BE(o + 8); }
  if (!at.cmap || !at.glyf || !at.loca || !at.head) throw new Error('not a TrueType font');
  var long = i16(at.head + 50) === 1, map = 0;
  for (i = 0; i < u16(at.cmap + 2); i++) { var s = at.cmap + b.readUInt32BE(at.cmap + 8 + i * 8); if (u16(s) === 4) map = s; }
  if (!map) throw new Error('no character table');
  function glyph(c) {
    var x2 = u16(map + 6), ends = map + 14, starts = ends + x2 + 2, deltas = starts + x2, ranges = deltas + x2;
    for (var k = 0; k < x2; k += 2) if (c <= u16(ends + k)) {
      if (c < u16(starts + k)) return 0;
      var r = u16(ranges + k); if (!r) return (c + u16(deltas + k)) & 0xffff;
      var g = u16(ranges + k + r + (c - u16(starts + k)) * 2); return g ? (g + u16(deltas + k)) & 0xffff : 0;
    }
    return 0;
  }
  var where = function (g) { return at.glyf + (long ? b.readUInt32BE(at.loca + g * 4) : u16(at.loca + g * 2) * 2); };
  function contours(g, depth) {
    var p = where(g), count, out = [], i; if (where(g + 1) === p) return out;
    count = i16(p); p += 10;
    if (count < 0) {   // made of other glyphs
      if (depth > 4) return out;
      for (var more = true; more;) {
        var fl = u16(p), sub = u16(p + 2), dx, dy, a = 1, d = 1; p += 4;
        if (fl & 1) { dx = i16(p); dy = i16(p + 2); p += 4; } else { dx = b.readInt8(p); dy = b.readInt8(p + 1); p += 2; }
        if (fl & 8) { a = d = i16(p) / 16384; p += 2; } else if (fl & 64) { a = i16(p) / 16384; d = i16(p + 2) / 16384; p += 4; } else if (fl & 128) throw new Error('rotated part');
        contours(sub, (depth || 0) + 1).forEach(function (c) { out.push(c.map(function (q) { return { x: q.x * a + dx, y: q.y * d + dy, on: q.on }; })); });
        more = !!(fl & 32);
      }
      return out;
    }
    var last = []; for (i = 0; i < count; i++, p += 2) last.push(u16(p));
    p += 2 + u16(p);
    var total = last[count - 1] + 1, flags = [], pts = [], v = 0;
    while (flags.length < total) { var f = b[p++], rep = f & 8 ? b[p++] : 0; do flags.push(f); while (rep--); }
    for (i = 0; i < total; i++) { if (flags[i] & 2) v += flags[i] & 16 ? b[p++] : -b[p++]; else if (!(flags[i] & 16)) { v += i16(p); p += 2; } pts.push({ x: v, y: 0, on: !!(flags[i] & 1) }); }
    for (i = 0, v = 0; i < total; i++) { if (flags[i] & 4) v += flags[i] & 32 ? b[p++] : -b[p++]; else if (!(flags[i] & 32)) { v += i16(p); p += 2; } pts[i].y = v; }
    last.forEach(function (e, n) { out.push(pts.slice(n ? last[n - 1] + 1 : 0, e + 1)); });
    return out;
  }
  return function (code) {
    var g = glyph(code); if (!g) return null;
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, r = Math.round, d = contours(g).filter(function (c) { return c.length > 1; }).map(function (c) {
      var mid = function (a, b) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }, n = c.length, k = 0, s, t;
      c.forEach(function (q) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); });
      while (k < n && !c[k].on) k++;
      if (k === n) { k = 0; s = mid(c[n - 1], c[0]); k = -1; } else s = c[k];
      t = 'M' + r(s.x) + ' ' + r(s.y);
      for (var j = 1; j <= n; j++) {
        var q = c[(k + j + n) % n]; if (q.on) { t += 'L' + r(q.x) + ' ' + r(q.y); continue; }
        var z = c[(k + j + 1 + n) % n], e = j === n ? s : z.on ? z : mid(q, z); if (z.on && j < n) j++;
        t += 'Q' + r(q.x) + ' ' + r(q.y) + ' ' + r(e.x) + ' ' + r(e.y);
      }
      return t + 'Z';
    }).join('');
    return d && { d: d, x: x0, y: y0, w: x1 - x0, h: y1 - y0, top: y1 };
  };
}
function word(g, color) {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + [g.x - 8, -g.top - 8, g.w + 16, g.h + 16].join(' ') + '" fill="' + color + '" stroke="' + color + '" stroke-width="16" stroke-linejoin="round"><path transform="scale(1,-1)" d="' + g.d + '"/></svg>';
}
function badge(g) {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1510 760"><defs><mask id="m"><rect width="1510" height="760" fill="#fff"/><path transform="translate(-7 736) scale(1 -1)" d="' + g.d + '" fill="#000" stroke="#000" stroke-width="6"/></mask></defs>' +
    '<rect x="40" y="40" width="1430" height="680" rx="96" fill="' + WHITE + '" mask="url(#m)"/><rect x="24" y="24" width="1462" height="712" rx="112" fill="none" stroke="' + WHITE + '" stroke-width="44"/></svg>';
}
var out = { tagLogos: {}, modeLogos: {} }, done = [], why = '';
try {
  var get = reader(fs.readFileSync(FONT));
  // Only shapes with the proportions these logos have: another font version may keep something else there.
  [['vision', 0xa5ae, '#b98cff'], ['atmos', 0xa5b1, '#6fb6ff'], ['dolby', 0xa5b2, '#6fb6ff']].forEach(function (l) {
    var g = get(l[1]); if (!g || g.w / g.h < 5.5 || g.w / g.h > 8.5) return;
    fs.writeFileSync(path.join(MINE, 'tv-' + l[0] + '.svg'), word(g, l[2])); out.tagLogos[l[0]] = 'mine/tv-' + l[0] + '.svg'; done.push(l[0]);
  });
  var isf = get(0xa54b);
  if (isf && Math.abs(isf.w - 1560) < 140 && isf.h > 600 && isf.h < 800) { fs.writeFileSync(path.join(MINE, 'tv-isf.svg'), badge(isf)); out.modeLogos = { expert1: 'mine/tv-isf.svg', expert2: 'mine/tv-isf.svg' }; done.push('isf'); }
} catch (e) { why = e.code === 'ENOENT' ? 'this TV does not have the font they are in' : e.message; }
// Who has the design for Glasshouse's home from version 1.5.2 or before is told once that it is no longer updated
try { if (fs.readFileSync((process.env.GLASSHOUSE || '/var/lib/tvweb') + '/assets/home.html', 'utf8').indexOf('WEBOS-QUICK-MENU') >= 0) out.oldHome = true; } catch (e) { /* no Glasshouse */ }
require('./lg-names.js').read(function (names, absent, outputs, year) {
  out.names = names; out.absent = absent; out.noOutputs = outputs; out.year = year;
  if (names.pictureMode.expert1) out.modeLogos = {};   // not an ISF mode on this TV
  fs.writeFileSync(path.join(MINE, 'tv.js'), 'window.MENU_TV = ' + JSON.stringify(out) + ';\n');
  console.log('logos from the TV: ' + (done.join(', ') || 'none, words are shown instead') + (why && ' (' + why + ')'));
});
