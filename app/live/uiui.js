/* How UiUi Glass is drawn, after github.com/ktiays/UiUi: capsules of glass below the menu, and what is selected is a lens. While it moves, or
   a slider or switch does, it is lifted above the menu, larger, and bends all that is below it. See live.js. */
Live.looks.uiui = function (live) {
  var $ = function (q) { return document.querySelector(q); }, WIDE = live.WIDE, HIGH = live.HIGH, HEAD = live.HEAD, stage = live.stage, paint = live.paint;
  var P = null, L = null;   // the pieces, and the lens

  // What all glass here has in common. Measures and light are those of UiUi's GlassMaterialProvider, by eye.
  var GLASS = 'uniform vec2 from;uniform float light;uniform sampler2D sharp,soft;' + live.EDGE +   // from: where the drawing starts in the picture
    'vec2 uv(vec2 p){return clamp((p+from)/R,.003,.997);}' +
    // The face of a piece: dark glass keeps white writing readable on anything, light glass dark writing
    'vec3 face(vec3 g){float l=dot(g,vec3(.2126,.7152,.0722));g=max(mix(vec3(l),g,1.28),0.);return mix(g*.34+.04,mix(g*.6+.4,vec3(1.),.42),light);}' +
    // The light on an edge, from the top left and a little from the other side
    'float rim(float d,vec2 n){float a=abs(dot(n,vec2(-.548,-.836)));return exp(-(d+1.2)*(d+1.2)*.6)*(.16+.84*a*a);}';
  // A piece, or below the writing what is selected once it stands still (kind: radius, selected)
  // deep: the shadow of a piece that lies alone on the video, in the menu of the Input button, and the colours on the edge of its lens
  var deep = live.FRAME.deep, PIECE = HEAD + GLASS + 'uniform vec4 box;uniform vec2 kind;uniform float bright;' +
    'void main(){vec2 p=vec2(u.x,1.-u.y)*SIZE;float d=sd(p,box,kind.x),a=smoothstep(.8,-.8,d),s=1.-smoothstep(0.,24.,sd(p-vec2(0.,3.),box,kind.x));' +
    'float dark=d>-1.?mix(.08,.07,light)*s*s*(1.-smoothstep(12.,24.,d)):0.;' +
    (deep ? 'if(kind.y<.5&&d>-1.){float z=max(sd(p-vec2(0.,8.),box,kind.x),0.);dark=mix(.22,.09,light)*exp(-z*z/400.);}' : '') + 'if(d>1.){gl_FragColor=vec4(0.,0.,0.,dark);return;}' +
    'vec2 n=nor(p,box,kind.x);if(kind.y>.5){float f=mix(.1,.62,light),i=rim(d,n)*mix(.7,.6,light),k=min(1.,f+i)*a;vec3 c=vec3(k);' + (deep ? 'c+=a*smoothstep(-12.,0.,d)*.05*cos(vec3(0.,2.1,4.2)+n.x*3.+n.y*2.+d*.45)*(1.-light*.5);' : '') +
    'gl_FragColor=vec4(c*bright,k+dark*(1.-k));return;}' +
    'float m=min(box.z,box.w),t=clamp(1.+d/min(m*.25,20.),0.,1.),e=1.-sqrt(1.-t*t);vec2 q=uv(p-n*min(m*.5,60.)*e);' +
    'vec3 g=face(mix(texture2D(soft,q).rgb,texture2D(sharp,q).rgb,e*.45))+rim(d,n)*mix(.4,.5,light)+smoothstep(-10.,0.,d)*.045;' +
    'gl_FragColor=vec4(clamp(g,0.,1.)*bright*a,a+dark*(1.-a));}';
  // The lens on its way, above the menu: it bends the video, the pieces and the writing below it, and its edge parts the colours.
  // Or it is the thumb of a slider (rail, how: how far, a slider that starts in the middle, a switch).
  var LENS = HEAD + GLASS + 'uniform sampler2D ink;uniform vec4 here,strip,lens,rail,pane[6];uniform float round[6],bright;uniform vec2 shape;uniform vec3 how;' +
    'vec3 base(vec2 p){vec2 q=uv(p);vec3 c=texture2D(sharp,q).rgb;float in1=0.;for(int i=0;i<6;i++)in1=max(in1,smoothstep(.8,-.8,sd(p,pane[i],round[i])));' +
    'if(in1>0.)c=mix(c,face(texture2D(soft,q).rgb),in1);float l=shape.y,f=rail.z>0.?mix(.1,.62,light):mix(mix(.1,.62,light),mix(.04,.12,light),l);c=mix(c,vec3(1.),f);' +
    'if(rail.z>0.){float d=sd(p,rail,rail.w*.5),x=(p.x-rail.x)/rail.z;vec4 off=mix(vec4(1.,1.,1.,.26),vec4(.16,.17,.24,.22),light);vec3 on=vec3(.04,.55,1.);' +
    'if(how.z>.5)off=mix(off,vec4(.19,.77,.35,1.),how.x);else if(how.y>.5?(x>min(.5,.5+how.x*.5)&&x<max(.5,.5+how.x*.5)):x<how.x)off=vec4(on,1.);c=mix(c,off.rgb,off.a*smoothstep(.8,-.8,d));return c;}' +
    'vec2 t=(p-strip.xy)/strip.zw;if(t.y>0.&&t.y<1.&&t.x>0.&&t.x<1.){vec4 w=texture2D(ink,t);c=c*(1.-w.a)+w.rgb;}return c;}' +
    'void main(){vec2 p=here.xy+vec2(u.x,1.-u.y)*here.zw;float l=shape.y,d=sd(p,lens,shape.x),s=max(sd(p-vec2(0.,rail.z>0.?4.:8.),lens,shape.x),0.);' +
    'float dark=(rail.z>0.?.2:.16)*exp(-s*s/(rail.z>0.?60.:150.))*(1.-smoothstep(8.,24.,d));if(d>1.){gl_FragColor=vec4(0.,0.,0.,dark);return;}' +
    'float a=smoothstep(.8,-.8,d),m=min(lens.z,lens.w),H=clamp(m*.3,5.,24.),t=clamp(1.+d/H,0.,1.),e=1.-sqrt(1.-t*t);vec2 n=nor(p,lens,shape.x),c=lens.xy+lens.zw*.5,q=c+(p-c)/(1.+.03*l),o=n*min(m*.5,44.)*e*l;' +
    'vec3 g;if(e*l<.01)g=base(q);else g=vec3(base(q-o*1.28).r,base(q-o).g,base(q-o*.72).b);' +
    'float w=smoothstep(-H*.8,0.,d)*(1.-smoothstep(-2.,0.,d));g+=w*l*.12*cos(vec3(0.,2.1,4.2)+n.x*3.+n.y*2.+d*.45);g*=1.-.12*l*smoothstep(-H*1.1,-2.,d)*abs(n.y);' +
    'g+=rim(d,n)*mix(.7,.6,light);if(rail.z>0.)g=mix(vec3(1.),g,l);gl_FragColor=vec4(clamp(g,0.,1.)*bright*a,a+dark*(1.-a));}';

  var TALL = 256;   // the canvas of the lens: only a strip, which goes along with it
  function build() {
    if (!P) {
      P = live.Surface('live', WIDE, HIGH, PIECE); L = live.Surface('lens', WIDE, TALL, LENS, function (me) { me.ink = me.texture(); });
      stage.insertBefore(P.canvas, stage.firstChild); stage.appendChild(L.canvas);
    }
    drawn = '';
    return P.build() && L.build();
  }
  function start(s, list) {
    var a = s.start(list), own = live.own();
    s.gl.uniform1f(a.light, own.light ? 1 : 0); s.gl.uniform1f(a.bright, own.light ? 1 : own.menuBrightness / 100);
    return a;
  }
  function write(canvas) { var gl = L.gl; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, L.ink.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }

  /* ---- the writing, once more: the lens bends it, so it has to have it as a picture. Only the rows it passes, and in blue ---- */
  var pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), strip = { x: 0, y: 0, w: WIDE, h: 0 }, forms = {};
  function form(svg) {   // an icon
    var key = svg.innerHTML;
    return forms[key] = forms[key] || [].map.call(svg.querySelectorAll('path,circle,rect'), function (e) {
      var p = new Path2D(e.getAttribute('d') || ''), n = function (a) { return +e.getAttribute(a) || 0; };
      if (e.tagName === 'circle') p.arc(n('cx'), n('cy'), n('r'), 0, 7); else if (e.tagName === 'rect') capsule(p, n('x'), n('y'), n('width'), n('height'), n('rx'));
      return { p: p, fill: e.getAttribute('fill'), faint: +e.getAttribute('opacity') || 1 };
    });
  }
  function capsule(p, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); }
  function box(c, b, r) { c.beginPath(); capsule(c, b.left, b.top, b.width, b.height, r); }
  var fonts = {}, plainOnly = false;   // a browser that keeps pictures out of files to itself: the lens goes without them
  function copy(e, blue, top) {
    var s = getComputedStyle(e), b = e.getBoundingClientRect(), c = pen, step = e.classList.contains('step');
    if (s.display === 'none' || !b.width || s.visibility === 'hidden' && !(step && e.closest('.focus:not(.flip)'))) return;
    c.save(); c.globalAlpha *= +s.opacity || 0;
    if (e.tagName === 'svg') {
      var v = e.viewBox.baseVal, k = b.width / v.width, thick = parseFloat(e.getAttribute('stroke-width')) || 0;
      c.translate(b.left, b.top); c.scale(k, k); c.lineWidth = thick; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = blue;
      form(e).forEach(function (f) { var a = c.globalAlpha; c.globalAlpha = a * f.faint; if (thick) c.stroke(f.p); if (f.fill || !thick) c.fill(f.p); c.globalAlpha = a; });
    } else if (e.tagName === 'CANVAS' || e.tagName === 'IMG') {
      if (plainOnly) return c.restore();
      var w = e.width && e.tagName === 'CANVAS' ? e.width : e.naturalWidth, h = e.tagName === 'CANVAS' ? e.height : e.naturalHeight, z = Math.min(b.width / w, b.height / h);
      if (s.filter !== 'none') c.filter = s.filter;
      if (w) c.drawImage(e, b.left + (b.width - w * z) / 2, b.top + (b.height - h * z) / 2, w * z, h * z);
    } else {
      if (!top && !/, 0\)$|transparent/.test(s.backgroundColor)) { c.fillStyle = e.classList.contains('dot') ? blue : s.backgroundColor; box(c, b, /%/.test(s.borderTopLeftRadius) ? b.height / 2 : parseFloat(s.borderTopLeftRadius)); c.fill(); }
      if (s.overflowX === 'hidden') { c.beginPath(); c.rect(b.left, b.top, b.width, b.height); c.clip(); }
      [].forEach.call(e.childNodes, function (n) {
        if (n.nodeType === 1) return copy(n, blue);
        if (n.nodeType !== 3 || !n.data.trim()) return;
        var a = document.createRange(); a.selectNodeContents(n); var t = a.getClientRects()[0]; if (!t) return;
        c.font = s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily; c.fillStyle = blue;
        var m = fonts[c.font] = fonts[c.font] || c.measureText('0'), up = m.fontBoundingBoxAscent, down = m.fontBoundingBoxDescent;
        c.fillText(n.data, t.left, t.top + t.height * up / (up + down));
      });
      if (e.tagName === 'INPUT' && e.value) { c.font = s.fontSize + ' ' + s.fontFamily; c.fillStyle = blue; c.textBaseline = 'middle'; c.fillText(e.value, b.left, b.top + b.height / 2); }
    }
    c.restore();
  }
  // Everything selectable between here and there
  function record(panel, o, a, b) {
    var y0 = Math.max(0, Math.floor(Math.min(a.y, b.y) - 30)), y1 = Math.min(HIGH, Math.ceil(Math.max(a.y + a.h, b.y + b.h) + 30)), blue = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(), c = pen;
    var x0 = Math.max(0, Math.floor(Math.min(a.x, b.x) - 24)), x1 = Math.min(WIDE, Math.ceil(Math.max(a.x + a.w, b.x + b.w) + 24));
    strip.x = x0; strip.w = x1 - x0; strip.y = y0; strip.h = y1 - y0;
    if (c.canvas.width !== strip.w || c.canvas.height !== strip.h) { c.canvas.width = strip.w; c.canvas.height = strip.h; } else c.clearRect(0, 0, strip.w, strip.h);
    c.save(); c.translate(-o.left - x0, -o.top - y0);
    var clip = b.clip; if (clip) { c.beginPath(); c.rect(clip.left - 40, clip.top, clip.width + 80, clip.height); c.clip(); }
    [].forEach.call(panel.querySelectorAll('.item'), function (e) {
      if (!e.offsetHeight) return;
      var r = e.getBoundingClientRect(), t = r.top - o.top - b.still;
      if (t > y1 || t + r.height < y0) return;
      c.save(); c.translate(0, -b.still); copy(e, blue, true); c.restore();
    });
    c.restore();
    try { write(c.canvas); } catch (e) { if (plainOnly) return; plainOnly = true; pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); record(panel, o, a, b); }
  }

  /* ---- what is selected: a lens on springs. UiUi's own: 0.4 s, damped by 0.8; a little faster here, for a held button ---- */
  function spring(x, time, damp) { return { x: x, v: 0, to: x, time: time, damp: damp }; }
  function step(s, dt) {
    var k = Math.pow(2 * Math.PI / s.time, 2), c = 4 * Math.PI * s.damp / s.time, n = Math.max(4, Math.ceil(dt / s.time * 24)), h = dt / n;
    while (n--) { s.v += (k * (s.to - s.x) - c * s.v) * h; s.x += s.v * h; }
  }
  var KEYS = ['x', 'y', 'w', 'h', 'r'], drop = null, goal = null, gliding = false, before = 0, lift = spring(0, .3, .95), at = null, hold = null, steppedAt = 0;
  function here(e) { if (at === e) return; if (at) at.classList.remove('here'); at = e; if (e) e.classList.add('here'); }
  function aim() {
    var g = $('.solo') ? null : live.spot(P.canvas);
    if (!g) return rest();
    var is = g.is, clip = g.e.closest('.clip');
    // At rest it lies in its piece, 8 px from the edge all around, or is the whole piece, as with an input. Only on its way it is larger: see above()
    var out = is('input') ? $('#main').classList.contains('compact') ? [-8, -8] : [0, 0] : is('top') ? [-5, -5] : is('tab') ? [4, -4] : is('big') ? [4, 4] : [4, 0];
    g.x -= out[0]; g.y -= out[1]; g.w += 2 * out[0]; g.h += 2 * out[1]; g.clip = clip && clip.getBoundingClientRect();
    g.r = Math.min(is('input') ? live.FRAME.round : 30, g.h / 2);
    if (goal && drop && goal.e === g.e && goal.panel === g.panel && KEYS.every(function (k) { return Math.abs(goal[k] - g[k]) < .5; })) return;
    release();
    // With a button held the next step comes before a lens in no hurry has arrived: it would never be on the options in between. So it is as
    // fast as the steps are, without swinging, and starts each one where the step before should have ended: never more than one option behind,
    // also when the TV shows few pictures. And from the last one to the first it does not fly over all the others
    var now = performance.now(), since = now - steppedAt, quick = since < 260, long = quick && drop && Math.max(Math.abs(drop.x.to - g.x), Math.abs(drop.y.to - g.y)) > (WIDE > HIGH ? 400 : 300);
    steppedAt = now;
    var jump = !drop || goal.panel !== g.panel || !L.ok || long;
    goal = g;
    if (jump) { drop = {}; KEYS.forEach(function (k) { drop[k] = spring(g[k], .32, k === 'x' || k === 'y' ? .8 : .9); }); lift.x = lift.v = lift.to = 0; still(); here(g.e); return; }
    KEYS.forEach(function (k) { var s = drop[k]; if (quick) { s.x = s.to; s.v = 0; } s.to = g[k]; s.time = quick ? Math.max(.045, Math.min(.32, since * .0008)) : .32; s.damp = quick ? 1 : k === 'x' || k === 'y' ? .8 : .9; });
    record(g.panel, g.o, { x: drop.x.x, y: drop.y.x, w: drop.w.x, h: drop.h.x }, g);
    here(null);   // after everything was measured, or the TV would lay it all out twice
    lift.to = 1;
    if (!gliding) { gliding = true; before = 0; }
    paint();
  }
  function still() { gliding = false; if (L && !hold) L.canvas.style.visibility = ''; }
  function rest() { goal = drop = null; drawn = ''; release(); here(null); still(); }   // drawn anew after it: a hidden page may lose what is on its canvas
  function glide(now) {
    var dt = before ? Math.min(.05, (now - before) / 1000) : .016, far = 0;
    before = now;
    if (!goal || !drop) return still();
    KEYS.forEach(function (k) { step(drop[k], dt); far += Math.abs(drop[k].to - drop[k].x) + Math.abs(drop[k].v) * .02; });
    if (far < 14 && now - steppedAt > 130) lift.to = 0;   // nearly there, and not about to go on: it settles
    step(lift, dt);
    if (far < 1 && lift.x < .03 && lift.to === 0) { KEYS.forEach(function (k) { drop[k].x = drop[k].to; drop[k].v = 0; }); lift.x = lift.v = 0; still(); here(goal.e); }
  }

  /* ---- a slider or a switch: its thumb becomes a lens while the value moves ---- */
  function slid(e) {
    if (!live.lit() || !L || !L.ok || gliding || !goal || goal.e !== e.row.el || !e.part || !e.part.offsetWidth) return;
    var sw = e.part.classList.contains('switch');
    if (!hold || hold.part !== e.part) { release(); hold = { part: e.part, row: e.row, sw: sw, both: e.both, x: spring(e.from, .3, sw ? 1 : .85), up: spring(0, .25, .9) }; e.row.el.classList.add('held'); before = 0; }
    hold.x.to = e.to; hold.up.to = 1; hold.until = performance.now() + (sw ? 260 : 420);
    if (!sw) hold.row.slide(hold.x.x);
    paint();
  }
  function release() {
    if (!hold) return;
    var h = hold; hold = null;
    if (!h.sw) h.row.slide(h.x.to);
    h.row.el.classList.remove('held');
    if (!gliding && L) L.canvas.style.visibility = '';
  }
  function slideOn(now) {
    var dt = before ? Math.min(.05, (now - before) / 1000) : .016; before = now;
    step(hold.x, dt); if (now > hold.until) hold.up.to = 0; step(hold.up, dt);
    if (!hold.sw) hold.row.slide(hold.x.x);
    if (hold.up.to === 0 && hold.up.x < .04 && Math.abs(hold.x.to - hold.x.x) < .004) release();
  }

  function moving() { return gliding || !!hold; }
  var drawn = '';   // drawn: which pieces are on the canvas, and what is selected
  function draw(now) {
    if (gliding) glide(now); else if (hold) slideOn(now);
    if (moving()) paint();
    var o = P.canvas.getBoundingClientRect(), panes = live.panes(o);
    // The pieces are drawn again for a new picture of the video, or when something about them is another. While only the lens moves they
    // stay as they are. The video never waits for the lens, not even over a game: glass with a picture that stands still looks stuck
    var rests = drop && !gliding ? [drop.x.x, drop.y.x, drop.w.x, drop.h.x, drop.r.x] : null, what = panes.concat([rests]).join();
    if (P.look(live.FRAME.soft) || what !== drawn) {
      drawn = what;
      var a = start(P), one = function (p, selected) { P.gl.uniform4f(a.box, p[0], p[1], p[2], p[3]); P.gl.uniform2f(a.kind, p[4], selected); P.box(p[0], p[1], p[2], p[3], selected ? 24 : live.FRAME.room); };
      panes.forEach(function (p) { one(p, 0); });
      if (rests) one(rests, 1);
    }
    if (moving()) above(o, panes);
  }
  function above(o, panes) {
    var box, r, l, rail = [0, 0, 0, 0], how = [0, 0, 0];
    if (gliding) {
      l = Math.max(0, Math.min(1, lift.x));
      // On its way it is drawn out in the direction it goes, and lifted it is larger
      var sx = Math.min(22, Math.abs(drop.x.v) * .011), sy = Math.min(22, Math.abs(drop.y.v) * .012), w = drop.w.x + l * 26 + sx - sy * .5, h = drop.h.x + l * 14 + sy - sx * .4;
      box = [drop.x.x + (drop.w.x - w) / 2, drop.y.x + (drop.h.x - h) / 2, w, h]; r = Math.min(h / 2, w / 2, drop.r.x + l * 7);
    } else {
      var t = hold.part.getBoundingClientRect(), big = hold.row.el.classList.contains('big'), thumb = hold.sw ? [35, 22] : big ? [40, 26] : [hold.part.offsetWidth < 90 ? 28 : 32, 20], f = hold.both ? .5 + hold.x.x / 2 : hold.x.x;
      l = Math.max(0, Math.min(1, hold.up.x));
      rail = [t.left - o.left, t.top - o.top, t.width, t.height]; how = [hold.x.x, hold.both ? 1 : 0, hold.sw ? 1 : 0];
      var inset = hold.sw ? 3 : 0, x = rail[0] + inset + (t.width - 2 * inset - thumb[0]) * f + thumb[0] / 2, W = thumb[0] * (1 + .55 * l), H = thumb[1] * (1 + .6 * l);
      box = [x - W / 2, rail[1] + t.height / 2 - H / 2, W, H]; r = H / 2;
    }
    var top = Math.round(Math.max(-40, Math.min(HIGH + 40 - TALL, box[1] + box[3] / 2 - TALL / 2))), g = L.gl;
    var near = panes.filter(function (p) { return p[1] < box[1] + box[3] + 60 && p[1] + p[3] > box[1] - 60; }).slice(0, 6), boxes = [], rounds = [];
    for (var i = 0; i < 6; i++) { var n = near[i] || [-999, -999, 1, 1, 0]; boxes.push(n[0], n[1], n[2], n[3]); rounds.push(n[4]); }
    L.look(live.FRAME.soft);
    var a = start(L, [[L.p.at.ink, L.ink]]);
    g.uniform4f(a.here, 0, top, WIDE, TALL); g.uniform4f(a.strip, strip.x, strip.y, Math.max(1, strip.w), Math.max(1, strip.h)); g.uniform4f(a.lens, box[0], box[1], box[2], box[3]); g.uniform2f(a.shape, r, l);
    g.uniform4f(a.rail, rail[0], rail[1], rail[2], rail[3]); g.uniform3f(a.how, how[0], how[1], how[2]); g.uniform4fv(a.pane, boxes); g.uniform1fv(a.round, rounds);
    L.box(box[0], box[1], box[2], box[3], 26, top);
    L.canvas.style.transform = 'translate3d(0,' + (top - 24) + 'px,0)'; L.canvas.style.visibility = 'visible';
  }

  return {
    build: build, ok: function () { return !!P && P.ok; }, draw: draw, aim: aim, rest: rest, slid: slid,
    end: function () { if (P) { P.end(); L.end(); P = L = null; } }
  };
};
