/* Themes: how the menu looks. Each is an entry in this list and a stylesheet in themes/, and only what is in use is loaded, so
   it costs nothing to have many. What a theme may and may not do is in themes/README.md, and test/themes.mjs checks it.
   Where the menu stands (the side, and against the edge or not) is no theme's business: style.css does that for all of them. */
(function (root) {
  var html = document.documentElement;
  /* id: also the name of the stylesheet, and the class theme-<id>. Optional:
     styles, colors   what there is to choose from: the classes style-<x> and color-<x>. The first is the usual one
     clear            the styles that let the picture through, and so have a transparency
     pieces           made of pieces instead of one panel: see live/pieces.js
     live             the styles that need a copy of the video, and what can be set about it: see live/live.js
     edgeless         the styles without a panel to put against the edge of the screen
     slow             styles that do not hold 60 pictures a second on a TV. Those in live are always named as slow: the menu says so
     usual            where the sliders of a style start, if not at 40
     ink              the writing: what is in front, the values, what is faint. darkInk: the same for the styles named in light */
  var LIST = [
    { id: 'black' },
    { id: 'glass', by: 'picu555', styles: ['clear', 'smoke', 'fade', 'light', 'solid'], colors: ['none', 'silver', 'blue', 'green', 'red', 'violet'],
      clear: ['clear', 'smoke', 'fade', 'light'], edgeless: ['fade'], light: ['light'],
      ink: [[255, 255, 255], [226, 226, 230], [190, 190, 196]], darkInk: [[23, 24, 28], [63, 65, 75], [86, 89, 99]] },
    { id: 'liquid', by: 'Luciano-Gert', styles: ['liquid', 'frosted', 'clear'], clear: ['liquid', 'frosted', 'clear'], pieces: true, edgeless: ['liquid', 'frosted', 'clear'],
      live: { frosted: ['blur'], liquid: ['blur', 'bend'] }, ink: [[250, 250, 252], [242, 243, 247], [204, 207, 215]],
      usual: { liquid: { transparency: 100, blur: 0, bend: 100 }, frosted: { transparency: 55, blur: 45 }, clear: { transparency: 55 } } }
  ];
  function has(list, x) { return !!list && list.indexOf(x) >= 0; }
  function find(id) { return LIST.filter(function (t) { return t.id === id; })[0] || LIST[0]; }
  // A stylesheet is loaded once. It stays then, but only that of the theme that is worn is on, so changing back takes no time.
  var sheets = {}, worn = 'black', coming = null;
  function sheet(id) {
    if (id === 'black' || sheets[id]) return sheets[id] || null;   // black is style.css itself
    var e = document.createElement('link'), s = sheets[id] = { link: e };
    s.wait = new Promise(function (ok) {
      e.onload = function () { s.wait = null; only(); ok(); };
      e.onerror = function () { s.wait = null; delete sheets[id]; document.head.removeChild(e); ok(); };
    });
    e.rel = 'stylesheet'; e.id = 'theme-' + id; e.href = 'themes/' + id + '.css';
    document.head.appendChild(e);
    return s;
  }
  function only() { Object.keys(sheets).forEach(function (id) { var c = sheets[id].link.sheet; if (c && c.disabled !== (id !== worn)) c.disabled = id !== worn; }); }
  // What only some themes need, loaded with the first of them: the pieces they are made of, and the live copy of the video.
  var files = {}, pending = 0, wanted = null, turn = 0;
  function file(name) {
    return files[name] = files[name] || new Promise(function (ok) {
      var s = document.createElement('script');
      pending++; s.onload = s.onerror = function () { pending--; ok(); };
      s.src = 'live/' + name + '.js'; s.async = false; document.head.appendChild(s);
    });
  }
  function extras(own, pieces, how) {
    function there() { return (!pieces || root.Pieces) && (!how || root.Live); }
    wanted = pieces ? own : null;
    if (!how && root.Live) root.Live.off();
    if (!pieces) { if (root.Pieces) root.Pieces.off(); return; }
    if (!there()) { Promise.all([file('pieces'), how && file('live')]).then(function () { if (wanted === own && there()) root.Themes.apply(own); }); return; }
    root.Pieces.on();
    if (how) root.Live.use(own, has(how, 'bend'), document.body.classList.contains('open'));
  }
  function call(what) { return wanted && root.Live ? root.Live[what]() : undefined; }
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
    /* tone: a color for now, in place of the chosen one. own: the menu's settings. Puts a choice this theme does not have back to its usual one, and tells what there is to choose. */
    apply: function (own, tone) {
      var t = find(own.theme), clear, x, names;
      own.theme = t.id; back(own, t);
      if (t.styles && !has(t.styles, own.themeStyle)) own.themeStyle = t.styles[0];
      if (t.colors && !has(t.colors, own.themeColor)) own.themeColor = t.colors[0];
      tune(own, t); x = 1 - own.transparency / 100;
      clear = has(t.clear, own.themeStyle);
      var color = has(t.colors, tone) ? tone : own.themeColor;
      var edge = !(t.styles && has(t.edgeless, own.themeStyle)), light = !!t.styles && has(t.light, own.themeStyle);
      names = ['theme-' + t.id, t.styles && 'style-' + own.themeStyle, t.colors && color !== t.colors[0] && 'colored color-' + color,
        own.side === 'right' && 'at-right', edge && own.attached === 'on' && 'attached'].filter(Boolean).join(' ');
      var how = t.live && t.live[own.themeStyle], mine = ++turn, s = coming = sheet(t.id);
      // All in one go, once the stylesheet is there. Until then everything stays as it is.
      function wear() { worn = t.id; only(); if (html.className !== names) html.className = names; extras(own, t.pieces, how); }
      if (s && s.wait) s.wait.then(function () { if (mine === turn) wear(); }); else wear();   // chosen again meanwhile: the last one counts
      // How solid the panel is, from 1 to 0. Never below 0.4: the writing has to stay readable.
      html.style.setProperty('--solid', String(Math.round((.4 + .6 * x) * 100) / 100));
      return { live: how || [], styles: t.styles || [], colors: t.colors || [], clear: !!t.styles && clear, edge: edge, ink: light ? t.darkInk : t.ink, light: light };
    },
    // Does this style, or the one the theme would have, ask more of the TV?
    slow: function (own, id, style) {
      var t = find(id); if (!t.styles) return false;
      style = style || (id === own.theme ? own.themeStyle : (own.looks || {})[id]) || t.styles[0];
      return !!(t.live && t.live[style]) || has(t.slow, style);
    },
    // Themes that will be needed: another input has another look, and is not to wait for it.
    load: function (ids) { ids.forEach(sheet); },
    colors: function (id) { return find(id).colors || []; },
    below: function () { return { video: true, hdr: false, busy: false }; },   // menu.js knows
    // For the live copy, if there is one. open: a promise when there is something to wait for before the menu may be seen
    open: function () { return call('open'); }, settled: function () { call('settled'); }, close: function () { call('close'); },
    waiting: function () { return !!(coming && coming.wait) || pending > 0; },
    ready: function () { return Promise.all([coming && coming.wait].concat(Object.keys(files).map(function (n) { return files[n]; }))); }
  };
})(window);
