/* Marks #preview with .lp-playing while its video is really playing, so the
   in-tile preview stays invisible until there is a picture (see style.css). */
(function () {
  function hook() {
    var pv = document.getElementById('preview'), v = document.getElementById('pvVideo');
    if (!pv || !v) return setTimeout(hook, 300);
    function on() { if (pv.className.indexOf('lp-playing') < 0) pv.className += ' lp-playing'; }
    function off() { pv.className = pv.className.replace(/ ?lp-playing/g, ''); }
    v.addEventListener('playing', on);
    v.addEventListener('timeupdate', function () { if (!v.paused) on(); });
    ['emptied', 'loadstart', 'abort', 'ended', 'error'].forEach(function (e) { v.addEventListener(e, off); });
    // The page rewrites #preview's className on every state change: put the mark back while playing.
    new MutationObserver(function () {
      var playing = !v.paused && v.readyState > 2 && pv.className.indexOf('on') === 0;
      var has = pv.className.indexOf('lp-playing') >= 0;
      if (playing && !has) on(); else if (!pv.className && has) off();
    }).observe(pv, { attributes: true, attributeFilter: ['class'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
})();
