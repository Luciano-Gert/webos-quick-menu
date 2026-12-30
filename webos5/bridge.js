/* Older TVs only. A web app that is not part of the system is refused by LG's settings service, so the page asks
   this small root service instead, over loopback. It only passes calls to the services the menu uses,
   and writes the one file with what the menu remembers. With the menu's id it also keeps the menu loaded, see below.
   usage: node bridge.js <token-file> <memory-file> [app]   (listens on 127.0.0.1:1843) */
'use strict';
var http = require('http'), fs = require('fs'), spawn = require('child_process').spawn, url = require('url');
var TOKEN = fs.readFileSync(process.argv[2], 'utf8').trim(), PORT = 1843, MEMORY = process.argv[3], START = 'window.MENU_MEMORY = ';
var ALLOWED = ['com.webos.settingsservice', 'com.webos.applicationManager', 'com.webos.service.connectionmanager', 'com.webos.service.wifi',
  'com.webos.service.btaudiosrc', 'com.webos.service.eim', 'com.webos.service.tvpower', 'com.webos.service.oledepl',
  'com.webos.service.videooutput', 'com.webos.service.utp.extinputs', 'com.webos.service.panelcontroller', 'com.webos.service.tv.systemproperty', 'com.webos.service.tvReservationAgent', 'com.webos.service.tv.time'];

function allowed(uri) {
  var m = /^luna:\/\/([A-Za-z0-9.]+)\/[A-Za-z0-9\/]+$/.exec(uri);
  return !!m && ALLOWED.indexOf(m[1]) >= 0;
}
// The page sends its memory at every closing, and when one of its own settings changes. It is written when a setting or an input is new, otherwise now and then.
function read(text) {
  if (text.indexOf(START) !== 0) throw new Error('not a memory');
  return JSON.parse(text.slice(START.length).replace(/;\s*$/, ''));
}
function essence(m) { var s = m.quickMenuSeen || {}; return JSON.stringify([m.quickMenu, Object.keys(s.by || {}).sort(), s.last, s.is]); }
function remember(text) {
  var m = read(text);
  pointerOff = off(m);
  try { if (Date.now() - fs.statSync(MEMORY).mtime.getTime() < 600000 && essence(read(fs.readFileSync(MEMORY, 'utf8'))) === essence(m)) return; } catch (e) {}
  text = JSON.stringify({ quickMenu: m.quickMenu, quickMenuSeen: m.quickMenuSeen }).replace(/[<\u2028\u2029]/g, function (c) { return '\\u' + ('000' + c.charCodeAt(0).toString(16)).slice(-4); });
  fs.writeFileSync(MEMORY + '.new', START + text + ';\n'); fs.renameSync(MEMORY + '.new', MEMORY);
}
/* "Pointer in this menu" turned off: the menu keeps it out of sight, but is not there yet when the button is pressed. So the pointer is
   put away at once, with the key the TV sends itself when an arrow is pressed. Only on a remote that has this key. */
