/* For themes that are made of pieces instead of one panel: a piece of glass below each group of the menu. themes.js loads this only
   for them. Nothing in the menu moves: the pieces are read from the menu as it is laid out, so any row, pin or page gets its own. */
(function (root) {
  var $ = function (q) { return document.querySelector(q); }, SIDE = 12, PAD = 8, GAP = 8, ROUND = 32;
  var on = false, list = [], drawn = {}, holders = {}, then = null;
  function shown(e) { return !e.hidden && e.offsetHeight > 0; }
  function around(group, side) {
    var a = group[0].getBoundingClientRect(), b = group[group.length - 1].getBoundingClientRect();
    return { x: a.left - side, y: a.top, w: Math.max(a.right, b.right) - a.left + 2 * side, h: b.bottom - a.top };
  }
  // Some air above and below, but never so much that two pieces touch.
  function air(out) {
    var edges = out.map(function (p) { return [p.y, p.y + p.h]; });
    out.forEach(function (p, i) {
      var up = i ? Math.min(PAD, (edges[i][0] - edges[i - 1][1] - GAP) / 2) : PAD, down = i < out.length - 1 ? Math.min(PAD, (edges[i + 1][0] - edges[i][1] - GAP) / 2) : PAD;
      p.y -= up; p.h += up + down;
    });
    return out;
  }
  function quick() {
    var main = $('#main'), bar = $('#bar'), out = [], group = [];
    if (main.hidden) {   // the list of a setting's values
      var p = air([around([$('#quick .head')].concat([].filter.call(document.querySelectorAll('#quick .option,#quick .field'), shown)), SIDE)])[0];
      p.h = Math.min(p.h, $('#quick').getBoundingClientRect().bottom - p.y);
      return [p];
    }
    function close() { if (group.length) out.push(around(group, SIDE)); group = []; }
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
    // The clock and the icons: round, on the middle of the icons, and as high as there is room for
    var tops = [].map.call(bar.querySelectorAll('.top'), function (e) {
      var p = around([e], 0), mid = p.y + p.h / 2, h = 2 * Math.min(p.h / 2, out[0].y - GAP - mid);
      return { x: p.x + (p.w - h) / 2, y: mid - h / 2, w: h, h: h };
    }), clock = around([bar], SIDE);
    clock.w = tops[0].x - GAP - clock.x; clock.y = tops[0].y; clock.h = tops[0].h;
    return [clock].concat(tops, out);
  }
  function full() {
    var tabs = [].filter.call($('#rail').children, shown), row = $('#full .row.focus');
    if ($('#full').classList.contains('solo')) return row ? [around([row], 0)] : [];
    var body = around([$('#full .body .area')], SIDE), rail = around(tabs.slice(0, -1), PAD), last = around(tabs.slice(-1), PAD), right = body.x + body.w;
    [rail, last].forEach(function (p) { p.y -= PAD; p.h += 2 * PAD; });
    body.x = rail.x + rail.w + GAP; body.w = right - body.x; body.y = rail.y; body.h = last.y + last.h - rail.y;
    return [rail, last, body];
  }
  function draw() {
    if (!on) return;
    var panel = $('.panel:not(.away)'), at = panel.getBoundingClientRect();
    list = panel.id === 'full' ? full() : quick();
    list.forEach(function (p) { p.x -= at.left; p.y -= at.top; p.r = Math.min(ROUND, p.h / 2, p.w / 2); });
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
    on: function () {
      if (on) return;
      on = true;
      ['quick', 'full'].forEach(function (id) { var b = holders[id] = document.createElement('div'), p = document.getElementById(id); b.className = 'panes'; b.style.cssText = 'position:absolute;left:-1px;top:-1px';   /* never in the way of the menu, whatever the stylesheet says */ p.insertBefore(b, p.firstChild); });
      eye.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden'] });
      draw();
    },
    off: function () { if (!on) return; on = false; eye.disconnect(); drawn = {}; list = []; Object.keys(holders).forEach(function (id) { holders[id].parentNode.removeChild(holders[id]); }); holders = {}; },
    each: function (f) { list.forEach(f); },
    then: function (f) { then = f; }   // live.js draws along
  };
})(window);
