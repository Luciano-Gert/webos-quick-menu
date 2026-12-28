/* What the full panel offers. A row is a setting of the TV: its category and key are enough, because the TV
   says itself which values it takes, whether it is a switch, a list or a number, and whether it applies now.
   A setting the TV does not have is not shown. Pages are flat and short on purpose: nothing is nested. */
(function (root) {
  function s(category, key, more) { return Object.assign({ c: category, k: key }, more); }
  function p(key, more) { return s('picture', key, more); }
  function o(key) { return s('other', key); }
  // Game Optimizer has its own contrast, black level, colour and sharpness; the usual ones do nothing there.
  function game(ctx) { return /game/i.test(ctx.pictureMode || ''); }
  function film(ctx) { return !game(ctx); }
  function onPort(n) { return function (ctx) { return new RegExp('^hdmi' + n + '(_|$)').test(ctx.input); }; }   // "hdmi2_pc" when the TV sees a computer or console
  function audio(n) {
    return s('sound', 'inputAudioFormatHDMI' + n, { name: 'inputAudioFormat', when: onPort(n) });
  }

  // The LG B9 (webOS 4.10) has no Game Optimizer: its game settings are one key per HDMI port. Other TVs do not have them, so they stay hidden.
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

  /* LG's menus switch off more than the TV says itself: a row can be of no use while the TV calls it active. These are their
     conditions, read from the menus of webOS 26. needs: what has to be known for it, of the same category; "all" has the others. Older TVs have
     other menus, so there only what is marked with "always" counts. */
  var LIMITS = {};
  function limit(category, keys, needs, off, always) {
    keys.forEach(function (k) { (LIMITS[category + '.' + k] = LIMITS[category + '.' + k] || []).push({ needs: needs, off: off, always: always }); });
  }
  root.limits = function (spec, older) { return (LIMITS[spec.c + '.' + spec.k] || []).filter(function (l) { return l.always || !older; }); };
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
  function part(flag, keys) {
    limit('picture', keys, [flag, 'isfMode', 'pictureMode'], function (v) { return v[flag] === false || locked(v); });
  }
  part('brightnessActive', ['backlight', 'contrast', 'brightness', 'hdrDynamicToneMapping', 'peakBrightness', 'localDimming', 'dynamicContrast', 'expressionEnhancer', 'gamma', 'gammaLevel', 'nearBlackDetail', 'blackLevel']);
  part('colorActive', ['color', 'tint', 'colorTemperature', 'colorGamut', 'dynamicColor', 'skinColor', 'grassColor', 'skyColor', 'whiteBalanceColorTemperature', 'whiteBalanceMethod',
    'wbPoint', 'wbRed', 'wbGreen', 'wbBlue', 'wbLuminance', 'colorManagementColorSystem', 'cmsSaturation', 'cmsHue', 'cmsLuminance']);
  part('clarityActive', ['sharpness', 'truMotionMode', 'truMotionJudder', 'truMotionBlur', 'motionProOLED', 'motionPro', 'realCinema', 'superResolution', 'dolbyPrecisionDetail', 'noiseReduction', 'mpegNoiseReduction', 'smoothGradation']);
  // The single colours count only while "dynamicColor" leaves them to the user, on TVs where it can.
  limit('picture', ['colorManagementColorSystem', 'cmsSaturation', 'cmsHue', 'cmsLuminance'], ['dynamicColor'], function (v, d) {
    return ((d.dynamicColor || {}).values || []).indexOf('user') >= 0 && v.dynamicColor !== 'user';
  });

  // Game Optimizer is on or off for each input, and all of its settings with it. gameInput is not a setting: see read in menu.js.
  limit('other', ['gameOptimization', 'inputOptimization', 'enableALLM', 'gameGenre', 'blackStabilizer', 'whiteStabilizer', 'darkMode', 'fpsCounter', 'enableQFT', 'freesync',
    'gameAdjustContrast', 'gameBlackLevel', 'gameColorDepth', 'gameSharpness'], ['gameMode'], function (v) { return (v.gameMode || {})[v.gameInput] === 'off'; });
  limit('other', ['gameAdjustContrast', 'gameBlackLevel', 'gameColorDepth', 'gameSharpness'], ['oledCareMode'], function (v, d, all) { return v.oledCareMode === 'on' || locked(all.picture || {}); });

  // Most used first; the last one sits at the bottom of the rail.
  root.PAGES = [
    { id: 'picture', perInput: true, rows: [
      p('pictureMode', { needs: ['pictureMode', 'pictureSettingModified'] }), p('backlight', { big: true }),
      p('contrast', { when: film }), p('brightness', { when: film }), p('color', { when: film }), p('sharpness', { when: film }),
      s('other', 'gameAdjustContrast', { name: 'contrast', when: game }), s('other', 'gameBlackLevel', { name: 'brightness', when: game }),
      s('other', 'gameColorDepth', { name: 'color', when: game }), s('other', 'gameSharpness', { name: 'sharpness', when: game }),
      p('colorTemperature'), p('hdrDynamicToneMapping'), s('aspectRatio', 'arcPerApp', { app: true }),
      p('energySaving'), p('eyeComfortMode'), p('filmMakerMode')] },
    { id: 'sound', rows: [
      s('sound', 'soundMode'), s('sound', 'soundOutput'), { act: 'bluetooth' },
      s('sound', 'audioBalance'), s('sound', 'autoVolume'), s('sound', 'supportATMOS'), s('sound', 'volumeControl'),
      lips('avSync'), lips('avSyncSpeaker'), s('sound', 'eArcSupport'), s('sound', 'soundOutputDigital'),
      audio(1), audio(2), audio(3), audio(4), s('sound', 'tvSetupConfiguration'), s('sound', 'tvPowerSound')] },
    { id: 'network', rows: [
      s('net', 'wifi')].concat([0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return { act: 'net', slot: i }; }), [{ act: 'netSearch' }, { act: 'otherNet' },
      s('net', 'fixed', { gap: true }), { act: 'ip' }, s('net', 'dns'), s('network', 'wolwowlOnOff'), { act: 'mac' }]) },
    { id: 'gaming', perInput: true, rows: [].concat(port('gameOptimization', 'gameOptimizationPort'), port('uhdDeepColor', 'uhdDeepColor'), [
      o('gameOptimization'), o('inputOptimization'), o('enableALLM'), o('gameGenre'), o('blackStabilizer'), o('whiteStabilizer'),
      o('darkMode'), o('fpsCounter'), o('qmsVrr'), o('enableQFT'), o('freesync')]) },
    { id: 'tone', perInput: true, rows: [
      p('peakBrightness'), p('localDimming'), p('dynamicContrast'), p('expressionEnhancer'), p('gamma'), p('gammaLevel'), p('nearBlackDetail'), p('blackLevel', { name: 'videoRange' }),   // LG calls it blackLevel, and the black level "brightness"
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
    { id: 'tv', rows: [
      s('time', 'sleepTimer'), { act: 'screenOff' }, p('screenShift'), p('logoLuminanceAdjust'), s('option', 'screenSaverTimer'),
      o('simplinkEnable'), o('simplinkAutoPowerOn'), o('uhdDeepColor'), s('option', 'quickStartMode'), s('time', 'autoOff15Min'),
      s('option', 'standByLight'), o('lgLogoDisplay'), s('option', 'pointerSpeed'), s('option', 'pointerSize')] },
    { id: 'ambient', rows: [s('ambient', 'ambientPower'), s('ambient', 'ambientBrightness', { step: 5 }), s('ambient', 'ambientMode'), s('ambient', 'ambientPreset'), s('ambient', 'ambientColor'),
      { act: 'ambientHost', gap: true }, { act: 'ambientStatus' }, s('ambient', 'ambientHyperHDR')] },
    { id: 'menu', rows: [s('menu', 'menuBrightness', { step: 5 }), s('menu', 'shrink'), s('menu', 'tvInfo'), s('menu', 'signal'), s('menu', 'brightnessStep'), s('menu', 'language'), s('menu', 'ambient'), s('menu', 'pointer'),
      s('menu', 'lookMode', { gap: true }), s('menu', 'lookFor'), s('menu', 'theme'), s('menu', 'themeStyle'), s('menu', 'themeColor'), s('menu', 'transparency', { step: 5 }), s('menu', 'blur', { step: 5 }), s('menu', 'bend', { step: 5 }), s('menu', 'side'), s('menu', 'attached'), { act: 'lookReset' }] },
    { id: 'info', rows: [{ act: 'resolution' }, { act: 'format' }, { act: 'range' }, { act: 'variable' }, { act: 'usage', gap: true }, { act: 'model' }, { act: 'software' }, { act: 'updates' }, { act: 'opening', gap: true }, { act: 'measure' },
      { act: 'cleanPixels', gap: true }, { act: 'restart' }, { launch: 'com.palm.app.settings', name: 'openLg' }] }
  ];
})(window);
