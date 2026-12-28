/* A copy of the picture on the TV, for the styles that blur or bend it: a page cannot see the video, which is on a layer of its own
   below it. themes.js loads this file only when such a style is chosen, and lets go of all of it when another one is. picture.py hands
   the pictures over, small ones, while the menu is open. As long as there are none, or the TV keeps them to itself as with protected
   films, or cannot do it, the style looks as its stylesheet has it. */
(function (root) {
  var $ = function (q) { return document.querySelector(q); }, stage = $('#stage');
  var WIDE = 752, HIGH = 1080, HALF = 960;   // the drawing: all that a panel can cover; half of the screen, which is what a picture shows
  var own = null, awake = false;
  function below() { return root.Themes.below(); }   // what the menu is over: is it only video, and is that HDR
  function right() { return own.side === 'right'; }
  function bends() { return own.bends; }

  /* ---- the drawing: WebGL, from the pictures ---- */
  var gl = null, P = null, T = null, canvas = null, lit = false, haveUi = false, haveVideo = false;
  var VERT = 'attribute vec2 a;uniform vec4 q;varying vec2 u;void main(){u=q.xy+a*q.zw;gl_Position=vec4(u*2.-1.,0.,1.);}';
  var HEAD = 'precision highp float;varying vec2 u;';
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
  var WIDE_BLUR = HEAD + 'uniform sampler2D t;uniform vec2 d;void main(){vec4 s=vec4(0.);float w=0.;' +
    'for(int i=0;i<8;i++)for(int j=0;j<8;j++){vec2 x=(vec2(float(i),float(j))-3.5)*.72;float g=exp(-.5*dot(x,x));s+=texture2D(t,u+d*x)*g;w+=g;}gl_FragColor=s/w;}';
  // One piece. The edge is curved: there it bends what is behind it and catches the light, from the top left and a little from the
  // other side. What is too bright to read on is brought down, more so with more darkness; black stays a little above black.
  var GLASS = HEAD + 'uniform sampler2D sharp,soft,wide;uniform vec4 box;uniform vec4 look;uniform vec3 kind;uniform float from;const vec2 R=vec2(960.,1080.);' +   // look: blur bend cap brightness; kind: radius, selected, white; from: where the drawing starts in the picture
    'float sd(vec2 p){vec2 h=box.zw*.5,q=abs(p-box.xy-h)-h+kind.x;return min(max(q.x,q.y),0.)+length(max(q,0.))-kind.x;}' +
    'vec3 at(vec2 p,float b){vec2 q=clamp((p+vec2(from,0.))/R,.003,.997);return mix(texture2D(sharp,q).rgb,texture2D(soft,q).rgb,b);}' +
    'void main(){vec2 p=vec2(u.x*752.,(1.-u.y)*1080.);float d=sd(p);' +
    // The shadow goes on below the soft edge: ending where that begins, it would leave a hard step, seen on a bright picture.
    'float dark=d>-1.?.26*exp(-max(sd(p-vec2(0.,8.)),0.)/12.)*(1.-smoothstep(16.,24.,d)):0.;if(d>1.){gl_FragColor=vec4(0.,0.,0.,dark);return;}' +
    'float a=smoothstep(1.,-1.,d);vec2 h=box.zw*.5,c=p-box.xy-h,q=abs(c)-h+kind.x,n=normalize((q.x>0.&&q.y>0.?q:q.x>q.y?vec2(1.,0.):vec2(0.,1.))+1e-4)*sign(c+1e-4);' +
    'float B=min(34.,min(box.z,box.w)*.42),t=clamp(-d/B,0.,1.),e=1.-t;vec2 o=n*e*e*sqrt(e)*look.y;if(kind.y>.5)p=mix(p,box.xy+h,.10);' +
    // The edge squeezes a lot of picture into few pixels. So it is looked through seven times, a little apart, with red more to
    // one side and blue to the other, and softer the more it squeezes: no steps, and the colours part gradually.
    'float k=look.x*(look.y>0.?mix(.35,1.,smoothstep(0.,.8,t)):1.);k=max(k,min(.55,length(o)*.012));vec3 g;' +
    'if(e<.08||look.y<=0.)g=at(p-o,k);else{vec3 w=vec3(0.);g=w;for(int j=0;j<7;j++){float x=float(j)/3.-1.;vec3 c=max(1.-abs(x-vec3(-.45,0.,.45))*.9,0.);' +
    'g+=at(p-o*(1.+x*.17)-n*x*.6,k)*c;w+=c;}g/=w;}' +
    'float l=dot(g,vec3(.2126,.7152,.0722));g=max(mix(vec3(l),g,1.35),0.);l=max(l,.001);float top=look.z+(look.y>0.?.22*(1.-smoothstep(0.,.7,t)):0.)+kind.y*.03;' +
    'if(l>top)g*=(top+(l-top)*.08)/l;g+=.05*(1.-dot(texture2D(wide,clamp((p+vec2(from,0.))/R,0.,1.)).rgb,vec3(.3333)))+kind.y*.045;' +
    'float i=abs(dot(n,vec2(-.548,-.836)));i=i*i*i;vec3 s=vec3(exp(-(d+1.1)*(d+1.1)*.65)*(.16+.6*i)+kind.y*exp(-(d+1.2)*(d+1.2)*.5)*.35);if(look.y>0.)s+=e*e*e*(.04+.12*i);' +
    'g=mix(g+s,vec3(.98),kind.z);gl_FragColor=vec4(clamp(g,0.,1.)*look.w*a,a+dark*(1.-a));}';

  function program(frag) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); gl.useProgram(p);
    var out = { p: p, at: {} }, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
    for (var i = 0; i < n; i++) { var name = gl.getActiveUniform(p, i).name; out.at[name] = gl.getUniformLocation(p, name); }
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
  function build() {
    if (!canvas) {
      canvas = document.createElement('canvas'); canvas.id = 'live'; canvas.width = WIDE; canvas.height = HIGH;
      stage.insertBefore(canvas, stage.firstChild);
      canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); P = null; dim(); });
      canvas.addEventListener('webglcontextrestored', function () { if (canvas) build(); });
    }
    gl = gl || canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
    if (!gl || gl.isContextLost()) return false;
    P = { mix: program(MIX), blur: program(BLUR), wide: program(WIDE_BLUR), glass: program(GLASS) };
    T = { y: texture(), c: texture(), s: texture(), sharp: texture(240, 270), soft: texture(120, 135), half: texture(120, 135), wide: texture(30, 34) };
    haveUi = haveVideo = false;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    return true;
  }
  function bind(list) { list.forEach(function (x, i) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x[1].t); gl.uniform1i(x[0], i); }); }
  // Emptied first, or the TV would read back what is about to be drawn over
  function into(t, w, h) { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.f : null); gl.viewport(0, 0, w || t.w, h || t.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
  function quad(p, x, y, w, h) { gl.uniform4f(p.at.q, x, y, w, h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  function blur(p, from, to, x, y) { gl.useProgram(p.p); into(to); bind([[p.at.t, from]]); gl.uniform2f(p.at.d, x / to.w, y / to.h); quad(p, 0, 0, 1, 1); }
  // Put together and blurred once for a picture, whatever is drawn from it.
  function prepare() {
    gl.disable(gl.BLEND);
    gl.useProgram(P.mix.p); into(T.sharp); bind([[P.mix.at.y, T.y], [P.mix.at.c, T.c], [P.mix.at.s, T.s]]);
    gl.uniform3f(P.mix.at.how, haveVideo ? 1 : 0, haveUi ? 1 : 0, below().hdr ? 1 : 0); quad(P.mix, 0, 0, 1, 1);
    var k = .93 + own.blur / (bends() ? 11.3 : 8.1);
    blur(P.blur, T.sharp, T.half, k, 0); blur(P.blur, T.half, T.soft, 0, k); blur(P.wide, T.soft, T.wide, 1.944, 1.944);
  }
  // The selection: a drop that glides from one place to the next. White, only an input stays glass and lights up. As in liquid.css.
  var drop = null, goal = null, gliding = false, before = 0;
  function aim() {
    var panel = $('.panel:not(.away)'), f = panel.querySelector('.focus');
    // While arranging it is a plate that moves: see liquid.css
    if (!f || !f.offsetHeight || !lit || $('.arranging #main:not([hidden])')) { goal = drop = null; return; }
    var b = f.getBoundingClientRect(), o = canvas.getBoundingClientRect(), is = function (c) { return f.classList.contains(c); }, less = is('top') ? 6 : is('big') ? 0 : is('row') || is('option') ? 4 : 0, side = is('top') ? 6 : 0;
    // A list that scrolls is still on its way: what counts is where the row will be
    var s = f.parentNode, still = s.y === undefined ? 0 : new WebKitCSSMatrix(getComputedStyle(s).transform).m42 + s.y;
    goal = { x: b.left - o.left + side, y: b.top - o.top + less - still, w: b.width - 2 * side, h: b.height - 2 * less, white: is('input') ? .18 : is('field') ? 0 : 1, panel: panel.id };
    goal.r = Math.min(is('input') ? 34 : 22, goal.h / 2);   // an input is a piece itself; on a piece, its corners less the room to them
    if (!drop || drop.panel !== goal.panel) drop = Object.assign({}, goal);
    else if (Math.abs(drop.y - goal.y) + Math.abs(drop.x - goal.x) + Math.abs(drop.w - goal.w) + Math.abs(drop.h - goal.h) > .5 && !gliding) { before = 0; gliding = true; paint(); }
  }
  // The side it moves towards goes first: it stretches a little on the way.
  function glide(now) {
    var dt = before ? Math.min(.04, (now - before) / 1000) : .016, fast = 1 - Math.exp(-dt * 34), slow = 1 - Math.exp(-dt * 22);
    before = now; gliding = false;
    if (!goal || !drop) return;
    var a = drop.x, b = drop.y, c = a + drop.w, d = b + drop.h, x = goal.x + goal.w, y = goal.y + goal.h;
    a += (goal.x - a) * (goal.x < a ? fast : slow); b += (goal.y - b) * (goal.y < b ? fast : slow);
    c += (x - c) * (x > c ? fast : slow); d += (y - d) * (y > d ? fast : slow);
    drop.x = a; drop.y = b; drop.w = c - a; drop.h = d - b; drop.r += (goal.r - drop.r) * fast; drop.white += (goal.white - drop.white) * fast;
    if (Math.abs(a - goal.x) + Math.abs(b - goal.y) + Math.abs(c - x) + Math.abs(d - y) < .6) drop = Object.assign({}, goal);
    else gliding = true;
  }

  // Once for every picture of the menu, however much has changed: a new one of the video, the selection, a piece.
  var waiting = 0, fresh = false;   // fresh: a picture has come that is not prepared yet. Two may come before the next drawing
  function paint() { if (!waiting) waiting = requestAnimationFrame(draw); }
  // The pieces, and what is selected on them.
  function draw(now) {
    waiting = 0;
    if (!P || !lit) return gliding = false;
    if (fresh) { fresh = false; prepare(); }
    if (gliding) glide(now);
    if (gliding) paint();
    var o = canvas.getBoundingClientRect(), at = $('.panel:not(.away)').getBoundingClientRect(), g = P.glass, a = g.at;
    into(null, WIDE, HIGH);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(g.p); bind([[a.sharp, T.sharp], [a.soft, T.soft], [a.wide, T.wide]]);
    gl.uniform4f(a.look, bends() ? Math.min(1, own.blur / 30) : 1, bends() ? own.bend * .95 : 0, .2 + .3 * own.transparency / 100, own.menuBrightness / 100);
    gl.uniform1f(a.from, right() ? HALF - WIDE : 0);
    function one(x, y, p, selected) {
      var m = 24;   // for the shadow
      gl.uniform4f(a.box, x, y, p.w, p.h); gl.uniform3f(a.kind, Math.min(p.r, p.h / 2, p.w / 2), selected, selected ? p.white : 0);
      quad(g, (x - m) / WIDE, 1 - (y + p.h + m) / HIGH, (p.w + 2 * m) / WIDE, (p.h + 2 * m) / HIGH);
    }
    root.Pieces.each(function (p) { one(at.left - o.left + p.x, at.top - o.top + p.y, p, 0); });
    if (drop) one(drop.x, drop.y, drop, 1);
  }
  function light() { if (!lit) { lit = true; stage.classList.add('lit'); aim(); } }
  function dim() { lit = false; goal = drop = null; stage.classList.remove('lit'); }

  /* ---- the pictures ---- */
  var PACE = 16;   // ms from one picture to the next, 60 a second. The next is asked for once the last has come, so a slower TV gets fewer
  // A 4K game above 60 Hz leaves the TV little of its memory's time. More than it can show there only makes it uneven.
  function pace() { return below().busy ? 25 : PACE; }
  var eye = null, askedAt = 0, tried = 0, flat = 0, asked = false, ready = false, looked = false, seenUi = null;
  function ask(what) { return !!eye && eye.ask(right() ? what.toUpperCase() : what); }
  function connect() {
    if (eye || Date.now() - tried < 3000) return;
    tried = Date.now();
    eye = TV.pictures(take, begin, function () { eye = null; asked = false; dim(); if (seenUi) seenUi(); });
  }
  function next() { if (awake && own && !asked) { asked = ask('v'); askedAt = Date.now(); } }
  function show() { fresh = true; light(); paint(); }
  function upload(t, format, w, h, data) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texImage2D(gl.TEXTURE_2D, 0, format, w, h, 0, format, gl.UNSIGNED_BYTE, data); }
  // One colour all over is no picture: nothing plays there, or the TV keeps it to itself.
  function plain(d) { for (var i = 97, a = d[i]; i < d.length; i += 487) if (Math.abs(d[i] - a) > 2) return false; return true; }
  function take(buffer) {
    var h = new DataView(buffer), kind = h.getUint8(0), w = h.getUint16(4, true), t = h.getUint16(6, true);
    if (seenUi) {   // asked for before the first picture of the video, so it is the first answer
      if (kind === 2 && P) { upload(T.s, gl.RGBA, w, t, new Uint8Array(buffer, 8, w * t * 4)); haveUi = true; }
      return seenUi();
    }
    asked = false;
    if (!P || !awake || !own) return;
    var y = kind === 1 && new Uint8Array(buffer, 8, w * t), none = !y || plain(y), had = haveVideo;
    if (none) flat++; else {
      flat = 0;
      upload(T.y, gl.LUMINANCE, w, t, y); upload(T.c, gl.LUMINANCE_ALPHA, w / 2, t / 2, new Uint8Array(buffer, 8 + w * t, w * t / 2));
    }
    haveVideo = !none || (had && flat < 12);   // a cut to black in a film is over sooner
    if (!haveVideo && !haveUi) dim(); else if (!none || had !== haveVideo || !lit) show();
    if (ready) setTimeout(next, haveVideo ? Math.max(0, pace() - (Date.now() - askedAt)) : 400);   // no video: look now and then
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
    if (!awake || !P || !own) return;
    if (below().video || looked || !ready) return next();
    stage.style.opacity = 0;
    setTimeout(function () { lookAtUi().then(function () { stage.style.opacity = ''; if (P && haveUi) show(); next(); }); }, 60);
  }

  root.Pieces.then(function () { aim(); paint(); });
  root.Live = {
    // Chosen, or one of its settings changed. there: the menu is open
    use: function (settings, bends, there) {
      var same = own && own.side === settings.side;
      own = Object.assign({ bends: bends }, settings);
      if (!same) looked = haveUi = false;   // the other half of the screen
      if (!P && !build()) return;
      if (there && !awake) awake = ready = true;
      if (!awake) return;
      connect();
      if (lit && same) show(); else begin();
    },
    // Another style: nothing stays behind, neither here nor on the TV
    off: function () {
      if (!own) return;
      own = null; awake = ready = asked = looked = haveUi = haveVideo = false; tried = 0; dim();
      if (eye) { eye.end(); eye = null; }
      if (canvas) { var c = canvas, x = gl && gl.getExtension('WEBGL_lose_context'); canvas = gl = P = T = null; c.parentNode.removeChild(c); if (x) x.loseContext(); }
    },
    open: function () {
      awake = true; ready = looked = haveVideo = haveUi = false; flat = 0;
      dim();
      if (!P) return Promise.resolve();
      connect();
      if (below().video) { next(); return Promise.resolve(); }
      return lookAtUi().then(next);
    },
    // It stands still: from now on there is time for one picture after the other
    settled: function () { ready = true; if (haveUi && !lit && P) show(); begin(); },
    close: function () { awake = ready = asked = false; ask('s'); }
  };
})(window);
