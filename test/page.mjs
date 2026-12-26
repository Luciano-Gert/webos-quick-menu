// The project's page on the web, docs/index.html: every line on it is pressed, and has to end where it says.
import http from 'http'; import fs from 'fs'; import path from 'path';
import {HERE,ok,fail,browser,watch,done} from './setup.mjs';
const DOCS=path.join(HERE,'docs'), TYPES={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',mp4:'video/mp4'};
const server=http.createServer((q,r)=>{const f=path.join(DOCS,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html')); if(!f.startsWith(DOCS)||!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.writeHead(404).end(); r.writeHead(200,{'content-type':TYPES[f.split('.').pop()]||'application/octet-stream'}).end(fs.readFileSync(f))}).listen(0,'127.0.0.1');
await new Promise(go=>server.on('listening',go));
const url=`http://127.0.0.1:${server.address().port}/`, b=await browser();
const open=async(size={width:1440,height:900},more={})=>{const p=await watch(await b.newPage({viewport:size,...more})); p.on('response',r=>{if(r.status()===404&&!/\/app\/mine\//.test(r.url()))fail('FAIL missing file',r.url())}); await p.goto(url); await p.waitForFunction(()=>document.documentElement.classList.contains('ready')); return p};
const hand=async p=>{await p.waitForFunction(()=>/done|lost/.test(document.documentElement.dataset.hand||''),null,{timeout:45000}); return p.evaluate(()=>document.documentElement.dataset.hand)};
// Presses a line, and hands over what the menu looks like after it. The TV's answers may take a moment more.
const does=async(p,what,is)=>{await p.evaluate(()=>{document.documentElement.dataset.hand=''}); await p.locator(`[data-do="${what}"]`).click(); const h=await hand(p); let s; for(let i=0;i<20;i++){await p.waitForTimeout(100); s=await state(p,h); if(is(s))break} return s};
const state=(p,h)=>p.evaluate(h=>{const w=document.querySelector('#menu').contentWindow,d=w.document,f=d.querySelector('.focus'),panel=d.querySelector('.panel:not(.away)'),S=w.DEMO.settings;
    return {h,input:w.DEMO.fg.slice(-1),panel:panel.id,tab:(w.PAGES[[...d.querySelectorAll('.tab')].findIndex(t=>t.classList.contains('current'))]||{}).id,on:f.row?(f.row.spec.k||f.row.spec.act||f.row.spec.name):f.className,list:!!panel.querySelector('.view:not([hidden])>.head>svg'),html:d.documentElement.className,own:JSON.parse(w.localStorage.quickMenu||'{}'),pic:Object.fromEntries(Object.entries(S.picture).map(([k,v])=>[k,v.v])),other:Object.fromEntries(Object.entries(S.other).map(([k,v])=>[k,v.v])),sound:S.sound.soundMode.v,sleep:!d.querySelector('.sleep').hidden,game:!d.querySelector('#hero').hidden,dark:!document.querySelector('#dark').hidden,field:!!d.querySelector('.field'),about:!d.querySelector('#about').hidden}},h);
const SOUND=/"soundMode":\{"v":"(\w+)"/.exec(fs.readFileSync(path.join(HERE,'app/demo.js'),'utf8'))[1];
const LINES={
  first:{input:s=>s.input==='3',brightness:s=>s.pic.backlight===40&&s.panel==='quick',mode:s=>s.list&&s.pic.pictureMode!=='expert1',sound:s=>s.list&&s.sound!==SOUND,screenOff:s=>s.dark,sleep:s=>s.sleep,pin:s=>s.own.pins.includes('picture.contrast')&&s.panel==='quick'&&s.on==='contrast',tvInfo:s=>s.about&&s.panel==='quick'},
  second:{fps:s=>s.game&&s.input==='2',tones:s=>s.pic.hdrDynamicToneMapping!=='HGIG',dark:s=>s.other.blackStabilizer!==10,genre:s=>s.other.gameGenre!=='Standard',delay:s=>s.other.inputOptimization!=='auto',counter:s=>s.other.fpsCounter!=='off',splash:s=>s.input==='1',...Object.fromEntries(['picture','sound','gaming','tone','motion','calibration','tv','info'].map(x=>['page:'+x,s=>s.panel==='full'&&s.tab===x&&!/tab/.test(s.on)]))},
  third:{wifi:s=>s.tab==='network'&&s.on==='net',password:s=>s.tab==='network'&&s.field,dns:s=>s.list,address:s=>s.on==='fixed',wake:s=>s.on==='wolwowlOnOff',each:s=>s.list,side:s=>/at-right/.test(s.html),dim:s=>s.own.menuBrightness===60,language:s=>s.list,shrink:s=>s.own.shrink==='on'&&s.pic.contrast<100},
  looks:{...Object.fromEntries(['clear','smoke','fade','light','solid'].map(x=>['look:glass:'+x,s=>s.html.includes('theme-glass style-'+x)])),...Object.fromEntries(['silver','blue','green','red','violet'].map(x=>['tint:'+x,s=>s.html.includes('color-'+x)])),...Object.fromEntries(['liquid','frosted','clear'].map(x=>['look:liquid:'+x,s=>s.html.includes('theme-liquid style-'+x)])),'look:black':s=>s.html.includes('theme-black')}
};
const named=Object.values(LINES).flatMap(Object.keys);
await Promise.all([
  // Half with a mouse on a wide window, half on a phone. Without extra motion the hand is quick.
  ...Object.entries(LINES).map(async([name,lines],i)=>{const p=await open(i%2?{width:390,height:844}:undefined,{reducedMotion:'reduce'});
    if(!i){const all=await p.evaluate(()=>[...document.querySelectorAll('[data-do]')].map(e=>e.dataset.do)); ok('every line of the page is tested here',all.every(x=>named.includes(x))&&named.every(x=>all.includes(x)),all.filter(x=>!named.includes(x)))}
    for(const [what,is] of Object.entries(lines)){let s={}; try{s=await does(p,what,is)}catch(e){s.h=e.message.slice(0,200)} ok(`${what}`,s.h==='done'&&is(s),{h:s.h,input:s.input,panel:s.panel,tab:s.tab,on:s.on,list:s.list,html:s.html,own:s.own})}
    await p.close()}),
  // Scrolling, the remote, the keys, and the measured times
  (async()=>{const p=await open(), menu=f=>p.evaluate(f), go=async(id,ms=300)=>{await p.evaluate(i=>{document.documentElement.dataset.hand='';document.getElementById(i).scrollIntoView({behavior:'instant'})},id); return hand(p)};
    await p.waitForTimeout(500); const at=()=>p.evaluate(()=>{const f=document.querySelector('#menu').contentDocument.querySelector('.focus');return f.className+(f.row?f.row.spec.k||f.row.spec.name:'')});
    let a=await at(); await p.keyboard.press('ArrowDown'); ok('at the top the arrow keys are the remote',await at()!==a);
    a=await at(); await p.locator('#remote [data-key=ArrowDown]').click(); ok('a button of the remote',await at()!==a);
    const isOpen=()=>p.evaluate(()=>document.querySelector('#menu').contentWindow.Menu.isOpen());
    await p.locator('#remote [data-key=Settings]').click(); ok('Settings closes it',!await isOpen()); await p.keyboard.press('Enter'); ok('and Enter opens it',await isOpen());
    await p.waitForTimeout(2600);
    ok('the games part brings the console',await go('gaming')==='done'&&await p.evaluate(()=>document.querySelector('#menu').contentWindow.DEMO.fg.endsWith('2')));
    a=await p.evaluate(()=>scrollY); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(400); ok('further down the arrow keys scroll',await p.evaluate(()=>scrollY)>a);
    ok('the settings part opens the full panel',await go('settings')==='done'&&await p.evaluate(()=>document.querySelector('#menu').contentDocument.querySelector('.panel:not(.away)').id)==='full');
    await go('speed'); for(const [i,ms,full] of [[0,310],[1,1640],[2,50,1],[3,1710,1]]){
      const t=await p.evaluate(([i,full])=>new Promise(ok=>{const d=document.querySelector('#menu').contentDocument,e=document.querySelectorAll('[data-wait]')[i],there=()=>full?d.querySelector('.panel:not(.away)').id==='full':d.body.classList.contains('open'); let from=0,away=false;
        const bar=e.children[1],animate=bar.animate; bar.animate=function(){from=performance.now(); return animate.apply(this,arguments)}; (function look(){if(from&&there())return ok(performance.now()-from+(full?0:120)); requestAnimationFrame(look)})(); e.click()}),[i,full]);
      ok('the menu comes after '+ms+' ms',Math.abs(t-ms)<130,t); await p.waitForTimeout(300)}
    await p.close()})(),
  // What is written, and every size of window
  (async()=>{const p=await open(), t=JSON.parse(fs.readFileSync(path.join(DOCS,'tv.json'),'utf8')).packages[0], html=fs.readFileSync(path.join(DOCS,'index.html'),'utf8');
    ok('the download is the newest package',await p.waitForFunction(u=>document.querySelector('#ipk').href===u,t.manifest.ipkUrl).then(()=>true,()=>false));
    ok('the address for Homebrew Channel',html.includes('<code>'+t.fullDescriptionUrl.replace('description.html','tv.json')+'</code>'));
    const read=fs.readFileSync(path.join(HERE,'README.md'),'utf8'), known=[...read.matchAll(/^\| \*\*(LG \w+)\*\*.*\| ([\d.]+)[^|]*\|$/gm)].map(x=>x[1]+' '+x[2]).join(), here=await p.evaluate(()=>[...document.querySelectorAll('#known tr')].map(r=>r.children[0].textContent+' '+r.children[1].textContent).join());
    ok('the same TVs as in the README',known===here,[known,here]);
    ok('the parts of the README it points to',[...html.matchAll(/webos-quick-menu#([\w-]+)/g)].every(([,id])=>read.includes(`id="${id}"`)||[...read.matchAll(/^#+ (.+)$/gm)].some(h=>h[1].toLowerCase().replace(/[^\w -]/g,'').replace(/ /g,'-')===id)));
    ok('its own files are there',[...html.matchAll(/(?:src|href|poster)="(?!https?:|#)([^"]+)"/g)].every(([,f])=>fs.existsSync(path.join(DOCS,f))));
    await p.locator('[data-tab=old]').click(); ok('the steps for older TVs',await p.locator('#old').isVisible()&&!await p.locator('#new').isVisible());
    for(const [w,h] of [[320,640],[390,844],[768,1024],[844,390],[1024,768],[1280,720],[1920,1080],[2560,1080]]){await p.setViewportSize({width:w,height:h}); await p.waitForTimeout(150);
      const s=await p.evaluate(()=>{const r=document.querySelector('#remote').getBoundingClientRect(),W=document.documentElement.clientWidth;return {wide:document.documentElement.scrollWidth-W,remote:r.left>=0&&r.right<=W,cut:[...document.querySelectorAll('main p,main h1,main h2,main h3,main b,main span,main li,main .button,header a')].filter(e=>{const b=e.getBoundingClientRect();return b.width&&(b.right>W+1||b.left<-1)}).map(e=>e.textContent.slice(0,30))}});
      ok(`fits ${w} x ${h}`,s.wide<=0&&s.remote&&!s.cut.length,s)}
    await p.close()})()
]);
await b.close(); server.close(); done('page');
