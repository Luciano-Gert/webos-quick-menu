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
  // Returns the way to hang up.
  function viaBridge(uri, params, subscribe, each, patience) {
    var x = new XMLHttpRequest(), feed = objects(each);
    x.open('POST', 'http://127.0.0.1:' + Via.port + '/luna?t=' + Via.token);
    x.onprogress = x.onload = function () { feed(x.responseText); };
    x.onerror = function () { each('{"returnValue":false,"errorText":"bridge is down"}'); };
    x.send(JSON.stringify({ uri: uri, payload: params || {}, subscribe: subscribe, wait: patience }));
    return function () { x.abort(); };
  }

  // One question, one answer. partial: the field that makes an answer useful even when the TV marks it as failed.
  // patience: how long to wait for it. The TV answers a request to connect only when it is connected, or gave up.
  var CONNECTING = 60000;
  function call(uri, params, partial, patience) {
    if (!Bridge) return Promise.race([root.demoCall(uri, params), new Promise(function (ok, no) { setTimeout(function () { no(new Error(uri + ': no answer')); }, patience || 5000); })]);
    var line = Via ? {} : new Bridge(), answer = new Promise(function (ok) {
      if (Via) viaBridge(uri, params, false, ok, patience); else line.onservicecallback = function (text) { ok(text); };
      setTimeout(ok, patience || 5000);
    }).then(function (text) {
      pending.delete(line);
      var r;
      try { r = JSON.parse(text); } catch (e) { throw new Error(uri + ': no answer'); }
      if (r.returnValue === false && !(partial && r[partial])) throw new Error(uri + ': ' + r.errorText);
      return r;
    });
    pending.add(line);
    if (!Via) line.call('luna://' + uri, JSON.stringify(params || {}));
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
      return { values: Object.assign(r[0].settings || {}, r[1]), dimension: r[0].dimension || {} };
    });
  }
  /* The sleep timer has a value among the settings, but that turns nothing off: this service counts, and knows what is left.
     sleepEnds: when the TV goes off, 0 without a timer. A TV without the service keeps the setting. */
  var SLEEP = 'com.webos.service.tvReservationAgent/timer/sleep/';
  function sleepLeft() {
    return call(SLEEP + 'getRemainTime').then(function (r) {
      var s = (r.sleepTimeMinute || 0) * 60 + (r.sleepTimeSecond || 0);
      return { sleepTimer: s ? String(Math.ceil(s / 60)) : 'off', sleepEnds: s && Date.now() + s * 1000 };
    }).catch(function () { return null; });
  }
  // What the TV accepts for each key right now, and whether it applies to what is on screen.
  function describe(category, keys, app) {
    return ask('getSystemSettingDesc', category, keys, app, 'results').then(function (r) {
      var out = {};
      (r.results || []).forEach(function (d) {
        var v = d.values || {}, ui = d.ui || {}, o = { visible: ui.visible !== false, active: ui.active !== false };
        if (v.range && v.range.max !== undefined) { o.min = v.range.min; o.max = v.range.max; }
        else o.values = (v.arrayExt || v.array || []).filter(function (x) {
          return x === null || typeof x !== 'object' || (x.visible !== false && x.active !== false);
        }).map(function (x) { return x !== null && typeof x === 'object' ? x.value : x; });
        out[d.key] = o;
      });
      return out;
    });
  }
  function set(category, key, value, app) {
    if (key === 'sleepTimer') return call(SLEEP + 'add', { sleepTimeMinute: Number(value) || 0 }).catch(function () { return store(category, key, value, app); });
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
      if (q.want === undefined) { q.busy = false; return; }
      q.busy = true;
      var v = q.want; q.want = undefined;
      set(category, key, v, app).catch(function () {}).then(function () { setTimeout(next, 40); });
    })();
  }

  // Calls that keep answering, such as a Bluetooth search. Returns the way to stop.
  function listen(uri, params, each) {
    if (!Bridge) return root.demoListen(uri, params, each);
    if (Via) return viaBridge(uri, params, true, function (m) { try { each(JSON.parse(m)); } catch (e) {} });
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
        r[0].bars = (r[1].networkInfo || {}).signalBars;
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
  function onScreen(r) { return (r.video || []).filter(function (v) { return v.sink === 'MAIN' && v.connected; })[0] || null; }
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
    stops.push(listen('com.webos.service.videooutput/getStatus', { subscribe: true }, function (r) {
      if (over || !r.video) return;
      var v = onScreen(r);
      each({ video: v });
      if (!v || v.connectedSource !== 'HDMI' || bound) return;
      bound = true;
      stops.push(listen(EXT + 'bind', { subscribe: true }, function (b) {
        if (over || !b.broadcastId || b.broadcastId === id) return;
        id = b.broadcastId; end(inner);
        inner.push(listen(EXT + 'getVRRInfo', { pipelineId: id, mode: 'GameOptimizer', interval: 1000, subscribe: true }, function (x) {
          if (!over && x.vrrInfo) each({ vrr: x.vrrInfo.vrrType || 'off', fps: Math.round(x.vrrInfo.frameRate || 0) });
        }), listen(EXT + 'getCurrentAudioCodecType', { pipelineId: id, subscribe: true }, function (x) {
          if (!over && x.audioCodecType) each({ audio: x.audioCodecType });
        }));
      }));
    }));
    return function () { over = true; end(inner); end(stops); };
  }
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
  function asRoot(command) { return call('org.webosbrew.hbchannel.service/exec', { command: command }); }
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

  root.TV = {
    pictures: pictures,
    net: net, bt: bt, about: about, system: system, appTitle: appTitle, live: live, watch: watch, clock: clock, resetPicture: resetPicture,
    cleanPixels: function (full) { return call('com.webos.service.oledepl/setPixelRefresherMode', { mode: full ? 'start_now' : 'light' }); },
    // older TVs only have power/reboot
    restart: function () { return call('com.webos.service.tvpower/power2/reboot', { reason: 'micomReset' }).catch(function () { return call('com.webos.service.tvpower/power/reboot', { reason: 'micomReset' }); }); },
    real: !!Bridge,
    get: get, describe: describe, set: set, setSoon: setSoon,
    busy: function (category, key) { var q = queue[category + '.' + key]; return !!q && q.busy; },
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
      if (Via) return Promise.resolve(navigator.sendBeacon('http://127.0.0.1:' + Via.port + '/memory?t=' + Via.token, text));   // still sent when the page closes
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
    launchParams: function () { try { return JSON.parse(sys.launchParams) || {}; } catch (e) { return {}; } },
    show: function () { if (sys && sys.activate) sys.activate(); },
    hide: function () { if (sys && sys.hide) sys.hide(); },
    close: function () { if (Bridge) root.close(); }
  };
})(window);
