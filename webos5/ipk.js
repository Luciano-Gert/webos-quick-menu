/* Writes an IPK, which is an ar archive. The TV's ar can only read them. usage: node ipk.js <out.ipk> <file>... */
var fs = require('fs'), path = require('path');
function pad(s, n) { while (s.length < n) s += ' '; return s; }
var parts = [new Buffer('!<arch>\n')];
process.argv.slice(3).forEach(function (f) {
  var d = fs.readFileSync(f);
  parts.push(new Buffer(pad(path.basename(f), 16) + pad('0', 12) + pad('0', 6) + pad('0', 6) + pad('100644', 8) + pad(String(d.length), 10) + '`\n'), d);
  if (d.length % 2) parts.push(new Buffer('\n'));
});
fs.writeFileSync(process.argv[2], Buffer.concat(parts));
