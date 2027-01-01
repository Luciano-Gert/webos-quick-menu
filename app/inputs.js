/* The menu of the Input button: the inputs in one row, as the quick menu shows them, in its look. LG's own app for that button is replaced
   by this page when "Input menu" is on (quick-menu.sh). It is loaded and out of sight, like the menu.
   Opened, the input that is on is selected. The Input button and the arrows go on to the next one, and the TV changes to it a moment
   after the last press. OK does it at once, Back leaves everything as it is. */
window.FRAME = { name: '/inputs', w: 1440, h: 240, at: [240, 20], see: [1920, 280], ask: { v: 'w', u: 'i', s: 's' }, round: 44, room: 40, soft: 1.4, deep: true };   // the glass, see live/live.js: the picture is the screen from 800 down
(function () {
  var cfg = window.MENU_CONFIG, $ = function (q) { return document.querySelector(q); }, box = $('#inputs');
  var WAIT = 1000, STAY = 3000, LONG = 6000, SLIDE_OUT = 120;   // until it changes the input; until it goes, on the input that is on and on another one under the pointer
  var LEFT = 37, RIGHT = 39, OK = 13, BACK = 461, ESC = 27;
  var own = {}, seen = {}, inputs = [], app = '', mode = '', video = null, cards = {}, row = [], chosen = 0, moved = false, opened = false, closedAt = 0, timer = 0, closing = 0, turn = 0, was = '';

  /* ---- what the quick menu knows: its settings, and the inputs as it last saw them ---- */
  function look(d) { return cfg.look(d, seen.is); }
  function read() {
    own = Object.assign({ theme: 'black', menuBrightness: 100, lookMode: 'same' }, TV.recollect('quickMenu'));
    seen = TV.recollect('quickMenuSeen'); seen.is = seen.is || {};
    if (!inputs.length) inputs = seen.inputs || [];
    arrive(app || seen.app);
  }
  // Another input: the picture mode it had last, until the TV says it. A game wears Black
  function arrive(now) { if (!now || now === app) return; app = now; var m = (seen.by || {})[(seen.last || {})[now]]; mode = m && m.ctx.pictureMode || ''; }
  // It writes that into a file, and this page reads it at every opening: the storage of a page is its own
  function fresh() {
    return new Promise(function (ok) {
      var s = document.createElement('script');
      s.onload = s.onerror = function () { document.head.removeChild(s); read(); ok(); };
      s.src = 'mine/memory.js?' + Date.now(); document.head.appendChild(s);
    });
  }
  function dress() {
    var place = cfg.place(app, inputs), here = inputs.filter(function (d) { return d.appId === app; })[0];
    var it = Object.assign({}, own, own.all, own.lookMode === 'each' && (own.each || {})[place], { side: 'left', attached: 'off' });
    var tone = own.lookMode === 'match' ? here && look(here).tone || Themes.colors(it.theme)[0] : '', heavy = /game/i.test(mode) || TV.much(video), all = JSON.stringify([it, tone, heavy]);
    if (all === was) return;
    was = all;
    Themes.ink(Themes.apply(it, tone, heavy), own.menuBrightness);
    document.documentElement.classList.toggle('still', own.pointer === 'off');
    paint();
  }
  function paint() { row.forEach(function (e) { var c = e.querySelector('canvas'); if (c && c.paint) c.paint(own.menuBrightness / 100); }); }
  function text(e, s) { if (e.textContent !== s) e.textContent = s; }
  function draw() {
    row = QUICK.inputs(own, inputs, look).map(function (id) {
      var d = inputs.filter(function (x) { return x.id === id; })[0], c = look(d), e = cards[id];
      if (!e) { e = cards[id] = document.createElement('div'); e.className = 'item input'; e.innerHTML = '<div class="logo"></div><div><div class="name"></div><div class="port"></div></div>'; }
      putLogo(e.firstChild, Object.assign({}, c, { h: c.strip || Math.round((c.h || 46) * 24 / 23) }), paint);
      e.appId = d.appId;
      text(e.querySelector('.name'), c.name || d.label); text(e.querySelector('.port'), 'HDMI ' + id.split('_').pop());
      e.classList.toggle('current', d.appId === app);
      return e;
    });
    if (row.some(function (e, i) { return box.children[i] !== e; }) || box.children.length !== row.length) { box.textContent = ''; row.forEach(function (e) { box.appendChild(e); }); }
    $('#strip').style.setProperty('--n', Math.max(1, row.length));
    if (!moved) chosen = Math.max(0, row.map(function (e) { return e.appId; }).indexOf(app));
    select(chosen);
    paint(); dress();
  }
  function select(i) { chosen = i; row.forEach(function (e, n) { e.classList.toggle('focus', n === i); }); }

  /* ---- opening, choosing and closing ---- */
  function later(f, ms) { clearTimeout(timer); timer = setTimeout(f, ms); }
  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function open() {
    var mine = ++turn;
    if (closing) { clearTimeout(closing); gone(); }
    opened = true; moved = false;
    TV.show(); TV.pointer(own.pointer !== 'off');
    TV.inputs().then(function (now) {   // the TV can leave some out: what is known stays
      inputs = inputs.map(function (d) { return now.filter(function (x) { return x.id === d.id; })[0] || d; }).concat(now.filter(function (d) { return !inputs.some(function (x) { return x.id === d.id; }); }));
      if (mine === turn) draw();
    }).catch(function () {});
    Promise.race([Promise.all([fresh(), TV.foreground().then(arrive).catch(function () {})]), wait(150)]).then(function () {
      if (mine !== turn || !opened) return;
      draw();
      return Promise.race([Themes.ready(), wait(300)]).then(function () { return Themes.open(); }).then(function () { if (mine === turn && opened) appear(mine); });
    });
  }
  function appear(mine) {
    var stage = $('#stage');
    document.body.classList.add('open');
    stage.addEventListener('animationend', function end(e) {
      if (e.target !== stage) return;
      stage.removeEventListener('animationend', end);
      requestAnimationFrame(function () { requestAnimationFrame(function () { if (mine === turn && opened) Themes.settled(); }); });
    });
    if (!moved) later(close, STAY);
  }
  function step(n) {
    if (!row.length) return;
    moved = true; select((chosen + n + row.length) % row.length);
    later(row[chosen].appId === app ? close : take, row[chosen].appId === app ? STAY : WAIT);
  }
  function take() { var to = (row[chosen] || {}).appId; close(to && to !== app ? to : ''); }
  // Hidden first, then the input changes: the TV throws away a page that is still up when another input comes
  var to = '';
  function gone() { closing = 0; TV.hide(); if (to) { arrive(to); TV.launch(to).catch(function () {}); } to = ''; moved = false; draw(); }
  function close(next) {
    if (!opened) return;
    turn++; opened = false; closedAt = Date.now(); to = typeof next === 'string' ? next : ''; clearTimeout(timer);
    document.body.classList.remove('open'); Themes.close();
    closing = setTimeout(gone, SLIDE_OUT);
  }

  document.addEventListener('keydown', function (e) {
    if (!opened) return;
    if (e.keyCode === LEFT) step(-1); else if (e.keyCode === RIGHT) step(1); else if (e.keyCode === OK) take(); else if (e.keyCode === BACK || e.keyCode === ESC) close(); else return;
    e.preventDefault();
  });
  function under(e) { return own.pointer === 'off' || !e.target.closest ? -1 : row.indexOf(e.target.closest('.input')); }
  document.addEventListener('mousemove', function (e) { var i = opened ? under(e) : -1; if (i < 0 || i === chosen) return; moved = true; select(i); later(close, LONG); });
  document.addEventListener('click', function (e) {
    if (!opened) return;
    var i = under(e);
    if (i >= 0) select(i); else if (own.pointer !== 'off' && !e.target.closest('.panel')) return close(); else if (own.pointer !== 'off') return;
    take();
  });
  // The button launches the app, also while it is loaded
  function pressed(p) { if (p.preload) return; if (opened) step(1); else open(); }
  document.addEventListener('webOSRelaunch', function (e) { pressed((e && e.detail) || {}); });
  TV.shown(function (up) { if (!up && opened) close(); });
  window.addEventListener('pagehide', function () { if (opened || Date.now() - closedAt < 3000) { Themes.close(); TV.again('inputs'); } });

  Themes.below = function () { return { app: app, video: /hdmi/.test(app), busy: TV.much(video), hdr: !!video && !/^(none|sdr)?$/i.test((video.videoInfo || {}).hdrType || '') }; };
  read(); draw();
  TV.watch(function (x) {
    arrive(x.app);
    if (x.mode && String(x.dimension.input).split('_')[0] === app.split('.').pop()) mode = x.mode;
    draw();
  });
  TV.video(function (v) { video = v; dress(); });
  window.Inputs = { open: open, close: close, isOpen: function () { return opened; } };
  pressed(TV.launchParams());
})();
