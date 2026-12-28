/* Puts the menu on the TV and takes it off again, for people without SSH. The work is done by project/install.sh,
   which Homebrew Channel runs. */
(function () {
  'use strict';
  var W = Languages.part('installer');
  function $(id) { return document.getElementById(id); }
  var DIR = decodeURI(location.pathname).replace(/[^\/]*$/, '') + 'project', HOME = '/var/lib/webos-quick-menu/install.sh';
  var tv = {}, busy = false, page = false, sure = false, alive = 0;

  function ask(uri, params, then) {
    var b = new PalmServiceBridge();
    b.onservicecallback = function (m) { var r = {}; try { r = JSON.parse(m); } catch (e) {} then(r); };
    b.call('luna://' + uri, JSON.stringify(params));
  }
  function run(command, then) {
    ask('org.webosbrew.hbchannel.service/exec', { command: command }, function (r) { then(r.returnValue !== false && !r.errorText, String(r.stdoutString || ''), String(r.stderrString || r.errorText || '')); });
  }
  // Homebrew Channel calls it an error when the last part of a command says no, and on a TV without the menu it does: so "true" ends it.
  function check(then) {
    run("id -u; [ -d /usr/palm/applications/com.webos.app.quicksettings ] && echo fits; [ -d /usr/lib/qt5/qml/QuickSettings ] && echo older; [ -f /var/lib/tvweb/lib/home.js ] && echo glasshouse; cat '" + DIR + "/VERSION' | sed 's/^/mine: /'; [ -f " + HOME + " ] && sh " + HOME + ' status; true', function (ok, out, err) {
      function line(name) { return (new RegExp('^' + name + ': (.*)$', 'm').exec(out) || [])[1] || ''; }
      tv = { root: /^0\n/.test(out), why: err || 'id ' + out.split('\n')[0], fits: /^fits$/m.test(out), older: /^older$/m.test(out), button: line('button'), glasshouse: /^glasshouse$/m.test(out), parts: line('parts').trim(), version: line('version'), mine: line('mine'), menu: line('menu') };
      then();
    });
  }
  function install(what) {
    return function () {
      work("sh '" + DIR + "/install.sh' " + what, function (ok, out, err) { return ok && tv.parts && !(/menu/.test(tv.parts) && /^off/.test(tv.menu)) ? tv.button ? W.on : W.done + '\n\n' + W.next.replace('{info}', Languages.part('names').info).replace('{updates}', Languages.part('names').updates) : failure(out, err); });
    };
  }
  // Runs one command, looks at the TV again, and says how it went.
  function work(command, words) {
    busy = true; say(W.working);
    run(command + ' 2>&1', function (ok, out, err) { check(function () {
      busy = false; draw(); var said = words(ok, out, err), all = document.querySelectorAll('#list button');
      if (said.indexOf(W.failed) === 0) all[all.length - 1].focus();   // the report
      say(said);
    }); });
  }
  // Why the menu was refused, or what the installer said last. Homebrew Channel's own words are only "Command failed" and the whole command.
  function failure(out, err) { return W.failed + ': ' + ((/^menu: (?!on$).+/m.exec(out) || [])[0] || out.trim().split('\n').pop() || err).slice(0, 200); }
  function say(t) { $('state').textContent = t; }

  function options() {
    var report = { name: W.report, text: W.reportText, press: openReport };
    if (!tv.root) return [report];
    if (!tv.fits && !tv.older) return [report];
    if (!tv.parts && !tv.fits) return [{ name: W.install, text: W.olderText + W.safe, press: install('menu') }, report];
    if (!tv.parts) return [
      { name: W.full, text: tv.glasshouse ? W.fullText + W.safe : W.needs, off: !tv.glasshouse, press: install('all') },
      { name: W.alone, text: W.aloneText + W.safe, press: install('no-glasshouse') },
      report
    ];
    return (tv.button ? [{ name: W.button, text: W.buttonText, press: function () {
      work('sh ' + HOME + ' button', function (ok, out, err) { return tv.button ? failure(out, err) : W.done; });
    } }] : []).concat([
      { name: W.logos, text: W.logosText, press: openPage },
      { name: W.update, text: W.updateText + '\n\n' + tv.version + ' → ' + tv.mine, off: tv.version === tv.mine, press: install(tv.parts) },
      { name: W.remove, text: W.removeText, press: function () {
        if (!sure) { sure = true; return say(W.sure); }
        work('sh ' + HOME + ' remove', function (ok, out, err) { return tv.parts ? failure(out, err) : W.removed; });
      } },
      report
    ]);
  }
  function draw() {
    var list = $('list'); list.innerHTML = '';
    options().forEach(function (o) {
      var b = document.createElement('button');
      b.textContent = o.name; b.className = o.off ? 'off' : '';
      b.onfocus = function () { sure = false; closePage(); $('title').textContent = o.name; $('text').textContent = o.text; };
      b.onmouseenter = function () { b.focus(); };
      b.onclick = function () { if (!busy && !o.off) o.press(); };
      list.appendChild(b);
    });
    var first = list.querySelector('button:not(.off)'); if (first) first.focus();
    say(!tv.root ? W.failed : !tv.fits && !tv.older ? W.unfit : tv.parts ? W.on + ' · ' + W.version + tv.version : W.none);
    if (!tv.root) { $('title').textContent = 'Homebrew Channel'; $('text').textContent = (/^Denied method/.test(tv.why) ? W.denied : W.root) + '\n\n(' + tv.why.slice(0, 200) + ')'; }
    else if (!tv.fits && !tv.older) { $('title').textContent = W.unfit; $('text').textContent = W.unfitText; }
  }

  function openPage() {
    if (page) return;
    busy = page = true; say(W.working);
    run('sh ' + HOME + ' page app', function (ok, out) {
      busy = false;
      var url = (/^http:\S+/.exec(out) || [])[0];
      if (!url) { page = false; return say(W.failed + ': ' + out); }
      if (!page) return run('sh ' + HOME + ' page off', function () {});   // left in the meantime
      say(W.on + ' · ' + W.version + tv.version);
      $('text').textContent = W.scan; $('url').textContent = url;
      alive = setInterval(function () { new Image().src = url + '&t=' + Date.now(); }, 5000);   // see alone.js
      drawCode(url, 348);
    });
  }
  function drawCode(url, size) {
    var c = $('code'), g = c.getContext('2d'), m = qr(url), z = Math.floor(size / (m.length + 8));   // four empty squares around it, as phones expect
    c.width = c.height = z * (m.length + 8); c.hidden = false;
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000';
    m.forEach(function (row, y) { row.forEach(function (on, x) { if (on) g.fillRect((x + 4) * z, (y + 4) * z, z, z); }); });
  }

  // The report as a code for the phone and as text on the screen. Nothing is sent from here.
  function openReport() {
    var was = $('state').textContent; busy = true; say(W.working);
    run("sh '" + DIR + "/install.sh' report 2>&1", function (ok, out, err) {
      if (out) return show(out);
      // Homebrew Channel refuses to run anything. The TV itself still says which one it is.
      ask('com.webos.service.tv.systemproperty/getSystemInfo', { keys: ['modelName', 'firmwareVersion', 'sdkVersion'] }, function (r) {
        show('No answer: ' + (err || tv.why) + (r.modelName ? '\nTV ' + r.modelName.split('.')[0] + ', webOS ' + r.sdkVersion + ', firmware ' + r.firmwareVersion : ''));
      });
    });
    function show(out) {
      busy = false; say(was);
      var lines = out.replace(/[^\x20-\x7e\n]/g, '?').trim().split('\n'), url;
      // The settings that are missing in the menu can be many: a name less
      function fewer(most) {
        var i = lines.findIndex(function (l) { return /^Not in the menu/.test(l) && l.length > most; });
        return i >= 0 && (lines[i] = lines[i].replace(/ \S+( \.\.\.)?$/, ' ...'));
      }
      while (fewer(400));
      // What is too long for a code loses the beginning of the log
      while ((url = 'https://github.com/Luciano-Gert/webos-quick-menu/issues/new?title=' + encodeURIComponent('[TV] ' + (/^TV (.*), firmware/m.exec(out) || [0, 'installation'])[1]) + '&body=' + encodeURIComponent('What went wrong?\n\n\n\n```\n' + lines.join('\n') + '\n```')).replace(/%20/g, '+').length > 1200 && lines.length > 6) lines.splice(5, 1);
      $('text').textContent = W.send; drawCode(url.replace(/%20/g, '+').slice(0, 1270), 500); document.querySelector('aside').className = 'report';
      do $('log').textContent = lines.join('\n'); while ($('log').getBoundingClientRect().bottom > 1030 && (lines.length > 6 ? lines.splice(5, 1) : fewer(60)));
    }
  }
  function closePage() {
    $('code').hidden = true; $('url').textContent = $('log').textContent = document.querySelector('aside').className = '';
    if (!page) return;
    page = false; clearInterval(alive);
    if (!busy) run('sh ' + HOME + ' page off', function () {});
  }

  document.addEventListener('keydown', function (e) {
    var all = [].slice.call(document.querySelectorAll('#list button')), at = all.indexOf(document.activeElement);
    if (e.keyCode === 38 || e.keyCode === 40) { e.preventDefault(); if (!busy && all.length) all[Math.max(0, Math.min(all.length - 1, at + (e.keyCode === 38 ? -1 : 1)))].focus(); }
    else if (e.keyCode === 461 || e.keyCode === 27) { e.preventDefault(); closePage(); setTimeout(function () { window.close(); }, 150); }
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { closePage(); var f = document.activeElement; if (f && f.onfocus) f.onfocus(); } });
  document.documentElement.lang = Languages.find();
  say(W.checking); check(draw);
})();
