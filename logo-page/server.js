/* The logo page. alone.js is the server around it, and knows who may in. Up to 1.5.2 Glasshouse could be that too, with its own
   password, and where it was it still is.
   Written for old TVs as well: no modern syntax. */
'use strict';
var fs = require('fs'), path = require('path'), child = require('child_process'), inputs = require('../tools/inputs.js');
var ROOT = path.join(__dirname, '..'), APP = path.join(ROOT, 'app'), MINE = path.join(APP, 'mine');
var TYPES = { '.png': 'image/png', '.svg': 'image/svg+xml', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.ttf': 'font/ttf', '.json': 'application/json' };

function answer(res, code, body, type) {
  res.writeHead(code, { 'Content-Type': type || TYPES['.json'], 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(type ? body : JSON.stringify(body));
}
function file(res, f) {
  fs.readFile(f, function (e, d) { if (e) answer(res, 404, { ok: false, error: 'not found' }); else answer(res, 200, d, TYPES[path.extname(f)]); });
}
// What the page sent for one input, reduced to what is allowed. png: a new picture, still to be written.
function clean(id, want, had) {
  var o = {}, name = String(want.name || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 40), h = Math.round(Number(want.h));
  if (name) o.name = name;
  if (h >= 24 && h <= 60) o.h = h;
  if (want.hidden === true) o.hidden = true;
  if (want.preset === 'plain' || Object.prototype.hasOwnProperty.call(inputs.config.presets, want.preset)) o.preset = want.preset;
  else if (typeof want.image === 'string') {
    var m = /^data:image\/png;base64,([A-Za-z0-9+\/=]+)$/.exec(want.image), png = m && (Buffer.from ? Buffer.from(m[1], 'base64') : new Buffer(m[1], 'base64'));
    if (!png || png.length > 400000 || png.toString('hex', 0, 8) !== '89504e470d0a1a0a') throw new Error('This picture cannot be used.');
    o.png = png; o.logo = 'mine/' + id + '.png?' + Date.now();
  } else if (want.keep && had && had.logo) o.logo = had.logo;
  return o;
}
// What is in the quick menu: what was sent from here last, unless the menu took that over already and may have been arranged there since
function arranged() {
  var m = inputs.memory(), sent = inputs.saved().quick, own = m.own, late = sent && sent.at !== own.quickAt;
  return { quick: late ? sent.lists : own.quick, pins: late && !sent.lists ? [] : own.pins || [], ambient: own.ambient, offered: m.seen.offered || [] };
}
// Lists of names of settings, and nothing else. None at all: as it came.
function lists(want) {
  var out = {};
  if (!want) return undefined;
  [['tv', /^[a-zA-Z]+\.\w{1,60}$/], ['game', /^[a-zA-Z]+\.\w{1,60}$/], ['inputs', /^HDMI_[1-4]$/]].forEach(function (l) {
    if (Array.isArray(want[l[0]])) out[l[0]] = want[l[0]].filter(function (id, i, all) { return typeof id === 'string' && l[1].test(id) && all.indexOf(id) === i; }).slice(0, 20);
  });
  return out;
}
function save(body, cb) {
  var had = inputs.saved(), next = {};
  try {
    inputs.IDS.forEach(function (id) { if (body.inputs && body.inputs[id]) next[id] = clean(id, body.inputs[id], had[id]); });
    inputs.IDS.forEach(function (id) {
      var o = next[id];
      if (!o) return;
      if (o.png) { inputs.write(path.join(MINE, id + '.png'), o.png); delete o.png; }
      if (o.preset || o.logo) inputs.splash(id, o.preset);
    });
    if (body.quick) next.quick = { at: Date.now(), lists: lists(body.quick.lists) }; else if (had.quick) next.quick = had.quick;
    inputs.save(next);
  } catch (e) { return cb({ ok: false, error: e.message }); }
  // A name that is new is given to the TV as well, so its home screen shows it too.
  inputs.tvNames(function (names) {
    var todo = inputs.IDS.filter(function (id) { return next[id] && next[id].name && next[id].name !== names[id]; });
    (function one() { var id = todo.shift(); if (id) inputs.rename(id, next[id].name, one); else reload(cb); })();
  });
}
function reload(cb) {
  if (!fs.existsSync(path.join(ROOT, 'quick-menu.sh'))) {   // older TVs: closed, it is loaded again by itself (webos5/bridge.js)
    child.spawn('luna-send', ['-n', '1', 'luna://com.webos.applicationManager/closeByAppId', '{"id":"io.github.lucianogert.quickmenu.panel"}'], { stdio: 'ignore' }).on('error', function () {});
    return cb({ ok: true, reloaded: true });
  }
  child.execFile('sh', [path.join(ROOT, 'quick-menu.sh'), 'reload'], { timeout: 15000 }, function (e) {
    cb({ ok: true, reloaded: !e });
  });
}

// ctx: what the server around it lends: allowed (may this visitor in?), body (reads a JSON body, refusing other websites)
exports.handle = function (req, res, p, ctx) {
  var m;
  if (p === '/quick-menu' || p === '/quick-menu/') return file(res, path.join(__dirname, 'form.html'));
  if ((m = /^\/quick-menu\/((?:config|languages|labels|pages)\.js|languages\/[a-z]+\.js|(?:logos|fonts)\/[\w-]+\.(?:png|svg|ttf))$/.exec(p))) return file(res, path.join(APP, m[1]));
  if (!ctx.allowed) return answer(res, 401, { ok: false, error: ctx.refused || 'password' });
  if ((m = /^\/quick-menu\/(mine\/HDMI_[1-4]\.png)$/.exec(p))) return file(res, path.join(APP, m[1]));
  // The log that "Measure this TV" has written: to read, to copy, and as a file
  if (p === '/log' || p === '/quick-menu-log.txt') return fs.readFile(path.join(ROOT, 'state/measure.txt'), 'utf8', function (e, log) {
    if (e) return answer(res, 404, { ok: false, error: 'not found' });
    if (p !== '/log') { res.setHeader('Content-Disposition', 'attachment; filename="quick-menu-log.txt"'); return answer(res, 200, log, 'text/plain; charset=utf-8'); }
    fs.readFile(path.join(__dirname, 'log.html'), 'utf8', function (e, html) {
      answer(res, 200, String(html).replace('LOG', function () { return log.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }), TYPES['.html']);
    });
  });
  if (p === '/api/quick-menu/inputs' && req.method === 'GET') return inputs.tvNames(function (names) { answer(res, 200, { ok: true, inputs: inputs.saved(), tv: names, typed: inputs.typed(), menu: arranged() }); });
  if (p === '/api/quick-menu/inputs' && req.method === 'POST') return ctx.body(req, res, function (b) { save(b, function (r) { answer(res, r.ok ? 200 : 400, r); }); }, 2500000);
  answer(res, 404, { ok: false, error: 'not found' });
};
