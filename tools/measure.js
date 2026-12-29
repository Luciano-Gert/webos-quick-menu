/* What "Measure this TV" on the info page finds out: processor, memory, storage, processes, apps, and how fast the TV and the menu are.
   People post it in public: no addresses, serial numbers or network names, and of a program's arguments only the script it runs.
   Written for old TVs as well: no modern syntax.   node measure.js [the menu's last openings and what went wrong, JSON in base64] */
'use strict';
var fs = require('fs'), run = require('child_process').execFile, http = require('http');
var SAM = 'com.webos.applicationManager/', SET = 'com.webos.settingsservice/', TOKEN = '/var/lib/webos-quick-menu/token', WAIT = 3000;
function read(f) { try { return fs.readFileSync(f, 'utf8'); } catch (e) { return ''; } }
function ls(d) { try { return fs.readdirSync(d); } catch (e) { return []; } }
function pad(s, n) { s = String(s); while (s.length < n) s = ' ' + s; return s; }
function mb(kb) { return pad((kb / 1024).toFixed(1), 7) + ' MB'; }
function out(title, lines) { console.log('\n== ' + title + '\n' + lines.join('\n')); }
function ms(from) { var t = process.hrtime(from); return Math.round(t[0] * 1000 + t[1] / 1e6); }
function ask(uri, params, then) {
  run('luna-send', ['-w', '5000', '-n', '1', 'luna://' + uri, JSON.stringify(params)], { maxBuffer: 2e7 }, function (e, text) { var r = {}; try { r = JSON.parse(text) || {}; } catch (x) {} then(r); });
}

/* ---- processes: twice, to see what the processor does in between. By the clock: some TVs count the idle time wrongly ---- */
var ON = (read('/proc/stat').match(/^cpu\d+/gm) || [1]).length, CORES = +(/-(\d+)/.exec(read('/sys/devices/system/cpu/present')) || [0, ON - 1])[1] + 1, TICKS = 100;   // a second has 100 ticks on every webOS
function share(ticks, span) { return ticks / TICKS / span * 100000; }
function processes() {
  var all = {};
  ls('/proc').forEach(function (pid) {
    var s = /^\d+$/.test(pid) && /\((.*)\) \S (.*)/.exec(read('/proc/' + pid + '/stat').replace(/\n/g, ' ')), f = s && s[2].split(' ');
    if (s) all[pid] = { name: s[1], ticks: +f[10] + +f[11] };
  });
  return all;
}
function called(pid, name, apps) {
  var a = read('/proc/' + pid + '/cmdline').split('\0'), m;
  if (!a[0]) return name;
  m = a[0].split(' ')[0].split('/').pop(); if (m.indexOf(name) === 0) name = m;   // the system cuts names after 15 letters
  if (/WebAppMgr/.test(a[0])) { m = /--type=([\w-]+)/.exec(a.join(' ')); return 'WebAppMgr' + (m ? ' ' + m[1] : '') + (apps[pid] ? ' (' + apps[pid] + ')' : ''); }
  if (apps[pid]) return name + ' (' + apps[pid] + ')';
  if (/(^|\/)(node|python[\d.]*|sh|bash)$/.test(a[0])) { m = a.slice(1).filter(function (x) { return x.charAt(0) !== '-'; })[0]; if (/^\/[\w.\/-]+$/.test(m || '')) return name + ' ' + m; }
  return name;
}
function field(text, name) { return +(new RegExp('^' + name + ':\\s+(\\d+)', 'm').exec(text) || [])[1] || 0; }
function listProcesses(before, after, span, apps) {
  var by = {}, kernel = 0;
  Object.keys(after).forEach(function (pid) {
    var st = read('/proc/' + pid + '/status'), rss = field(st, 'VmRSS'), n, p;
    if (!rss) { if (st) kernel++; return; }
    n = called(pid, after[pid].name, apps); p = by[n] = by[n] || { n: 0, rss: 0, swap: 0, cpu: 0 };
    p.n++; p.rss += rss; p.swap += field(st, 'VmSwap'); if (before[pid]) p.cpu += share(after[pid].ticks - before[pid].ticks, span);
  });
  var names = Object.keys(by).sort(function (a, b) { return by[b].rss + by[b].swap - by[a].rss - by[a].swap; });
  var small = names.filter(function (n) { return by[n].rss + by[n].swap < 4096 && by[n].cpu < 1; });
  names = names.filter(function (n) { return small.indexOf(n) < 0; });
  out('Processes: ' + (names.length + small.length) + ' programs, and ' + kernel + ' of the system itself. Processor in % of one core, over ' + WAIT / 1000 + ' s', ['    memory    swapped     cpu'].concat(names.map(function (n) {
    var p = by[n]; return mb(p.rss) + ' ' + mb(p.swap) + ' ' + pad(p.cpu.toFixed(1), 6) + '%  ' + n + (p.n > 1 ? ' x' + p.n : '');
  }), 'Smaller than 4 MB and idle: ' + small.sort().join(', ')));
}

