/* The page around the menu. The menu is the project's own, from app/, on the make-believe TV of app/demo.js: nothing of it is copied
   here. This file gives that TV a room (pictures, a game, black screens), and takes the menu to what each part of the page is about. */
(function () {
  var $ = function (q, from) { return (from || document).querySelector(q); }, all = function (q, from) { return [].slice.call((from || document).querySelectorAll(q)); };
  var frame = $('#menu'), tv = $('#tv'), dark = $('#dark'), page = document.documentElement;
  var small = matchMedia('(max-width:959px),(max-aspect-ratio:5/4)'), still = matchMedia('(prefers-reduced-motion:reduce)');
  var w = null, doc = null, changed = 0;
  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

  /* ---- the picture ---- */
  function show(n) {
    all('#picture>*').forEach(function (e) {
      e.classList.toggle('on', e.dataset.on === n);
    });
  }
  // Picture settings are felt a little in the picture too. Roughly: a web page is no TV.
  function tune() {
    var p = w.DEMO.settings.picture, light = .3 + .7 * p.backlight.v / 80, mode = { vivid: 1.35, eco: .8, cinema: .92, filmMaker: .9, sports: 1.2 }[p.pictureMode.v] || 1;
    var f = [light, .5 + p.contrast.v / 200, mode * p.color.v / 55, p.eyeComfortMode.v === 'on' ? .3 : 0].map(function (x) { return Math.round(x * 100) / 100; });
    $('#picture').style.filter = f.join() === '1,1,1,0' ? '' : 'brightness(' + f[0] + ') contrast(' + f[1] + ') saturate(' + f[2] + ') sepia(' + f[3] + ')';
  }

  /* ---- where the menu is on the page ---- */
  var at = { s: 1, x: 0, y: 0 };
  function fit() {
    if (!doc) return;
    var W = tv.clientWidth, H = tv.clientHeight, beside = getComputedStyle($('#remote')).position === 'absolute';
    if (small.matches && beside) W -= 132;   // as --side in site.css
    var p = $('.panel:not(.away)', doc), full = !!p && p.id === 'full';
    if (!small.matches) { var by = Math.min(H / 1080, W * .42 / 752); at = { s: by, x: 0, y: (H - 1080 * by) / 2 }; }
    else {   // the menu is higher than the room for it: the view follows what is selected
      var wide = full ? 752 : 520, s = Math.min(W / wide, H / 480), f = $('.focus', doc), b = f && f.getBoundingClientRect();
      var y = b && b.height && w.Menu.isOpen() ? b.top + b.height / 2 - H / s / 2 : 0;
      at = { s: s, x: /at-right/.test(doc.documentElement.className) ? Math.min(0, W - 752 * s) : 0, y: -s * Math.max(0, Math.min(1080 - H / s, y)) };
    }
    frame.style.transform = 'translate(' + at.x + 'px,' + at.y + 'px) scale(' + at.s + ')';
  }
  var fitting = 0;
  function fitSoon() { if (!fitting) fitting = requestAnimationFrame(function () { fitting = 0; fit(); }); }

  /* ---- a TV with something on each input ---- */
  function signal(hz, hdr, game) { return { sink: 'MAIN', connected: true, connectedSource: 'HDMI', width: 3840, height: 2160, frameRate: hz, videoInfo: { pixelEncoding: 'YCbCr444', hdrType: hdr, allmEnabled: game ? 1 : 0 } }; }
  function room() {
    var D = w.DEMO, S = D.settings, call = w.demoCall, listen = w.demoListen, heard = [];
    function on(app) {
      var n = app.slice(-1), game = n === '2' || n === '4';
      D.fg = app; D.video = signal(n === '2' ? 120 : 60, game ? 'HDR10' : 'none', game);
      D.vrr = game ? 'vrr' : 'off'; D.fps = n === '2' ? 119 : 60; D.range = game ? 'hdrALLM' : 'sdr';
      S.picture.pictureMode.v = game ? 'game' : 'expert1';
      S.picture.hdrDynamicToneMapping.off = game ? 0 : 1;
      show(n); tune();
    }
    function tell() { (D.told || []).forEach(function (f) { f(); }); heard.forEach(function (f) { f({ video: [JSON.parse(JSON.stringify(D.video))] }); }); }
    setInterval(function () { if (D.vrr === 'vrr') D.fps = D.video.frameRate - 1 - Math.floor(Math.random() * 4); }, 900);   // a game is never quite still
    // Networks with their bands, as a TV finds them
    var nets = D.nets.map(function (x) { return x.networkInfo; });
    [[0, 2437, 'low'], [1, 5200, 'high'], [2, 2412, 'n'], [3, 5180, 'o']].forEach(function (b) { nets[b[0]].bssInfo = [{ frequency: b[1], signal: -50 }]; nets[b[0]].group = b[2]; });
    w.demoListen = function (uri, p, each) {
      var stop = listen(uri, p, each);
      if (!/videooutput/.test(uri)) return stop;
      heard.push(each);
      return function () { heard.splice(heard.indexOf(each), 1); stop(); };
    };
    w.demoCall = function (uri, p) {
      if (/turnOffScreen$/.test(uri)) { dark.hidden = false; return Promise.resolve({}); }
      var r = call(uri, p);
      if (/setSystemSettings$/.test(uri)) tune();
      return r;
    };
    // Another input: on the TV the menu goes away with it. Here it stays, and follows as it does when the TV changes by itself.
    turnTo = function (app) { changed = Date.now(); on(app); tell(); };
    w.Themes.below = function () { return { video: true, hdr: false }; };   // to a browser these pictures are ordinary ones
    w.demoPictures = glass;
    on(D.fg);
  }

  /* What Liquid Glass bends: on the TV a small copy of the video, in its format (live/picture.py). Here one of the picture on the page. */
  function glass(take, ready) {
    var W = 480, H = 540, over = false, c = document.createElement('canvas'), g;
    c.width = W; c.height = H; g = c.getContext('2d', { willReadFrequently: true });
    setTimeout(function () { if (!over) ready(); }, 30);
    return { end: function () { over = true; }, ask: function (what) {
      if (over) return false;
      if (/s/i.test(what)) return true;
      var e = $('#picture>.on'), ew = e.naturalWidth, eh = e.naturalHeight, tw = tv.clientWidth, th = tv.clientHeight;
      var k = Math.max(tw / ew, th / eh) || 1, from = what === 'V' ? 208 : 0;   // the other half of the TV starts that much earlier
      var ox = ((tw - ew * k) / 2 - at.x) / at.s + from, oy = ((th - eh * k) / 2 - at.y) / at.s;
      try { g.drawImage(e, ox / 2, oy / 2, ew * k / at.s / 2, eh * k / at.s / 2); } catch (x) { return false; }
      var d = g.getImageData(0, 0, W, H).data, b = new Uint8Array(8 + W * H * 1.5), h = new DataView(b.buffer), o = 8, i, x, y;
      h.setUint8(0, 1); h.setUint16(4, W, true); h.setUint16(6, H, true);
      for (i = 0; i < d.length; i += 4) b[o++] = 16 + (.2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]) * .859;
      for (y = 0; y < H; y += 2) for (x = 0; x < W; x += 2) {
        i = (y * W + x) * 4;
        var l = .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2];
        b[o++] = 128 + (d[i + 2] - l) * .4734; b[o++] = 128 + (d[i] - l) * .5578;
      }
      setTimeout(function () { if (!over) take(b.buffer); }, 4);
      return true;
    } };
  }

  /* ---- the remote ---- */
  var CODE = { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Enter: 13, Escape: 27 };
  function light(key, on) { var b = $('#remote [data-key=' + key + ']'); if (b) b.classList.toggle('down', on); }
  function send(type, key) {
    var e = new w.KeyboardEvent(type, { key: key, bubbles: true, cancelable: true });
    Object.defineProperty(e, 'keyCode', { value: CODE[key] });
    doc.dispatchEvent(e);
  }
  function woken() { if (dark.hidden) return false; dark.hidden = true; return true; }
  function down(key) {
    light(key, true);
    if (woken()) return;
    if (key === 'Settings') { if (w.Menu.isOpen()) w.Menu.close(); else w.Menu.open(); } else send('keydown', key);
  }
  function up(key) { light(key, false); if (key !== 'Settings') send('keyup', key); }

  /* ---- to a place in the menu, with its own keys but faster than anyone sees: no walking around ---- */
  function pick() { if (this.appId === w.DEMO.fg) w.Menu.close(); else turnTo(this.appId); }
  var turn = 0, turnTo, STOP = {};
  function Hand(mine) {
    function mark(ms) { return wait(ms).then(function () { if (mine !== turn) throw STOP; }); }
    async function press(key) { send('keydown', key); send('keyup', key); await mark(0); }
    function panel() { return $('.panel:not(.away)', doc); }
    function focus() { return $('.focus', doc); }
    function listed() { return $('.view:not([hidden])>.head>svg', panel()); }   // a list of values is open: it has a way back in its head
    async function until(find) { for (var i = 0; i < 80; i++) { var e = find(); if (e) return e; await mark(50); } throw STOP; }
    async function to(find) {
      var goal = await until(find);
      for (var i = 0; i < 60; i++) {
        var f = focus(); goal = find() || goal;
        if (f === goal) return goal;
        var a = f.getBoundingClientRect(), b = goal.getBoundingClientRect(), y = b.top + b.height / 2 - a.top - a.height / 2;
        await press(Math.abs(y) < 12 ? (b.left > a.left ? 'ArrowRight' : 'ArrowLeft') : y > 0 ? 'ArrowDown' : 'ArrowUp');
      }
      throw STOP;
    }
    async function quick() {
      woken();
      if (!w.Menu.isOpen()) { w.Menu.open(); await mark(200); }
      for (var i = 0; i < 6 && (panel().id !== 'quick' || listed()); i++) await press('Escape');
    }
    async function input(n) {
      await quick();
      if (w.DEMO.fg.slice(-1) !== n) {
        turnTo('com.webos.app.hdmi' + n); await mark(60);
      }
      await to(function () { return $('.input.current', doc); });
    }
    async function goTo(id) {
      if (panel().id !== 'full') { await quick(); $('.gear', doc).press(); await mark(180); }
      for (var i = 0; i < 4 && !focus().classList.contains('tab'); i++) await press('Escape');
      await to(function () { return all('.tab', doc)[w.PAGES.map(function (p) { return p.id; }).indexOf(id)]; });
      await mark(60); await press('ArrowRight');
    }
    return { mark: mark, to: to, quick: quick, input: input, page: goTo };
  }

  // Changed in the menu's own row, wherever it is: what is seen is the quick menu, in its new look
  function theme(name) {
    var r = all('.row', doc).filter(function (x) { return x.row && x.row.spec.c === 'menu' && x.row.spec.k === 'theme'; })[0].row;
    r.update();
    if (r.value() !== name) r.write(name);
  }
  // What the menu shows beside each part of the page
  var SCENES = {
    quick: function (h) { return h.input('1'); },
    speed: function (h) { return h.input('1'); },
    gaming: function (h) { return h.input('2'); },
    // For a moment after a change of input the menu only shows what it is sure of (QUIET in app/menu.js)
    settings: async function (h) { await h.mark(Math.max(0, changed + 2400 - Date.now())); await h.page('picture'); },
    looks: function (h) { return h.quick(); }
  };

  function calm() { turn++; all('.now').forEach(function (e) { e.classList.remove('now'); }); }
  async function run(what) {
    calm();
    var mine = turn; page.dataset.hand = 'busy';
    try { await what(Hand(mine)); } catch (e) { if (e !== STOP) throw e; if (mine === turn) page.dataset.hand = 'lost'; return false; }   // lost: something was not where it should be. test/page.mjs looks at this
    if (mine === turn) page.dataset.hand = 'done';
    return mine === turn;
  }

  /* ---- the page ---- */
  var again = 0;
  function start() {
    if (frame.contentWindow.location.href === 'about:blank') return;   // the empty frame reports itself too
    w = frame.contentWindow; doc = w.document;
    if (!w.DEMO || !w.Menu) { w = null; if (again++ < 2) setTimeout(function () { frame.contentWindow.location.reload(); }, 800); return; }   // a file did not arrive
    room(); fit(); all('.input:not(.free)', doc).forEach(function (e) { e.press = pick; });
    new w.MutationObserver(function () {
      fitSoon(); all('.input:not(.free)', doc).forEach(function (e) { e.press = pick; });
      page.classList.toggle('closed', !w.Menu.isOpen());
      if (!w.Menu.isOpen() && document.activeElement === frame) frame.blur();
    }).observe(doc.documentElement, { attributes: true, subtree: true, childList: true, attributeFilter: ['class', 'hidden'] });
    // A visitor's own hand on the menu always comes first. The wheel scrolls the page, not the menu.
    ['pointerdown', 'keydown'].forEach(function (t) { w.addEventListener(t, function (e) { if (e.isTrusted) { calm(); touched = Date.now(); if (CODE[e.key]) light(e.key, true); } }, true); });
    w.addEventListener('keyup', function (e) { if (e.isTrusted && CODE[e.key]) light(e.key, false); }, true);
    w.addEventListener('wheel', function (e) { e.stopImmediatePropagation(); }, true);
    page.classList.add('ready');
    all('#picture [data-src]').forEach(function (e) { e.src = e.dataset.src; delete e.dataset.src; });   // there when an input is changed
    watchScroll();
  }
  var touched = 0, scene = 'quick';
  // The part about the Settings button has the window to itself. It slides over the menu, which is gone by the time it is covered,
  // and back only when nothing of that part is left. On a phone the TV is on top of the page: it goes when that part reaches it.
  function whole() {
    var b = $('#button').getBoundingClientRect(), H = innerHeight, on = page.classList.contains('whole');
    if (small.matches) on = b.top <= tv.offsetHeight + 1 && b.bottom > tv.offsetHeight + 1;   // a pixel for sizes that are not whole
    else if (b.bottom <= 1 || b.top >= H) on = false; else if (b.top <= 1) on = true;
    page.classList.toggle('whole', on);
  }
  function watchScroll() {
    var soon = 0, eye = new IntersectionObserver(function (seen) {
      seen.forEach(function (x) {
        if (!x.isIntersecting) return;
        page.classList.toggle('below', x.target.id !== 'hero');
        page.classList.toggle('written', /button|tvs|install/.test(x.target.id));   // the parts to read are on black
        clearTimeout(soon);
        soon = setTimeout(function () {
          var next = x.target.dataset.scene;
          if (!next || next === scene || Date.now() - touched < 2500) return;   // whoever is at the menu keeps it
          scene = next; run(SCENES[next]);
        }, 260);
      });
    }, { rootMargin: small.matches ? '-60% 0px -39% 0px' : '-45% 0px -54% 0px' });
    all('section').forEach(function (s) { eye.observe(s); });
    addEventListener('scroll', whole, { passive: true }); addEventListener('resize', whole); whole();
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-do]');
    if (b && w) {
      scene = 'looks';   // it is there already
      run(async function (h) { b.classList.add('now'); await h.quick(); theme(b.dataset.do); });
      return;
    }
    if (e.target.id === 'both' && w) return run(async function (h) { await h.input('1'); await both(h); });
    b = e.target.closest('.copy button');
    if (b) navigator.clipboard.writeText($('code', b.parentNode).textContent).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1600); }, function () { getSelection().selectAllChildren($('code', b.parentNode)); });
  });

  all('.race>div').forEach(function (b) { b.style.setProperty('--part', b.dataset.wait / 1800); });
  function fill(b) { var ms = Number(b.dataset.wait); b.children[1].animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(' + ms / 1800 + ')' }], { duration: ms, pseudoElement: '::after' }); }
  // One press for both menus: this one is on the TV while the line of LG's still grows
  async function both(h) {
    w.Menu.close(); await h.mark(700);
    light('Settings', true); setTimeout(function () { light('Settings', false); }, 120);
    [310, 1640].forEach(function (ms) { fill($('[data-wait="' + ms + '"]')); });
    await h.mark(180); w.Menu.open(); await h.mark(1500);   // it needs a moment of its own to come in
  }

  // A pressed button of the remote, held for as long as the finger stays on it
  all('#remote button').forEach(function (b) {
    var key = b.dataset.key, held = 0, isDown = false;
    function end() { if (!isDown) return; isDown = false; clearInterval(held); up(key); }
    b.addEventListener('pointerdown', function (e) {
      if (!w || e.button) return;
      b.setPointerCapture(e.pointerId); calm(); touched = Date.now(); isDown = true; down(key);
      if (/^Arrow/.test(key)) held = setTimeout(function () { held = setInterval(function () { send('keydown', key); }, 90); }, 350);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { b.addEventListener(t, end); });
    b.addEventListener('click', function (e) { if (!e.detail && w) { calm(); touched = Date.now(); down(key); setTimeout(function () { up(key); }, 90); } });   // from the keyboard
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });
  dark.addEventListener('click', woken);
  // At the top of the page the arrow keys are the remote. Further down they scroll, unless the menu itself was clicked.
  ['keydown', 'keyup'].forEach(function (t) {
    addEventListener(t, function (e) {
      if (!w || !CODE[e.key] || e.metaKey || e.ctrlKey || e.altKey || document.activeElement !== document.body || page.classList.contains('below')) return;
      if (t === 'keyup') { light(e.key, false); return send(t, e.key); }
      if (!w.Menu.isOpen() && dark.hidden) { if (e.key !== 'Enter') return; e.preventDefault(); return w.Menu.open(); }
      e.preventDefault(); calm(); touched = Date.now(); down(e.key);
    });
  });
  addEventListener('resize', fitSoon);

  // The newest package, as Homebrew Channel is told about it
  fetch('tv.json').then(function (r) { return r.json(); }).then(function (t) {
    var m = t.packages[0].manifest, a = $('#ipk');
    a.href = m.ipkUrl; a.textContent = 'Download version ' + m.version + ' (.ipk)';
  }).catch(function () {});

  // Every visit starts with the menu's own look, in the language of this page. It has been used for a while: it knows every input, and shows the right view at once. REMEMBER=1 node test/page.mjs writes that file.
  try { localStorage.quickMenuSeen = JSON.stringify(window.SEEN || {}); localStorage.quickMenu = JSON.stringify({ language: 'en' }); } catch (e) {}
  show('1');
  frame.addEventListener('load', start);
  frame.src = 'app/index.html';
})();
