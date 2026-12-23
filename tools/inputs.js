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
exports.tvNames = function (cb) {
  require('child_process').execFile('luna-send', ['-n', '1', '-w', '3000', 'luna://com.webos.service.eim/getAllInputStatus', '{}'], { timeout: 5000 }, function (e, out) {
    var names = {};
    try { JSON.parse(out).devices.forEach(function (d) { if (exports.IDS.indexOf(d.id) >= 0) names[d.id] = String(d.label || ''); }); } catch (x) {}
    cb(names);
  });
};
// Written into the file that is there: the TV has that very file mounted over its own.
exports.splash = function (id, preset) {
  if (!fs.existsSync(SPLASH)) return;   // older TVs have no black screens
  ['astc', 'png'].forEach(function (ext) {
    fs.writeFileSync(path.join(SPLASH, 'HDMI-' + id.slice(-1) + '_splash.' + ext), fs.readFileSync(path.join(SPLASH, 'presets', (preset || 'plain') + '.' + ext)));
  });
};

// What the menu has recognised so far: a device that is off has no name.
function seen() {
  try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'app/mine/memory.js'), 'utf8').replace(/^[^{]*/, '').replace(/;\s*$/, '')).quickMenuSeen.is || {}; } catch (e) { return {}; }
}
// When the TV starts: the logo of a device that was recognised after the installation.
if (require.main === module && process.argv[2] === 'boot') {
  var chosen = exports.saved(), is = seen();
  exports.IDS.forEach(function (id) { var mine = chosen[id] || {}; if (!mine.preset && !mine.logo && exports.config.presets[is[id]]) exports.splash(id, is[id]); });
}
// At install: finds out what is connected, so nobody has to set anything up.
else if (require.main === module) exports.tvNames(function (names) {
  var saved = exports.saved(), is = seen();
  exports.save(saved);
  exports.IDS.forEach(function (id) {
    var mine = saved[id] || {};
    exports.splash(id, mine.preset || (mine.logo ? '' : exports.config.recognise(names[id]) || is[id]));
  });
});
