/* "Check for updates" on the info page, and the same by itself once a day, which only tells that there is something: nothing is
   installed before somebody asks for it. Homebrew Channel gets the package and checks it, and the installation inside it does the
   rest, as from the Quick Menu app: logos, settings and chosen parts stay. */
(function (root) {
  'use strict';
  var PACKAGE = /^https:\/\/github\.com\/Luciano-Gert\/webos-quick-menu\/releases\/download\/[\w.\/-]+\.ipk$/;
  function newer(a, b) {
    a = a.split('.'); b = b.split('.');
    for (var i = 0; i < 3; i++) { var d = (+a[i] || 0) - (+b[i] || 0); if (d) return d > 0; }
    return false;
  }
  // What the project's address for Homebrew Channel says about the newest version. Anything else than our own package is no answer.
  function read(text) {
    var m = JSON.parse(text).packages[0].manifest, hash = (m.ipkHash || {}).sha256;
    if (!/^\d+(\.\d+){1,2}$/.test(m.version) || !PACKAGE.test(m.ipkUrl) || /\.\./.test(m.ipkUrl) || !/^[0-9a-f]{64}$/.test(hash)) throw new Error('not a version of this menu');
    return { version: m.version, url: m.ipkUrl, hash: hash };
  }
  var DAY = 86400000, HOUR = 3600000;
  // menu: changed (draws again), ask (Cancel or go on), save (into the file, now), seen (what is remembered), wanted (may it look by
  // itself), told (was this version told already), tell
  function row(menu) {
    var mine = '', word = '', help = 'updates', busy = false, looking = false;
    function known() { return menu.seen.newest || {}; }   // the last answer: version, and when that was
    function waiting() { return !!mine && !!known().version && newer(known().version, mine); }
    function newest() { return TV.newest().then(read).then(function (r) { menu.seen.newest = { version: r.version, at: Date.now() }; return r; }); }
    function say(w, h) { word = w; help = h || 'updates'; menu.changed(); }
    function installed() { return TV.version().then(function (v) { mine = v; menu.changed(); return v; }); }
    function offer(v) { return Labels.help('updateNow').replace('{n}', v); }
    function failed() { busy = false; say(Labels.app('failed'), 'updateFailed'); }
    function update(to) {
      busy = true; say(Labels.app('working'), 'updating');
      Promise.resolve(menu.save()).then(function () { return TV.update(to, Labels.app('done'), Labels.app('failed')); })
        .then(function (end) { if (end !== 'done') throw new Error(end); busy = false; mine = ''; say(''); return installed(); }).catch(failed);
    }
    return {
      read: function () { if (!mine) installed().catch(function () {}); },   // when its page comes up
      show: function () { return menu.plain(word || (waiting() ? mine + ' → ' + known().version : mine)) || (TV.updates() ? '' : null); },   // there also when the version cannot be read
      help: function () { return help === 'updates' && waiting() ? offer(known().version) : Labels.help(help); },
      press: function (s, at) {
        if (busy) return;
        if (at && at.el) at.el.classList.remove('fresh');   // found: the word "New" makes room for the answer
        busy = true; say(Labels.app('checking'));
        Promise.all([newest(), installed()]).then(function (r) {
          busy = false;
          if (!newer(r[0].version, r[1])) return say(Labels.value('', 'newest'));
          say('');
          menu.ask(at, offer(r[0].version), Labels.app('update'), function () { update(r[0]); });
        }).catch(failed);
      },
      // After an opening, when the menu has nothing else to do. Without an answer it tries again an hour later. The TV's clock can be wrong at first.
      look: function () {
        var age = Date.now() - known().at;
        if (busy || looking || !TV.updates() || !menu.wanted()) return;
        looking = true;
        (age >= 0 && age < DAY ? Promise.resolve() : newest().catch(function () { menu.seen.newest = { version: known().version, at: Date.now() - DAY + HOUR }; })).then(function () {
          var v = known().version;
          if (v && !menu.told(v)) return installed().then(function () { if (waiting()) menu.tell(v); });
        }).catch(function () {}).then(function () { looking = false; });
      },
      left: function () { if (!busy) { word = ''; help = 'updates'; } }
    };
  }
  root.Updates = { newer: newer, read: read, row: row };
})(window);
