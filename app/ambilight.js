/* WLED lighting controls, with optional coordination of the TV's existing HyperHDR LED output.
   No discovery, background polling, capture installation or configuration writes. */
(function (root) {
  'use strict';
  function address(value) {
    var s = String(value || '').trim(), a = s.split('.');
    if (a.length !== 4 || !a.every(function (x) { return /^(0|[1-9]\d{0,2})$/.test(x) && +x <= 255; })) return '';
    a = a.map(Number);
    return a[0] === 10 || (a[0] === 172 && a[1] >= 16 && a[1] <= 31) || (a[0] === 192 && a[1] === 168) ? s : '';
  }
  function xhr(method, url, data) {
    return new Promise(function (ok, no) {
      var x = new XMLHttpRequest();
      x.open(method, url, true); x.timeout = 2500;
      if (data) x.setRequestHeader('Content-Type', 'application/json');
      x.onload = function () {
        if (x.status !== 200 || x.responseText.length > 524288) return no(new Error('Lighting request failed'));
        try { ok(JSON.parse(x.responseText)); } catch (e) { no(new Error('Invalid lighting response')); }
      };
      x.onerror = x.ontimeout = function () { no(new Error('Lighting controller unavailable')); };
      x.send(data ? JSON.stringify(data) : null);
    });
  }
  var COLORS = { warm: [255, 170, 100], neutral: [255, 255, 255], red: [255, 0, 0], green: [0, 255, 0], blue: [0, 0, 255], purple: [160, 0, 255] };
  function parseState(data) {
    var s = data && data.state, i = data && data.info;
    if (!s || typeof s.on !== 'boolean' || !Number.isInteger(s.bri) || s.bri < 0 || s.bri > 255 || [0, 1, 2].indexOf(s.lor) < 0) throw new Error('Not a compatible WLED controller');
    var seg = Array.isArray(s.seg) && s.seg.filter(function (v) { return v && v.id === s.mainseg; })[0] || (s.seg || [])[0];
    var color = seg && seg.fx === 0 && seg.col && Object.keys(COLORS).filter(function (k) { return Array.isArray(seg.col[0]) && JSON.stringify(seg.col[0].slice(0, 3)) === JSON.stringify(COLORS[k]) && !seg.col[0][3]; })[0];
    return { color: color || 'custom', on: s.on, brightness: Math.max(1, Math.round(s.bri * 100 / 255)), mode: s.lor ? 'manual' : 'live', preset: s.ps > 0 && s.ps <= 250 ? String(s.ps) : '0', live: !!(i && i.live), override: s.lor };
  }
  function presets(data) {
    var out = {};
    if (!data || typeof data !== 'object' || Array.isArray(data)) return out;
    Object.keys(data).forEach(function (k) {
      if (/^[1-9]\d{0,2}$/.test(k) && Number(k) <= 250 && data[k] && typeof data[k].n === 'string') out[k] = data[k].n.slice(0, 48) || 'Preset ' + k;
    });
    return out;
  }
  function client(host, hyper, request) {
    host = address(host);
    if (!host) throw new Error('Enter a private IPv4 address');
    request = request || xhr;
    var base = 'http://' + host;
    function get() { return request('GET', base + '/json').then(parseState); }
    function getPresets() { return request('GET', base + '/presets.json').then(presets); }
    function send(value) {
      return request('POST', base + '/json/state', value).then(function (r) {
        if (!r || r.success !== true) throw new Error('WLED refused the change');
        return r;
      });
    }
    function led(on) {
      if (!hyper) return Promise.resolve();
      var command = { command: 'componentstate', componentstate: { component: 'LEDDEVICE', state: on } };
      return request('GET', 'http://127.0.0.1:8090/json-rpc?request=' + encodeURIComponent(JSON.stringify(command))).then(function (r) {
        // HyperHDR may return an object or the one-element HTTP batch array.
        if (Array.isArray(r)) r = r[0];
        if (!r || r.success !== true) throw new Error('HyperHDR refused the change');
      });
    }
    function manual(value) {
      // Stop only the LED output, not the grabber, then release realtime mode and apply the user's local state.
      return led(false).then(function () { return send(Object.assign({ lor: 2, live: false }, value)); });
    }
    function mode(value) {
      if (value === 'live') return send({ on: true, lor: 0 }).then(function () { return led(true); });
      if (value === 'manual') return manual({ on: true });
      return Promise.reject(new Error('Unknown lighting mode'));
    }
    function write(key, value, preferred) {
      if (key === 'ambientPower') {
        if (value === 'off') return manual({ on: false });
        if (value === 'on') return mode(preferred === 'manual' ? 'manual' : 'live');
      }
      if (key === 'ambientMode') return mode(value);
      if (key === 'ambientBrightness' && Number.isInteger(value) && value >= 1 && value <= 100) return send({ bri: Math.max(1, Math.round(value * 255 / 100)) });
      if (key === 'ambientPreset' && /^[1-9]\d{0,2}$/.test(value) && +value <= 250) {
        // A saved preset can include its own override; reassert manual mode after applying it.
        return manual({ on: true, ps: +value }).then(function () { return new Promise(function (ok) { setTimeout(ok, 250); }); }).then(get).then(function (s) { if (s.override !== 2) return send({ lor: 2, live: false }); });
      }
      if (key === 'ambientColor' && Object.prototype.hasOwnProperty.call(COLORS, value)) return manual({ on: true, seg: { fx: 0, col: [COLORS[value]] } });
      return Promise.reject(new Error('Unsupported lighting setting'));
    }
    return { get: get, presets: getPresets, write: write };
  }
  var api = { address: address, parseState: parseState, presets: presets, client: client, colors: Object.keys(COLORS) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Ambilight = api;
})(typeof window !== 'undefined' ? window : this);
