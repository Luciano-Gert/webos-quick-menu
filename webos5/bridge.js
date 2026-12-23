/* Older TVs only. A web app that is not part of the system is refused by LG's settings service, so the page asks
   this small root service instead, over loopback. It only passes calls to the services the menu uses.
   usage: node bridge.js <token-file>   (listens on 127.0.0.1:1843) */
'use strict';
var http = require('http'), fs = require('fs'), spawn = require('child_process').spawn, url = require('url');
var TOKEN = fs.readFileSync(process.argv[2], 'utf8').trim(), PORT = 1843;
var ALLOWED = ['com.webos.settingsservice', 'com.webos.applicationManager', 'com.webos.service.connectionmanager', 'com.webos.service.wifi',
  'com.webos.service.btaudiosrc', 'com.webos.service.eim', 'com.webos.service.tvpower', 'com.webos.service.oledepl',
  'com.webos.service.panelcontroller', 'com.webos.service.tv.systemproperty'];

function allowed(uri) {
  var m = /^luna:\/\/([A-Za-z0-9.]+)\/[A-Za-z0-9\/]+$/.exec(uri);
  return !!m && ALLOWED.indexOf(m[1]) >= 0;
}
function reply(res, code, text) { res.writeHead(code, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' }); res.end(text); }

http.createServer(function (req, res) {
  var q = url.parse(req.url, true);
  if (req.method === 'OPTIONS') return reply(res, 204, '');
  if (req.method !== 'POST' || q.pathname !== '/luna' || q.query.t !== TOKEN) return reply(res, 403, 'no');
  var body = '';
  req.on('data', function (c) { body += c; if (body.length > 65536) req.destroy(); });
  req.on('end', function () {
    var m;
    try { m = JSON.parse(body); } catch (e) { return reply(res, 400, 'bad json'); }
    var uri = 'luna://' + m.uri;
    if (!allowed(uri)) return reply(res, 200, '{"returnValue":false,"errorText":"service not allowed"}');
    var payload = JSON.stringify(m.payload || {});
    // -n 1: one answer then exit. A subscription keeps answering until the page hangs up (-i is interactive: no limit).
    var args = m.subscribe ? ['-i', uri, payload] : ['-w', '5000', '-n', '1', uri, payload];
    var p = spawn('luna-send', args, { stdio: ['ignore', 'pipe', 'ignore'] });
    res.writeHead(200, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' });
    p.stdout.pipe(res);
    p.on('close', function () { res.end(); });
    res.on('close', function () { p.kill(); });
  });
}).listen(PORT, '127.0.0.1');