var HIDE = 1199, DEVICES = '/proc/bus/input/devices', INPUT = '/dev/input/', NARROW = process.arch === 'arm', pointerOff = false, remote = null;
function off(m) { return (m.quickMenu || {}).pointer === 'off'; }
try { pointerOff = off(read(fs.readFileSync(MEMORY, 'utf8'))); } catch (e) {}
function findRemote() {
  var bits = NARROW ? 32 : 64, size = NARROW ? 16 : 24, found = '';
  fs.readFileSync(DEVICES, 'utf8').split('\n\n').forEach(function (d) {
    var on = /event\d+/.exec(d), keys = (/B: KEY=(.*)/.exec(d) || ['', ''])[1].trim().split(' '), word = keys[keys.length - 1 - Math.floor(HIDE / bits)] || '';
    if (found || !on || !/Name="LGE M-RCU/.test(d)) return;
    word = word.slice(-1 - Math.floor(HIDE % bits / 4)); if (word.length > Math.floor(HIDE % bits / 4) && parseInt(word.charAt(0), 16) >> HIDE % 4 & 1) found = on[0];
  });
  return found && { file: INPUT + found, size: size };
}
function hidePointer() {
  if (!pointerOff) return;
  try {
    remote = remote || findRemote(); if (!remote) return;
    var n = remote.size, b = bytes(n * 4);
    [[1, HIDE, 1], [0, 0, 0], [1, HIDE, 0], [0, 0, 0]].forEach(function (x, i) { var at = (i + 1) * n - 8; b.writeUInt16LE(x[0], at); b.writeUInt16LE(x[1], at + 2); b.writeInt32LE(x[2], at + 4); });
    var fd = fs.openSync(remote.file, 'w'); try { fs.writeSync(fd, b, 0, b.length); } finally { fs.closeSync(fd); }
    note('pointer put away');
  } catch (e) { remote = null; }
}
function bytes(n) { if (Buffer.alloc) return Buffer.alloc(n); var b = new Buffer(n); b.fill(0); return b; }
// Everything started here ends with the bridge.
var running = [];
function send(args) {
  var p = spawn('luna-send', args, { stdio: ['ignore', 'pipe', 'ignore'] });
  running.push(p); p.on('close', function () { running.splice(running.indexOf(p), 1); });
  return p;
}
// What happened to the menu lately, for "Measure this TV" (tools/measure.js asks for it)
var events = [];
function note(what) { events.push([Date.now(), what]); if (events.length > 80) events.shift(); }
process.on('SIGTERM', function () { running.forEach(function (p) { p.kill(); }); process.exit(0); });

/* Loading the menu takes an older TV a second or more, and a hidden menu would keep the buttons of the remote. So the menu closes
   for good, and is loaded again out of sight a moment later: the next press finds it ready. Glasshouse opens its bars this way, on
   webOS 4 to 10 (lib/settingsbar.js and lib/barpress.js, MIT, Rory Gallagher), and the times below are the ones it found.
   - Short of memory, a TV closes such an app first. If that goes on, it is left alone for longer each time.
   - A press can get lost while the menu is still loading. The button's script tells of each press, and the menu of each one it got:
     what is missing is sent again, with the same number. */
var APP = process.argv[4], AFTER_START = 5000, AFTER_CLOSE = 1200, AGAIN = [700, 1500, 2500];
var there = null, since = 0, used = false, drops = 0, refused = 0, plan = null, look = null, got = 0, lost = null;
function ask(method, params, then) {
  var p = send(['-w', '5000', '-n', '1', 'luna://com.webos.applicationManager/' + method, JSON.stringify(params)]), text = '';
  p.stdout.on('data', function (d) { text += d; });
  p.on('close', function () { var r = {}; try { r = JSON.parse(text); } catch (e) {} if (then) then(r); });
}
function seconds() { return process.hrtime()[0]; }   // the TV's clock jumps when it is set
function later(ms) { clearTimeout(plan); plan = setTimeout(load, ms); }
function load() {
  if (there !== false) return;
  note('loads it');
  ask('launch', { id: APP, preload: 'full', params: { preload: 'full' } }, function (r) {
    note(r.returnValue ? 'load accepted' : 'load refused');
    if (!r.returnValue) return later(10000 * Math.min(6, ++refused));
    refused = 0;
    if (there === false) { clearTimeout(plan); plan = setTimeout(dropped, 3000); }   // it can be gone before it was ever seen
  });
}
function dropped() { note('dropped by the TV'); drops++; again(); }
function again() { later(drops < 2 ? AFTER_CLOSE : Math.min(30000, 5000 * Math.pow(2, drops - 2))); }
function watch() {
  var p = send(['-i', 'luna://com.webos.applicationManager/running', '{"subscribe":true}']);
  p.stdout.on('data', function () { clearTimeout(look); look = setTimeout(check, 50); });   // any word means that something changed
  p.on('close', function () { setTimeout(watch, 5000); });
}
function check() {
  ask('running', {}, function (r) {
    if (!Array.isArray(r.running)) return;
    var now = r.running.some(function (a) { return a.id === APP; }), first = there === null;
    if (now === there) return;
    note(now ? 'there' : 'gone');
    if (now) { there = true; since = seconds(); return clearTimeout(plan); }
    there = false;
    if (first) return later(AFTER_START);
    if (!used && seconds() - since < 30) return dropped();
    used = false; drops = 0; again();
  });
}
function pressed(n) {
  hidePointer();
  note('press ' + n);
  used = true; drops = 0;
  if (n <= got) return;   // the menu can be faster than the button's script
  if (lost) clearTimeout(lost);
  (function wait(i) {
    if (i < AGAIN.length) lost = setTimeout(function () { note('press sent again'); ask('launch', { id: APP, params: { press: n } }); wait(i + 1); }, AGAIN[i] - (AGAIN[i - 1] || 0));
    else console.log('press ' + n + ' never reached the menu');
  })(0);
}
function arrived(n) { note('got ' + n); used = true; if (n >= got) { got = n; clearTimeout(lost); } }
if (APP) watch();

// What a page watches, all over one answer that stays open: { id: { res, on: { n: process } } }. It ends with the page.
var pages = {};
function watchFor(id, res) {
  var w = pages[id] = { res: res, on: {} };
  // nosniff: or the browser holds the first answers back, to look at what kind of file this is
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Access-Control-Allow-Origin': '*' });
  res.write('[0,""]\n');
  res.on('close', function () { delete pages[id]; Object.keys(w.on).forEach(function (n) { w.on[n].kill(); }); });
}
function reply(res, code, text) { res.writeHead(code, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' }); res.end(text); }

http.createServer(function (req, res) {
  var q = url.parse(req.url, true);
  if (req.method === 'OPTIONS') return reply(res, 204, '');
  if (req.method !== 'POST' || ['/luna', '/watch', '/stop', '/memory', '/press', '/arrived', '/events'].indexOf(q.pathname) < 0 || q.query.t !== TOKEN) return reply(res, 403, 'no');
  if (q.pathname === '/press' || q.pathname === '/arrived') { (q.pathname === '/press' ? pressed : arrived)(+q.query.n || 0); return reply(res, 200, 'ok'); }
  if (q.pathname === '/events') return reply(res, 200, JSON.stringify(events));
  var body = ''; req.setEncoding('utf8');
  req.on('data', function (c) { body += c; if (body.length > 65536) req.destroy(); });
  req.on('end', function () {
    var m;
    if (q.pathname === '/memory') { try { remember(body); } catch (e) { return reply(res, 400, 'not kept'); } return reply(res, 200, 'ok'); }
    try { m = JSON.parse(body); } catch (e) { return reply(res, 400, 'bad json'); }
    if (q.pathname === '/watch') return watchFor(String(m.id), res);
    var w = pages[m.id];
    if (q.pathname === '/stop') { if (w && w.on[m.n]) { w.on[m.n].kill(); delete w.on[m.n]; } return reply(res, 200, 'ok'); }
    var uri = 'luna://' + m.uri;
    if (!allowed(uri)) return reply(res, 200, '{"returnValue":false,"errorText":"service not allowed"}');
    var payload = JSON.stringify(m.payload || {});
    if (m.n) {   // keeps answering until the page hangs up (-i is interactive: no limit)
      if (!w) return reply(res, 409, 'nobody is watching');
      var s = w.on[m.n] = send(['-i', uri, payload]);
      s.stdout.setEncoding('utf8'); s.stdout.on('data', function (d) { if (pages[m.id] === w) w.res.write(JSON.stringify([m.n, d]) + '\n'); });
      return reply(res, 200, 'ok');
    }
    // -n 1: one answer then exit.
    // Connecting to a network takes the TV longer than its other answers, so the page can ask for up to a minute.
    var p = send(['-w', String(Math.min(60000, Math.max(5000, +m.wait || 0))), '-n', '1', uri, payload]);
    res.writeHead(200, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' });
    p.stdout.pipe(res);
    p.on('close', function () { res.end(); });   // finished also when the menu has closed
  });
}).listen(PORT, '127.0.0.1');
