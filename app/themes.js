/* Themes: how the menu looks. Each is an entry in this list and a stylesheet in themes/, and only what is in use is loaded, so
   it costs nothing to have many. What a theme may and may not do is in themes/README.md, and test/themes.mjs checks it.
   Where the menu stands (the side, and against the edge or not) is no theme's business: style.css does that for all of them. */
(function (root) {
  var html = document.documentElement;
  /* id: also the name of the stylesheet, and the class theme-<id>. Optional:
     styles, colors   what there is to choose from: the classes style-<x> and color-<x>. The first is the usual one
     clear            the styles that let the picture through, and so have a transparency
     pieces           made of pieces instead of one panel, and their shape: see live/pieces.js. They share live/pieces.css
     filled           a level fills its whole row: every row has the place and the size it has in Black, but what is in it lies otherwise
     live             the styles that need a copy of the video, and what can be set about it: see live/live.js. live/<id>.js draws them
     edgeless         the styles without a panel to put against the edge of the screen
     slow             styles that do not hold 60 pictures a second on a TV. Those in live are always named as slow: the menu says so
     usual            where the sliders of a style start, if not at 40
     ink              the writing: what is in front, the values, what is faint. darkInk: the same for the styles named in light */
  var LIST = [
    { id: 'black' },
    { id: 'uiui', by: 'Luciano-Gert', styles: ['dark', 'light'], pieces: { round: 38, low: 44, joined: true }, edgeless: ['dark', 'light'], light: ['light'], live: { dark: [], light: [] },
      ink: [[255, 255, 255], [222, 224, 230], [190, 193, 202]], darkInk: [[13, 15, 20], [62, 65, 74], [84, 88, 99]] },
    { id: 'glass', by: 'picu555', styles: ['clear', 'smoke', 'fade', 'light', 'solid'], colors: ['none', 'silver', 'blue', 'green', 'red', 'violet'],
      clear: ['clear', 'smoke', 'fade', 'light'], edgeless: ['fade'], light: ['light'],
      ink: [[255, 255, 255], [226, 226, 230], [190, 190, 196]], darkInk: [[23, 24, 28], [63, 65, 75], [86, 89, 99]] },
    { id: 'liquid', by: 'Luciano-Gert', styles: ['liquid', 'frosted', 'clear'], clear: ['liquid', 'frosted', 'clear'], pieces: { round: 34 }, edgeless: ['liquid', 'frosted', 'clear'],
      live: { frosted: ['blur'], liquid: ['blur', 'bend'] }, ink: [[250, 250, 252], [242, 243, 247], [204, 207, 215]],
      usual: { liquid: { transparency: 100, blur: 0, bend: 100 }, frosted: { transparency: 55, blur: 45 }, clear: { transparency: 55 } } },
    { id: 'level', by: 'Luciano-Gert', filled: true, ink: [[255, 255, 255], [184, 184, 190], [150, 150, 157]] }
  ];
  function has(list, x) { return !!list && list.indexOf(x) >= 0; }
  function find(id) { return LIST.filter(function (t) { return t.id === id; })[0] || LIST[0]; }
  // A stylesheet is loaded once. It stays then, but only those of the theme that is worn are on, so changing back takes no time.
  var sheets = {}, worn = [], coming = null;
  function needs(id) { return (find(id).pieces ? ['live/pieces.css'] : []).concat(id === 'black' ? [] : 'themes/' + id + '.css'); }   // black is style.css itself
  function sheet(href) {
    if (sheets[href]) return sheets[href];
    var e = document.createElement('link'), s = sheets[href] = { link: e };
    s.wait = new Promise(function (ok) {
      e.onload = function () { s.wait = null; only(); ok(); };
      e.onerror = function () { s.wait = null; delete sheets[href]; document.head.removeChild(e); ok(); };
    });
    e.rel = 'stylesheet'; e.href = href;
    document.head.appendChild(e);
    return s;
  }
  // The stylesheets of a theme, and a promise if one of them is not there yet
  function dress(id) {
    var open = needs(id).map(sheet).filter(function (s) { return s.wait; }).map(function (s) { return s.wait; }), all = {};
    if (open.length) all.wait = Promise.all(open).then(function () { all.wait = null; });
    return all;
  }
  function only() { Object.keys(sheets).forEach(function (href) { var c = sheets[href].link.sheet, off = !has(worn, href); if (c && c.disabled !== off) c.disabled = off; }); }
  // What only some themes need, loaded with the first of them: the pieces they are made of, and the live copy of the video.
  var files = {}, pending = 0, wanted = null, turn = 0;
  function file(name) {
    return files[name] = files[name] || new Promise(function (ok) {
      var s = document.createElement('script');
      pending++; s.onload = s.onerror = function () { pending--; ok(); };
      s.src = 'live/' + name + '.js'; s.async = false; document.head.appendChild(s);
    });
  }
  function extras(own, t, how) {
    var names = !t.pieces ? [] : how ? ['pieces', 'live', t.id] : ['pieces'];
    function there() { return !names.length || root.Pieces && (!how || root.Live && root.Live.looks[t.id]); }
    wanted = t.pieces ? own : null;
    if (!how && root.Live) root.Live.off();
    if (!t.pieces) { if (root.Pieces) root.Pieces.off(); return; }
    if (!there()) { Promise.all(names.map(file)).then(function () { if (wanted === own && there()) root.Themes.apply(own); }); return; }
    root.Pieces.on(t.pieces);
    if (how) root.Live.use(own, { bends: has(how, 'bend'), light: has(t.light, own.themeStyle) }, document.body.classList.contains('open'));
  }
  function call(what, x) { return wanted && root.Live ? root.Live[what](x) : undefined; }
  // Two themes may both have a style of the same name: each theme goes back to the one it had.
  function back(own, t) {
    var was = (own.tuned || '').split('/'), looks = own.looks = own.looks || {};
    if (!was[0] || was[0] === t.id) return;
    looks[was[0]] = was[1]; own.themeStyle = looks[t.id] || '';
  }
  // Each style keeps what its sliders were set to.
  var SLIDERS = { transparency: 40, blur: 45, bend: 60 };
  function tune(own, t) {
    var now = t.id + '/' + (own.themeStyle || ''), usual = (t.usual || {})[own.themeStyle] || {}, kept = own.tunes = own.tunes || {}, other = own.tuned && own.tuned !== now;
    if (other) { var was = kept[own.tuned] = {}; Object.keys(SLIDERS).forEach(function (k) { was[k] = own[k]; }); }
    Object.keys(SLIDERS).forEach(function (k) {
      if (other) own[k] = (kept[now] || {})[k];
      if (typeof own[k] !== 'number' || !(own[k] >= 0 && own[k] <= 100)) own[k] = usual[k] === undefined ? SLIDERS[k] : usual[k];
    });
    own.tuned = now;
  }
  root.Themes = {
    list: LIST,
    /* tone: a color for now, in place of the chosen one. heavy: a game is on, or 4K above 60 Hz. There the styles that draw the video again
       are not worn, but Black: the TV has no time left for them. What is chosen stays chosen. own: the menu's settings. Puts a choice this theme does not have back to its usual one, and tells what there is to choose. */
    apply: function (own, tone, heavy) {
      var t = find(own.theme), clear, x, names;
      own.theme = t.id; back(own, t);
      if (t.styles && !has(t.styles, own.themeStyle)) own.themeStyle = t.styles[0];
      if (t.colors && !has(t.colors, own.themeColor)) own.themeColor = t.colors[0];
      tune(own, t); x = 1 - own.transparency / 100;
      var chosen = t; if (heavy && t.live && t.live[own.themeStyle]) t = LIST[0];
      clear = has(t.clear, own.themeStyle);
      var color = has(t.colors, tone) ? tone : own.themeColor;
      var edge = !(t.styles && has(t.edgeless, own.themeStyle)), light = !!t.styles && has(t.light, own.themeStyle);
      names = ['theme-' + t.id, t.styles && 'style-' + own.themeStyle, t.colors && color !== t.colors[0] && 'colored color-' + color,
        own.side === 'right' && 'at-right', edge && own.attached === 'on' && 'attached'].filter(Boolean).join(' ');
      var how = t.live && t.live[own.themeStyle], mine = ++turn, s = coming = dress(t.id);
      // All in one go, once the stylesheet is there. Until then everything stays as it is.
      function wear() { worn = needs(t.id); only(); var all = names + (html.classList.contains('still') ? ' still' : ''); if (html.className !== all) html.className = all;   /* still: the pointer is off, see menu.js */ html[t.pieces ? 'setAttribute' : 'removeAttribute']('data-pieces', ''); extras(own, t, how); }
      if (s.wait) s.wait.then(function () { if (mine === turn) wear(); }); else wear();   // chosen again meanwhile: the last one counts
      // How solid the panel is, from 1 to 0. Never below 0.4: the writing has to stay readable.
      html.style.setProperty('--solid', String(Math.round((.4 + .6 * x) * 100) / 100));
      return { worn: t.id, live: how || [], styles: chosen.styles || [], colors: t.colors || [], clear: !!t.styles && clear, edge: edge, ink: light ? t.darkInk : t.ink, light: light };
    },
    // The colours of the writing, all brought down together by the Menu brightness. is: what apply answered
    ink: function (is, brightness) {
      var k = brightness / 100, ink = is.ink || [[236, 231, 223], [168, 164, 158], [119, 115, 109]];
      function grey(c, dark) { return 'rgb(' + c.map(function (x) { return Math.round(dark ? x : x * k); }).join(',') + ')'; }
      ['--fg', '--dim', '--faint'].forEach(function (n, i) { html.style.setProperty(n, grey(ink[i], is.light)); });
      html.style.setProperty('--line', grey([74, 71, 68])); html.style.setProperty('--logo', k);
    },
    // Does this style, or the one the theme would have, ask more of the TV?
    slow: function (own, id, style) {
      var t = find(id); if (!t.styles) return false;
      style = style || (id === own.theme ? own.themeStyle : (own.looks || {})[id]) || t.styles[0];
      return !!(t.live && t.live[style]) || has(t.slow, style);
    },
    // Themes that will be needed: another input has another look, and is not to wait for it.
    load: function (ids) { ids.forEach(dress); },
    colors: function (id) { return find(id).colors || []; },
    below: function () { return { video: true, hdr: false, busy: false }; },   // menu.js knows
    // For the live copy, if there is one. open: a promise when there is something to wait for before the menu may be seen
    open: function () { return call('open'); }, settled: function () { call('settled'); }, close: function () { call('close'); },
    slid: function (e) { call('slid', e); },   // the value of the selected slider or switch changed
    waiting: function () { return !!(coming && coming.wait) || pending > 0; },
    // The scripts are only asked for once the stylesheet is there: so it looks again
    ready: function () { return Promise.all([coming && coming.wait].concat(Object.keys(files).map(function (n) { return files[n]; }))).then(function () { return root.Themes.waiting() ? root.Themes.ready() : undefined; }); }
  };
})(window);
