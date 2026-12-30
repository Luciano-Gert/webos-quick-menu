// The Settings button on older TVs, from the press to the open menu: the real webos5/key.js, webos5/bridge.js and page. The TV around
// them is played here: it runs the button's script, starts and ends the app, and says what is running.
import {HERE, ok, watch, browser, done} from './setup.mjs'; import fs from 'fs'; import os from 'os'; import path from 'path'; import http from 'http'; import vm from 'vm'; import {spawn, execFile} from 'child_process';
const T=fs.mkdtempSync(path.join(os.tmpdir(),'loaded-')), ID='panel', PORT=18432, nap=t=>new Promise(r=>setTimeout(r,t)), until=async(f,ms=6000)=>{for(const end=Date.now()+ms;Date.now()<end;){const x=await f();if(x)return x;await nap(20)}return false};
fs.cpSync(HERE+'/app',T+'/app',{recursive:true}); fs.mkdirSync(T+'/app/mine',{recursive:true}); fs.mkdirSync(T+'/bin'); fs.writeFileSync(T+'/token','secret'); fs.writeFileSync(T+'/blank.html','');
fs.writeFileSync(T+'/app/mine/bridge.js',`window.QM_BRIDGE={port:${PORT},token:"secret"};\nif (window.MENU_CONFIG) MENU_CONFIG.residency = "close";\n`);
for(const f of ['bridge','key'])fs.writeFileSync(T+`/${f}.js`,fs.readFileSync(HERE+`/webos5/${f}.js`,'utf8').replace('PORT = 1843','PORT = '+PORT));

/* ---- the TV ---- */
const LIST='com.webos.surfacemanager.keyFilters', LG={file:'/usr/lib/qt5/qml/KeyFilters/appLaunch.js',handler:'handleHotkeys'}, GH={file:'/var/lib/tvweb/keyfilter.js',handler:'handleGlasshouseKeys'};
let configs={[LIST]:[GH,LG]}, writes=0, page=null, opener, context, launches=[], subscribers=[], lose=0, twice=false, refuse=false;
const tell=()=>subscribers.forEach(r=>r.write('{"returnValue":true}\n'));
async function launch(id,params){ launches.push({id,params,at:Date.now()}); if(id!==ID||refuse)return id!==ID; if(lose&&!params.preload){lose--;return true}
  if(page){for(let i=0;i<(twice?2:1);i++)await page.evaluate(p=>document.dispatchEvent(new CustomEvent('webOSRelaunch',{detail:p})),params).catch(()=>{});return true}
  const [p]=await Promise.all([context.waitForEvent('page'),opener.evaluate(n=>{open('app/index.html',n)},'P'+Date.now()+'|'+JSON.stringify(params))]); page=p; p.on('close',()=>{if(page===p){page=null;tell()}}); tell(); return true }
const tv=http.createServer((req,res)=>{let b='';req.on('data',d=>b+=d);req.on('end',async()=>{const a=JSON.parse(b),i=a.findIndex(x=>/^luna:/.test(x)),u=a[i],q=JSON.parse(a[i+1]);
  if(/\/running$/.test(u)&&q.subscribe){res.write('{"returnValue":true}\n');subscribers.push(res);res.on('close',()=>subscribers.splice(subscribers.indexOf(res),1));return}
  if(/\/running$/.test(u))return res.end(JSON.stringify({returnValue:true,running:page?[{id:ID}]:[]}));
  if(/\/launch$/.test(u))return res.end(JSON.stringify({returnValue:await launch(q.id,q.params||{})}));
  if(/getConfigs$/.test(u))return res.end(JSON.stringify(configs?{returnValue:true,configs}:{returnValue:false}));
  if(/setConfigs$/.test(u)){if(JSON.stringify(q.configs[LIST])!==JSON.stringify(configs[LIST])){writes++;Object.assign(configs,q.configs)}return res.end('{"returnValue":true}')}
  res.end('demo')})}).listen(0,'127.0.0.1'); await new Promise(r=>tv.on('listening',r));
