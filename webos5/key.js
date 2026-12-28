/* Older TVs only: the Settings button of the remote opens the menu, without another app.
   LG's window manager hands every button to a list of small scripts, one after the other, until one of them takes it. Ours stands
   before LG's and behind everybody else's: a button that Glasshouse gives another job keeps that job. The TV remembers the list.
   Glasshouse found this way and uses it on webOS 4 to 10 (lib/remotekeys.js, MIT, Rory Gallagher).
   usage: node key.js on <app> <token-file> <script> | off <script>     It ends with 2 if this TV has no such list.
          node key.js status <script>     for a report: is ours in the list, and what comes before it */
'use strict';
var fs = require('fs'), run = require('child_process').execFileSync;
var LIST = 'com.webos.surfacemanager.keyFilters', HANDLER = 'handleQuickMenuKeys', PORT = 1843;

function configd(method, params) {
  try { return JSON.parse(run('luna-send', ['-w', '5000', '-n', '1', 'luna://com.webos.service.config/' + method, JSON.stringify(params)], { stdio: ['ignore', 'pipe', 'ignore'], encoding: 'utf8' })); } catch (e) { return {}; }
}
function read() { var l = (configd('getConfigs', { configNames: [LIST] }).configs || {})[LIST]; return Array.isArray(l) ? l : null; }
function write(list) { var c = {}; c[LIST] = list; return configd('setConfigs', { configs: c }).returnValue === true; }

/* What the window manager runs. Every button comes through here, so an error hands it on. Each press has a number: the TV can deliver
   one twice, and the bridge sends one again that the menu did not get. Holding the button is another key, which stays LG's. */
function script(app, token) {
  return ['/* webOS Quick Menu: the Settings button opens it. Undo: sh /var/lib/webos-quick-menu/install.sh remove */',
    'var quickMenuPress = 0;',
    'function ' + HANDLER + '(key, pressed, autoRepeat) {',
    '    try {',
    '        if (key !== WebOS.Key_webOS_Settings) return KeyPolicy.NextPolicy;',
    '        if (pressed && !autoRepeat) {',
    '            quickMenuPress = Math.max(Date.now(), quickMenuPress + 1);',
    '            applicationManager.launch(' + JSON.stringify(app) + ', JSON.stringify({ "press": quickMenuPress }));',
    '            try {',
    '                var x = new XMLHttpRequest();',
    '                x.open("POST", "http://127.0.0.1:' + PORT + '/press?t=' + token + '&n=" + quickMenuPress);',
    '                x.send("");',
    '            } catch (e) {}',
    '        }',
    '        return KeyPolicy.Accepted;',
    '    } catch (e) {',
    '        return KeyPolicy.NextPolicy;',
    '    }',
    '}', ''].join('\n');
}

var on = process.argv[2] === 'on', file = process.argv[on ? 5 : 3], list = read();
function others(l) { return l.filter(function (e) { return !e || e.file !== file; }); }
function finish(code) { process.exit(code); }

if (process.argv[2] === 'status') {
  var ours = (list || []).map(function (e) { return (e || {}).file; }).indexOf(file), before = (list || []).slice(0, ours < 0 ? undefined : ours).map(function (e) { return String((e || {}).file); });
  console.log((!list ? 'this TV has no list for buttons' : ours < 0 ? 'our script is not in the list' : 'our script is number ' + (ours + 1) + ' of ' + list.length) + ', by others: ' +
    (before.filter(function (f) { return !/^\/usr\//.test(f); }).join(' ') || 'none'));
  finish(0);
}
if (!on) {
  // The file stays as long as the TV still names it
  if (list && others(list).length < list.length && !write(others(list))) finish(1);
  try { fs.unlinkSync(file); } catch (e) {}
  finish(0);
}
if (!list) { console.log('this TV has no list for buttons'); finish(2); }
var text = script(process.argv[3], fs.readFileSync(process.argv[4], 'utf8').trim()), now = '', there = others(list).length < list.length;
try { now = fs.readFileSync(file, 'utf8'); } catch (e) {}
// Every change makes the TV load all of these scripts again, which can bring up LG's own quick settings: only when it is needed.
if (there && now === text) finish(0);
list = others(list);
if (there && !write(list)) finish(1);   // the same list again is not a change, so ours goes out before it comes back
fs.writeFileSync(file, text); fs.chmodSync(file, 420);   // 0644
// What people added lies on the part of the TV that can be written, LG's own does not
var at = 0; while (at < list.length && /^\/(var|home|media|tmp)\//.test((list[at] || {}).file)) at++;
write(list.slice(0, at).concat({ file: file, handler: HANDLER }, list.slice(at)));
var after = read(); after = !!after && others(after).length < after.length;
if (!after) console.log('the TV did not take our script for the button');
finish(after ? 0 : 2);
