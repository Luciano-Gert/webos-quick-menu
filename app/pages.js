/* What the full panel offers. A row is a setting of the TV: its category and key are enough, because the TV
   says itself which values it takes, whether it is a switch, a list or a number, and whether it applies now.
   A setting the TV does not have is not shown. Pages are flat and short on purpose: nothing is nested. */
(function (root) {
  // Drawn once here: for the menu, and for the page on a phone or computer
  function icon(paths) {
    return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg>';
  }
  root.icon = icon;
  var SCREEN = '<rect x="3" y="4.5" width="18" height="12.5" rx="2.5"/><path d="M9 20.5h6';
  var ICON = root.ICON = {
    ambient: icon('<path d="M9.2 17.5h5.6M10.2 20.5h3.6M9.2 17.5c0-1.7-.5-2.5-1.3-3.2a5.9 5.9 0 118.2 0c-.8.7-1.3 1.5-1.3 3.2"/>'),
    backlight: icon('<circle cx="12" cy="12" r="4"/><path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1"/>'),
    picture: icon('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 16.5l4.7-4.4 3.6 3.3 3.4-3 5.3 4.6"/><circle cx="15.5" cy="9" r="1.2"/>'),
    sound: icon('<path d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5zM15.5 9.2a4 4 0 010 5.6M18 6.7a7.5 7.5 0 010 10.6"/>'),
    screenOff: icon(SCREEN + 'M9.8 8.5l4.4 4.5M14.2 8.5L9.8 13"/>'),
    sleepTimer: icon('<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5v-4M9.5 2.5h5M12 2.5V6M18.2 6.8l1.3-1.3"/>'),
    gear: icon('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-2.8 1.17V21a2 2 0 01-4 0v-.09a1.65 1.65 0 00-2.9-1.08l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.6 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.6a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 002.8 1.17l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9c.26.6.85 1 1.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>'),
    next: icon('<path d="M9.5 5.5L16 12l-6.5 6.5"/>'),
    plus: icon('<path d="M12 5v14M5 12h14"/>'),
    back: icon('<path d="M14.5 5.5L8 12l6.5 6.5"/>'),
    check: icon('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    hdmi: icon('<path d="M4 8h16v5l-2.5 3h-11L4 13zM8 11h8"/>'),
    tone: icon('<path d="M12 3.5s6.5 6.3 6.5 10.8a6.5 6.5 0 01-13 0C5.5 9.8 12 3.5 12 3.5z"/><path d="M12 17.5a3.2 3.2 0 003.2-3.2"/>'),
    motion: icon('<circle cx="15" cy="12" r="5.5"/><path d="M3 8h4M2.5 12h4M3 16h4"/>'),
    gaming: icon('<path d="M7.5 7h9a5 5 0 015 5.5l-.4 3.3a2.3 2.3 0 01-4.2 1L15.5 15h-7l-1.4 1.8a2.3 2.3 0 01-4.2-1l-.4-3.3A5 5 0 017.5 7z"/><path d="M8.5 9.7v2.6M7.2 11h2.6M15.5 11h.01"/>'),
    tv: icon(SCREEN + '"/>'),
    menu: icon('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
    calibration: icon('<path d="M13.5 6.5l4 4M4 20l1-4L16.2 4.8a1.9 1.9 0 012.7 0l.3.3a1.9 1.9 0 010 2.7L8 19z"/>'),
    network: icon('<path d="M3.5 9.5a12.5 12.5 0 0117 0M6.5 13a8 8 0 0111 0M9.5 16.3a3.7 3.7 0 015 0"/><path d="M12 19.3h.01"/>'),
    cable: icon('<rect x="9" y="3.5" width="6" height="5" rx="1.2"/><rect x="3.5" y="15.5" width="6" height="5" rx="1.2"/><rect x="14.5" y="15.5" width="6" height="5" rx="1.2"/><path d="M12 8.5V12M6.5 15.5V12h11v3.5"/>'),
    hdrDynamicToneMapping: icon('<path d="M3 18c5 0 6-12 18-12"/><path d="M3 21h18M3 21V4"/>'),
    blackStabilizer: icon('<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 000 16z" fill="currentColor"/>'),
    inputOptimization: icon('<path d="M13 3L5.5 13.5H11L10 21l8-11h-5.5z"/>'),
    fpsCounter: icon('<path d="M4.5 17a8.5 8.5 0 1115 0"/><path d="M12 14l4-5"/>'),
    info: icon('<circle cx="12" cy="12" r="8.5"/><path d="M12 11.3V16M12 8.2h.01"/>'),
    lock: icon('<rect x="6" y="11" width="12" height="8.5" rx="2"/><path d="M8.5 11V8.5a3.5 3.5 0 017 0V11"/>')
  };
  ICON.gameGenre = ICON.gaming;

  function s(category, key, more) { return Object.assign({ c: category, k: key }, more); }
  function p(key, more) { return s('picture', key, more); }
  function o(key) { return s('other', key); }
  // Game Optimizer has its own contrast, black level, colour and sharpness; the usual ones do nothing there.
  function game(ctx) { return /game/i.test(ctx.pictureMode || ''); }
  function film(ctx) { return !game(ctx); }
  function onPort(n) { return function (ctx) { return new RegExp('^hdmi' + n + '(_|$)').test(ctx.input); }; }   // "hdmi2_pc" when the TV sees a computer or console
  function newer() { return !root.TV.older; }   // LG offers it on webOS 26 only, whatever an older TV says
  function audio(n) {
    return s('sound', 'inputAudioFormatHDMI' + n, { name: 'inputAudioFormat', when: onPort(n) });
  }

  // One key per HDMI port. The LG B9 (webOS 4.10) has no Game Optimizer, and keeps its game settings and Deep Color that way: other TVs do not have those, so they stay hidden.
  function port(key, name) {
    return [1, 2, 3, 4].map(function (n) {
      return s('other', key + 'HDMI' + n, { name: name, when: onPort(n) });
    });
  }

  // White balance and colour keep many values under many keys. Here the row above picks the point or the colour,
  // and the same few rows always change that one: no screen to enter and leave for each.
  function code(v) { return /code$/.test(v.whiteBalanceMethod); }
  function ten(v) { return /^10/.test(v.whiteBalanceMethod); }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
  function pointKey(v) { return v.whiteBalanceMethod === '2' ? 'whiteBalancePoint' : (code(v) ? 'whiteBalanceCodeValue' : 'whiteBalanceIre') + (ten(v) ? '10pt' : ''); }
  var LISTS = ['whiteBalanceRed', 'whiteBalanceGreen', 'whiteBalanceBlue', 'adjustingLuminance'];
  var WB = ['whiteBalanceMethod', 'whiteBalancePoint', 'whiteBalanceIre', 'whiteBalanceIre10pt', 'whiteBalanceCodeValue', 'whiteBalanceCodeValue10pt']
    .concat(LISTS, LISTS.map(function (k) { return k + '10pt'; }));
  ['Red', 'Green', 'Blue'].forEach(function (c) { WB.push('whiteBalance' + c + 'Gain', 'whiteBalance' + c + 'Offset'); });
  var HUES = ['Red', 'Green', 'Blue', 'Cyan', 'Magenta', 'Yellow'], CMS = ['colorManagementColorSystem'];
  ['Saturation', 'Hue', 'Luminance'].forEach(function (a) { HUES.forEach(function (c) { CMS.push('colorManagement' + a + c); }); });
  function wb(id, list, two) {
    return p(id, { needs: WB, map: function (v, d) {
      if (v.whiteBalanceMethod === '2') return { k: two ? 'whiteBalance' + two + (v.whiteBalancePoint === 'low' ? 'Offset' : 'Gain') : '' };
      var key = pointKey(v), levels = (d[key] || {}).values || [];
      return { k: list + (ten(v) ? '10pt' : ''), at: code(v) ? Number(v[key]) : levels.indexOf(v[key]) };
    } });
  }
  function cms(a) { return p('cms' + a, { needs: CMS, map: function (v) { return { k: 'colorManagement' + a + cap(v.colorManagementColorSystem) }; } }); }

  /* Lip sync, the way LG's own menu does it: the switch is a bypass, so on is off there, and each sound output has a delay
     of its own. avSync itself only says whether any of it applies. A TV without the bypass keeps the switch it has. */
  var DELAYS = { external_arc: 'avSyncSpdif', external_optical: 'avSyncSpdif', wow_cast: 'avSyncSpdif', wisa_speaker: 'avSyncWisa', bt_soundbar: 'avSyncBtSoundbar', tv_speaker_bluetooth: 'avSyncBtSurround' };
  var SYNC = ['avSync', 'avSyncBypassInput', 'soundOutput', 'avSyncSpeaker', 'avSyncSpdif', 'avSyncWisa', 'avSyncBtSoundbar', 'avSyncBtSurround'];
  function lips(key) {
    return s('sound', key, { needs: SYNC, pin: true, map: function (v, d) {
      var skips = v.avSyncBypassInput !== undefined, own = DELAYS[v.soundOutput];
      if (skips && (d.avSync || {}).visible === false) return { k: '' };
      if (key === 'avSync') return skips ? { k: 'avSyncBypassInput', not: true } : { k: key };
      return { k: v[own] === undefined ? key : own };
    } });
  }

  /* ---- what is in the quick menu: by itself, and after somebody arranged it ----
     own.quick has a list of ids for each view that was arranged, "tv" and "game" for the rows and "inputs", in their order. A view
     without one shows what it always did: its own rows, and after them own.pins, the settings that were added in the full panel. */
  function sdr(ctx) { return !/^sdr/i.test(ctx.range || ''); }
  var LED = 'ambient.ambientBrightness', LIGHT = 'picture.backlight';
  root.specId = function (s) { return s.act ? 'act.' + s.act : s.c + '.' + s.k; };
  root.QUICK = {
    // view: a row that looks different in the other one
    rows: [p('backlight', { big: true, view: 'tv' }), p('pictureMode', { name: 'picture', icon: 'picture' }), p('hdrDynamicToneMapping', { name: 'tones', when: sdr }), s('other', 'blackStabilizer', { name: 'darkAreas' }),
      p('backlight', { name: 'light', view: 'game' }), o('gameGenre'), s('other', 'inputOptimization', { name: 'delay' }), s('other', 'fpsCounter', { name: 'fpsShown' }), s('sound', 'soundMode', { name: 'sound', icon: 'sound' }),
      { act: 'screenOff' }, s('time', 'sleepTimer')],
    // Nobody turns the screen off in the middle of a game: then it is on the TV page
    tv: [LIGHT, 'picture.pictureMode', 'sound.soundMode', 'act.screenOff', 'time.sleepTimer'],
    game: ['picture.pictureMode', 'picture.hdrDynamicToneMapping', 'other.blackStabilizer', LIGHT, 'other.gameGenre', 'other.inputOptimization', 'other.fpsCounter', 'sound.soundMode'],
    most: { tv: 8, game: 11 },
    // With one more. The brightness of the LEDs is right below that of the TV. While playing that one is a small row, and so is this, with the others.
    plus: function (view, ids, id) {
      var at = view === 'tv' && id === LED ? ids.indexOf(LIGHT) + 1 : 0;
      return ids.indexOf(id) >= 0 ? ids : at ? ids.slice(0, at).concat(id, ids.slice(at)) : ids.concat(id);
    },
    // The list somebody made, if there is one. Each name once, and nothing that is not a name
    mine: function (own, which) {
      var l = (own.quick || {})[which];
      return Array.isArray(l) ? l.filter(function (id, i) { return typeof id === 'string' && l.indexOf(id) === i; }) : null;
    },
    // The inputs that are shown, in their order. look: what is known about one, see config.js
    inputs: function (own, all, look) {
      var l = root.QUICK.mine(own, 'inputs'), now = all.filter(function (d) { return l ? l.indexOf(d.id) >= 0 : !look(d).hidden; }).map(function (d) { return d.id; });
      return l ? l.filter(function (id) { return now.indexOf(id) >= 0; }) : now;
    },
    list: function (own, view) {
      return root.QUICK.mine(own, view) || (own.pins || []).reduce(function (ids, id) { return root.QUICK.plus(view, ids, id); }, root.QUICK[view]);
    },
    // Can this row of the full panel be there?
    fits: function (s) { return (!!s.k || s.act === 'screenOff') && (!s.map || !!s.pin) && s.c !== 'menu' && s.c !== 'net' && s.k !== 'ambientHyperHDR'; }
  };

  // The TV throws away unpacked pictures while the menu is hidden, and unpacking them again on every opening is slow:
  // a canvas keeps its pixels. They are also dimmed in there: opacity on an element costs a drawing pass of its own.
  function drawLogo(box, src, h, ready) {
    var img = new Image(), c = document.createElement('canvas');
    c.style.height = h + 'px';
    if (/logos\/(appletv|mac)\./.test(src)) c.className = 'pale';   // white: black on light glass
    c.paint = function (alpha) {
      if (!c.ready || c.alpha === alpha) return;   // the size is known before the picture is: painted then, it stays empty
      c.alpha = alpha;
      c.height = h * 2; c.width = Math.round(h * 2 * img.naturalWidth / img.naturalHeight);   // this also clears it
      var g = c.getContext('2d', { willReadFrequently: true });
      g.globalAlpha = alpha; g.drawImage(img, 0, 0, c.width, c.height);
    };
    img.onload = function () { c.ready = true; ready(); };
    img.onerror = function () { if (c.parentNode === box) box.innerHTML = ICON.hdmi; };
    box.appendChild(c);
    img.src = src;
  }
  // The logo of an input in its box, or a sign for what it is. ready: it can be painted. c: what config.js knows about it
  root.putLogo = function (box, c, ready) {
    var logo = c.logo || (c.pad ? 'gaming' : 'hdmi');
    if (box.logo === logo) return;
    box.logo = logo;
    box.innerHTML = c.logo ? '' : ICON[logo];
    if (c.logo) drawLogo(box, c.logo, c.h || 46, ready);
  };

  /* LG's menus switch off more than the TV says itself: a row can be of no use while the TV calls it active. These are their
     conditions, read from the menus of webOS 26. needs: what has to be known for it. "key" is of the same category, "category.key" of another
     one, which off finds in "all", and "category@key" is one the TV keeps for each app. A TV that does not know such a key has no limit from it.
     Older TVs have other menus, so there only what is marked with "always" counts. test/limits.mjs has a list of what LG's menus say about every
     row: a new row, or another condition, has to be looked up there first. */
  var LIMITS = {};
  function limit(category, keys, needs, off, always) {
    keys.forEach(function (k) { (LIMITS[category + '.' + k] = LIMITS[category + '.' + k] || []).push({ needs: needs, off: off, always: always }); });
  }
  root.limits = function (spec, older) { return (LIMITS[specId(spec)] || []).filter(function (l) { return l.always || !older; }); };
  /* LG's menus also note that somebody changed something: for each picture mode or game genre, or once for energy saving. "Copy to all
     inputs" and their Reset look at it. by: the setting whose value says which one. */
  var MARKS = {};
  function mark(category, keys, k, by) { keys.forEach(function (key) { MARKS[category + '.' + key] = { k: k, by: by }; }); }
  root.marks = function (spec) { return MARKS[specId(spec)]; };
  mark('picture', ['energySaving'], 'energySavingModified');
  mark('other', ['blackStabilizer', 'whiteStabilizer', 'gameAdjustContrast', 'gameBlackLevel', 'gameColorDepth', 'gameSharpness'], 'gameSettingModified', 'gameGenre');
  function only(outputs) { return function (v) { return v.soundOutput !== undefined && outputs.indexOf(v.soundOutput) < 0; }; }
  var OUT = ['soundOutput'], ARC = ['external_arc', 'tv_speaker_external_arc'];
  var OWN = ['tv_speaker', 'tv_external_speaker', 'tv_speaker_external_arc', 'tv_speaker_headphone', 'tv_speaker_bluetooth', 'tv_speaker_wow_cast', 'tv_speaker_optical_arc'];   // the TV's own speakers play
  limit('sound', ['audioBalance', 'tvSetupConfiguration'], OUT, only(OWN));
  limit('sound', ['autoVolume'], OUT, only(OWN.concat('external_arc')));
  limit('sound', ['supportATMOS'], OUT, only(OWN.concat('external_arc', 'flex_connector', 'bt_soundbar')));   // over Bluetooth it depends on the speaker
  limit('sound', ['eArcSupport'], OUT, only(ARC));
  limit('sound', ['soundOutputDigital'], OUT, only(ARC.concat('external_optical', 'wow_cast', 'tv_speaker_wow_cast')));
  limit('sound', ['soundOutputDigital'], ['soundOutput', 'lgSoundSync'], function (v) { return v.soundOutput === 'external_optical' && v.lgSoundSync === 'on'; });
  limit('sound', ['avSync', 'avSyncSpeaker'], SYNC, function (v, d) { return v.avSyncBypassInput !== undefined && ((d.avSync || {}).active === false || v.soundOutput === 'flex_connector'); }, true);
  limit('sound', ['avSyncSpeaker'], SYNC, function (v, d) { return v.avSyncBypassInput === 'on' && (d.avSyncBypassInput || {}).active !== false; }, true);

  // The three parts of LG's picture settings. Each can be closed, and all are in a picture mode a calibrator has locked.
  function locked(v) { var by = (v.isfMode || {})[v.pictureMode]; return !!by && by !== 'none'; }
  // All three are behind "Advanced Settings", and OLED Care closes that. Its values are the names of its modes, or "off".
  var CARE = 'other.oledCareMode';
  function cared(other) { return !!other && other.oledCareMode !== undefined && other.oledCareMode !== 'off'; }
  function part(flag, keys) {
    mark('picture', keys, 'pictureSettingModified', 'pictureMode');
    limit('picture', keys, [flag, 'isfMode', 'pictureMode', CARE], function (v, d, all) { return v[flag] === false || locked(v) || cared(all.other); });
  }
  limit('picture', ['eyeComfortMode', 'filmMakerMode', 'autoCreatorMode'], [CARE], function (v, d, all) { return cared(all.other); });
  // The two buttons there have no value of their own: the TV says about these keys whether they can be used.
  [['copyAll', 'applyToAllInput'], ['resetPicture', 'pictureReset']].forEach(function (b) {
    limit('act', [b[0]], ['picture.' + b[1], 'picture.isfMode', 'picture.pictureMode', CARE], function (v, d, all, descs) {
      return ((descs.picture || {})[b[1]] || {}).active === false || locked(all.picture || {}) || cared(all.other);
    });
  });
  part('brightnessActive', ['backlight', 'contrast', 'brightness', 'hdrDynamicToneMapping', 'peakBrightness', 'localDimming', 'dynamicContrast', 'expressionEnhancer', 'gamma', 'gammaLevel', 'nearBlackDetail', 'blackLevel', 'filmmakerAmbientLight']);
  part('colorActive', ['color', 'tint', 'colorTemperature', 'colorGamut', 'dynamicColor', 'skinColor', 'grassColor', 'skyColor', 'whiteBalanceColorTemperature', 'whiteBalanceMethod',
    'wbPoint', 'wbRed', 'wbGreen', 'wbBlue', 'wbLuminance', 'colorManagementColorSystem', 'cmsSaturation', 'cmsHue', 'cmsLuminance']);
  part('clarityActive', ['sharpness', 'truMotionMode', 'truMotionJudder', 'truMotionBlur', 'motionProOLED', 'motionPro', 'realCinema', 'superResolution', 'dolbyPrecisionDetail', 'noiseReduction', 'mpegNoiseReduction', 'smoothGradation']);
  // Energy saving sets the brightness itself then: LG's menu has "Energy Saving" in the place of the number.
  limit('picture', ['backlight'], ['energySaving'], function (v) { return v.energySaving === 'auto' || v.energySaving === 'max'; });
  // LG shows these only while TruMotion is left to the user.
  limit('picture', ['truMotionJudder', 'truMotionBlur', 'motionPro', 'motionProOLED'], ['picture@truMotionMode'], function (v) { return v.truMotionMode !== undefined && v.truMotionMode !== 'user'; });
  limit('picture', ['gammaLevel'], ['gamma'], function (v, d) { return v.gamma !== undefined && v.gamma !== 'mediumHavingLevel' || (d.gamma || {}).active === false; });
  // The single colours count only while "dynamicColor" leaves them to the user, on TVs where it can.
  limit('picture', ['colorManagementColorSystem', 'cmsSaturation', 'cmsHue', 'cmsLuminance'], ['dynamicColor'], function (v, d) {
    return ((d.dynamicColor || {}).values || []).indexOf('user') >= 0 && v.dynamicColor !== 'user';
  });

  // Game Optimizer is on or off for each input, and all of its settings with it. gameInput is not a setting: see read in menu.js.
  limit('other', ['gameOptimization', 'inputOptimization', 'enableALLM', 'gameGenre', 'blackStabilizer', 'whiteStabilizer', 'darkMode', 'fpsCounter', 'crosshair', 'enableQFT', 'freesync', 'enable144HzBooster', 'lowLevelAdjustment',
    'gameAdjustContrast', 'gameBlackLevel', 'gameColorDepth', 'gameSharpness'], ['gameMode'], function (v) { return (v.gameMode || {})[v.gameInput] === 'off'; });
  limit('other', ['gameAdjustContrast', 'gameBlackLevel', 'gameColorDepth', 'gameSharpness'], ['oledCareMode', 'picture.isfMode', 'picture.pictureMode'], function (v, d, all) { return cared(v) || locked(all.picture || {}); });

  // It is for a picture with a variable frame rate: VRR or FreeSync has to be on, and possible now.
  limit('other', ['lowLevelAdjustment'], ['gameOptimization', 'freesync'], function (v, d) {
    var has = ['gameOptimization', 'freesync'].filter(function (k) { return v[k] !== undefined; });
    return has.length > 0 && !has.some(function (k) { return v[k] !== 'off' && (d[k] || {}).active !== false; });
  });

  // The AI sound for games belongs to the game sound mode, and on TVs from 2026 on to the game picture mode instead.
  var BY = (root.MENU_TV || {}).year >= 2026 ? 'picture.pictureMode' : 'soundMode';
  limit('sound', ['aigamesound'], ['other.gameMode', BY], function (v, d, all) {
    var o = all.other || {}, mode = BY === 'soundMode' ? v.soundMode : (all.picture || {}).pictureMode;
    return (o.gameMode || {})[o.gameInput] === 'off' || mode !== undefined && !/^(game|hdrGame|dolbyHdrGame)$/.test(mode);
  });
  limit('other', ['enableDolbyVisionPC'], ['enableDolbyVision'], function (v) { return v.enableDolbyVision === 'off'; });

  // Game Optimizer does not work without Deep Color, so LG's settings turn it off for this input too. also: what else is written, before the value itself
  function noGame(v, to) {
    if (to !== 'off' || (v.gameMode || {})[v.gameInput] !== 'on') return;
    var modes = Object.assign({}, v.gameMode); modes[v.gameInput] = 'off'; return { gameMode: modes };
  }

  // Most used first; the last one sits at the bottom of the rail.
  root.PAGES = [
    { id: 'picture', perInput: true, rows: [
      p('pictureMode', { needs: ['pictureMode', 'pictureSettingModified'] }), p('backlight', { big: true }),
      p('contrast', { when: film }), p('brightness', { when: film }), p('color', { when: film }), p('sharpness', { when: film }),
      s('other', 'gameAdjustContrast', { name: 'contrast', when: game }), s('other', 'gameBlackLevel', { name: 'brightness', when: game }),
      s('other', 'gameColorDepth', { name: 'color', when: game }), s('other', 'gameSharpness', { name: 'sharpness', when: game }),
      p('colorTemperature'), p('hdrDynamicToneMapping'), s('aspectRatio', 'arcPerApp', { app: true }),
      p('energySaving'), p('eyeComfortMode'), p('filmMakerMode'), p('autoCreatorMode')] },
    { id: 'sound', rows: [
      s('sound', 'soundMode'), s('sound', 'soundOutput'), { act: 'bluetooth' },
      s('sound', 'audioBalance'), s('sound', 'autoVolume'), s('sound', 'supportATMOS'), s('sound', 'volumeControl'),
      lips('avSync'), lips('avSyncSpeaker'), s('sound', 'eArcSupport'), s('sound', 'soundOutputDigital'),
      audio(1), audio(2), audio(3), audio(4), s('sound', 'tvSetupConfiguration'), s('sound', 'tvPowerSound')] },
    { id: 'network', rows: [
      s('net', 'wifi')].concat([0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return { act: 'net', slot: i }; }), [{ act: 'netSearch' }, { act: 'otherNet' },
      s('net', 'fixed', { gap: true }), { act: 'ip' }, s('net', 'dns'), s('network', 'wolwowlOnOff'), { act: 'mac' }]) },
    { id: 'gaming', perInput: true, rows: [].concat(port('gameOptimization', 'gameOptimizationPort'), [
      o('gameOptimization'), o('inputOptimization'), o('enableALLM'), o('gameGenre'), o('blackStabilizer'), o('whiteStabilizer'), o('lowLevelAdjustment'),
      o('darkMode'), o('fpsCounter'), s('other', 'crosshair', { when: newer }), o('enableQFT'), o('freesync'), o('enable144HzBooster'), s('sound', 'aigamesound')]) },
    { id: 'tone', perInput: true, rows: [
      p('peakBrightness'), p('localDimming'), p('dynamicContrast'), p('expressionEnhancer'), p('filmmakerAmbientLight'), p('gamma'), p('gammaLevel'), p('nearBlackDetail'), p('blackLevel', { name: 'videoRange' }),   // LG calls it blackLevel, and the black level "brightness"
      p('colorGamut'), p('tint'), p('dynamicColor'), p('skinColor'), p('grassColor'), p('skyColor')] },
    { id: 'motion', perInput: true, rows: [
      p('truMotionMode', { app: true }), p('truMotionJudder'), p('truMotionBlur'), p('motionProOLED'), p('motionPro'), p('realCinema'),
      p('superResolution'), p('dolbyPrecisionDetail'), p('noiseReduction'), p('mpegNoiseReduction'), p('smoothGradation'), s('aspectRatio', 'justScan', { app: true })] },
    { id: 'calibration', perInput: true, rows: [
      p('whiteBalanceColorTemperature'), p('whiteBalanceMethod'),
      p('wbPoint', { needs: WB, map: function (v) { return { k: pointKey(v), name: code(v) ? 'wbStep' : 'wbPoint' }; } }),
      wb('wbRed', 'whiteBalanceRed', 'Red'), wb('wbGreen', 'whiteBalanceGreen', 'Green'), wb('wbBlue', 'whiteBalanceBlue', 'Blue'), wb('wbLuminance', 'adjustingLuminance'),
      p('colorManagementColorSystem', { gap: true }), cms('Saturation'), cms('Hue'), cms('Luminance'),
      { act: 'copyAll', gap: true }, { act: 'resetPicture' }] },
    // LG's "HDMI Settings", with most of it for the input in use
    { id: 'hdmi', perInput: true, rows: [].concat([o('simplinkEnable'), o('simplinkAutoPowerOn'), s('other', 'uhdDeepColor', { needs: ['uhdDeepColor', 'other.gameMode'], also: noGame })], port('uhdDeepColor', 'uhdDeepColor'),
      [o('qmsVrr')], port('444Bypass', 'pass444'), [o('enableDolbyVisionPC')]) },
    { id: 'tv', rows: [
      s('time', 'sleepTimer'), { act: 'screenOff' }, p('screenShift'), p('logoLuminanceAdjust'), s('option', 'screenSaverTimer'),
      s('option', 'quickStartMode'), s('time', 'autoOff15Min'),
      s('option', 'standByLight'), o('lgLogoDisplay'), s('option', 'pointerSpeed'), s('option', 'pointerSize')] },
    { id: 'ambient', rows: [s('ambient', 'ambientPower'), s('ambient', 'ambientBrightness', { step: 5 }), s('ambient', 'ambientMode'), s('ambient', 'ambientPreset'), s('ambient', 'ambientColor'),
      { act: 'ambientHost', gap: true }, { act: 'ambientStatus' }, s('ambient', 'ambientHyperHDR')] },
    { id: 'menu', rows: [s('menu', 'menuBrightness', { step: 5 }), s('menu', 'shrink'), s('menu', 'tvInfo'), s('menu', 'signal'), s('menu', 'counters'), s('menu', 'brightnessStep'), s('menu', 'language'), s('menu', 'ambient'), s('menu', 'pointer'), { act: 'reorder' }, s('menu', 'startOn'), s('menu', 'inputMenu'), s('menu', 'lookUpdates'),
      s('menu', 'lookMode', { gap: true }), s('menu', 'lookFor'), s('menu', 'theme'), s('menu', 'themeStyle'), s('menu', 'themeColor'), s('menu', 'transparency', { step: 5 }), s('menu', 'blur', { step: 5 }), s('menu', 'bend', { step: 5 }), s('menu', 'side'), s('menu', 'attached'), { act: 'lookReset' }] },
    { id: 'info', rows: [{ act: 'resolution' }, { act: 'format' }, { act: 'range' }, { act: 'variable' }, { act: 'usage', gap: true }, { act: 'model' }, { act: 'software' }, { act: 'updates' }, { act: 'opening', gap: true }, { act: 'measure' },
      { act: 'cleanPixels', gap: true }, { act: 'restart' }, { launch: 'com.palm.app.settings', name: 'openLg' }] }
  ];
})(window);
