/* The inputs as the scripts on the TV see them: known devices, saved choices, the TV's names, and the black screens.
   Everything here has to run on old TVs too: no modern syntax. */
'use strict';
var fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
var SPLASH = path.join(ROOT, 'splash'), FILE = path.join(ROOT, 'app/mine/inputs.js'), START = 'window.MENU_MINE = ';
var box = { window: {} };
require('vm').runInNewContext(fs.readFileSync(path.join(ROOT, 'app/config.js'), 'utf8'), box);

exports.IDS = ['HDMI_1', 'HDMI_2', 'HDMI_3', 'HDMI_4'];
exports.config = box.window.MENU_CONFIG;
exports.saved = function () {
  try { return JSON.parse(fs.readFileSync(FILE, 'utf8').replace(START, '').replace(/;\s*$/, '')); } catch (e) { return {}; }
};
// The old file or the new one, whole, even if the power goes out in between.
exports.write = function (file, data, mode) {
  fs.writeFileSync(file + '.new', data);
  if (mode) fs.chmodSync(file + '.new', mode);
  var fd = fs.openSync(file + '.new', 'r+'); fs.fsyncSync(fd); fs.closeSync(fd);
  fs.renameSync(file + '.new', file);
};
exports.save = function (inputs) { exports.write(FILE, START + JSON.stringify(inputs).replace(/</g, '\\u003c') + ';\n'); };
// The names typed in Glasshouse for its home, so that nobody types them twice. It keeps them by port ("hdmi2"), or by port and
// device ("hdmi3:switch").
exports.typed = function () {
  var all = {}, out = {};
  try { all = JSON.parse(fs.readFileSync(path.join(process.env.GLASSHOUSE || '/var/lib/tvweb', 'home.json'), 'utf8')).deviceNames || {}; } catch (e) {}
  exports.IDS.forEach(function (id) {
    var port = 'hdmi' + id.slice(-1), more = Object.keys(all).filter(function (k) { return k.indexOf(port + ':') === 0; }), name = all[port] || (more.length === 1 ? all[more[0]] : '');
    if (typeof name === 'string' && name.trim()) out[id] = name.trim().slice(0, 40);
  });
  return out;
};
// Into the menu. Returns whether they are new.
exports.takeNames = function () {
  var file = path.join(ROOT, 'app/mine/names.js'), text = 'window.MENU_NAMES = ' + JSON.stringify(exports.typed()).replace(/</g, '\\u003c') + ';\n', was = '';
  try { was = fs.readFileSync(file, 'utf8'); } catch (e) {}
  if (was !== text) exports.write(file, text);
  return was !== text;
};
// What the TV itself calls them, also after a name from here was given to it
exports.tvNames = function (cb) {
  require('child_process').execFile('luna-send', ['-n', '1', '-w', '3000', 'luna://com.webos.service.eim/getAllInputStatus', '{}'], { timeout: 5000 }, function (e, out) {
    var names = {}, saved = exports.saved();
    try { JSON.parse(out).devices.forEach(function (d) { if (exports.IDS.indexOf(d.id) >= 0) names[d.id] = String((saved[d.id] || {}).was || d.label || ''); }); } catch (x) {}
    cb(names);
  });
};
// A name that is new is given to the TV as well, so that its home screen shows it too. Not every TV takes it: then only the menu has it.
// was: what the TV called the input before. It gets that back when the name is taken away here. keep: writes that down
// before anything is renamed, and says whether it could.
exports.rename = function (had, next, keep, cb) {
  function name(all, id) { return (all[id] || {}).name || ''; }
  var todo = exports.IDS.filter(function (id) { return name(had, id) !== name(next, id); });
  exports.IDS.forEach(function (id) { if (name(next, id) && had[id] && had[id].was !== undefined) next[id].was = had[id].was; });
  function one() {
    var id = todo.shift(), label = id && (name(next, id) || (had[id] || {}).was);
    if (!id) return cb();
    if (!label || (name(next, id) && next[id].was === undefined)) return one();   // no way back is known: left alone
    require('child_process').execFile('luna-send', ['-n', '1', '-w', '3000', 'luna://com.webos.service.eim/setDeviceInfo', JSON.stringify({ id: id, label: label })], { timeout: 5000 }, one);
  }
  if (!todo.length) { keep(); return cb(); }
  exports.tvNames(function (names) {
    todo.forEach(function (id) { if (name(next, id) && next[id].was === undefined && names[id]) next[id].was = names[id]; });
    if (keep()) one(); else cb();
  });
};
// Written into the file that is there: the TV has that very file mounted over its own.
exports.splash = function (id, preset) {
  if (!fs.existsSync(SPLASH)) return;   // older TVs have no black screens
  ['astc', 'png'].forEach(function (ext) {
    fs.writeFileSync(path.join(SPLASH, 'HDMI-' + id.slice(-1) + '_splash.' + ext), fs.readFileSync(path.join(SPLASH, 'presets', (preset || 'plain') + '.' + ext)));
  });
};

// What the menu remembers: its settings (quickMenu), and what it saw last (quickMenuSeen)
exports.memory = function () {
  var m = {};
  try { m = JSON.parse(fs.readFileSync(path.join(ROOT, 'app/mine/memory.js'), 'utf8').replace(/^[^{]*/, '').replace(/;\s*$/, '')); } catch (e) {}
  return { own: m.quickMenu || {}, seen: m.quickMenuSeen || {} };
};
// What it has recognised so far: a device that is off has no name.
function seen() { return exports.memory().seen.is || {}; }
// Glasshouse saved something. Only new names count.
if (require.main === module && process.argv[2] === 'names') console.log(exports.takeNames() ? 'changed' : 'same');
// When the TV starts: the logo of a device that was recognised after the installation.
else if (require.main === module && process.argv[2] === 'boot') {
  var chosen = exports.saved(), is = seen();
  exports.IDS.forEach(function (id) { var mine = chosen[id] || {}; if (!mine.preset && !mine.logo && exports.config.presets[is[id]]) exports.splash(id, is[id]); });
}
// At install: finds out what is connected, so nobody has to set anything up.
else if (require.main === module) exports.tvNames(function (names) {
  var saved = exports.saved(), is = seen(), typed = exports.typed();
  exports.save(saved); exports.takeNames();
  exports.IDS.forEach(function (id) {
    var mine = saved[id] || {};
    exports.splash(id, mine.preset || (mine.logo ? '' : exports.config.recognise(typed[id]) || exports.config.recognise(names[id]) || is[id]));
  });
});
