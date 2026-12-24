/* Themes: how the menu looks. Each is an entry in this list and a stylesheet in themes/, and only the one in use is loaded, so
   it costs nothing to have many. What a theme may and may not do is in themes/README.md, and test/themes.mjs checks it.
   Where the menu stands (the side, and against the edge or not) is no theme's business: style.css does that for all of them. */
(function (root) {
  var html = document.documentElement, link = null, loading = null;
  /* id: also the name of the stylesheet, and the class theme-<id>. Optional:
     styles, colors   what there is to choose from: the classes style-<x> and color-<x>. The first is the usual one
     clear            the styles that let the picture through, and so have a transparency
     edgeless         the styles without a panel to put against the edge of the screen
     ink              the writing: what is in front, the values, what is faint. darkInk: the same for the styles named in light */
  var LIST = [
    { id: 'black' },
    { id: 'glass', by: 'picu555', styles: ['clear', 'smoke', 'fade', 'light', 'solid'], colors: ['none', 'silver', 'blue', 'green', 'red', 'violet'],
      clear: ['clear', 'smoke', 'fade', 'light'], edgeless: ['fade'], light: ['light'],
      ink: [[255, 255, 255], [226, 226, 230], [190, 190, 196]], darkInk: [[23, 24, 28], [63, 65, 75], [86, 89, 99]] }
  ];
  function has(list, x) { return !!list && list.indexOf(x) >= 0; }
  function find(id) { return LIST.filter(function (t) { return t.id === id; })[0] || LIST[0]; }
  // The new look is put on once its stylesheet is there, all in one go.
  function sheet(id) {
    if ((link ? link.id : 'theme-black') === 'theme-' + id) return loading;
    if (link) link.parentNode.removeChild(link);
    link = null;
    if (id === 'black') return (loading = null);   // that is style.css itself
    link = document.createElement('link'); link.rel = 'stylesheet'; link.id = 'theme-' + id;
    var mine = loading = new Promise(function (ok) { link.onload = link.onerror = function () { if (loading === mine) loading = null; ok(); }; });
    link.href = 'themes/' + id + '.css';
    document.head.appendChild(link);
    return loading;
  }
  root.Themes = {
    list: LIST,
    /* own: the menu's settings. Puts a choice this theme does not have back to its usual one, and tells what there is to choose. */
    apply: function (own) {
      var t = find(own.theme), clear, x = 1 - Math.max(0, Math.min(100, Number(own.transparency))) / 100, names;
      own.theme = t.id;
      if (t.styles && !has(t.styles, own.themeStyle)) own.themeStyle = t.styles[0];
      if (t.colors && !has(t.colors, own.themeColor)) own.themeColor = t.colors[0];
      clear = has(t.clear, own.themeStyle);
      var edge = !(t.styles && has(t.edgeless, own.themeStyle)), light = !!t.styles && has(t.light, own.themeStyle);
      names = ['theme-' + t.id, t.styles && 'style-' + own.themeStyle, t.colors && own.themeColor !== t.colors[0] && 'colored color-' + own.themeColor,
        own.side === 'right' && 'at-right', edge && own.attached === 'on' && 'attached'].filter(Boolean).join(' ');
      function wear() { if (html.className !== names) html.className = names; }
      var wait = sheet(t.id);
      if (wait) wait.then(function () { if (find(own.theme) === t) wear(); }); else wear();
      // How solid the panel is, from 1 to 0. Never below 0.4: the writing has to stay readable.
      html.style.setProperty('--solid', String(Math.round((.4 + .6 * x) * 100) / 100));
      return { styles: t.styles || [], colors: t.colors || [], clear: !!t.styles && clear, edge: edge, ink: light ? t.darkInk : t.ink, light: light };
    },
    waiting: function () { return !!loading; },
    ready: function () { return loading || Promise.resolve(); }
  };
})(window);
