/* The words for what the TV and the menu call by an id. The texts themselves are in languages/. */
(function (root) {
  var T, wanted;
  // Ids that LG's menu gives the name of another one
  var SAME = { pictureMode: { external: 'standard', darkAmazon: 'cinemaBright' }, logoLuminanceAdjust: { light: 'low', strong: 'high' }, pointerSpeed: { normal: 'medium' } };
  Languages.write(TV.recollect('quickMenu').language || root.MENU_CONFIG.lang);
  function pick(group, id) { return (T[group] || {})[id] || TEXTS.en[group][id]; }
  function spell(id) {
    return String(id).replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/_/g, ' ').replace(/^./, function (c) { return c.toUpperCase(); });
  }
  root.Labels = {
    // redraw: called when the language had to be loaded first
    use: function (lang, redraw) {
      var id = wanted = Languages.find(lang);
      function wear() { if (id === wanted) { T = TEXTS[id]; document.documentElement.lang = id; } }   // unless another was chosen meanwhile
      if (TEXTS[id]) return wear();
      T = T || TEXTS.en;   // until it is there, and if it never comes
      Languages.load(id, function () { wear(); redraw(); });
    },
    name: function (id) { return pick('names', id) || spell(id); },
    short: function (id) { return (T.short || {})[id] || root.Labels.name(id); },
    help: function (id) { return pick('help', id) || ''; },
    hold: function (pinned) { return pinned ? T.unhold : T.hold; },
    app: function (id) { return pick('installer', id); },   // the words of the app that installs the menu
    signal: function (id) { return TEXTS.en.signal[id] || ''; },
    home: function () { return T.home; },
    value: function (key, v) {
      var id = String(v);
      if ((key === 'sleepTimer' || key === 'screenSaverTimer') && /^\d+$/.test(id)) return id + (T.min || TEXTS.en.min);
      if (key === 'wbPoint' && /^\d/.test(id)) return id + '%';
      if (key === 'language' && Languages.names[id]) return Languages.names[id];
      var tv = ((root.MENU_TV || {}).names || {})[key] || {}, m;   // what this TV calls it: see tools/lg-names.js
      // The HDR and Dolby Vision variants share a name: only one family is ever offered at a time.
      if (key === 'pictureMode' && !tv[id] && (m = /^(dolbyHdr|hdr)([A-Z].*)$/.exec(id))) id = m[2].charAt(0).toLowerCase() + m[2].slice(1);
      id = tv[id] || (SAME[key] || {})[id] || id;
      var own = ((T.by || {})[key] || {})[id] || (TEXTS.en.by[key] || {})[id];
      return own || pick('values', id) || (/^-?\d/.test(id) ? id : spell(id));
    }
  };
})(window);