fs.writeFileSync(T+'/bin/luna-send',`#!${process.execPath}
const a=process.argv.slice(2),q=require('http').request({port:${tv.address().port},host:'127.0.0.1',method:'POST'},r=>{let t='';r.on('data',d=>{t+=d;if(t!=='demo')process.stdout.write(d)});r.on('end',()=>{if(t!=='demo')return process.exit();
  const i=a.findIndex(x=>/^luna:/.test(x)); global.window=global; global.document={addEventListener(){},querySelector(){return null}}; global.location={search:'',hash:''}; global.localStorage={}; (0,eval)(require('fs').readFileSync('${HERE}/app/demo.js','utf8'));
  window.demoCall(a[i].slice(7),JSON.parse(a[i+1])).then(r=>{console.log(JSON.stringify(r));process.exit()},()=>{console.log('{"returnValue":false}');process.exit()})})});q.end(JSON.stringify(a))`,{mode:0o755});
const env={...process.env,PATH:T+'/bin:'+process.env.PATH}, SCRIPT='/var/lib/x', key=(...a)=>new Promise(r=>execFile(process.execPath,[T+'/key.js',...a],{env},(e,o)=>r(e?e.code:0))), file=T+'/settings-key.js', on=()=>key('on',ID,T+'/token',file), order=()=>configs[LIST].map(e=>e.handler).join();

/* ---- the button's script in the TV's list ---- */
ok('the button: installs',await on()===0&&order()==='handleGlasshouseKeys,handleQuickMenuKeys,handleHotkeys'&&writes===1,[order(),writes]); ok('again: the list is left alone',await on()===0&&writes===1,writes);
fs.appendFileSync(file,'// older\n'); ok('a new version of it goes out and in, so the TV reads it',await on()===0&&writes===3&&!/older/.test(fs.readFileSync(file,'utf8')),writes);
configs[LIST]=[LG]; ok('a TV that lost it gets it back, before LG’s',await on()===0&&order()==='handleQuickMenuKeys,handleHotkeys',order());
configs[LIST].unshift(GH); ok('off: only ours goes',await key('off',file)===0&&order()==='handleGlasshouseKeys,handleHotkeys'&&!fs.existsSync(file),order()); configs={}; ok('a TV without the list says so',await on()===2&&!fs.existsSync(file)); configs={[LIST]:[LG]}; await on();
const KeyPolicy={NextPolicy:'next',Accepted:'taken',NotAccepted:'no'}, handler=(extra={})=>{const box=vm.createContext({KeyPolicy,WebOS:{Key_webOS_Settings:7},applicationManager:{launch:(id,p)=>{launch(id,JSON.parse(p))}},XMLHttpRequest:function(){this.open=(m,u)=>this.u=u;this.send=()=>{fetch(this.u,{method:'POST'}).catch(()=>{})}},...extra});vm.runInContext(fs.readFileSync(file,'utf8'),box);return box.handleQuickMenuKeys};
{ const h=handler({applicationManager:{launch(){throw Error('no')}}}); ok('other buttons go on to the TV',h(8,true,false)==='next'); ok('and so does this one after an error',h(7,true,false)==='next'); }

