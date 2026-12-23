/* How long the quick menu takes from the press of the button until it is on the screen. It knows nothing about the menu, so
   LG's own and this one are measured alike: it presses Settings and photographs the interface about 50 times a second.
   On the TV, as root, with nothing else on the screen: node speed.js [openings] [button ...]
   Not during a game: the frame rate in this menu keeps changing, and would count as not complete.
   With buttons, it times the full settings instead: from the last of these buttons, pressed in the open quick menu.
   For this menu: node speed.js 10 up ok      Old TVs too: no modern syntax. */
'use strict';
var fs = require('fs'), spawn = require('child_process').spawn, W = 320, H = 180, SHOT = '/tmp/quick-menu-speed', KEYS = { settings: 139, up: 103, down: 108, left: 105, right: 106, ok: 28, back: 412 };
var times = +process.argv[2] || 10, way = process.argv.slice(3);
function now() { var t = process.hrtime(); return t[0] * 1000 + t[1] / 1e6; }
function press(key) {
  var where = /Name="LGE RCU"[\s\S]*?Handlers=[^\n]*?(event\d+)/.exec(fs.readFileSync('/proc/bus/input/devices', 'utf8')), fd = fs.openSync('/dev/input/' + where[1], 'w');
  var size = process.arch === 'arm64' ? 24 : 16;
  function event(type, code, value) { var b = new Buffer(size); b.fill(0); b.writeUInt16LE(type, size - 8); b.writeUInt16LE(code, size - 6); b.writeInt32LE(value, size - 4); fs.writeSync(fd, b, 0, size, null); }
  event(1, KEYS[key], 1); event(0, 0, 0);
  setTimeout(function () { event(1, KEYS[key], 0); event(0, 0, 0); fs.closeSync(fd); }, 50);
  return now();
}
// One picture of the interface, without the video below it. at: the middle of the time it took.
function photo(each) {
  var from = now();
  spawn('luna-send', ['-w', '3000', '-n', '1', 'luna://com.webos.service.capture/executeOneShot', JSON.stringify({ path: SHOT, method: 'GRAPHIC', format: 'RGB', width: W, height: H })], { stdio: 'ignore' })
    .on('close', function () { var d; try { d = fs.readFileSync(SHOT); fs.unlinkSync(SHOT); } catch (e) {} if (!d || d.length !== W * H * 3) stop('this TV gives no pictures of its interface'); each({ at: (from + now()) / 2, from: from, px: d }); });
}
function stop(why) { console.log(why); process.exit(1); }
function differs(a, b) { var n = 0; for (var i = 0; i < a.length; i += 3) if (Math.abs(a[i] - b[i]) > 12 || Math.abs(a[i + 1] - b[i + 1]) > 12 || Math.abs(a[i + 2] - b[i + 2]) > 12) n++; return n; }
// Until the screen has changed and then stayed the same for a second.
function film(key, before, done) {
  var all = [], since = 0, start = press(key);
  (function next() {
    photo(function (p) {
      var last = all[all.length - 1]; all.push(p);
      if (!last || differs(last.px, p.px) > 20) since = p.at;
      if (differs(before, p.px) > 50 && p.at - since > 1000) return done(all, start);
      if (p.at - start > 9000) stop('no menu came up');
      next();
    });
  })();
}
// Everything away again, one step back at a time.
function close(empty, tries, done) {
  if (!tries) stop('the menu does not close, or something else moves on the screen');
  press('back');
  setTimeout(function () { photo(function (p) { if (differs(empty, p.px) > 50) close(empty, tries - 1, done); else done(); }); }, 1200);
}
function say(name, a) { var s = a.slice().sort(function (x, y) { return x - y; }); console.log(name + ': typical ' + s[s.length >> 1] + ' ms, slowest ' + s[s.length - 1] + ' ms   (' + a.join(' ') + ')'); }

// When something was there, and when all of it was.
function timed(before, all, start) {
  var end = all[all.length - 1].px, size = differs(before, end), i = all.length - 1;
  while (i > 0 && differs(all[i - 1].px, end) <= size * 0.03) i--;   // a clock may tick
  whole.push(Math.round(all[i].at - start));
  for (i = 0; differs(before, all[i].px) <= 50; i++);
  seen.push(Math.round(all[i].at - start));
}

var seen = [], whole = [];
photo(function (empty) {
  var none = new Buffer(W * H * 3); none.fill(0);
  if (differs(none, empty.px) > 50) stop('something is open on the screen: close it first');
  function next() {
    close(empty.px, 8, function () {
      if (seen.length < times) return setTimeout(again, 1500);
      say('something on the screen', seen); say('complete', whole);
    });
  }
  function again() {
    film('settings', empty.px, function (menu, start) {
      if (!way.length) { timed(empty.px, menu, start); return next(); }
      var keys = way.slice(), last = keys.pop();
      (function walk() {
        if (keys.length) { press(keys.shift()); return setTimeout(walk, 600); }
        photo(function (from) { film(last, from.px, function (all, start) { timed(from.px, all, start); next(); }); });
      })();
    });
  }
  again();
});
