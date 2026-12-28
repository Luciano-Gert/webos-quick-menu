/* The settings this TV shows in LG's menus and this menu does not know, for the report: only their names, no values.   node missing.js */
'use strict';
var fs = require('fs'), path = require('path'), run = require('child_process').execFile, APP = path.join(__dirname, '../app/');
var S = 'luna://com.webos.service.settings/', known = {}, code = '', cats = [];
try { code = ['menu.js', 'tv.js'].map(function (f) { return fs.readFileSync(APP + f, 'utf8'); }).join('\n'); } catch (e) {}
var win = {};
new Function('window', fs.readFileSync(APP + 'pages.js', 'utf8'))(win);
win.PAGES.forEach(function (page) { page.rows.forEach(function (r) {
  if (!r.c || /^(net|menu|ambient)$/.test(r.c)) return;
  if (cats.indexOf(r.c) < 0) cats.push(r.c);
  (r.needs || [r.k]).forEach(function (k) { known[k] = 1; });
}); });

function ask(method, params, then) {
  run('luna-send', ['-w', '4000', '-n', '1', S + method, JSON.stringify(params)], { maxBuffer: 4e6 }, function (e, out) { var r = {}; try { r = JSON.parse(out) || {}; } catch (x) {} then(r); });
}
// One for all four inputs is enough
function short(k) { return k.replace(/_?HDMI[1-4]$/i, ''); }
var found = [], left = cats.length;
cats.forEach(function (c) {
  ask('getSystemSettings', { category: c }, function (r) {
    var keys = Object.keys(r.settings || {}).filter(function (k) { return !known[k] && !new RegExp('\\b' + k + '\\b').test(code); });
    if (!keys.length) return end();
    ask('getSystemSettingDesc', { category: c, keys: keys }, function (d) {
      (d.results || []).forEach(function (x) {
        var v = x.values || {}, some = (v.arrayExt || v.array || []).length > 1 || v.range && v.range.max !== undefined;
        if (some && (x.ui || {}).visible !== false && found.indexOf(short(x.key)) < 0) found.push(short(x.key));
      });
      end();
    });
  });
});
function end() { if (!--left && found.length) console.log('Not in the menu: ' + found.sort().join(' ')); }
