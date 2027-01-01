// The project's page on the web, docs/index.html: the menu beside each part, the remote, the themes, and what is written.
import http from 'http'; import fs from 'fs'; import path from 'path';
import {HERE,ok,fail,browser,watch,done} from './setup.mjs';
const DOCS=path.join(HERE,'docs'), TYPES={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml'};
const server=http.createServer((q,r)=>{const f=path.join(DOCS,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html')); if(!f.startsWith(DOCS)||!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.writeHead(404).end(); r.writeHead(200,{'content-type':TYPES[f.split('.').pop()]||'application/octet-stream'}).end(fs.readFileSync(f))}).listen(0,'127.0.0.1');
await new Promise(go=>server.on('listening',go));
const url=`http://127.0.0.1:${server.address().port}/`, b=await browser();
const open=async(size={width:1440,height:900},more={})=>{const p=await watch(await b.newPage({viewport:size,...more})); p.on('response',r=>{if(r.status()===404&&!/\/app\/mine\//.test(r.url()))fail('FAIL missing file',r.url())}); await p.goto(url); await p.waitForFunction(()=>document.documentElement.classList.contains('ready')); return p};
if(process.env.REMEMBER){   // the menu's memory after a visit to every input, for docs/site/memory.js
  const p=await open(); await p.waitForTimeout(2500);
  for(const n of [2,3,4,1]){await p.evaluate(n=>document.querySelector('#menu').contentDocument.querySelectorAll('.input')[n-1].press(),n); await p.waitForTimeout(3000);}
  await p.evaluate(()=>document.querySelector('#menu').contentWindow.Menu.close()); await p.waitForTimeout(500);
  const seen=JSON.parse(await p.evaluate(()=>localStorage.quickMenuSeen)); delete seen.region;   // a visitor's clock is their own
  fs.writeFileSync(path.join(DOCS,'site/memory.js'),'window.SEEN = '+JSON.stringify(seen)+';\n'); console.log(Object.keys(seen),Object.keys(seen.by),JSON.stringify(seen).length); process.exit();
}
const hand=async p=>{await p.waitForFunction(()=>/done|lost/.test(document.documentElement.dataset.hand||''),null,{timeout:45000}); return p.evaluate(()=>document.documentElement.dataset.hand)};
// Presses a line, and hands over what the menu looks like after it. The TV's answers may take a moment more.
const does=async(p,what,is)=>{await p.evaluate(()=>{document.documentElement.dataset.hand=''}); await p.locator(`[data-do="${what}"]`).click(); const h=await hand(p); let s; for(let i=0;i<20;i++){await p.waitForTimeout(100); s=await state(p,h); if(is(s))break} return s};
const state=(p,h)=>p.evaluate(h=>{const w=document.querySelector('#menu').contentWindow,d=w.document,f=d.querySelector('.focus'),panel=d.querySelector('.panel:not(.away)'),S=w.DEMO.settings;
    return {h,input:w.DEMO.fg.slice(-1),panel:panel.id,pieces:d.querySelectorAll('#quick .pane').length,tab:(w.PAGES[[...d.querySelectorAll('.tab')].findIndex(t=>t.classList.contains('current'))]||{}).id,on:f.row?(f.row.spec.k||f.row.spec.act||f.row.spec.name):f.className,list:!!panel.querySelector('.view:not([hidden])>.head>svg'),html:d.documentElement.className,own:JSON.parse(w.localStorage.quickMenu||'{}'),pic:Object.fromEntries(Object.entries(S.picture).map(([k,v])=>[k,v.v])),other:Object.fromEntries(Object.entries(S.other).map(([k,v])=>[k,v.v])),sound:S.sound.soundMode.v,sleep:!d.querySelector('.sleep').hidden,game:!d.querySelector('#hero').hidden,dark:!document.querySelector('#dark').hidden,field:!!d.querySelector('.field'),about:!d.querySelector('#about').hidden}},h);
const SOUND=/"soundMode":\{"v":"(\w+)"/.exec(fs.readFileSync(path.join(HERE,'app/demo.js'),'utf8'))[1];
const LINES={
  wide:{glass:s=>s.html.includes('theme-glass')&&s.panel==='quick',liquid:s=>s.html.includes('theme-liquid')&&s.panel==='quick'&&s.own.theme==='liquid'&&s.pieces>8,uiui:s=>s.html.includes('theme-uiui')&&s.panel==='quick'&&s.pieces>5,level:s=>s.html.includes('theme-level')&&s.panel==='quick',black:s=>s.html.includes('theme-black')&&s.panel==='quick'}
}; LINES.phone=LINES.wide;
const named=Object.values(LINES).flatMap(Object.keys);
await Promise.all([
  ...Object.entries(LINES).map(async([name,lines],i)=>{const p=await open(i%2?{width:390,height:844}:undefined,{reducedMotion:'reduce'});
    if(!i){const all=await p.evaluate(()=>[...document.querySelectorAll('[data-do]')].map(e=>e.dataset.do)); ok('every line of the page is tested here',all.every(x=>named.includes(x))&&named.every(x=>all.includes(x)),all.filter(x=>!named.includes(x)))}
    for(const [what,is] of Object.entries(lines)){let s={}; try{s=await does(p,what,is)}catch(e){s.h=e.message.slice(0,200)} ok(`${what}`,s.h==='done'&&is(s),{h:s.h,input:s.input,panel:s.panel,tab:s.tab,on:s.on,list:s.list,html:s.html,own:s.own})}
    await p.close()}),
  // The Settings button explained: the whole window is for it, and the menu comes back after it
  ...[{width:1440,height:900},{width:1100,height:800},{width:390,height:844}].map(async size=>{const p=await open(size,{reducedMotion:'reduce'}), to=async id=>{await p.evaluate(i=>document.getElementById(i).scrollIntoView({behavior:'instant'}),id); await p.waitForTimeout(700)}, n=size.width+' wide: ';
    await to('button'); const s=await p.evaluate(()=>{const r=document.querySelector('#button').getBoundingClientRect(),m=document.querySelector('#menu').getBoundingClientRect(),t=document.querySelector('#tv').getBoundingClientRect(); return {left:r.left,width:r.width,scroll:document.documentElement.scrollWidth,away:getComputedStyle(document.querySelector('#menu')).opacity==='0',up:t.bottom<=1||t.height>=innerHeight,cut:[...document.querySelectorAll('#button svg text')].filter(t=>{const b=t.getBBox(),x=b.x+b.width; return b.x<0||x>452||[...t.parentNode.querySelectorAll('rect')].some(r=>{const c=r.getBBox(); return b.x>=c.x&&b.x<c.x+c.width&&b.y>=c.y&&b.y+b.height<=c.y+c.height+2&&x>c.x+c.width-6})}).map(t=>t.textContent),paths:document.querySelectorAll('#button svg').length}});
    ok(n+'the button has the whole window',s.left===0&&s.width===size.width&&s.scroll===size.width&&s.away&&s.up&&!s.cut.length&&s.paths===4,s); if(size.width>959){const gone=()=>p.evaluate(()=>getComputedStyle(document.querySelector('#menu')).opacity==='0'), by=async y=>{await p.evaluate(y=>{const e=document.querySelector('#button').getBoundingClientRect(); scrollTo({top:scrollY+e.bottom+y,behavior:'instant'})},y); await p.waitForTimeout(350); return gone()};
      ok(n+'gone as long as any of it is there',await by(-400)&&await by(-20)); ok(n+'back when nothing of it is left',!await by(1)); ok(n+'also from below',!await by(-40)||await gone()===true)} await to('tvs'); ok(n+'and then the menu is back',await p.evaluate(()=>getComputedStyle(document.querySelector('#menu')).opacity==='1')); await p.close()}),
  // Scrolling, the remote, the keys, and the measured times
  (async()=>{const p=await open(), menu=f=>p.evaluate(f), go=async(id,ms=300)=>{await p.evaluate(i=>{document.documentElement.dataset.hand='';document.getElementById(i).scrollIntoView({behavior:'instant'})},id); return hand(p)};
    await p.waitForTimeout(500); const at=()=>p.evaluate(()=>{const f=document.querySelector('#menu').contentDocument.querySelector('.focus');return f.className+(f.row?f.row.spec.k||f.row.spec.name:'')});
    let a=await at(); await p.keyboard.press('ArrowDown'); ok('at the top the arrow keys are the remote',await at()!==a);
    a=await at(); await p.locator('#remote [data-key=ArrowDown]').click(); ok('a button of the remote',await at()!==a);
    const isOpen=()=>p.evaluate(()=>document.querySelector('#menu').contentWindow.Menu.isOpen());
    await p.locator('#remote [data-key=Settings]').click(); ok('Settings closes it',!await isOpen()); await p.keyboard.press('Enter'); ok('and Enter opens it',await isOpen());
    await p.waitForTimeout(2600);
    ok('the games part brings the console',await go('gaming')==='done'&&await p.evaluate(()=>document.querySelector('#menu').contentWindow.DEMO.fg.endsWith('2')));
    a=await at(); await p.evaluate(()=>addEventListener('keydown',e=>{window.taken=e.defaultPrevented},{once:true})); await p.keyboard.press('ArrowDown'); ok('further down the arrow keys are left to the page',await at()===a&&await p.evaluate(()=>window.taken===false));
    await p.evaluate(()=>{document.querySelector('#menu').contentDocument.querySelectorAll('.input')[0].press()}); await p.waitForTimeout(1000); ok('another input, and the menu is back',await isOpen()&&await p.evaluate(()=>document.querySelector('#menu').contentWindow.DEMO.fg.endsWith('1')));
    ok('what the dark screen says is not behind the page',await p.evaluate(()=>{const d=document.querySelector('#dark'),edge=document.querySelector('main').getBoundingClientRect().left;d.hidden=false;const r=document.createRange();r.selectNodeContents(d);const b=r.getBoundingClientRect();d.hidden=true;return b.right<=edge&&b.left>=0}));
    await p.waitForTimeout(2600);
    await go('quick'); await go('gaming');   // and from there at once, right after a change of input
    ok('the settings part opens the full panel',await go('settings')==='done'&&await p.evaluate(()=>document.querySelector('#menu').contentDocument.querySelector('.panel:not(.away)').id)==='full');
    ok('and it is complete',await p.evaluate(()=>[...document.querySelector('#menu').contentDocument.querySelectorAll('.panel:not(.away) .row')].filter(e=>e.offsetHeight).length)>10);
    await go('speed'); await p.evaluate(()=>{document.documentElement.dataset.hand='';window.bars=[];document.querySelectorAll('.race i').forEach((e,i)=>{const animate=e.animate; e.animate=function(k,o){bars.push([i,o.duration]); return animate.apply(this,arguments)}})});
    const t=p.evaluate(()=>new Promise(ok=>{const d=document.querySelector('#menu').contentDocument; let shut=false; (function look(){const is=d.body.classList.contains('open'); shut=shut||!is; if(shut&&is&&window.pressed)return ok(performance.now()-pressed); requestAnimationFrame(look)})(); const e=document.querySelector('.race i'),animate=e.animate; e.animate=function(){window.pressed=performance.now(); return animate.apply(this,arguments)}; document.querySelector('#both').click()}));
    const ms=await t; ok('one press for both menus',await hand(p)==='done'&&await isOpen()&&await p.evaluate(()=>bars.join(' '))==='0,310 1,1640'); ok('the menu comes as fast as on the TV',Math.abs(ms+120-310)<130,ms);
    await p.close()})(),
  // What is written, and every size of window
  (async()=>{const p=await open(), t=JSON.parse(fs.readFileSync(path.join(DOCS,'tv.json'),'utf8')).packages[0], html=fs.readFileSync(path.join(DOCS,'index.html'),'utf8');
    ok('the download is the newest package',await p.waitForFunction(u=>document.querySelector('#ipk').href===u,t.manifest.ipkUrl).then(()=>true,()=>false));
    ok('the address for Homebrew Channel',html.includes('<code>'+t.fullDescriptionUrl.replace('description.html','tv.json')+'</code>'));
    const read=fs.readFileSync(path.join(HERE,'README.md'),'utf8'), known=[...read.matchAll(/^\| \*\*(LG \w+)\*\*.*\| ([\d.]+)[^|]*\|$/gm)].map(x=>x[1]+' '+x[2]).join(), here=await p.evaluate(()=>[...document.querySelectorAll('#known tr')].map(r=>r.children[0].textContent+' '+r.children[1].textContent).join());
    ok('the same TVs as in the README',known===here,[known,here]);
    ok('the parts of the README it points to',[...html.matchAll(/webos-quick-menu#([\w-]+)/g)].every(([,id])=>read.includes(`id="${id}"`)||[...read.matchAll(/^#+ (.+)$/gm)].some(h=>h[1].toLowerCase().replace(/[^\w -]/g,'').replace(/ /g,'-')===id)));
    await p.waitForFunction(()=>[...document.querySelectorAll('#picture>*')].every(e=>e.naturalWidth)); ok('a sharp picture for each input',await p.evaluate(()=>{const all=[...document.querySelectorAll('#picture>*')];return all.map(e=>e.dataset.on).join('')==='1234'&&all.every(e=>e.naturalWidth>=1920)&&document.querySelectorAll('#picture>.on').length===1}));
    ok('the shade belongs to the picture',await p.evaluate(()=>getComputedStyle(document.querySelector('#picture'),'::after').backgroundImage.includes('gradient')&&['header','#hero'].every(q=>getComputedStyle(document.querySelector(q),'::before').content==='none')&&getComputedStyle(document.documentElement).overscrollBehaviorY==='none'));
    // Firefox squeezes a drawing without a size of its own
    for(const f of fs.readdirSync(path.join(HERE,'app/logos')).filter(f=>/svg$/.test(f))){const [,w,h,box]=/<svg[^>]* width="(\d+)" height="(\d+)" viewBox="([^"]+)"/.exec(fs.readFileSync(path.join(HERE,'app/logos',f),'utf8'))||[],v=(box||'').split(' '); ok('the size of the logo '+f,Math.abs(w/h-v[2]/v[3])<.001,[w,h,box])}
    ok('its own files are there',[...html.matchAll(/(?:src|href|poster)="(?!https?:|#)([^"]+)"/g)].every(([,f])=>fs.existsSync(path.join(DOCS,f.split('?')[0]))));
    ok('one way to install for every TV, with the remote',await p.evaluate(()=>{const s=document.querySelector('#install');return s.querySelectorAll('ol').length===1&&/tv\.json/.test(s.textContent)&&!/ssh root@/.test(s.textContent)}));
    for(const [w,h] of [[320,640],[390,844],[768,1024],[844,390],[1024,768],[1240,930],[1280,720],[1920,1080],[2560,1080]]){await p.setViewportSize({width:w,height:h}); await p.waitForTimeout(150);
      const s=await p.evaluate(()=>{const r=document.querySelector('#remote').getBoundingClientRect(),W=document.documentElement.clientWidth;return {wide:document.documentElement.scrollWidth-W,remote:r.left>=0&&r.right<=W,cut:[...document.querySelectorAll('main p,main h1,main h2,main h3,main b,main span,main li,main .button,header a')].filter(e=>{const b=e.getBoundingClientRect();return b.width&&(b.right>W+1||b.left<-1)}).map(e=>e.textContent.slice(0,30))}});
      ok(`fits ${w} x ${h}`,s.wide<=0&&s.remote&&!s.cut.length,s)}
    await p.close()})()
]);
await b.close(); server.close(); done('page');
