/* "Check for updates" on the info page. Nothing is asked before somebody presses it. Homebrew Channel gets the package and checks it,
   and the installation inside it does the rest, as from the Quick Menu app: logos, settings and chosen parts stay. */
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
  // menu: changed (draws again), ask (Cancel or go on), save (into the file, now)
  function row(menu) {
    var mine = '', word = '', help = 'updates', busy = false;
    function say(w, h) { word = w; help = h || 'updates'; menu.changed(); }
    function installed() { return TV.version().then(function (v) { mine = v; menu.changed(); return v; }); }
    function failed() { busy = false; say(Labels.app('failed'), 'updateFailed'); }
    function update(to) {
      busy = true; say(Labels.app('working'), 'updating');
      Promise.resolve(menu.save()).then(function () { return TV.update(to, Labels.app('done'), Labels.app('failed')); })
        .then(function (end) { if (end !== 'done') throw new Error(end); busy = false; mine = ''; say(''); return installed(); }).catch(failed);
    }
    return {
      read: function () { if (!mine) installed().catch(function () {}); },   // when its page comes up
      show: function () { return menu.plain(word || mine) || (TV.updates() ? '' : null); },   // there also when the version cannot be read
      help: function () { return Labels.help(help); },
      press: function (s, at) {
        if (busy) return;
        if (at && at.el) at.el.classList.remove('fresh');   // found: the word "New" makes room for the answer
        busy = true; say(Labels.app('checking'));
        Promise.all([TV.newest().then(read), installed()]).then(function (r) {
          busy = false;
          if (!newer(r[0].version, r[1])) return say(Labels.value('', 'newest'));
          say('');
          menu.ask(at, Labels.help('updateNow').replace('{n}', r[0].version), Labels.app('update'), function () { update(r[0]); });
        }).catch(failed);
      },
      left: function () { if (!busy) { word = ''; help = 'updates'; } }
    };
  }
  root.Updates = { newer: newer, read: read, row: row };
})(window);
