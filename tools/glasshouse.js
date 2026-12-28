/* Until version 1.5.2 this project added marked lines to Glasshouse's own pages. This takes them out again, and nothing else.
   Prints "changed" when Glasshouse has to be restarted. Written for old TVs as well: no modern syntax. */
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm'), write = require('./inputs.js').write;
var G = process.env.GLASSHOUSE || '/var/lib/tvweb', TAG = 'WEBOS-QUICK-MENU', changed = false;
['assets/home.html', 'assets/ui.html', 'lib/home.js', 'lib/routes.js'].forEach(function (name) {
  var f = path.join(G, name), was, s;
  try { was = fs.readFileSync(f, 'utf8'); } catch (e) { return; }
  s = was.replace(new RegExp('^.*/\\* ' + TAG + ' \\*/\\r?\\n', 'gm'), '').replace(new RegExp('<!-- ' + TAG + ' -->[\\s\\S]*?<!-- /' + TAG + ' -->\\r?\\n', 'g'), '')
    .replace(new RegExp('/\\* ' + TAG + ' \\*/.*?/\\* /' + TAG + ' \\*/', 'g'), '');
  if (s === was) return;
  if (/\.js$/.test(name)) try { new vm.Script('(function (exports, require, module) {' + s.replace(/^#!.*/, '') + '\n})'); } catch (e) { return console.log(name + ' left alone: ' + e.message); }
  write(f, s, fs.statSync(f).mode & 511); changed = true;
});
console.log(changed ? 'changed' : 'same');
