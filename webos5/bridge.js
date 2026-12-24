/* Older TVs only. A web app that is not part of the system is refused by LG's settings service, so the page asks
   this small root service instead, over loopback. It only passes calls to the services the menu uses,
   and writes the one file with what the menu remembers.
   usage: node bridge.js <token-file> <memory-file>   (listens on 127.0.0.1:1843) */
'use strict';
var http = require('http'), fs = require('fs'), spawn = require('child_process').spawn, url = require('url');
var TOKEN = fs.readFileSync(process.argv[2], 'utf8').trim(), PORT = 1843, MEMORY = process.argv[3], START = 'window.MENU_MEMORY = ';
var ALLOWED = ['com.webos.settingsservice', 'com.webos.applicationManager', 'com.webos.service.connectionmanager', 'com.webos.service.wifi',
  'com.webos.service.btaudiosrc', 'com.webos.service.eim', 'com.webos.service.tvpower', 'com.webos.service.oledepl',
  'com.webos.service.panelcontroller', 'com.webos.service.tv.systemproperty', 'com.webos.service.tvReservationAgent'];

function allowed(uri) {
  var m = /^luna:\/\/([A-Za-z0-9.]+)\/[A-Za-z0-9\/]+$/.exec(uri);
  return !!m && ALLOWED.indexOf(m[1]) >= 0;
}
// The page sends its memory at every closing, and when one of its own settings changes. It is written when a setting or an input is new, otherwise now and then.
function read(text) {
  if (text.indexOf(START) !== 0) throw new Error('not a memory');
  return JSON.parse(text.slice(START.length).replace(/;\s*$/, ''));
}
function essence(m) { var s = m.quickMenuSeen || {}; return JSON.stringify([m.quickMenu, Object.keys(s.by || {}), s.last, s.is]); }
function remember(text) {
  var m = read(text);
  try { if (Date.now() - fs.statSync(MEMORY).mtime.getTime() < 600000 && essence(read(fs.readFileSync(MEMORY, 'utf8'))) === essence(m)) return; } catch (e) {}
  text = JSON.stringify({ quickMenu: m.quickMenu, quickMenuSeen: m.quickMenuSeen }).replace(/[<\u2028\u2029]/g, function (c) { return '\\u' + ('000' + c.charCodeAt(0).toString(16)).slice(-4); });
  fs.writeFileSync(MEMORY + '.new', START + text + ';\n'); fs.renameSync(MEMORY + '.new', MEMORY);
}
function reply(res, code, text) { res.writeHead(code, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' }); res.end(text); }

http.createServer(function (req, res) {
  var q = url.parse(req.url, true);
  if (req.method === 'OPTIONS') return reply(res, 204, '');
  if (req.method !== 'POST' || (q.pathname !== '/luna' && q.pathname !== '/memory') || q.query.t !== TOKEN) return reply(res, 403, 'no');
  var body = ''; req.setEncoding('utf8');
  req.on('data', function (c) { body += c; if (body.length > 65536) req.destroy(); });
  req.on('end', function () {
    var m;
    if (q.pathname === '/memory') { try { remember(body); } catch (e) { return reply(res, 400, 'not kept'); } return reply(res, 200, 'ok'); }
    try { m = JSON.parse(body); } catch (e) { return reply(res, 400, 'bad json'); }
    var uri = 'luna://' + m.uri;
    if (!allowed(uri)) return reply(res, 200, '{"returnValue":false,"errorText":"service not allowed"}');
    var payload = JSON.stringify(m.payload || {});
    // -n 1: one answer then exit. A subscription keeps answering until the page hangs up (-i is interactive: no limit).
    // Connecting to a network takes the TV longer than its other answers, so the page can ask for up to a minute.
    var args = m.subscribe ? ['-i', uri, payload] : ['-w', String(Math.min(60000, Math.max(5000, +m.wait || 0))), '-n', '1', uri, payload];
    var p = spawn('luna-send', args, { stdio: ['ignore', 'pipe', 'ignore'] });
    res.writeHead(200, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' });
    p.stdout.pipe(res);
    p.on('close', function () { res.end(); });
    if (m.subscribe) res.on('close', function () { p.kill(); });   // a single call is finished also when the menu has closed
  });
}).listen(PORT, '127.0.0.1');
