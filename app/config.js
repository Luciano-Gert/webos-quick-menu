/* What the menu knows without being told. Your own names and logos come from the logo page and live in mine/. */
window.MENU_CONFIG = {
  // Devices that are recognised by the name the TV gives them. h: the logo's height, so they all look the same size.
  // tone: the color of the menu for it, where a theme has colors and "Match my input" is chosen.
  presets: {
    appletv: { name: 'Apple TV', logo: 'logos/appletv.png', tone: 'silver', h: 48, match: /apple ?(tv|ott)/i },
    ps5: { name: 'PlayStation 5', logo: 'logos/ps5.svg', tone: 'blue', h: 48, match: /playstation|\bps[345]\b/i },
    'switch': { name: 'Nintendo Switch', logo: 'logos/switch.svg', tone: 'red', h: 44, match: /nintendo|\bswitch ?\d?\b/i },
    mac: { name: 'Mac', logo: 'logos/mac.svg', tone: 'silver', h: 46, match: /\bi?mac(book)?\b/i },
    pc: { name: 'PC', logo: 'logos/pc.svg', tone: 'violet', h: 42, match: /\bpc\b|\bwindows\b/i }
  },
  recognise: function (name) {
    var presets = this.presets;
    return Object.keys(presets).filter(function (k) { return presets[k].match.test(name || ''); })[0] || '';
  }
  // inputs: { HDMI_1: { name: 'Projector', logo: 'logos/box.svg', h: 48, hidden: false } },   // when there is no logo page
  // lang: 'en',              // one of languages.js; defaults to the TV's language
  // brightnessStep: 5,
  // residency: 'hide'        // 'hide' keeps the page between openings, 'close' does not: older TVs then load a new one
};