/* ---- the menu stays loaded ---- */
const b=await browser(); context=await b.newContext({viewport:{width:1920,height:1080}}); context.on('page',watch); opener=await context.newPage();
await context.route(/^https:/,r=>r.abort());   // nothing of this may depend on the internet
await context.addInitScript(()=>{window.PalmServiceBridge=function(){};PalmServiceBridge.prototype.call=function(u,q){(window.direct=window.direct||[]).push(u+q);window.name+='!';this.onservicecallback('{}')};window.PalmSystem={launchParams:window.name.split('|')[1]||''}}); await opener.goto('file://'+T+'/blank.html');
const start=()=>spawn(process.execPath,[T+'/bridge.js',T+'/token',T+'/app/mine/memory.js',ID],{env,stdio:['ignore','pipe','inherit']}); let srv=start(); process.on('exit',()=>srv.kill()); const h=handler(), press=()=>{const r=h(7,true,false);h(7,true,true);h(7,false,false);return r};
const isOpen=()=>page&&page.evaluate(()=>!!window.Menu&&Menu.isOpen()&&document.body.classList.contains('open')).catch(()=>false), idle=()=>page&&page.evaluate(()=>!!window.Menu&&!Menu.isOpen()).catch(()=>false);
ok('loaded by itself after the start, out of sight',await until(idle,12000)&&launches[0].params.preload==='full',launches); await nap(700); ok('and it stays out of sight',await idle()&&launches.length===1,launches);
const ready=page; let t=Date.now(); ok('a press is taken',press()==='taken'); ok('it opens the loaded page',await until(isOpen)&&page===ready); const quick=Date.now()-t; ok('at once ('+quick+' ms)',quick<700,quick); ok('one press, one launch: holding and letting go add none',launches.length===2,launches);
await nap(3000); ok('it is not sent again',launches.length===2&&await isOpen(),launches); press(); ok('another press closes it for good',await until(()=>ready.isClosed())); t=Date.now(); ok('and it is loaded again a moment later',await until(idle)&&Date.now()-t>900,Date.now()-t);
twice=true; press(); await until(isOpen); await nap(500); ok('a press that the TV delivers twice counts once',await isOpen()); press(); await until(()=>!page); twice=false; await until(idle);
lose=1; const n=launches.length; press(); await nap(300); ok('a press that got lost',!await isOpen()); ok('is sent again, with its number',await until(isOpen,3000)&&launches.length===n+2&&launches[n].params.press===launches[n+1].params.press,launches.slice(n)); await nap(2500); ok('only until it is there',launches.length===n+2&&await isOpen(),launches.slice(n));
await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}).catch(()=>{}); ok('something else over it: it closes',await until(()=>!page)); await until(idle);
{ // without press numbers, as from LG Input Hook
  twice=true; launch(ID,{}); ok('opened without a number',await until(isOpen)); await nap(400); ok('also when that comes twice',await isOpen()); twice=false; launch(ID,{}); ok('and closed',await until(()=>!page)); await until(idle); }
{ // short of memory: the TV ends the app again and again
  await page.close(); ok('ended before anybody saw it: loaded again all the same',await until(idle,8000)); press(); await until(isOpen); press(); await until(()=>!page); await until(idle);
  // A page's last word can reach the bridge after the page is gone, on a busy machine. Then the first of these does not count yet
  const waits=[], last=()=>waits[waits.length-1]||0; for(let i=0;i<3&&last()<4500;i++){await nap(300); const p=page,at=Date.now(),m=launches.length;await p.close();await until(()=>launches.length>m,8000);waits.push(launches[launches.length-1].at-at);await until(idle)} ok('a TV that ends it each time is left alone for longer',waits[0]<2500&&last()>4500&&last()<6500,[waits,(await (await fetch(`http://127.0.0.1:${PORT}/events?t=secret`,{method:'POST'})).json()).slice(-26).map(([t,w],i,l)=>(i?t-l[i-1][0]:0)+' '+w)]); }
{ // the bridge is gone, as on a TV that lost its root
  srv.kill(); await new Promise(r=>srv.on('exit',r)); await nap(300); ok('the bridge ends with all it started',!subscribers.length,subscribers.length); const p=page; const asked=p.waitForFunction(()=>window.direct&&direct.join(),null,{timeout:4000}).then(x=>x.jsonValue()).catch(()=>''); await p.evaluate(()=>{window.close=()=>{window.closed_=1}}); press(); const d=await asked; ok('without it, LG’s settings open',/applicationManager\/launch\{"id":"com\.palm\.app\.settings"\}/.test(d),d); ok('and the menu goes',await until(()=>p.evaluate(()=>window.closed_===1).catch(()=>true))); }
await b.close(); tv.close(); fs.rmSync(T,{recursive:true,force:true}); done('LOADED');
