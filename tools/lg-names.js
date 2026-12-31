/* What LG's own menu calls the modes of this TV, and which rows it leaves out on this model. The same mode has another name on some TVs and in some countries: in Dolby Vision
   "Cinema" is the Filmmaker Mode, "Eco" can be "Auto Power Save". Asked once, when the menu is installed, so that it costs nothing
   when the menu opens. The words themselves are in app/languages. Whatever the TV does not answer keeps its usual name.
   Runs on old TVs too: no modern syntax. */
'use strict';
var fs = require('fs'), run = require('child_process').execFile;
var CONFIG = ['tv.hw.turnkeyVersion', 'tv.hw.panelResolution', 'tv.model.toolType', 'tv.model.languageCountrySel', 'tv.model.digitalEye', 'tv.model.supportIsf',
  'tv.model.supportSoccerMode', 'tv.model.supportFootballMode', 'tv.model.aiSoundType', 'tv.conti.supportEnhancedMode', 'tv.conti.supportDynamicMode', 'tv.model.supportOledTconOrbit', 'tv.model.logoLight', 'tv.hw.panelOutputFrameRate', 'tv.model.digitalEye',
  'tv.model.supportHeadPhone', 'tv.model.supportAudioLineOut', 'tv.model.supportOpticalJack', 'tv.model.supportWiSA', 'system.supportBluetoothFeatures'];
var ECO = ['AUS', 'NZL', 'SGP', 'THA', 'VNM', 'PHL', 'MYS', 'IND', 'USA', 'CAN', 'MEX'], ECO_GROUPS = ['PH', 'EU', 'CS', 'CCS'], CRICKET = ['IND', 'AUS', 'NZL', 'LKA'];

