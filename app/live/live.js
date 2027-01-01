/* A copy of the picture on the TV, for the styles that blur or bend it: a page cannot see the video, which is on a layer of its own
   below it. themes.js loads this file only when such a style is chosen, and lets go of all of it when another one is. picture.py hands
   the pictures over, small ones, while the menu is open. As long as there are none, or the TV keeps them to itself as with protected
   films, or cannot do it, the style looks as its stylesheet has it.
   Here is what all of these themes need: the pictures, and the ways to draw with them. What is drawn is in <theme>.js, which puts itself
   into Live.looks: a function that gets the tools below and gives back
     build, ok, end   its canvases: made, usable, taken away
     draw(now)        one picture of the menu
     aim              what is selected may be another one, or somewhere else
     rest             nothing is drawn any more: let go of what was moving
     slid             optional: the value of the selected slider or switch has changed */
(function (root) {
  var $ = function (q) { return document.querySelector(q); }, stage = $('#stage');
  // The drawing: all that a panel can cover, with a note beside the quick menu. see: the part of the screen a picture shows, one half. The menu of the Input button has another
  // frame, see inputs.js: at is where its drawing begins in the picture, room what a shadow has around a piece, soft how much is blurred, ask what the helper is asked instead, name goes with what is kept
  var F = root.FRAME || { name: '', w: 904, h: 1080, see: [960, 1080], round: 38, room: 24, soft: .5 }, WIDE = F.w, HIGH = F.h;
  var own = null, awake = false;
  function below() { return root.Themes.below(); }   // what the menu is over: is it only video, and is that HDR
  function right() { return own.side === 'right'; }
  function from() { return F.at || [right() ? F.see[0] - WIDE : 0, 0]; }

  /* ---- the ways to draw: WebGL, from the pictures ---- */
  var look = null, lit = false, shown = {}, opening = 0, haveUi = false, haveVideo = false;   // look: the theme that draws. shown: the latest pictures
  var VERT = 'attribute vec2 a;uniform vec4 q;varying vec2 u;void main(){u=q.xy+a*q.zw;gl_Position=vec4(u*2.-1.,0.,1.);}';
  function vec(a) { return 'vec2(' + a[0] + '.,' + a[1] + '.)'; }
  var HEAD = 'precision highp float;varying vec2 u;const vec2 R=' + vec(F.see) + ',SIZE=' + vec([WIDE, HIGH]) + ';';   // R: what a picture shows, SIZE: the drawing
  // From what the TV hands over to plain colours. HDR is on another scale, brighter and with wider colours: brought back to this one.
  var MIX = HEAD + 'uniform sampler2D y,c,s;uniform vec3 how;' +
    'vec3 pq(vec3 e){vec3 p=pow(e,vec3(.0126833));return pow(max(p-.8359375,0.)/(18.8515625-18.6875*p),vec3(6.2773946));}' +
    'void main(){vec3 o=vec3(0.);if(how.x>.5){float l=(texture2D(y,u).r-.0627)*1.1644;vec2 k=texture2D(c,u).ra-.502;' +
    'if(how.z>.5){vec3 e=clamp(vec3(l+1.6787*k.y,l-.1873*k.x-.6504*k.y,l+2.1418*k.x),0.,1.);vec3 n=pq(e)*49.26;' +
    'n=mat3(1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187)*n;n=max(n,0.);float m=max(max(n.r,n.g),max(n.b,.0001));o=pow(n*((1.-exp(-1.6*m))/m),vec3(.4545));}' +
    'else o=vec3(l+1.7927*k.y,l-.2132*k.x-.5329*k.y,l+2.1124*k.x);}' +
    'if(how.y>.5){vec4 i=texture2D(s,u);o=i.bgr+o*(1.-i.a);}gl_FragColor=vec4(clamp(o,0.,1.),1.);}';
  // A softer copy, in two steps: along, then across. d: how soft, in the direction of the step. And the whole picture in a few points, in one.
  var BLUR = HEAD + 'uniform sampler2D t;uniform vec2 d;void main(){vec4 s=texture2D(t,u);float w=1.;' +
    'for(int i=1;i<13;i++){float x=float(i)*.2167,g=exp(-.5*x*x);s+=(texture2D(t,u+d*x)+texture2D(t,u-d*x))*g;w+=2.*g;}gl_FragColor=s/w;}';
  // The writing of a shader that every glass needs: how far a point is from the edge of a piece, and which way the edge looks there
  var EDGE = 'float sd(vec2 p,vec4 b,float r){vec2 h=b.zw*.5,q=abs(p-b.xy-h)-h+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}' +
    'vec2 nor(vec2 p,vec4 b,float r){vec2 h=b.zw*.5,c=p-b.xy-h,q=abs(c)-h+r;return normalize((q.x>0.&&q.y>0.?q:q.x>q.y?vec2(1.,0.):vec2(0.,1.))+1e-4)*sign(c+1e-4);}';

  // One canvas and what is drawn on it. more: what else it needs, made together with the rest
  function Surface(id, w, h, frag, more) {
    var me = { ok: false }, c = me.canvas = document.createElement('canvas'), gl, y, uvs, ui, mix, blur;
    c.id = id; c.width = w; c.height = h;
    function program(frag) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); gl.useProgram(p);
      var out = { p: p, at: {} }, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
      for (var i = 0; i < n; i++) { var name = gl.getActiveUniform(p, i).name; out.at[name.replace('[0]', '')] = gl.getUniformLocation(p, name); }
      return out;
    }
    function texture(w, h) {
      var t = { t: gl.createTexture(), w: w, h: h };
      gl.bindTexture(gl.TEXTURE_2D, t.t);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
      if (!w) return t;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      t.f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, t.f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.t, 0);
      return t;
    }
    function bind(list) { list.forEach(function (x, i) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x[1].t); gl.uniform1i(x[0], i); }); }
    // Emptied first, or the TV would read back what is about to be drawn over
    function into(t) { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.f : null); gl.viewport(0, 0, t ? t.w : w, t ? t.h : h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
    function quad(p, x, y, w, h) { gl.uniform4f(p.at.q, x, y, w, h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    function upload(t, format, w, h, data) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texImage2D(gl.TEXTURE_2D, 0, format, w, h, 0, format, gl.UNSIGNED_BYTE, data); }
    me.program = program; me.texture = texture;
    me.build = function () {
      gl = me.gl = gl || c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
      if (!gl || gl.isContextLost()) return false;
      mix = program(MIX); blur = program(BLUR); me.p = program(frag);
      y = texture(); uvs = texture(); ui = texture(); me.sharp = texture(F.see[0] / 2, F.see[1] / 2); me.soft = texture(F.see[0] / 8, F.see[1] / 8); me.half = texture(F.see[0] / 8, F.see[1] / 8); me.seen = me.had = null; if (more) more(me);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      return me.ok = true;
    };
    // From one texture into another, softer. x, y: how soft, along and across
    me.pass = function (p, from, to, x, y) { gl.useProgram(p.p); into(to); bind([[p.at.t, from]]); gl.uniform2f(p.at.d, x / to.w, y / to.h); quad(p, 0, 0, 1, 1); };
    // The latest picture, put together and blurred. Once for a picture, whatever is drawn from it: tells whether it was a new one
    me.look = function (soft) {
      if (me.seen === shown) return false;
      me.seen = shown;
      if (shown.v) { var v = shown.v; upload(y, gl.LUMINANCE, v.w, v.h, new Uint8Array(v.b, 8, v.w * v.h)); upload(uvs, gl.LUMINANCE_ALPHA, v.w / 2, v.h / 2, new Uint8Array(v.b, 8 + v.w * v.h, v.w * v.h / 2)); }
      if (shown.u && me.had !== shown.u) { me.had = shown.u; upload(ui, gl.RGBA, shown.u.w, shown.u.h, new Uint8Array(shown.u.b, 8, shown.u.w * shown.u.h * 4)); }
      gl.disable(gl.BLEND);
      gl.useProgram(mix.p); into(me.sharp); bind([[mix.at.y, y], [mix.at.c, uvs], [mix.at.s, ui]]);
      gl.uniform3f(mix.at.how, shown.v ? 1 : 0, shown.u ? 1 : 0, (shown.v || below()).hdr ? 1 : 0); quad(mix, 0, 0, 1, 1);
      me.pass(blur, me.sharp, me.half, soft, 0); me.pass(blur, me.half, me.soft, 0, soft);
      return true;
    };
    // Ready for a drawing: the program with what every one of them needs. list: what else it reads from
    me.start = function (list) {
      var a = me.p.at;
      into(null); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(me.p.p); bind([[a.sharp, me.sharp], [a.soft, me.soft]].concat(list || []));
      gl.uniform2fv(a.from, from());
      return a;
    };
    // A box in the menu's own measures, with room around it for the shadow. top, h: which part of the menu the canvas shows
    me.box = function (x, y, bw, bh, m, top) { quad(me.p, (x - m) / w, 1 - (y + bh + m - (top || 0)) / h, (bw + 2 * m) / w, (bh + 2 * m) / h); };
    me.end = function () { var x = gl && gl.getExtension('WEBGL_lose_context'); me.ok = false; if (c.parentNode) c.parentNode.removeChild(c); if (x) x.loseContext(); };
    c.addEventListener('webglcontextlost', function (e) { e.preventDefault(); me.ok = false; dim(); });
    c.addEventListener('webglcontextrestored', function () { if (own) me.build(); });
    return me;
  }

  /* ---- the menu, as the looks see it ---- */
  // What is selected, and where. Nothing while things are arranged: there it is a plate that moves
  function spot(canvas) {
    var panel = $('.panel:not(.away)'), f = panel.querySelector('.focus');
    if (!f || !f.offsetHeight || !lit || $('.arranging #main:not([hidden])')) return null;
    var b = f.getBoundingClientRect(), o = canvas.getBoundingClientRect();
    // A list that scrolls is still on its way: what counts is where the row will be
    var s = f.parentNode, still = s.y === undefined ? 0 : new WebKitCSSMatrix(getComputedStyle(s).transform).m42 + s.y;
    return { e: f, is: function (c) { return f.classList.contains(c); }, x: b.left - o.left, y: b.top - o.top - still, w: b.width, h: b.height, still: still, panel: panel, o: o };
  }
  // The pieces: left, top, width, height, corner
  function panes(o) {
    var at = $('.panel:not(.away)').getBoundingClientRect(), dx = at.left - o.left, dy = at.top - o.top, out = [];
    root.Pieces.each(function (p) { out.push([dx + p.x, dy + p.y, p.w, p.h, Math.min(p.r, p.h / 2, p.w / 2)]); });
    return out;
  }
  // Once for every picture of the menu, however much has changed: a new one of the video, the selection, a piece.
  var waiting = 0;
  function paint() { if (!waiting) waiting = requestAnimationFrame(draw); }
  function draw(now) { waiting = 0; if (!look) return; if (look.ok() && lit) look.draw(now); else look.rest(); }
  function light() { if (!lit) { lit = true; soon(false); stage.classList.add('lit'); look.aim(); } }
  // The menu is there some moments before the first picture is: "soon". A stylesheet can have it look as it will then
  function soon(is) { stage.classList.toggle('soon', is); }
  function dim() { soon(false); lit = false; if (look) look.rest(); stage.classList.remove('lit'); }

  /* ---- the last picture of each input, a quarter as wide and high: the glass is soft anyway. The TV needs up to 0.5 s for a new one, and
     with this the menu comes in as glass whatever was in between: another input, the home, Black, or a page the TV has thrown out ---- */
  var KEPT = 'quickMenuGlass.', kept = {};
  function place() { return below().app + F.name + (right() ? '/right' : ''); }
  function keep() {
    var v = shown.v, at = shown.at, w = v && v.w >> 2, h = v && v.h >> 3 << 1;
    if (!v || !haveVideo || v.small) return;
    var from = new Uint8Array(v.b, 8), to = new Uint8Array(8 + w * h * 1.5), o = 8, x, y, i;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { i = (y * 4 + 1) * v.w + x * 4 + 1; to[o++] = from[i] + from[i + 1] + from[i + v.w] + from[i + v.w + 1] >> 2; }
    for (y = 0; y < h / 2; y++) for (x = 0; x < w; x += 2) { i = v.w * v.h + (y * 4 + 1) * v.w + x * 4 + 2; to[o++] = from[i]; to[o++] = from[i + 1]; }
    kept[at] = { b: to.buffer, w: w, h: h, hdr: v.hdr, small: true };
    for (o = 8, i = ''; o < to.length; o += 8192) i += String.fromCharCode.apply(null, to.subarray(o, o + 8192));
    try { localStorage[KEPT + at] = [w, h, v.hdr ? 1 : 0, btoa(i)].join(); } catch (e) {}   // no room: then only until this page goes
  }
  function forget() { delete kept[place()]; try { localStorage.removeItem(KEPT + place()); } catch (e) {} }
  function last() {
    var at = place(), v = shown.v && shown.at === at ? shown.v : kept[at];
    if (v) return v;
    try {
      var p = localStorage[KEPT + at].split(','), s = atob(p[3]), b = new Uint8Array(8 + s.length);
      for (var i = 0; i < s.length; i++) b[8 + i] = s.charCodeAt(i);
      return s.length === p[0] * p[1] * 1.5 ? kept[at] = { b: b.buffer, w: +p[0], h: +p[1], hdr: p[2] === '1', small: true } : null;
    } catch (e) { return null; }
  }
  // Glass at once, from the last picture there is of this input. If there turn out to be none now, it goes again soon: see flat
  function recall() {
    var v = below().video && look && look.ok() && last();
    if (!v) return false;
    if (v !== shown.v || shown.u) shown = { v: v, at: place() };   // the same one is still where it is drawn from
    shown.from = opening; haveVideo = true; haveUi = false; flat = 9;
    look.rest(); if (lit) look.aim(); else light();
    paint();
    return true;
  }

  function drop() { dim(); if (look) look.end(); look = null; }
  var TOOLS = { WIDE: WIDE, HIGH: HIGH, SEE: F.see, FRAME: F, HEAD: HEAD, EDGE: EDGE, stage: stage, Surface: Surface, spot: spot, panes: panes, paint: paint, own: function () { return own; }, lit: function () { return lit; }, shown: function () { return shown; } };

  /* ---- the pictures ---- */
  var PACE = 16;   // ms from one picture to the next, 60 a second. The next is asked for once the last has come, so a slower TV gets fewer
  var eye = null, askedAt = 0, tried = 0, flat = 0, asked = false, ready = false, looked = false, seenUi = null;
  function ask(what) { return !!eye && eye.ask(F.ask ? F.ask[what] : right() ? what.toUpperCase() : what); }
  function connect() {
    if (eye || Date.now() - tried < 3000) return;
    tried = Date.now();
    var worked = false;
    eye = TV.pictures(take, function () { worked = true; begin(); }, function () {
      eye = null; asked = false; dim(); if (seenUi) seenUi();
      if (worked) setTimeout(function () { if (awake && own) connect(); }, Math.max(0, 3000 - (Date.now() - tried)));   // the helper is gone: another one, or the glass would stand still
    });
  }
  function next() {
    if (!awake || !own || asked) return;
    asked = ask('v'); askedAt = Date.now();
  }
  function show() { light(); paint(); }
  // One colour all over is no picture: nothing plays there, or the TV keeps it to itself.
  function plain(d) { for (var i = 97, a = d[i]; i < d.length; i += 487) if (Math.abs(d[i] - a) > 2) return false; return true; }
  function take(buffer) {
    var h = new DataView(buffer), kind = h.getUint8(0), w = h.getUint16(4, true), t = h.getUint16(6, true);
    if (seenUi) {   // asked for before the first picture of the video, so it is the first answer
      if (kind === 2 && look) { shown = { from: opening, v: shown.v, u: { b: buffer, w: w, h: t } }; haveUi = true; }
      return seenUi();
    }
    asked = false;
    if (!look || !own) return;
    if (!awake) {   // one ahead, for the first opening
      if (kind !== 1 || haveVideo || plain(new Uint8Array(buffer, 8, w * t))) return;
      shown = { from: opening, v: { b: buffer, w: w, h: t, hdr: below().hdr }, at: place() }; haveVideo = true; keep();
      return;
    }
    var y = kind === 1 && new Uint8Array(buffer, 8, w * t), none = !y || plain(y), had = haveVideo;
    if (none) flat++; else { flat = 0; shown = { from: opening, v: { b: buffer, w: w, h: t, hdr: below().hdr }, u: haveUi ? shown.u : null, at: place() }; }
    haveVideo = !none || (had && flat < 12);   // a cut to black in a film is over sooner
    if (!haveVideo && flat >= 12) forget();
    if (had && !haveVideo) shown = { from: opening, v: null, u: haveUi ? shown.u : null };
    if (!haveVideo && !haveUi) dim(); else if (!none || had !== haveVideo || !lit) show();
    if (ready) setTimeout(next, haveVideo ? Math.max(0, PACE - (Date.now() - askedAt)) : 400);   // no video: look now and then
  }
  // The interface as it is, a home screen for example. The menu must not be on it yet.
  function lookAtUi() {
    return new Promise(function (ok) {
      var t = setTimeout(done, 90);
      function done() { clearTimeout(t); seenUi = null; ok(); }
      seenUi = done;
      looked = ask('u');
      if (!looked) done();
    });
  }
  // The next picture. If the interface was not looked at before the menu came, because the style was only chosen now, the menu
  // steps aside for a moment.
  function begin() {
    if (!look || !own) return;
    if (!awake) { if (below().video && !last() && ask('v')) ask('s'); return; }   // out of sight: the helper is there, and has a picture for the first opening
    if (below().video || looked || !ready) return next();
    stage.style.opacity = 0;
    setTimeout(function () { lookAtUi().then(function () { stage.style.opacity = ''; if (look && haveUi) show(); next(); }); }, 60);
  }

  root.Pieces.then(function () { if (look) { look.aim(); paint(); } });
  root.Live = {
    looks: {},
    // Chosen, or one of its settings changed. how: whether it bends, and whether it is light. there: the menu is open
    use: function (settings, how, there) {
      var same = own && own.side === settings.side, was = lit;
      if (own && own.theme !== settings.theme) drop();
      own = Object.assign({}, settings, how);
      if (!same) looked = haveUi = false;   // the other half of the screen
      look = look || root.Live.looks[own.theme](TOOLS);
      if (!look.ok() && !look.build()) return;
      shown = Object.assign({}, shown);   // prepared again: how soft it is may have changed
      if (there && !awake) awake = ready = true;
      connect();   // also while it is closed: at the opening it would come too late
      if (!awake) return;
      if (was && same) show(); else { recall(); begin(); }
    },
    // Another style: nothing stays behind, neither here nor on the TV
    off: function () {
      if (!own) return;
      keep(); drop();
      own = null; awake = ready = asked = looked = haveUi = haveVideo = false; tried = 0; shown = {};
      if (eye) { eye.end(); eye = null; }
    },
    slid: function (e) { if (look && look.slid) look.slid(e); },
    open: function () {
      awake = true; ready = looked = false; opening++;
      var there = recall();
      if (!there) { haveVideo = haveUi = false; flat = 0; shown = { from: opening }; dim(); }
      if (!look || !look.ok()) return Promise.resolve();
      connect();
      if (below().video) { next(); if (!eye) dim(); else soon(!there); return Promise.resolve(); }
      return lookAtUi().then(next);
    },
    // It stands still: from now on there is time for one picture after the other
    settled: function () { ready = true; if (haveUi && !lit && look) show(); begin(); },
    close: function () { keep(); awake = ready = asked = false; ask('s'); }
  };
})(window);
