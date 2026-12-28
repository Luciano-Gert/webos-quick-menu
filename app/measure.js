/* How long the menu takes to open: what happened when, for the last openings, and what went wrong. "Measure this TV" on the info page puts it into a log,
   together with what tools/measure.js finds out about the TV. All times are milliseconds since the page was told to open. */
(function (root) {
  'use strict';
  var KEY = 'quickMenuTimes', FAULTS = 'quickMenuFaults', KEEP = 10, LONGEST = 60, now = null, zero = 0;
  function clock() { return performance.now(); }
  function stored(key) { try { return JSON.parse(localStorage[key]) || []; } catch (e) { return []; } }
  function store(key, list) { try { localStorage[key] = JSON.stringify(list); } catch (e) {} }
  function since() { return Math.round(clock() - zero); }
  // press: when the button was pressed, by the TV's clock. Only the button's script on older TVs says so.
  // age: how old the page was. Loaded only for this press, it is young, and the loading is part of "button".
  function begin(press, view) {
    zero = clock();
    now = { at: Date.now(), age: Math.round(zero), view: view || 'quick', calls: [] };
    if (press > 1e12) now.button = Date.now() - press;
  }
  function mark(name) { if (now && now[name] === undefined) now[name] = since(); }
  // The first picture is out one frame after the one it was drawn in. Until the panel stands still, the pictures are counted.
  function shown() {
    var mine = now, n = 0, last = 0, longest = 0;
    if (!mine) return;
    requestAnimationFrame(function first() { requestAnimationFrame(function next(t) {
      if (mine !== now) return;
      mark('shown');
      if (last) longest = Math.max(longest, t - last);
      last = t; n++;
      if (mine.still === undefined) requestAnimationFrame(next); else { mine.frames = n; mine.longest = Math.round(longest); }
    }); });
  }
  // A call to the TV: its name and category, when it was sent, how long the answer took, and 1 if it failed
  function call(uri, p) {
    var what = p && p.category ? ' ' + p.category : '', from = clock(), c = null;
    if (now && now.calls.length < LONGEST) { c = [uri.split('/').pop() + what, since(), -1]; now.calls.push(c); }
    return function (error) {
      if (c) c[2] = Math.round(clock() - from);
      if (!error) return;
      if (c) c[3] = 1;
      // What the TV says about networks and speakers can have their names in it
      fault(uri + what + (p && p.settings ? ' ' + Object.keys(p.settings) : ''), /connectionmanager|wifi|btaudio/.test(uri) ? '' : String(error.message).replace(uri + ': ', ''));
    };
  }
  /* What went wrong: [when last, how often, what, why], no values. The same again is only counted. Written down when the menu closes,
     so that it does not hold up an opening. */
  var faults = stored(FAULTS);
  function fault(what, why) {
    why = why.replace(/command failed[\s\S]*/i, 'command failed').replace(/\d+\.\d+\.\d+\.\d+/g, 'x').replace(/[^\x20-\x7e]/g, '?').slice(0, 120);
    var was = faults.filter(function (f) { return f[2] === what && f[3] === why; })[0];
    if (was) faults.splice(faults.indexOf(was), 1);
    faults = faults.concat([[Date.now(), was ? was[1] + 1 : 1, what, why]]).slice(-30);
    if (!now) store(FAULTS, faults);
  }
  root.addEventListener('error', function (e) { fault('page ' + String(e.filename).split('/').pop() + ':' + e.lineno, String(e.message)); });
  root.addEventListener('unhandledrejection', function (e) {
    var why = String(e.reason && e.reason.message || e.reason);
    if (!/^[\w.]+\/[\w\/]+: /.test(why)) fault('page', why);   // a call to the TV: it is in the list already
  });
  function end(more) {
    if (!now) return;
    Object.assign(now, more);
    store(KEY, stored(KEY).concat(now).slice(-KEEP)); store(FAULTS, faults);
    now = null;
  }
  function text() { return JSON.stringify({ openings: stored(KEY).concat(now || []), faults: faults }); }
  // From the button to the first picture, or from when the page was told if nobody knows about the button
  function took() { return now && now.shown !== undefined ? (now.button || 0) + now.shown : null; }

  // menu: changed (draws again), plain, open (a view with this title), option, close
  function row(menu) {
    var word = '', help = 'measure', busy = false;
    function say(w, h) { word = w; help = h; menu.changed(); }
    function code(line, url) {
      menu.open(line, Labels.help('measured'));
      var c = document.createElement('canvas'), t = document.createElement('p');
      c.className = 'code'; t.className = 'address'; t.textContent = url;
      menu.put(c); menu.put(t); qr.draw(c, url, 400);
    }
    return {
      show: function () { return menu.plain(word) || ''; },
      help: function () { return Labels.help(help); },
      press: function (s, line) {
        if (busy) return;
        if (line && line.el) line.el.classList.remove('fresh');   // found: the word "New" makes room for the answer
        busy = true; say(Labels.app('working'), 'measuring');
        TV.measure(text()).then(function (url) {
          busy = false; say('', 'measure');
          if (!/^http:\/\/[\d.]+:\d+\/log\?k=\d+$/.test(url)) throw new Error(url);
          code(line, url);
        }).catch(function () { busy = false; say(Labels.app('failed'), 'measure'); });
      },
      left: function () { if (!busy) { word = ''; help = 'measure'; } }
    };
  }
  root.Measure = { begin: begin, mark: mark, shown: shown, call: call, fault: fault, end: end, took: took, row: row };
})(window);
