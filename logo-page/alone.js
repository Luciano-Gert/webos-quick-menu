/* The logo page without Glasshouse: a small server that runs only while it is needed, started by "install.sh page".
   Whoever wants in needs the number at the end of the address, which only the TV's screen shows.
   Written for old TVs as well: no modern syntax. */
'use strict';
var http = require('http'), os = require('os'), page = require('./server.js');
var PORT = 18442,   // 8080 is Glasshouse's, 8090 HyperHDR's
   IDLE = process.argv[2] === 'app' ? 20000 : 15 * 60000, code = String(100000 + parseInt(require('crypto').randomBytes(4).toString('hex'), 16) % 900000), wrong = 0, timer = 0;

// The app on the TV calls every few seconds while it is open, so this ends soon after the app does.
function stay() { clearTimeout(timer); timer = setTimeout(process.exit, IDLE); }
function address() {
  var all = os.networkInterfaces(), found = '';
  Object.keys(all).sort().forEach(function (n) {   // eth0 before wlan0; p2p is Wi-Fi Direct, nobody's network
    if (/^(eth|wlan)/.test(n)) all[n].forEach(function (a) { if (!found && (a.family === 'IPv4' || a.family === 4) && !a.internal) found = a.address; });
  });
  return found;
}
// Only this page itself may save: another website open on the same phone cannot send JSON here without being asked for its origin.
function body(req, res, cb, max) {
  var parts = [], size = 0, origin = req.headers.origin;
  function no(status, why) { res.writeHead(status, { 'Content-Type': 'application/json', Connection: 'close' }); res.end(JSON.stringify({ ok: false, error: why })); }
  if (!/^application\/json/.test(req.headers['content-type'] || '') || (origin && origin !== 'http://' + req.headers.host)) return no(403, 'not from this page');
  req.on('data', function (d) { size += d.length; if (size <= max) parts.push(d); });
  req.on('end', function () {
    if (size > max) return no(413, 'too large');
    var b; try { b = JSON.parse(Buffer.concat(parts).toString()); } catch (e) { return no(400, 'not readable'); }
    cb(b || {});
  });
}
http.createServer(function (req, res) {
  var u = req.url.split('?'), k = (/(?:^|&)k=(\d+)/.exec(u[1] || '') || [])[1];
  if (k === code) stay();   // nobody else keeps this open
  else if (k && ++wrong > 20) process.exit();   // somebody is guessing
  page.handle(req, res, u[0] === '/' ? '/quick-menu' : u[0], { allowed: k === code, refused: 'code', body: body });
}).on('error', function (e) { console.log('error ' + e.code); process.exit(1); })
  .listen(PORT, function () { var ip = address(); stay(); console.log(ip ? 'http://' + ip + ':' + PORT + '/?k=' + code + ' ' + process.pid : 'error network'); if (!ip) process.exit(1); });
