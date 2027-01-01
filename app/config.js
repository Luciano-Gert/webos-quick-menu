/* What the menu knows without being told. Your own names and logos come from the logo page and live in mine/. */
window.MENU_CONFIG = {
  // Devices that are recognised by the name the TV gives them. h: the logo's height, so they all look the same size.
  // strip: its height in the menu of the Input button, where they are a little larger, if not by as much as the others.
  // tone: the color of the menu for it, where a theme has colors and "Match my input" is chosen.
  presets: {
    appletv: { name: 'Apple TV', logo: 'logos/appletv.png', tone: 'silver', h: 48, match: /apple ?(tv|ott)/i },
    ps5: { name: 'PlayStation 5', logo: 'logos/ps5.svg', tone: 'blue', h: 48, match: /playstation|\bps[345]\b/i },
    'switch': { name: 'Nintendo Switch', logo: 'logos/switch.svg', tone: 'red', h: 44, strip: 48, match: /nintendo|\bswitch ?\d?\b/i },
    mac: { name: 'Mac', logo: 'logos/mac.svg', tone: 'silver', h: 46, match: /\bi?mac(book)?\b/i },
    pc: { name: 'PC', logo: 'logos/pc.svg', tone: 'violet', h: 42, match: /\bpc\b|\bwindows\b/i }
  },
  recognise: function (name) {
    var presets = this.presets;
    return Object.keys(presets).filter(function (k) { return presets[k].match.test(name || ''); })[0] || '';
  },
  // Name and logo of an input: chosen on the logo page, else written here (inputs, below), else the name typed in Glasshouse
  // (mine/names.js), else recognised by what the TV calls it. is: what each one was recognised as, which is kept.
  look: function (d, is) {
    var mine = (window.MENU_MINE || {})[d.id] || {}, name = d.label || '', typed = (window.MENU_NAMES || {})[d.id], known = mine.preset || (!mine.logo && typed && this.recognise(typed));
    if (!known && !mine.logo) {
      // After a restart, or with the device off, the TV only says "HDMI 4" or "N.A Game Console": then it is still what it was.
      if (name && !/^(HDMI[ _-]?\d$|N\.A\b)/i.test(name)) is[d.id] = this.recognise(name);
      known = is[d.id];
    }
    // "N.A Game Console": the TV knows what kind of device it is, but not which one
    var kind = /^N\.A\s+(.+)/i.exec(name);
    return Object.assign(kind ? { name: kind[1], pad: /console/i.test(kind[1]) } : {}, this.presets[known], typed && { name: typed }, (this.inputs || {})[d.id], mine);
  },
  // What is on, by the name its look is kept under: an input, 'home' (LG's, or Glasshouse's in its place), or 'app:' and an app
  place: function (app, inputs) {
    var d = inputs.filter(function (x) { return x.appId === app; })[0];
    return d ? d.id : !app ? '' : /^com\.(webos\.app\.(full)?home|tvweb\.home)$/.test(app) ? 'home' : 'app:' + app;
  }
  // inputs: { HDMI_1: { name: 'Projector', logo: 'logos/box.svg', h: 48, hidden: false } },   // when there is no logo page
  // lang: 'en',              // one of languages.js; defaults to the TV's language
  // brightnessStep: 5,
  // residency: 'hide'        // 'hide' keeps the page between openings, 'close' does not: older TVs then load a new one
};
