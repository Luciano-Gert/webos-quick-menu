/* The page around the menu. The menu is the project's own, from app/, on the make-believe TV of app/demo.js: nothing of it is copied
   here. This file gives that TV a room (pictures, a game, black screens), and a hand on the remote that shows what each line is about. */
(function () {
  var $ = function (q, from) { return (from || document).querySelector(q); }, all = function (q, from) { return [].slice.call((from || document).querySelectorAll(q)); };
  var frame = $('#menu'), tv = $('#tv'), splash = $('#splash'), dark = $('#dark'), page = document.documentElement;
  var small = matchMedia('(max-width:959px),(max-aspect-ratio:5/4)'), still = matchMedia('(prefers-reduced-motion:reduce)');
  var w = null, doc = null, between = false;   // between: the next change of input shows the black screen, one of the extras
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
    var W = tv.clientWidth, H = tv.clientHeight;
    if (!small.matches) at = { s: H / 1080, x: 0, y: 0 };
    else {   // the menu is higher than the room for it: the view follows what is selected
      var p = $('.panel:not(.away)', doc), wide = p && p.id === 'full' ? 752 : 520, s = Math.min(W / wide, H / 480), f = $('.focus', doc), b = f && f.getBoundingClientRect();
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
      if (/launch$/.test(uri) && /hdmi/.test(p.id) && p.id !== D.fg) {
        // The menu goes away with a change of input, as on the TV. Here it comes back by itself: what it shows for the new one is the point.
        var black = between;
        between = false;
        if (black) {
          $('img', splash).src = 'app/' + w.MENU_CONFIG.presets[['appletv', 'ps5', 'mac', 'switch'][p.id.slice(-1) - 1]].logo;
          splash.classList.add('on');
        }
        setTimeout(function () { on(p.id); tell(); }, 60);
        setTimeout(function () { splash.classList.remove('on'); if (!w.Menu.isOpen()) w.Menu.open(); }, black ? 1900 : 420);
      }
      var r = call(uri, p);
      if (/setSystemSettings$/.test(uri)) tune();
      return r;
    };
    w.Themes.below = function () { return { video: true, hdr: false }; };   // to a browser these pictures are ordinary ones
    w.demoPictures = glass;
    on(D.fg);
  }

  /* What Liquid Glass bends: on the TV a small copy of the video, in its format (live/picture.py). Here one of the picture on the page. */
  function glass(take, ready) {
    var W = 240, H = 270, over = false, c = document.createElement('canvas'), g;
    c.width = W; c.height = H; g = c.getContext('2d', { willReadFrequently: true });
    setTimeout(function () { if (!over) ready(); }, 30);
    return { end: function () { over = true; }, ask: function (what) {
      if (over) return false;
      if (/s/i.test(what)) return true;
      var e = $('#picture>.on'), ew = e.naturalWidth, eh = e.naturalHeight, tw = tv.clientWidth, th = tv.clientHeight;
      var k = Math.max(tw / ew, th / eh) || 1, from = what === 'V' ? 208 : 0;   // the other half of the TV starts that much earlier
      var ox = ((tw - ew * k) / 2 - at.x) / at.s + from, oy = ((th - eh * k) / 2 - at.y) / at.s;
      try { g.drawImage(e, ox / 4, oy / 4, ew * k / at.s / 4, eh * k / at.s / 4); } catch (x) { return false; }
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

  /* ---- the hand on it: walks to a place by pressing buttons, as a person would ---- */
  var turn = 0, pace = 120, STOP = {};
  function Hand(mine) {
    function mark(ms) { return wait(ms).then(function () { if (mine !== turn) throw STOP; }); }
    async function press(key, held) {
      down(key);
      try { await mark(held || Math.min(70, pace)); } finally { up(key); }
      await mark(pace);
    }
    function seen(e) { return !!e && e.offsetHeight > 0; }
    function panel() { return $('.panel:not(.away)', doc); }
    function focus() { return $('.focus', doc); }
    function listed() { return $('.view:not([hidden])>.head>svg', panel()); }   // a list of values is open: it has a way back in its head
    function row(name) { return all('.row', panel()).filter(function (e) { var s = e.row && e.row.spec; return s && seen(e) && (s.k === name || s.name === name || s.act === name); })[0]; }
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
    async function open() {
      if (woken()) await mark(200);
      if (!w.Menu.isOpen()) { await press('Settings'); await mark(260); }
    }
    async function quick() {
      await open();
      for (var i = 0; i < 6 && (panel().id !== 'quick' || listed()); i++) await press('Escape');
    }
    async function input(n) {
      await open();
      if (w.DEMO.fg.slice(-1) === n) return;
      await quick();
      await to(function () { return all('.input', doc).filter(function (e) { return e.appId && e.appId.slice(-1) === n; })[0]; });
      await press('Enter');
      await until(function () { return w.DEMO.fg.slice(-1) === n && w.Menu.isOpen(); }); await mark(200);
    }
    async function goTo(id, inside) {
      await open();
      var tabs = function () { return all('.tab', doc)[w.PAGES.map(function (p) { return p.id; }).indexOf(id)]; };
      if (panel().id !== 'full') { await quick(); await to(function () { return $('.gear', doc); }); await press('Enter'); await mark(180); }
      for (var i = 0; i < 4 && !focus().classList.contains('tab'); i++) await press('Escape');
      await to(tabs); await mark(120);
      if (inside !== false) await press('ArrowRight');
    }
    async function choose(name, value) {
      var e = await to(function () { return row(name); });
      for (var i = 0; i < 40 && String(e.row.value()) !== value; i++) {
        var v = e.row.values().map(String);
        await press(v.indexOf(value) > v.indexOf(String(e.row.value())) ? 'ArrowRight' : 'ArrowLeft');
      }
    }
    // Always in place, with left and right, never in the list that OK opens: that is how the menu is meant to be used.
    // Along the values of a line, to the side where there is more room
    async function slide(name, times) {
      var e = await to(function () { return row(name); }), v = Number(e.row.value()), key = v > 50 || (name === 'blackStabilizer' && v >= 10) ? 'ArrowLeft' : 'ArrowRight';
      for (var i = 0; i < times; i++) await press(key);
    }
    async function turnTo(name, steps) {
      var e = await to(function () { return row(name); }), v = e.row.values(), i = v.indexOf(e.row.value()), key = i + steps < v.length ? 'ArrowRight' : 'ArrowLeft';
      for (var n = 0; n < Math.min(steps, v.length - 1); n++) { await mark(pace * 2); await press(key); }
    }
    return { press: press, mark: mark, to: to, row: row, open: open, quick: quick, input: input, page: goTo, choose: choose, slide: slide, turnTo: turnTo, seen: seen };
  }

  var game = async function (h) { await h.input('2'); await h.quick(); }, film = async function (h) {
    await h.input('1');
    if (w.DEMO.settings.picture.pictureMode.v === 'game') { await h.page('picture'); await h.choose('pictureMode', 'expert1'); }   // left there by a visitor
    await h.quick();
  };
  var menuPage = async function (h) { await h.page('menu'); };
  function network(h, like) { return function () { return all('.act-net', doc).filter(function (e) { return h.seen(e) && like.test(e.textContent); })[0]; }; }
  // What each line of the page does
  var DO = {
    input: async function (h) { var n = w.DEMO.fg.slice(-1); await h.input(n === '1' ? '3' : '1'); },
    brightness: async function (h) { await film(h); await h.slide('backlight', 8); },
    mode: async function (h) { await film(h); await h.choose('pictureMode', 'expert2'); await h.mark(400); await h.choose('pictureMode', 'filmMaker'); },
    sound: async function (h) { await film(h); await h.turnTo('soundMode', 2); },
    screenOff: async function (h) { await film(h); await h.to(function () { return h.row('screenOff'); }); await h.press('Enter'); },
    sleep: async function (h) { await film(h); await h.choose('sleepTimer', '30'); },
    pin: async function (h) {
      await h.input('1'); await h.page('picture');
      var e = await h.to(function () { return h.row('contrast'); });
      if (!e.classList.contains('pinned')) await h.press('Enter', 760);
      await h.mark(500); await h.quick(); await h.to(function () { return h.row('contrast'); });
    },
    tvInfo: async function (h) { await h.page('menu'); var e = await h.to(function () { return h.row('tvInfo'); }); if (e.row.value() !== 'on') await h.press('Enter'); await h.mark(300); await h.quick(); },
    fps: game,
    tones: async function (h) { await game(h); await h.turnTo('tones', 2); },
    dark: async function (h) { await game(h); await h.slide('blackStabilizer', 5); },
    genre: async function (h) { await game(h); await h.turnTo('gameGenre', 2); },
    delay: async function (h) { await game(h); await h.turnTo('inputOptimization', 1); },
    counter: async function (h) { await game(h); await h.turnTo('fpsCounter', 1); },
    page: async function (h, id) { await h.input(id === 'gaming' ? '2' : '1'); await h.page(id); },
    wifi: async function (h) { await h.page('network'); await h.to(network(h, /2\.4 GHz/)); },
    password: async function (h) { await h.page('network'); await h.to(network(h, /Neighbour/)); await h.press('Enter'); },
    dns: async function (h) { await h.page('network'); await h.turnTo('dns', 1); },
    address: async function (h) { await h.page('network'); await h.to(function () { return h.row('fixed'); }); },
    wake: async function (h) { await h.page('network'); await h.to(function () { return h.row('wolwowlOnOff'); }); },
    look: async function (h, theme, style) { await menuPage(h); await h.choose('theme', theme); if (style) await h.choose('themeStyle', style); await h.to(function () { return h.row(style ? 'themeStyle' : 'theme'); }); },
    tint: async function (h, color) { await menuPage(h); await h.choose('theme', 'glass'); await h.choose('themeColor', color); },
    each: async function (h) { await menuPage(h); await h.turnTo('lookMode', 1); },
    side: async function (h) { await menuPage(h); var e = await h.to(function () { return h.row('side'); }); await h.press(e.row.value() === 'left' ? 'ArrowRight' : 'ArrowLeft'); },
    dim: async function (h) { await menuPage(h); await h.slide('menuBrightness', 8); },
    shrink: async function (h) {
      await menuPage(h);
      var e = await h.to(function () { return h.row('shrink'); }); if (e.row.value() !== 'on') await h.press('Enter');
      await h.input('1'); await h.page('picture'); await h.slide('contrast', 9);
    },
    language: async function (h) { await menuPage(h); await h.turnTo('language', 1); await h.mark(1600); await h.choose('language', 'en'); },   // this page is in English
    again: async function (h) {
      await h.quick();
      for (var i = 0; i < 5; i++) {
        w.Menu.close(); await h.mark(420); light('Settings', true);
        await h.mark(180); light('Settings', false); w.Menu.open(); await h.mark(520);
      }
    },
    splash: async function (h) { between = true; try { await h.input(w.DEMO.fg.slice(-1) === '2' ? '1' : '2'); } finally { between = false; } }
  };
  // Where the menu goes when a part of the page comes up
  var SCENES = { speed: both, own: menuPage, quick: async function (h) { await film(h); await h.to(function () { return $('.input.current', doc); }); }, gaming: game, settings: function (h) { return DO.page(h, 'picture'); }, network: function (h) { return h.page('network'); }, looks: async function (h) { await menuPage(h); await h.to(function () { return h.row('theme'); }); } };

  function calm() { turn++; all('.now').forEach(function (e) { e.classList.remove('now'); }); }
  async function run(what, speed) {
    calm();
    var mine = turn; pace = still.matches ? 20 : speed; page.dataset.hand = 'busy';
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
    room(); fit();
    new w.MutationObserver(function () {
      fitSoon();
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
  function watchScroll() {
    var soon = 0, eye = new IntersectionObserver(function (seen) {
      seen.forEach(function (x) {
        if (!x.isIntersecting) return;
        page.classList.toggle('below', x.target.id !== 'hero');
        clearTimeout(soon);
        soon = setTimeout(function () {
          var next = x.target.dataset.scene;
          if (next === scene || Date.now() - touched < 2500) return;   // whoever is at the menu keeps it
          scene = next; run(SCENES[next], 50);
        }, 260);
      });
    }, { rootMargin: small.matches ? '-60% 0px -39% 0px' : '-45% 0px -54% 0px' });
    all('section').forEach(function (s) { eye.observe(s); });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-do]');
    if (b && w) {
      var p = b.dataset.do.split(':'); touched = Date.now();
      run(function (h) { b.classList.add('now'); return DO[p[0]](h, p[1], p[2]); }, 120).then(function (done) { if (done) scene = ''; });
      return;
    }
    b = e.target.closest('[data-wait]');
    if (b && w) return race(b);
    if (e.target.id === 'both' && w) { touched = Date.now(); return run(both, 90); }
    b = e.target.closest('.copy button');
    if (b) navigator.clipboard.writeText($('code', b.parentNode).textContent).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1600); }, function () { getSelection().selectAllChildren($('code', b.parentNode)); });
    b = e.target.closest('[data-tab]');
    if (b) tab(b.dataset.tab);
  });
  function tab(id) { all('[data-tab]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.tab === id); $('#' + b.dataset.tab).hidden = b.dataset.tab !== id; }); }
  tab('new');

  // The TV waits as long as the measured time before it shows the menu. The menu needs a moment of its own to come in.
  all('.race button').forEach(function (b) { b.style.setProperty('--part', b.dataset.wait / 1800); });
  function fill(b) { var ms = Number(b.dataset.wait); b.children[1].animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(' + ms / 1800 + ')' }], { duration: ms, pseudoElement: '::after' }); }
  // One press for both menus: this one is on the TV while the line of LG's still grows
  async function both(h) {
    var two = [$('[data-wait="310"]'), $('[data-wait="1640"]')];
    await h.quick(); w.Menu.close(); await h.mark(700);
    light('Settings', true); setTimeout(function () { light('Settings', false); }, 120);
    two.forEach(fill); await h.mark(180); w.Menu.open(); await h.mark(1500);
  }
  function race(b) {
    var ms = Number(b.dataset.wait), full = 'full' in b.dataset; touched = Date.now();
    run(async function (h) {
      b.classList.add('now');
      if (!full) { await h.open(); w.Menu.close(); await h.mark(700); light('Settings', true); }
      else { await h.quick(); await h.to(function () { return $('.gear', doc); }); await h.mark(400); light('Enter', true); }
      fill(b);
      setTimeout(function () { light('Settings', false); light('Enter', false); }, 120);
      await h.mark(Math.max(0, ms - (full ? 40 : 130)));
      if (full) { send('keydown', 'Enter'); send('keyup', 'Enter'); } else w.Menu.open();
    }, 90);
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
