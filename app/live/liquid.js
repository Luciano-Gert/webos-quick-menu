/* How Liquid Glass is drawn, in its styles Liquid and Frosted: pieces of glass that bend the picture at their edges, and a white capsule that glides
   to what is selected. See live.js. */
Live.looks.liquid = function (live) {
  var WIDE = live.WIDE, HIGH = live.HIGH, HEAD = live.HEAD, stage = live.stage, P = null;
  // The whole picture in a few points, in one step
  var FEW = HEAD + 'uniform sampler2D t;uniform vec2 d;void main(){vec4 s=vec4(0.);float w=0.;' +
    'for(int i=0;i<8;i++)for(int j=0;j<8;j++){vec2 x=(vec2(float(i),float(j))-3.5)*.72;float g=exp(-.5*dot(x,x));s+=texture2D(t,u+d*x)*g;w+=g;}gl_FragColor=s/w;}';
  // One piece. The edge is curved: there it bends what is behind it and catches the light, from the top left and a little from the
  // other side. What is too bright to read on is brought down, more so with more darkness; black stays a little above black.
  var GLASS = HEAD + 'uniform sampler2D sharp,soft,wide;uniform vec4 box;uniform vec4 look;uniform vec3 kind;uniform float from;const vec2 R=vec2(960.,1080.);' + live.EDGE +   // look: blur bend cap brightness; kind: radius, selected, white; from: where the drawing starts in the picture
    'vec3 at(vec2 p,float b){vec2 q=clamp((p+vec2(from,0.))/R,.003,.997);return mix(texture2D(sharp,q).rgb,texture2D(soft,q).rgb,b);}' +
    'void main(){vec2 p=vec2(u.x*752.,(1.-u.y)*1080.);float d=sd(p,box,kind.x);' +
    // The shadow goes on below the soft edge: ending where that begins, it would leave a hard step, seen on a bright picture.
    'float dark=d>-1.?.26*exp(-max(sd(p-vec2(0.,8.),box,kind.x),0.)/12.)*(1.-smoothstep(16.,24.,d)):0.;if(d>1.){gl_FragColor=vec4(0.,0.,0.,dark);return;}' +
    'float a=smoothstep(1.,-1.,d);vec2 h=box.zw*.5,n=nor(p,box,kind.x);' +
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

  function build() {
    if (!P) {
      P = live.Surface('live', WIDE, HIGH, GLASS, function (me) { me.few = me.program(FEW); me.wide = me.texture(30, 34); });
      stage.insertBefore(P.canvas, stage.firstChild);
    }
    return P.build();
  }
  // The selection: a drop that glides from one place to the next. White, only an input stays glass and lights up. As in liquid.css.
  var drop = null, goal = null, gliding = false, before = 0;
  function aim() {
    var s = live.spot(P.canvas);
    if (!s) return rest();
    var is = s.is, less = is('top') ? 6 : is('big') ? 0 : is('row') || is('option') ? 4 : 0, side = is('top') ? 6 : 0;
    goal = { x: s.x + side, y: s.y + less, w: s.w - 2 * side, h: s.h - 2 * less, white: is('input') ? .18 : is('field') ? 0 : 1, panel: s.panel };
    goal.r = Math.min(is('input') ? 34 : 22, goal.h / 2);   // an input is a piece itself; on a piece, its corners less the room to them
    if (!drop || drop.panel !== goal.panel) drop = Object.assign({}, goal);
    else if (Math.abs(drop.y - goal.y) + Math.abs(drop.x - goal.x) + Math.abs(drop.w - goal.w) + Math.abs(drop.h - goal.h) > .5 && !gliding) { before = 0; gliding = true; live.paint(); }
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

  function rest() { gliding = false; goal = drop = null; }
  // The pieces, and what is selected on them.
  function draw(now) {
    var own = live.own(), bends = own.bends;
    if (P.look(.93 + own.blur / (bends ? 11.3 : 8.1))) P.pass(P.few, P.soft, P.wide, 1.944, 1.944);
    if (gliding) glide(now);
    if (gliding) live.paint();
    var g = P.gl, a = P.start([[P.p.at.wide, P.wide]]);
    g.uniform4f(a.look, bends ? Math.min(1, own.blur / 30) : 1, bends ? own.bend * .95 : 0, .2 + .3 * own.transparency / 100, own.menuBrightness / 100);
    function one(x, y, w, h, r, selected, white) { g.uniform4f(a.box, x, y, w, h); g.uniform3f(a.kind, Math.min(r, h / 2, w / 2), selected, white); P.box(x, y, w, h, 24); }
    live.panes(P.canvas.getBoundingClientRect()).forEach(function (p) { one(p[0], p[1], p[2], p[3], p[4], 0, 0); });
    if (drop) one(drop.x, drop.y, drop.w, drop.h, drop.r, 1, drop.white);
  }

  return {
    build: build, ok: function () { return !!P && P.ok; }, draw: draw, aim: aim, rest: rest,
    end: function () { if (P) { P.end(); P = null; } }
  };
};