// code: LG's settings app of this TV. An older one that does not rename a mode yet is followed in that too.
exports.names = function (code, config, profiles, country, filmmaker) {
  var picture = {}, sound = {}, get = function (k) { return config[k]; }, is = function (k) { return get(k) === true || get(k) === 'true'; };
  var brand = get('tv.hw.turnkeyVersion'), eye = get('tv.model.digitalEye'), label = (profiles.advancedSettings || {}).pictureModeLabel;
  if (/dolbyHdrCinema\s*=\s*[\w$.]+\(\s*["']FILMMAKER MODE/.test(code) && (brand === 'LG' ? ['UD', '8K'].indexOf(get('tv.hw.panelResolution')) >= 0 : brand === 'T2.0' && filmmaker)) picture.dolbyHdrCinema = 'filmMaker';
  if (/pictureModeLabel/.test(code) && profiles.advancedSettings && (!label || label.cinema === 'Cinema Home')) picture.cinema = 'cinemaBright';
  if (/["']Auto Power Save["']/.test(code) && Object.keys(config).length) {
    if (get('tv.model.toolType') === 'PJTR1' && (eye === undefined || eye === 'off')) picture.eco = 'basic';
    else if (ECO.indexOf(country) >= 0 || ECO_GROUPS.indexOf(get('tv.model.languageCountrySel')) >= 0 || brand === 'T2.0') picture.eco = eye === undefined || eye === 'off' ? 'basic' : 'autoSave';
  }
  if (is('tv.conti.supportEnhancedMode')) picture.vivid = 'enhanced'; else if (is('tv.conti.supportDynamicMode')) picture.vivid = 'dynamic';
  if (is('tv.model.supportSoccerMode')) picture.sports = sound.sports = CRICKET.indexOf(country) >= 0 ? 'cricket' : 'soccer';
  else if (is('tv.model.supportFootballMode')) picture.sports = sound.sports = 'football';
  if (get('tv.model.supportIsf') === false) { picture.expert1 = 'expertBright'; picture.expert2 = 'expertDark'; }
  // Only the TVs with the newer AI sound call these two "Pro"
  if (profiles.smartSound) {
    var ai = profiles.smartSound.mode === 'aiSound', late = (profiles.aiSound || {}).version >= 3;
    if (!ai || !late) sound.news = 'clearVoice';
    if (ai && (!late || get('tv.model.aiSoundType') === 'Basic')) sound.aiSoundPlus = 'aiSound';
  }
  return { pictureMode: picture, soundMode: sound };
};

// Settings the TV answers for although this model does not have them: LG's own menu looks at the model and leaves them out.
exports.absent = function (code, config, profiles) {
  var out = [], on = function (x) { return x === true || x === 'true'; };
  if (/tv\.model\.supportOledTconOrbit/.test(code) && Object.keys(config).length && !on(config['tv.model.supportOledTconOrbit'])) out.push('picture.screenShift');
  if (/tv\.model\.logoLight/.test(code) && (on(config['tv.model.logoLight']) || (profiles.lifeStyle || {}).support === true || (profiles.rollingScreen || {}).screenType === 'atelier')) out.push('option.standByLight');
  if (parseInt(config['tv.hw.panelOutputFrameRate'], 10) < 144) out.push('other.enable144HzBooster');
  if (config['tv.model.digitalEye'] === 'off') out.push('picture.filmmakerAmbientLight');   // it follows the light sensor
  return out;
};

// Sound outputs the TV names although this model has no such socket or wireless link. LG's menu asks the same. What the TV does not
// say no to stays: a socket that is there must never be missing from the list.
exports.outputs = function (code, config, profiles) {
  var out = [], p = profiles || {}, radio = config['system.supportBluetoothFeatures'];
  function no(x) { return x === false || /^(false|off|none)$/i.test(x); }
  function without(test, names) { if (test) out.push.apply(out, names); }
  if (!/supportHeadPhone/.test(code)) return out;
  var ear = no(config['tv.model.supportHeadPhone']);
  without(ear, ['headphone', 'tv_speaker_headphone']);
  without(ear || no(config['tv.model.supportAudioLineOut']), ['lineout']);
  without(no(config['tv.model.supportOpticalJack']), ['external_optical', 'tv_external_speaker']);
  without(no(config['tv.model.supportWiSA']), ['wisa_speaker']);
  without(Array.isArray(radio) && radio.indexOf('btsound') < 0, ['bt_soundbar']);
  without(Array.isArray(radio) && radio.indexOf('bluetoothPlusTvSpeaker') < 0, ['tv_speaker_bluetooth']);
  without(no((p.arc || {}).support), ['external_arc', 'tv_speaker_external_arc']);
  without(no((p.audioRenderer || {}).enableUsbSoundOutput), ['usb_speaker']);
  without(no((p.wowplay || {}).supportWowCast), ['wow_cast', 'tv_speaker_wow_cast']);
  without(no((p.wowplay || {}).supportDolbyAtmosFlexConnect), ['flex_connector']);
  return out;
};

function ask(address, params, then) {
  run('luna-send', ['-n', '1', '-w', '3000', 'luna://com.webos.service.' + address, JSON.stringify(params)], { timeout: 5000 }, function (e, out) { var r = {}; try { r = JSON.parse(out) || {}; } catch (x) {} then(r); });
}
exports.read = function (then) {
  var code = '', got = {}, left = 4;
  try { code = fs.readFileSync(process.env.LG_SETTINGS || '/usr/palm/applications/com.palm.app.settings/main.js', 'utf8'); } catch (e) { /* older TVs have another one */ }
  function part(name) { return function (r) { got[name] = r; if (--left) return; var c = got.config.configs || {}, p = got.profiles.profiles || {}; then(exports.names(code, c, p, (got.country.settings || {}).country, (((got.film.results || [])[0] || {}).ui || {}).visible === true), exports.absent(code, c, p), exports.outputs(code, c, p), Number(String(p.productName).split('_')[1]) || undefined); }; }   // TV_2025_...: the year of the model
  ask('config/getConfigs', { configNames: CONFIG }, part('config'));
  ask('systemprofile/getProfiles', { names: ['smartSound', 'aiSound', 'advancedSettings', 'lifeStyle', 'rollingScreen', 'arc', 'audioRenderer', 'wowplay', 'productName'] }, part('profiles'));
  ask('settings/getSystemSettings', { category: 'option', keys: ['country'] }, part('country'));
  ask('settings/getSystemSettingDesc', { category: 'picture', keys: ['filmMakerMode'] }, part('film'));
};
