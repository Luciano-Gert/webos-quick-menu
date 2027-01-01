/* The Settings button, the Input button and Glasshouse, which can give them another job.
   usage: node button.js   says "button: glasshouse" if it did   |   node button.js input   says "glasshouse" if it has the Input button   |   node button.js take [input]   gives the Settings button, or the Input button, back to the TV, where it opens the menu */
'use strict';
var fs = require('fs'), path = require('path'), http = require('http'), G = process.env.GLASSHOUSE || '/var/lib/tvweb';
function read(name) { try { return JSON.parse(fs.readFileSync(path.join(G, name), 'utf8')) || {}; } catch (e) { return {}; } }

function has(key) { return typeof (read('remotekeys.json').keys || {})[key] === 'string'; }
if (process.argv[2] === 'input') { if (has('input')) console.log('glasshouse'); }
else if (process.argv[2] !== 'take') { if (has('settings')) console.log('button: glasshouse   (this menu can have it back: sh /var/lib/webos-quick-menu/install.sh button)'); }
else {
  // Glasshouse does it itself, as if it were chosen on its Remote tab: it also puts away what it had opened.
  var body = JSON.stringify({ key: process.argv[3] || 'settings', action: 'lg' });
  var q = http.request({ host: '127.0.0.1', port: read('config.json').port || 8080, path: '/api/remotekeys', method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': body.length } }, function (r) {
    var text = ''; r.setEncoding('utf8'); r.on('data', function (d) { text += d; });
    r.on('end', function () { var a = {}; try { a = JSON.parse(text); } catch (e) {} end(a.ok === true ? '' : a.error || 'no answer'); });
  });
  q.setTimeout(20000, function () { end('no answer'); }); q.on('error', function (e) { end(e.message); }); q.end(body);
}
function end(wrong) { console.log(wrong ? 'Glasshouse: ' + wrong : 'on'); process.exit(wrong ? 1 : 0); }
