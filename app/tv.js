/* Everything that talks to the TV. In a desktop browser demo.js answers instead. */
(function (root) {
  var Bridge = root.PalmServiceBridge || root.WebOSServiceBridge;
  var sys = root.webOSSystem || root.PalmSystem;
  var pending = new Set();   // a bridge without a reference is collected before it answers
  var SETTINGS = 'com.webos.settingsservice/', APPS = 'com.webos.applicationManager/';
  if (!Bridge) document.write('<script src="demo.js"><\/script>');
  // Older TVs: LG's settings service refuses a page that is not part of the system, so mine/bridge.js names a root
  // service on loopback (webos5/bridge.js) that makes the call instead.
  var Via = root.QM_BRIDGE;
  // One JSON answer at a time out of a stream: LG prints some answers over several lines.
  function objects(each) {
    var seen = 0, depth = 0, from = 0, str = false, esc = false;
    return function (text) {
      for (; seen < text.length; seen++) {
        var c = text.charAt(seen);
        if (str) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') str = false; continue; }
        if (c === '"') str = true;
        else if (c === '{') { if (depth++ === 0) from = seen; }
        else if (c === '}' && --depth === 0) each(text.slice(from, seen + 1));
      }
    };
  }
  var DOWN = '{"returnValue":false,"errorText":"bridge is down"}';
  function post(where, body, heard, down) {
    var x = new XMLHttpRequest();
    x.open('POST', 'http://127.0.0.1:' + Via.port + where + '?t=' + Via.token);
    if (heard) x.onprogress = x.onload = function () { heard(x.responseText); };
    x.onerror = down || null;
    x.send(body === undefined ? null : JSON.stringify(body));
    return x;
  }
  function viaBridge(uri, params, each, patience) {
    post('/luna', { uri: uri, payload: params || {}, wait: patience }, objects(each), function () { each(DOWN); });
  }
  // Everything that goes on answering comes over one connection. A browser only has six for the same address, and one each would
  // leave none for the rest. A line of it is [which, a piece of its answers].
  var watched = null, count = 0;
  function watchVia(uri, params, each) {
    var n = ++count, me = Math.random().toString(36).slice(2), feed = objects(each), text = '';
    var on = watched;
    if (!on) {
      on = watched = { id: me, to: {}, soon: [] };   // soon: what waits until the bridge knows this page
      var at = 0, all = watched.to, soon = watched.soon;
      post('/watch', { id: me }, function (t) {
        for (var e; (e = t.indexOf('\n', at)) >= 0; at = e + 1) { var m = JSON.parse(t.slice(at, e)); if (all[m[0]]) all[m[0]](m[1]); }
        while (soon && soon.length) soon.shift()();
        soon = on.soon = null;
      }, function () { watched = null; Object.keys(all).forEach(function (k) { all[k](DOWN); }); });
    }
    on.to[n] = function (piece) { text += piece; feed(text); };
    function start() { if (on.to[n]) post('/luna', { uri: uri, payload: params || {}, id: on.id, n: n }); }
    if (on.soon) on.soon.push(start); else start();
    return function () { if (on.to[n]) { delete on.to[n]; if (!on.soon) post('/stop', { id: on.id, n: n }); } };
  }

  // One question, one answer. partial: the field that makes an answer useful even when the TV marks it as failed.
  // patience: how long to wait for it. The TV answers a request to connect only when it is connected, or gave up.
  var CONNECTING = 60000;
  // direct: not through the bridge of older TVs, for a service that answers every page.
  function call(uri, params, partial, patience, direct) {
    var done = Measure.call(uri, params), answer = put(uri, params, partial, patience, direct);
    answer.then(function () { done(); }, done);
    return answer;
  }
  function put(uri, params, partial, patience, direct) {
    if (!Bridge) return Promise.race([root.demoCall(uri, params), new Promise(function (ok, no) { setTimeout(function () { no(new Error(uri + ': no answer')); }, patience || 5000); })]);
    var via = Via && !direct, line = via ? {} : new Bridge(), answer = new Promise(function (ok) {
      if (via) viaBridge(uri, params, ok, patience); else line.onservicecallback = function (text) { ok(text); };
      setTimeout(ok, patience || 5000);
    }).then(function (text) {
      pending.delete(line);
      var r;
      try { r = JSON.parse(text); } catch (e) { throw new Error(uri + ': no answer'); }
      if (r.returnValue === false && !(partial && r[partial])) throw new Error(uri + ': ' + r.errorText);
      return r;
    });
    pending.add(line);
    if (!via) line.call('luna://' + uri, JSON.stringify(params || {}));
    return answer;
  }

  // One key a TV does not have marks the whole answer as failed, though the others are in it.
  function ask(method, category, keys, app, partial) {
    var p = { category: category, keys: keys };
    if (app) p.app_id = app;
    return call(SETTINGS + method, p, partial);
  }
  function get(category, keys, app) {
    var left = category === 'time' && keys.indexOf('sleepTimer') >= 0 ? sleepLeft() : null;
    return Promise.all([ask('getSystemSettings', category, keys, app, 'settings'), left]).then(function (r) {
      var v = Object.assign(r[0].settings || {}, r[1]), out = { values: v, dimension: r[0].dimension || {} };
      if (!each(v.blackLevel)) return out;
      return colorSystem().catch(function () {}).then(function (now) {
        if (v.blackLevel[now] === undefined) delete v.blackLevel; else v.blackLevel = v.blackLevel[now];
        return out;
      });
    });
  }
  // Some TVs (C2, B8) keep a video range for each color system, and want all of them back when one changes. Glasshouse found that.
  function each(v) { return !!v && typeof v === 'object'; }
  function colorSystem() { return ask('getSystemSettings', 'dimensionInfo', ['colorSystem']).then(function (r) { return (r.settings || {}).colorSystem; }); }
  function videoRange(category, key, value) {
    return ask('getSystemSettings', category, [key]).then(function (r) {
      var all = r.settings[key];
      if (!each(all)) return store(category, key, value);
      return colorSystem().then(function (now) {
        if (!now) throw new Error('no color system');
        all = Object.assign({}, all); all[now] = value;
        return store(category, key, all);
      });
    });
  }
  /* The sleep timer has a value among the settings, but that turns nothing off: this service counts, and knows what is left.
     sleepEnds: when the TV goes off, 0 without a timer. A TV without the service keeps the setting.
     Older TVs have another service that does the same (found by tankwhitman). Only a missing one leads on to the next, never
     a timeout or another failure, and that is remembered. */
  var SLEEP = [{ set: 'com.webos.service.tvReservationAgent/timer/sleep/add', left: 'com.webos.service.tvReservationAgent/timer/sleep/getRemainTime' },
    { set: 'com.webos.service.tv.time/setSleepTimeInfo', left: 'com.webos.service.tv.time/getSleepTimeInfo' }];
  // none: what to do on a TV that has neither
  function sleep(what, params, none) {
    var by = SLEEP[0];
    if (!by) return Promise.resolve().then(none);
    return call(by[what], params).catch(function (e) {
      if (!/does not exist|Unknown method/i.test(e.message)) throw e;
      if (SLEEP[0] === by) SLEEP.shift();   // unless another question found that out meanwhile
      return sleep(what, params, none);
    });
  }
  function sleepLeft() {
    return sleep('left', {}, function () { throw new Error('no sleep timer'); }).then(function (r) {
      var s = (r.sleepTimeMinute || 0) * 60 + (r.sleepTimeSecond || 0);
      return { sleepTimer: s ? String(Math.ceil(s / 60)) : 'off', sleepEnds: s && Date.now() + s * 1000 };
    }).catch(function () { return null; });
  }
  // What this model does not have, although the TV answers for it: found at installation by tools/lg-names.js
  var ABSENT = (root.MENU_TV || {}).absent || [];
  /* The sound outputs to choose from, as in LG's menu. The TV names every one its software knows, on any model. Left out are
     noOutputs: what this model does not have (tools/lg-names.js), and those LG has no place for on any TV
     PLUS: an output together with the TV speakers, only while that output is in use, and then next to it
     linked: the wireless ones that need a device, unless it is connected. A TV that does not say so keeps them.
     The one in use is always there. */
  var NOWHERE = ['mobile_phone', 'tv_speakerbar', 'builtin_soundbar', 'bt_audio', 'tv_speakerbar_headphone', 'tv_speaker_optical_arc'].concat((root.MENU_TV || {}).noOutputs || []);
  var PLUS = { external_optical: 'tv_external_speaker', headphone: 'tv_speaker_headphone', bt_soundbar: 'tv_speaker_bluetooth', external_arc: 'tv_speaker_external_arc', wow_cast: 'tv_speaker_wow_cast' };
  var linked = { wow_cast: false, wisa_speaker: false };
  function outputs(all, now) {
    var bases = Object.keys(PLUS), base = bases.filter(function (k) { return now === k || now === PLUS[k]; })[0], both = PLUS[base];
    function had(x) { return all.indexOf(x) >= 0 && (x === now || NOWHERE.indexOf(x) < 0); }
    var out = all.filter(function (x) { return had(x) && (x === now || x === base || linked[x] !== false) && !bases.some(function (k) { return PLUS[k] === x; }); });
    if (both && had(both)) out.splice(out.indexOf(base) < 0 ? out.length : out.indexOf(base) + 1, 0, both);
    return out;
  }
  // Nobody waits for these answers: they are only about what is in the list
  function findLinked(all) {
    function look(name, uri, params, is) {
      if (all.indexOf(name) < 0 || NOWHERE.indexOf(name) >= 0) return;
      call('com.webos.service.' + uri, params).then(is, function () { return true; }).then(function (r) { linked[name] = r; });
    }
    look('wow_cast', 'wowplay/getLatestConnectionInfo', {}, function (r) { return r.state === 'connected' || (r.device || {}).state === 'connected'; });
    look('wisa_speaker', 'pdm/getAttachedNonStorageDeviceList', { subscribe: false }, function (r) { return (r.nonStorageDeviceList || []).some(function (d) { return d.deviceType === 'WISADONGLE'; }); });
  }
  // What the TV accepts for each key right now, and whether it applies to what is on screen.
  function describe(category, keys, app) {
    return ask('getSystemSettingDesc', category, keys, app, 'results').then(function (r) {
      var out = {};
      (r.results || []).forEach(function (d) {
        var v = d.values || {}, ui = d.ui || {}, o = { visible: ui.visible !== false && ABSENT.indexOf(category + '.' + d.key) < 0, active: ui.active !== false };
        if (v.range && v.range.max !== undefined) { o.min = v.range.min; o.max = v.range.max; }
        else o.values = (v.arrayExt || v.array || []).filter(function (x) {
          return x === null || typeof x !== 'object' || (x.visible !== false && x.active !== false);
        }).map(function (x) { return x !== null && typeof x === 'object' ? x.value : x; });
        if (d.key === 'pictureMode') freeMode(o, v);
        if (d.key === 'soundOutput' && o.values) findLinked(o.values);
        out[d.key] = o;
      });
      return out;
    });
  }
  // In Game Optimizer some TVs mark the picture mode, or all the others, as not to be shown: LG's own menus have another button there
  // to leave it. Here the picture mode is that button, so it stays, with every mode the TV names.
  function freeMode(o, v) {
    o.visible = o.active = true;
    var all = v.arrayExt || v.array || [], fit = all.filter(function (x) { return x === null || x.visible !== false; });   // those of another range are not to be shown either
    if (o.values && o.values.length < 2) o.values = (fit.length > 1 ? fit : all).map(function (x) { return x !== null && typeof x === 'object' ? x.value : x; });
  }
  function set(category, key, value, app) {
    if (key === 'sleepTimer') return sleep('set', { sleepTimeMinute: Number(value) || 0 }, function () { return store(category, key, value, app); });
    if (key === 'blackLevel') return videoRange(category, key, value);
    return store(category, key, value, app);
  }
  function store(category, key, value, app) {
    var p = { category: category, settings: {} };
    p.settings[key] = value;
    if (app) p.current_app = true;
    return call(SETTINGS + 'setSystemSettings', p);
  }

  // Holding a direction must not queue a write per key press: one in flight per setting, then the latest value.
  var queue = {};
  function setSoon(category, key, value, app) {
    var id = category + '.' + key, q = queue[id] || (queue[id] = { busy: false, want: undefined });
    q.want = value;
    if (q.busy) return;
    (function next() {
      if (q.want === undefined) { q.busy = false; q.done = performance.now(); return; }
      q.busy = true;
      var v = q.want; q.want = undefined;
      set(category, key, v, app).catch(function () {}).then(function () { setTimeout(next, 40); });
    })();
  }

  // Calls that keep answering, such as a Bluetooth search. Returns the way to stop.
  function listen(uri, params, each) {
    if (!Bridge) return root.demoListen(uri, params, each);
    if (Via) return watchVia(uri, params, function (m) { try { each(JSON.parse(m)); } catch (e) {} });
    var b = new Bridge();
    pending.add(b);
    b.onservicecallback = function (m) { try { each(JSON.parse(m)); } catch (e) {} };
    b.call('luna://' + uri, JSON.stringify(params));
    return function () { if (pending.delete(b) && b.cancel) b.cancel(); };
  }

  var CM = 'com.webos.service.connectionmanager/', WIFI = 'com.webos.service.wifi/', BT = 'com.webos.service.btaudiosrc/';
  function band(f) { return !f ? '' : f >= 5925 ? '6 GHz' : f > 4000 ? '5 GHz' : '2.4 GHz'; }
  var net = {
    band: band,
    // Switched off and merely not connected look the same to the connection manager; the Wi-Fi service may tell them apart.
    status: function () {
      return Promise.all([call(CM + 'getStatus'), call(WIFI + 'getstatus').catch(function () { return {}; })]).then(function (r) {
        var n = r[1].networkInfo || {};
        r[0].bars = n.signalBars;
        if (n.ssid) r[0].used = { ssid: n.ssid, name: n.displayName || n.ssid, bars: n.signalBars || 0, profile: n.profileId, state: '', security: '', band: '', group: '' };
        // webOS 6 only gives the channel, as text. 6 GHz uses the same numbers again, but the TVs of that time do not have it.
        var w = r[0].wifi || {}, channel = Number(w.connectedChannel);
        if (!w.connectedFrequency && channel) w.connectedFrequency = (channel > 14 ? 5000 : 2407) + 5 * channel;
        r[0].wifiOff = /disabled/i.test(r[1].status || '') || /disabled/i.test((r[0].wifi || {}).state || '');
        return r[0];
      });
    },
    mac: function () { return call(CM + 'getinfo'); },
    scan: function () {
      return call(WIFI + 'findnetworks').then(function (r) {
        // A network with several access points is one network, at its strongest. One with several bands is one for each band,
        // if the TV can tell them apart: "group" is its name for one of them.
        var one = {}, bands = {}, all = (r.foundNetworks || []).map(function (x) {
          var n = x.networkInfo || {}, types = n.availableSecurityTypes || [], on = (n.bssInfo || []).map(function (b) { return band(b.frequency); });
          on = n.group && on.every(function (b) { return b === on[0]; }) && on[0] || '';
          (bands[n.ssid] = bands[n.ssid] || {})[on] = true;
          return { ssid: n.ssid, name: n.displayName || n.ssid, bars: n.signalBars || 0, profile: n.profileId, state: n.connectState || '',
            security: types.filter(function (t) { return t !== 'wps' && t !== 'none'; })[0] || '', band: on, group: n.group };
        });
        all.forEach(function (n) {
          if (!n.ssid) return;
          if (bands[n.ssid][''] || Object.keys(bands[n.ssid]).length < 2) n.band = n.group = '';
          var k = n.ssid + n.band, o = one[k];
          if (!o) { one[k] = n; return; }
          if (o.profile === undefined) o.profile = n.profile;
          if (n.bars > o.bars) { o.bars = n.bars; o.group = n.group; }
        });
        return Object.keys(one).map(function (k) { return one[k]; });
      });
    },
    power: function (on) { return call(WIFI + 'setstate', { state: on ? 'enabled' : 'disabled' }); },
    join: function (n, key) {
      if (n.profile !== undefined && !key) return call(WIFI + 'connect', { profileId: n.profile }, '', CONNECTING);
      var p = { ssid: n.ssid };
      if (n.group) p.group = n.group;
      if (n.hidden) p.wasCreatedWithJoinOther = true;
      if (key) p.security = { securityType: n.security || 'psk', simpleSecurity: { passKey: key } };
      return call(WIFI + 'connect', p, '', CONNECTING);
    },
    forget: function (profile) { return call(WIFI + 'deleteprofile', { profileId: profile }); },
    ip: function (p) { return call(CM + 'setipv4', p); },
    dns: function (list, ssid) { var p = { dns: list }; if (ssid) p.ssid = ssid; return call(CM + 'setdns', p); }
  };
  var bt = {
    paired: function () { return call(BT + 'getPairedDevices').then(function (r) { return (r.devices || []).filter(function (d) { return d.display !== false; }); }); },
    search: function (each) { return listen(BT + 'startDiscovery', { subscribe: true }, function (r) { if (r.device && r.device.type === 'bt_audio') each(r.device); }); },
    connect: function (a) { return call(BT + 'connect', { address: a }, '', CONNECTING); },
    disconnect: function (a) { return call(BT + 'disconnect', { address: a }); }
  };
  function onScreen(r) {
    var v = (r.video || []).filter(function (v) { return v.sink === 'MAIN' && v.connected; })[0] || null;
    if (v && v.frameRate >= 1000) v.frameRate /= 100;   // a TV channel: 2500 is 25
    return v;
  }
  // The real frame rate and the kind of VRR. webOS 5 writes them as text: "60.0Hz" and "FIXED".
  function rate(x) { return typeof x.sublist_1 === 'string' && x.frameRate === undefined ? { vrr: x.sublist_2 || 'off', fps: Math.round(parseFloat(x.sublist_1) || 0) } : { vrr: x.vrrType || 'off', fps: Math.round(x.frameRate || 0) }; }
  function appTitle(id) { return call(APPS + 'getAppInfo', { id: id }).then(function (r) { return (r.appInfo || {}).title || ''; }); }
  // What is on screen, and about the TV itself. Each part is optional: a TV may not answer one of them.
  function soft(p) { return p.catch(function () { return {}; }); }
  function about() {
    var out = { video: null, system: {} };
    return Promise.all([
      soft(call('com.webos.service.videooutput/getStatus')).then(function (r) { out.video = onScreen(r); }),
      soft(call('com.webos.service.panelcontroller/getPanelUsageTime', { subscribe: false })).then(function (r) { out.usage = r.panelUsageTime; }),
      soft(call('com.webos.service.tv.systemproperty/getSystemInfo', { keys: ['modelName', 'firmwareVersion', 'sdkVersion'] })).then(function (r) { out.system = r; })
    ]).then(function () { return out; });
  }
  // The webOS version, and whether Homebrew Channel has root right now: after its own update it has none until a restart.
  // The bridge of older TVs only runs as root, so an answer through it says the same.
  function system() {
    return Promise.all([soft(call('com.webos.service.tv.systemproperty/getSystemInfo', { keys: ['sdkVersion'] })),
      Via ? null : soft(call('org.webosbrew.hbchannel.service/getConfiguration'))]).then(function (r) {
      return { version: r[0].sdkVersion, root: r[1] ? r[1].root : r[0].sdkVersion ? true : undefined };
    });
  }
  // The same as it changes, while the menu is open. An HDMI input also tells its real frame rate and its sound format,
  // under an id that is only valid while "bind" stays open. Returns the way to stop.
  function live(each) {
    var EXT = 'com.webos.service.utp.extinputs/', stops = [], inner = [], id = '', bound = false, over = false;
    function end(list) { list.splice(0).forEach(function (f) { f(); }); }
    stops.push(video(function (v) {
      if (over) return;
      each({ video: v });
      if (!v || v.connectedSource !== 'HDMI' || bound) return;
      bound = true;
      var bind = listen(EXT + 'bind', { subscribe: true }, function (b) {
        if (over) return;
        // Older TVs only say that the input before is gone, and nothing of the new one: asked again when that has a picture (found by Glasshouse)
        if (Via && (b.binded === false || b.status === 'disconnected')) { end(inner); stops.splice(stops.indexOf(bind), 1); bind(); id = ''; bound = false; return each({ vrr: 'off', fps: 0, audio: '' }); }
        if (!b.broadcastId || b.broadcastId === id) return;
        id = b.broadcastId; end(inner);
        inner.push(listen(EXT + 'getVRRInfo', { pipelineId: id, mode: 'GameOptimizer', interval: 1000, subscribe: true }, function (x) {
          if (!over && x.vrrInfo) each(rate(x.vrrInfo));
        }), listen(EXT + 'getCurrentAudioCodecType', { pipelineId: id, subscribe: true }, function (x) {
          if (!over && x.audioCodecType) each({ audio: x.audioCodecType });
        }));
      });
      stops.push(bind);
    }));
    return function () { over = true; end(inner); end(stops); };
  }
  function video(each) { return listen('com.webos.service.videooutput/getStatus', { subscribe: true }, function (r) { if (r.video) each(onScreen(r)); }); }
  // Which input is up, and in which picture mode. Never stopped: it only speaks when that changes, and what it says
  // while the menu is hidden is waiting when the menu wakes up.
  function watch(each) {
    listen(APPS + 'getForegroundAppInfo', { subscribe: true }, function (r) { if (r.appId) each({ app: r.appId }); });
    listen(SETTINGS + 'getSystemSettings', { category: 'picture', keys: ['pictureMode'], subscribe: true }, function (r) {
      if (r.settings && r.settings.pictureMode) each({ mode: r.settings.pictureMode, dimension: r.dimension || {} });
    });
  }
  // The clock follows the TV's own region and its 12 or 24 hour setting.
  function clock() { return call(SETTINGS + 'getSystemSettings', { keys: ['localeInfo'] }).then(function (r) {
    var l = (r.settings || {}).localeInfo || {};
    return { locale: (l.locales || {}).FMT, clock: l.clock };
  }); }
  // As LG's own Reset does it: only this input and this picture mode, which then no longer counts as adjusted.
  function resetPicture() {
    return get('picture', ['pictureMode', 'pictureSettingModified', 'isfMode']).then(function (r) {
      var mode = r.dimension.pictureMode || r.values.pictureMode, input = r.dimension.input, marked = Object.assign({}, r.values.pictureSettingModified);
      var isf = (r.values.isfMode || {})[mode];
      if (!mode || !input || (isf && isf !== 'none')) throw new Error('no picture mode, or locked by a calibrator');
      return call(SETTINGS + 'resetSystemSettings', { category: 'picture', dimension: { input: input, pictureMode: mode } }).then(function () {
        marked[mode] = false;
        return set('picture', 'pictureSettingModified', marked);
      });
    });
  }

  function nextTo(name) { return decodeURI(location.pathname).replace(/[^\/]*$/, name); }
  var CHANNEL = 'org.webosbrew.hbchannel.service/', HOME = '/var/lib/webos-quick-menu/';
  function asRoot(command, patience) { return call(CHANNEL + 'exec', { command: command }, null, patience, true); }
  function quoted(s) { return "'" + s.replace(/["\\\x00-\x1f]/g, ' ').replace(/'/g, "'\\''") + "'"; }
  // Small pictures of what is on screen: live/picture.py hands one over each time it is asked. take: gets them, ready: now it can be
  // asked, lost: it is gone, or this TV does not have it.
  function pictures(take, ready, lost) {
    if (!Bridge && !Via) return root.demoPictures(take, ready);
    var socket = null, over = false, token = [].map.call(crypto.getRandomValues(new Uint32Array(4)), function (n) { return n.toString(36); }).join('');
    function gone() { if (!over) { over = true; lost(); } }
    if (Via) setTimeout(gone, 0);
    else asRoot("python3 '" + nextTo('live/picture.py') + "' " + token).then(function (r) {
      var port = parseInt(r.stdoutString, 10);
      if (!port) return gone();
      socket = new WebSocket('ws://127.0.0.1:' + port + '/' + token);
      socket.binaryType = 'arraybuffer';
      socket.onopen = function () { if (over) socket.close(); else ready(); }; socket.onclose = gone;   // connected even when it is not wanted any more: that ends it
      socket.onmessage = function (m) { if (!over) take(m.data); };
    }).catch(gone);
    return {
      ask: function (what) { if (over || !socket || socket.readyState !== 1) return false; socket.send(what); return true; },
      end: function () { over = true; if (socket) socket.close(); }
    };
  }

  var unseen = false;   // the pointer is left out
  root.TV = {
    // The TV draws the pointer itself, so it is asked to leave it out: at every opening, it forgets that when the menu closes
    pointer: function (on) { if (sys && sys.setCursor && (!on || unseen)) { unseen = !on; sys.setCursor(on ? 'default' : 'blank'); } },
    pictures: pictures,
    net: net, bt: bt, about: about, system: system, appTitle: appTitle, live: live, watch: watch, video: video,
    much: function (v) { return !!v && v.width > 1920 && Math.round(v.frameRate || 0) > 60; },   // 4K above 60 Hz: little time is left for the menu
    has: function (app) { return call(APPS + 'getAppInfo', { id: app }).then(function () { return true; }, function () { return false; }); },
    clock: clock, resetPicture: resetPicture,
    cleanPixels: function (full) { return call('com.webos.service.oledepl/setPixelRefresherMode', { mode: full ? 'start_now' : 'light' }); },
    // older TVs only have power/reboot
    restart: function () { return call('com.webos.service.tvpower/power2/reboot', { reason: 'micomReset' }).catch(function () { return call('com.webos.service.tvpower/power/reboot', { reason: 'micomReset' }); }); },
    real: !!Bridge, older: !!Via, updates: function () { return !!Bridge || !!root.DEMO.version; },   // the page on the web has no version
    get: get, describe: describe, outputs: outputs, set: set, setSoon: setSoon,
    // Is a change of this on its way? asked: or was it when the TV was asked for it, so that the answer may be from before
    busy: function (category, key, asked) { var q = queue[category + '.' + key]; return !!q && (q.busy || q.done >= asked); },
    saving: function () { return Object.keys(queue).some(function (id) { return queue[id].busy; }); },
    inputs: function () {
      return call('com.webos.service.eim/getAllInputStatus').then(function (r) {
        return (r.devices || []).filter(function (d) { return /^HDMI/.test(d.id); }).map(function (d) {
          return { id: d.id, port: d.port, appId: d.appId, label: d.label, signal: !!d.hdmiSignalExist };
        });
      });
    },
    foreground: function () { return call(APPS + 'getForegroundAppInfo').then(function (r) { return r.appId || ''; }); },
    launch: function (id) { return call(APPS + 'launch', { id: id }); },
    // What the menu kept under a name, from this page's storage. After a restart of the TV that is empty, and mine/memory.js has it.
    recollect: function (key) { try { return JSON.parse(localStorage[key]); } catch (e) { return (root.MENU_MEMORY || {})[key] || {}; } },
    // Writes mine/memory.js, next to this page. Homebrew Channel does it, or the bridge: a page cannot write files.
    remember: function (text) {
      if (Via) {
        if (navigator.sendBeacon('http://127.0.0.1:' + Via.port + '/memory?t=' + Via.token, text)) return Promise.resolve();   // still sent when the page closes
        Measure.fault('memory', 'the browser refused ' + text.length + ' letters');
        return Promise.reject(new Error('memory: refused'));
      }
      return asRoot("cd '" + nextTo('mine') + "' && echo " + btoa(unescape(encodeURIComponent(text))) + ' | base64 -d > memory.new && mv memory.new memory.js');
    },
    screenOff: function () { return call('com.webos.service.tvpower/power/turnOffScreen'); },
    // Older TVs: tells the bridge that a press of the Settings button got here. Without the bridge, after the TV lost its root for
    // example, the menu cannot do anything: LG's settings open instead.
    arrived: function (press) {
      if (!Via) return;
      var x = new XMLHttpRequest();
      x.open('POST', 'http://127.0.0.1:' + Via.port + '/arrived?t=' + Via.token + '&n=' + press);
      x.onerror = function () {
        var b = new Bridge(); pending.add(b);
        b.onservicecallback = function () { root.close(); };
        b.call('luna://' + APPS + 'launch', '{"id":"com.palm.app.settings"}');
      };
      x.send();
    },
    // For "Check for updates" (updates.js). The version that is installed, and what is written about the newest one
    version: function () { return asRoot('cat ' + HOME + 'VERSION').then(function (r) { return String(r.stdoutString || '').trim(); }); },
    newest: function () {
      if (!Bridge) return root.demoCall('demo/newest').then(function (r) { return r.text; });
      return new Promise(function (ok, no) {
        var x = new XMLHttpRequest();
        x.open('GET', 'https://luciano-gert.github.io/webos-quick-menu/tv.json?' + Date.now()); x.timeout = 15000;
        x.onload = function () { if (x.status === 200) ok(x.responseText); else no(new Error('no answer')); };
        x.onerror = x.ontimeout = function () { no(new Error('no answer')); };
        x.send();
      });
    },
    // The whole update, which goes on without this page. Answers "done" or "failed" if the page is still there then.
    update: function (p, done, failed) {
      return asRoot('sh ' + HOME + 'install.sh update ' + [p.url, p.hash, p.version, done, failed].map(quoted).join(' '), 420000).then(function (r) { return String(r.stdoutString || '').trim(); });
    },
    // The log of "Measure this TV": it takes some seconds. Answers with the address where a phone can get it.
    measure: function (openings) {
      return asRoot('sh ' + HOME + 'install.sh measure ' + btoa(openings), 90000).then(function (r) { return String(r.stdoutString || '').trim(); });
    },
    launchParams: function () { try { return JSON.parse(sys.launchParams) || {}; } catch (e) { return {}; } },
    show: function () { if (sys && sys.activate) sys.activate(); },
    // Tells when the TV brings this page's window up or puts it away. Not in a browser, where that is only a change of tabs.
    shown: function (each) { if (sys) document.addEventListener('visibilitychange', function () { each(!document.hidden); }); },
    hide: function () { if (sys && sys.hide) sys.hide(); },
    again: function (what) { if (!Via) asRoot('sh ' + HOME + 'quick-menu.sh again ' + (what || '') + ' </dev/null >/dev/null 2>&1 &').catch(function () {}); },   // this page is going: see quick-menu.sh
    // The page for the Input button, on or off as it is written in mine/memory.js. Says who has that button, if it is not the TV
    inputMenu: function () { return asRoot('sh ' + HOME + 'quick-menu.sh inputs').then(function (r) { return String(r.stdoutString || '').trim(); }); },
    close: function () { if (Bridge) root.close(); }
  };
})(window);
