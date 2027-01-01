/* For themes that are made of pieces instead of one panel: a piece of glass below each group of the menu. themes.js loads this only
   for them. The pieces are read from the menu as it is laid out, so any row, pin or page gets its own. */
(function (root) {
  var $ = function (q) { return document.querySelector(q); }, INSET = 12, GAP = 20;   // what is selected keeps INSET to the edge of its piece, on every side; pieces.css lays it out for that
  var shape = {};   // of the theme, see themes.js. round: the corners, low: those of pieces that are not high, joined: what lies in one row and is small shares a piece
  var on = false, list = [], drawn = {}, holders = {}, then = null;
  function shown(e) { return !e.hidden && e.offsetHeight > 0; }
  function around(group, side) {
    var a = group[0].getBoundingClientRect(), b = group[group.length - 1].getBoundingClientRect();
    return { pad: pad(group[0]), x: a.left - side, y: a.top, w: Math.max(a.right, b.right) - a.left + 2 * side, h: b.bottom - a.top };
  }
  // An input is a piece itself, and a row is a little higher than what is drawn when it is selected
  function pad(e) { return e.classList.contains('input') ? 0 : e.classList.contains('row') && !e.classList.contains('big') || e.classList.contains('option') || e.id === 'hero' || e.classList.contains('foot') ? 8 : INSET; }
  // Some air above and below, but never so much that two pieces touch.
  function air(out) {
    out.reduce(function (a, b) {
      var part = Math.min(1, Math.max(0, b.y - a.y - a.h - GAP) / (a.pad + b.pad));
      a.down = a.pad * part; b.up = b.pad * part;
      return b;
    });
    out.forEach(function (p) { var up = p.up === undefined ? p.pad : p.up; p.y -= up; p.h += up + (p.down === undefined ? p.pad : p.down); });
    return out;
  }
  // Beside the menu: the name of the network, or a word about something new
  function notes() { return ['tip', 'note'].map(function (id) { return document.getElementById(id); }).filter(function (e) { return e && e.classList.contains('shown'); }).map(function (e) { return around([e], 0); }); }
  function quick() {
    var main = $('#main'), bar = $('#bar'), out = [], group = [];
    if (main.hidden) {   // the list of a setting's values
      var p = air([around([$('#quick .head')].concat([].filter.call(document.querySelectorAll('#quick .option,#quick .field'), shown)), INSET)])[0];
      p.h = Math.min(p.h, $('#quick').getBoundingClientRect().bottom - p.y);
      return [p];
    }
    if ($('#quick').classList.contains('arranging')) return [around([$('#quick')], 0)];   // one sheet: what is moved about on it moves no glass
    function close() { if (group.length) out.push(around(group, INSET)); group = []; }
    [].forEach.call(main.children, function (e) {
      if (e === bar || !shown(e)) return;
      if (e.classList.contains('rule')) return close();
      if (e.classList.contains('foot') || e.classList.contains('big')) close();
      if (e.id === 'line' && !e.firstChild) return;   // a home screen has no signal
      if (e.id === 'inputs') group = [].filter.call(e.children, shown); else group.push(e);   // the box around them starts higher
      if (e.id === 'inputs' || e.classList.contains('big')) close();
    });
    close();
    if (!out.length) return [];   // nothing in it yet
    air(out);
    function each(l, one) { return !l.length ? [] : one ? [around(l, 0)] : l.map(function (e) { return around([e], 0); }); }
    var tops = each([].slice.call(bar.querySelectorAll('.top')), shape.joined), clock = around([bar], INSET);
    clock.w = tops[0].x - GAP - clock.x;
    var inputs = each([].filter.call(document.querySelectorAll('#inputs .input'), shown), shape.joined && main.classList.contains('compact'));
    return [clock].concat(tops, inputs, out.slice(inputs.length ? 1 : 0));
  }
  // The menu of the Input button: its inputs in one capsule, or each its own piece
  function strip() {
    var all = [].filter.call(document.querySelectorAll('#strip .input'), shown);
    if (!shape.joined || !all.length) return all.map(function (e) { return around([e], 0); });
    var p = around(all, INSET);
    p.y -= INSET; p.h += 2 * INSET; p.round = 56;
    return [p];
  }
  function full() {
    var tabs = [].filter.call($('#rail').children, shown), row = $('#full .row.focus');
    if ($('#full').classList.contains('solo')) return row ? [around([row], 0)] : [];
    var body = around([$('#full .body .area')], INSET), rail = around(tabs.slice(0, -1), INSET), last = around(tabs.slice(-1), INSET), right = body.x + body.w;
    [rail, last].forEach(function (p) { p.y -= INSET; p.h += 2 * INSET; });
    body.x = rail.x + rail.w + GAP; body.w = right - body.x; body.y = rail.y; body.h = last.y + last.h - rail.y;
    return [rail, last, body];
  }
  function draw() {
    if (!on) return;
    var panel = $('.panel:not(.away)'), at = panel.getBoundingClientRect();
    list = panel.id === 'full' ? full() : panel.id === 'strip' ? strip() : quick().concat(notes());
    list.forEach(function (p) { p.x -= at.left; p.y -= at.top; p.r = Math.min(p.round || p.h < 100 && shape.low || shape.round, p.h / 2, p.w / 2); });
    var key = list.map(function (p) { return [p.x, p.y, p.w, p.h].map(Math.round).join(); }).join(' '), box = holders[panel.id];
    if (drawn[panel.id] !== key) {
      drawn[panel.id] = key;
      while (box.children.length > list.length) box.removeChild(box.lastChild);
      list.forEach(function (p, i) {
        var e = box.children[i] || box.appendChild(document.createElement('div'));
        e.className = 'pane';
        e.style.cssText = 'position:absolute;left:' + Math.round(p.x) + 'px;top:' + Math.round(p.y) + 'px;width:' + Math.round(p.w) + 'px;height:' + Math.round(p.h) + 'px;border-radius:' + p.r + 'px';
      });
    }
    eye.takeRecords();   // what was changed here is no reason to draw again, or it could go on for ever
    if (then) then();
  }
  // Anything that appears, goes or is selected: drawn before the next picture, so the pieces are never behind.
  // Something only selected, or not any more, moves no piece (alone on the screen it does).
  function only(m) { return m.attributeName === 'class' && m.target.classList.contains('item'); }
  var eye = new MutationObserver(function (all) { if (all.every(only) && !$('.solo')) { if (then) then(); } else draw(); });
  root.Pieces = {
    on: function (s) {
      if (on) { if (s !== shape) { shape = s; drawn = {}; draw(); } return; }
      on = true; shape = s;
      ['quick', 'full', 'strip'].forEach(function (id) { var p = document.getElementById(id); if (!p) return; var b = holders[id] = document.createElement('div'); b.className = 'panes'; b.style.cssText = 'position:absolute;left:-1px;top:-1px';   /* never in the way of the menu, whatever the stylesheet says */ p.insertBefore(b, p.firstChild); });
      eye.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden'] });
      draw();
    },
    off: function () { if (!on) return; on = false; eye.disconnect(); drawn = {}; list = []; Object.keys(holders).forEach(function (id) { holders[id].parentNode.removeChild(holders[id]); }); holders = {}; },
    each: function (f) { list.forEach(f); },
    then: function (f) { then = f; }   // live.js draws along
  };
})(window);
