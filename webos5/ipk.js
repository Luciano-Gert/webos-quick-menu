/* Writes an IPK, which is an ar archive. The TV's ar can only read them. usage: node ipk.js <out.ipk> <file>... */
var fs = require('fs'), path = require('path');
function pad(s, n) { while (s.length < n) s += ' '; return s; }
// Newer versions of node warn about "new Buffer", and the one on webOS 4 has nothing else
function bytes(s) { return Buffer.alloc ? Buffer.from(s) : new Buffer(s); }
var parts = [bytes('!<arch>\n')];
process.argv.slice(3).forEach(function (f) {
  var d = fs.readFileSync(f);
  parts.push(bytes(pad(path.basename(f), 16) + pad('0', 12) + pad('0', 6) + pad('0', 6) + pad('100644', 8) + pad(String(d.length), 10) + '`\n'), d);
  if (d.length % 2) parts.push(bytes('\n'));
});
fs.writeFileSync(process.argv[2], Buffer.concat(parts));