/* ---- the rest ---- */
function machine(use, start) {
  var cpu = read('/proc/cpuinfo'), at = '/sys/devices/system/cpu/cpu0/cpufreq/', f = [read(at + 'scaling_cur_freq'), read(at + 'cpuinfo_max_freq')].map(function (x) { return x ? Math.round(x / 1000) : '?'; });
  out('Processor', [((/^(?:Hardware|model name|Processor)\s*:\s*(.+)/m.exec(cpu) || [])[1] || process.arch) + ', ' + CORES + ' cores, ' + ON + ' of them on, ' + f[0] + ' of ' + f[1] + ' MHz',
    'busy ' + use + '% while measuring, load ' + read('/proc/loadavg').split(' ').slice(0, 3).join(' ') + ', on for ' + Math.round(parseFloat(read('/proc/uptime')) / 60) + ' minutes', 'Quick Start+: ' + start]);
  var m = read('/proc/meminfo');
  out('Memory', ['MemTotal', 'MemFree', 'MemAvailable', 'Buffers', 'Cached', 'SwapTotal', 'SwapFree'].filter(function (k) { return m.indexOf(k + ':') >= 0; }).map(function (k) { return mb(field(m, k)) + '  ' + k; }));
}
function storage(then) {
  var where = ['/', '/var', '/home', '/tmp', '/media/developer', '/media/cryptofs', '/media/internal'].filter(function (d) { return fs.existsSync(d); }), seen = {};
  run('df', ['-kP'].concat(where), function (e, text) {
    out('Storage', String(text).trim().split('\n').slice(1).map(function (l, i) { return [l.trim().split(/\s+/), where[i]]; }).filter(function (x) {
      var k = x[0].slice(0, 4).join(); if (seen[k]) return false; return (seen[k] = x[0].length > 5);
    }).map(function (x) { return mb(x[0][3]) + ' free of ' + mb(x[0][1]) + '  ' + x[1]; }));
    then();
  });
}
function listApps(then) {
  ask(SAM + 'listApps', {}, function (r) {
    var all = r.apps || [], own = all.filter(function (a) { return !a.systemApp || /^\/media\//.test(a.folderPath || ''); });
    out('Apps: ' + own.length + ' installed, and ' + (all.length - own.length) + ' that came with the TV', own.map(function (a) { return a.id + ' ' + a.version; }).sort());
    var boot = ls('/var/lib/webosbrew/init.d'); if (boot.length) out('Started with the TV', boot);
    then();
  });
}
// Without Quick Start+ the TV starts from nothing each time it is turned on, and so does the menu. Not every model offers it.
function quickStart(then) {
  var p = { category: 'option', keys: ['quickStartMode'] };
  ask(SET + 'getSystemSettings', p, function (now) { ask(SET + 'getSystemSettingDesc', p, function (d) {
    then(((now.settings || {}).quickStartMode || 'not known') + ((((d.results || [])[0] || {}).ui || {}).visible === false ? ', not offered on this TV' : ''));
  }); });
}
// The picture mode as the TV describes it, and everything about games: it is not the same on every webOS
function picture(then) {
  var p = { category: 'picture', keys: ['pictureMode'] };
  ask(SET + 'getSystemSettings', p, function (now) { ask(SET + 'getSystemSettingDesc', p, function (d) { ask(SET + 'getSystemSettings', { category: 'other' }, function (o) {
    var games = {}; Object.keys(o.settings || {}).forEach(function (k) { if (/game/i.test(k)) games[k] = o.settings[k]; });
    out('Picture mode', [JSON.stringify([now.settings, now.dimension]), JSON.stringify(d.results || d), 'games: ' + JSON.stringify(games)]); then();
  }); }); });
}
// One question after the other, as the menu on older TVs has to ask them
function speed(then) {
  var asked = [['getForegroundAppInfo', SAM + 'getForegroundAppInfo', {}], ['pictureMode', SET + 'getSystemSettings', { category: 'picture', keys: ['pictureMode'] }], ['its description', SET + 'getSystemSettingDesc', { category: 'picture', keys: ['pictureMode'] }]], lines = [];
  (function next(i, times) {
    if (times.length === 5) { lines.push(asked[i][0] + ': ' + times.join(', ') + ' ms'); i++; times = []; }
    if (i === asked.length) { out('How fast the TV answers', lines); return then(); }
    var from = process.hrtime(); ask(asked[i][1], asked[i][2], function () { next(i, times.concat(ms(from))); });
  })(0, []);
}
function openings() {
  var told = {}; try { told = JSON.parse((Buffer.from ? Buffer.from(process.argv[2] || '', 'base64') : new Buffer(process.argv[2] || '', 'base64')).toString()); } catch (e) {}
  function at(o, k) { return o[k] === undefined ? '-' : o[k]; }
  out('The menu\'s last openings, in ms after the page was told', (told.openings || []).map(function (o) {
    return new Date(o.at).toISOString().slice(11, 23) + ' ' + o.view + (o.game ? ' game' : '') + (o.theme ? ' ' + o.theme : '') + ': button ' + at(o, 'button') + ' before, page loaded ' + o.age + ' before' + (o.unknown === undefined ? '' : ', nothing remembered') +
      ' | starts ' + at(o, 'ready') + ', first picture ' + at(o, 'shown') + ', stands still ' + at(o, 'still') + ' (' + at(o, 'frames') + ' pictures, longest ' + at(o, 'longest') + '), answers ' + at(o, 'answers') +
      '\n  ' + (o.calls || []).map(function (c) { return c[0] + ' ' + c[1] + '+' + (c[2] < 0 ? '?' : c[2]) + (c[3] ? ' failed' : ''); }).join(', ');
  }));
  var bad = (told.faults || []).map(function (f) { return new Date(f[0]).toISOString().slice(5, 19) + ' ' + f[2] + ': ' + (f[3] || 'failed') + (f[1] > 1 ? ', ' + f[1] + ' times' : ''); });
  out('What went wrong in the menu', bad.length ? bad : ['nothing']);
}
function bridge(then) {
  var t = read(TOKEN).trim(); if (!t) return then();
  var q = http.request({ host: '127.0.0.1', port: 1843, method: 'POST', path: '/events?t=' + t }, function (res) {
    var text = ''; res.on('data', function (d) { text += d; }); res.on('end', function () {
      var all = []; try { all = JSON.parse(text); } catch (e) {}
      out('The menu and the TV, as the bridge saw it', all.map(function (e) { return new Date(e[0]).toISOString().slice(11, 23) + ' ' + e[1]; })); then();
    });
  });
  q.on('error', function (e) { out('The bridge does not answer', [e.code]); then(); }); q.end();
}

openings();
bridge(function () { ask(SAM + 'running', {}, function (r) {
  var apps = {}; (r.running || []).forEach(function (a) { [a.processid, a.webprocessid].forEach(function (p) { if (p) apps[p] = apps[p] && apps[p] !== a.id ? apps[p] + ', ' + a.id : a.id; }); });
  var from = process.hrtime(), before = processes();
  setTimeout(function () {
    var span = ms(from), after = processes(), used = 0;
    Object.keys(after).forEach(function (p) { if (before[p]) used += after[p].ticks - before[p].ticks; });
    quickStart(function (start) {
      machine(Math.round(share(used, span) / CORES), start);
      storage(function () { speed(function () { picture(function () { listApps(function () { listProcesses(before, after, span, apps); }); }); }); });
    });
  }, WAIT);
}); });
