// node test/browser.mjs en it …   (all languages without one; needs playwright; SHOTS=folder saves pictures)
import {NAMES, LANGUAGES, words, asked, ok, fail, watch, browser, load, done} from './setup.mjs';
const b=await browser();
for(const lang of asked){
 const c=await b.newContext({viewport:{width:1920,height:1080}}), p=watch(await c.newPage());
 await p.addInitScript(l=>{ if(!localStorage.quickMenu) localStorage.quickMenu=JSON.stringify({language:l,ambient:'on',ambientHost:'192.168.50.20'}) },lang);
 await p.route('http://192.168.50.20/**',r=>r.fulfill({headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:JSON.stringify(/presets/.test(r.request().url())?{1:{n:'Cinema'}}:{state:{on:true,bri:128,lor:0,ps:1,mainseg:0,seg:[]},info:{}})}));
 await load(p,0); await p.addStyleTag({content:'html{background:linear-gradient(120deg,#e8b070,#7a4a68 45%,#23405e)!important}'}); await p.waitForTimeout(450);
 const K=async(...k)=>{for(const x of k)await p.keyboard.press(x);await p.waitForTimeout(170)}, shot=n=>process.env.SHOTS&&p.screenshot({path:`${process.env.SHOTS}/${lang}-${n}.png`,clip:{x:0,y:0,width:752,height:1080}});
 const F=()=>p.evaluate(()=>(document.querySelector('.focus .name')||document.querySelector('.focus input')||document.querySelector('.focus'))?.textContent.trim()), V=()=>p.evaluate(()=>document.querySelector('.focus .ctl')?.textContent.trim());
 const C=m=>p.evaluate(m=>DEMO.calls.filter(x=>x[0].includes(m)).map(x=>x[1]).slice(-1)[0],m);
 const over=()=>p.evaluate(()=>[...document.querySelectorAll('.row:not([hidden]) .name,.row:not([hidden]) .value,#help p,.option .name,.head span')].filter(e=>e.offsetParent&&isCut(e,e.matches('.row:not(.act-net) .name')?2:0)&&getComputedStyle(e).overflow==='hidden').map(e=>e.textContent));
 await shot('quick');
 await K('ArrowUp','ArrowUp'); for(let i=0;i<12&&!(await p.evaluate(()=>document.querySelector('.focus').classList.contains('gear')));i++)await K('ArrowDown');
 await K('Enter');
 const ids=await p.evaluate(()=>PAGES.map(x=>x.id));
 for(const id of ids){ await p.waitForTimeout(120); await K('ArrowRight'); await shot(id); const o=await over(); ok(lang+' '+id+' fits',!o.length,o);
   { const dot=await p.evaluate(()=>[...document.querySelectorAll('.view:not([hidden]) .row:not([hidden])')].filter(e=>{const s=e.row.spec;if(!s.k||s.map||/^(menu|net)$/.test(s.c)||/^(pictureMode|backlight|soundMode|sleepTimer)$/.test(s.k))return false;const n=e.querySelector('.name'),was=e.className;e.classList.add('pinned');const bad=isCut(n);e.className=was;return bad}).map(e=>e.querySelector('.name').textContent)); ok(lang+' '+id+' fits with the dot of a pinned setting',!dot.length,dot); }
   if(id==='menu'){ // another language, not loaded yet, and back
     const other=LANGUAGES[(LANGUAGES.indexOf(lang)+1)%LANGUAGES.length], row=l=>words(l,'names').language, choose=async l=>{await K('Enter'); for(let i=0;i<=LANGUAGES.length&&await F()!==NAMES[l];i++)await K('ArrowDown'); const o=await over(); await K('Enter'); await p.waitForTimeout(150); await K('Escape'); return o};
     for(let i=0;i<20&&await F()!==row(lang);i++)await K('ArrowDown');
     await K('Enter'); const list=await p.locator('.option:visible .name').allTextContents(); await shot('languages'); ok(lang+' all languages to choose from',LANGUAGES.every(l=>list.includes(NAMES[l])),list); await K('Escape');
     let o=await choose(other); ok(`${lang} to ${other}`,!o.length&&await F()===row(other)&&await V()===NAMES[other]&&await p.evaluate(()=>document.documentElement.lang)===other,[o,await F(),await V()]);
     o=await choose(lang); ok('and back to '+lang,!o.length&&await F()===row(lang)&&await V()===NAMES[lang],[o,await F(),await V()]);
   }
   // every row: overflow of help text too
   const n=await p.evaluate(()=>document.querySelectorAll('.view:not([hidden]) .row:not([hidden])').length); for(let i=0;i<n;i++){await p.keyboard.press('ArrowDown');const h=await over();if(h.length){fail('FAIL help',lang,id,h);}}
   const inRail=await p.evaluate(()=>document.querySelector('.focus').classList.contains('tab')); if(!inRail)await K('Escape'); await K('ArrowDown'); }
 // every text of the line at the bottom, also of rows that are not there now (HDR, an update); three are notes of several lines, and {n} in two is the name of an input
 { const long=await p.evaluate(all=>{const e=document.querySelector('#help p'),was=e.textContent,out=[];for(const k in all){if(/^(oldHome|newNote|startNote|lookOwn|lookNone)$/.test(k))continue;e.textContent=all[k].replace('{n}','10.10.10');if(isCut(e))out.push(all[k])}e.textContent=was;return e.offsetParent?out:['the line is not on the screen']},words(lang,'help')); ok(lang+' every help text fits',!long.length,long); }
 const heads=await p.evaluate(()=>{const out=[];document.querySelectorAll('#full .view').forEach(v=>{const was=v.hidden;v.hidden=false;const h=v.querySelector('.head'),t=h.lastChild.textContent;h.lastChild.textContent='PlayStation 5 · Dolby Vision';if(h.firstChild.offsetHeight>50||h.firstChild.scrollWidth>h.firstChild.clientWidth||h.lastChild.offsetHeight>35)out.push(h.firstChild.textContent);h.lastChild.textContent=t;v.hidden=was});return out}); ok(lang+' titles on one line',!heads.length,heads);
 { const auto=watch(await b.newPage({locale:'xx',viewport:{width:1920,height:1080}})); await auto.addInitScript(l=>{window.webOSSystem={locale:l+'-XX'}},lang); await load(auto,400);
  ok(lang+' when the TV is set to it',await auto.evaluate(()=>document.documentElement.lang)===lang&&(await auto.innerText('#main')).includes(words(lang,'names').sleepTimer),await auto.innerText('#main')); await auto.close(); }
 if(lang==='en'){
  const go=async(id,row)=>{ for(let i=0;i<4&&!(await p.evaluate(()=>document.querySelector('.focus').classList.contains('tab')));i++)await K('Escape'); for(let i=0;i<12&&(await p.evaluate(()=>PAGES[document.querySelector('.focus').index].id))!==id;i++)await K('ArrowDown'); await K('ArrowRight'); for(let i=0;i<20&&row&&(await F())!==row;i++)await K('ArrowDown'); };
  await go('calibration','Red'); await K('ArrowRight','ArrowRight'); ok('2 point gain',(await C('setSystemSettings')).settings.whiteBalanceRedGain==='2',await C('setSystemSettings'));
  await go('calibration','White balance'); await K('ArrowRight','ArrowRight'); await K('ArrowDown'); ok('22 levels',(await V())==='100%',await V()); await K('ArrowLeft'); await K('ArrowDown'); await K('ArrowLeft'); await p.waitForTimeout(200);
  let w=(await C('setSystemSettings')).settings.whiteBalanceRed; ok('22 point writes one place',w&&w.length===22&&w[20]===-1&&w.filter(Boolean).length===1,w); await shot('cal22');
  await go('calibration','Color'); await K('ArrowRight'); await K('ArrowDown'); await K('ArrowRight'); await p.waitForTimeout(100); ok('green saturation',(await C('setSystemSettings')).settings.colorManagementSaturationGreen==='1',await C('setSystemSettings'));
  await go('calibration','Copy to all inputs'); await K('Enter'); ok('asks, Cancel first',(await F())==='Cancel',await F()); await shot('ask'); await K('Enter'); ok('cancel copies nothing',!(await p.evaluate(()=>DEMO.calls.some(x=>x[1]&&x[1].settings&&'applyToAllInput' in x[1].settings))));
  await K('Enter','ArrowDown','Enter'); ok('copy',(await C('setSystemSettings')).settings.applyToAllInput==='picture');
  await go('calibration','Reset this mode'); await K('Enter','ArrowDown','Enter'); await p.waitForTimeout(200); ok('reset only this mode',JSON.stringify((await C('resetSystemSettings'))?.dimension)==='{"input":"hdmi1","pictureMode":"expert1"}',await C('resetSystemSettings'));
  await go('network','Wi-Fi'); await K('ArrowRight'); await K('ArrowLeft'); ok('left on Wi-Fi goes to the icons',await p.evaluate(()=>document.querySelector('.focus').classList.contains('tab'))); ok('Wi-Fi untouched',!(await C('setstate')));
  ok('each network once',(await p.evaluate(()=>[...document.querySelectorAll('.view:not([hidden]) .row:not([hidden]) .name')].filter(e=>e.textContent==='Living room').length))===1);
  await go('network','Search for networks'); await K('Enter'); await p.waitForTimeout(400); await go('network','Neighbour'); await K('Enter'); ok('password field focused',await p.evaluate(()=>document.activeElement.tagName==='INPUT')); await p.keyboard.type('longpassword'); await shot('password'); await K('Enter'); await shot('joining');
  ok('join call',(await C('wifi/connect')).security.simpleSecurity.passKey==='longpassword',await C('wifi/connect')); await p.waitForTimeout(1500); ok('connected',(await p.evaluate(()=>[...document.querySelectorAll('.row')].find(r=>/Neighbour/.test(r.textContent)).textContent)).includes('Connected'));
  await go('network','Cafe guest'); await K('Enter'); ok('open network joins at once',(await C('wifi/connect')).ssid==='Cafe guest'&&!(await C('wifi/connect')).security); await p.waitForTimeout(1300);
  await go('network','Keep the same address'); await K('Enter'); let ip=await C('setipv4'); await p.waitForTimeout(200); ok('address keeps DNS',!!(await C('setdns')),0); ok('keep address',ip.method==='manual'&&ip.address==='192.168.0.20',ip); await p.waitForTimeout(1700);
  await go('network','DNS'); await K('Enter','ArrowDown','ArrowDown','ArrowDown','Enter'); ok('dns',(await C('setdns')).dns[0]==='94.140.14.14',await C('setdns'));
  await go('sound','Bluetooth'); await K('Enter'); await p.waitForTimeout(400); await shot('bluetooth'); ok('car hidden',!(await p.evaluate(()=>document.body.innerText.includes('Car')))); await K('Enter'); await p.waitForTimeout(300); ok('bt connected',(await V())==='Bookshelf speakers',await V()); ok('search stopped',await p.evaluate(()=>DEMO.calls.some(x=>/#stop/.test(x[0]))));
  await go('picture','Picture mode'); await K('Enter'); await shot('modes'); await K('Escape');
  await p.evaluate(()=>{DEMO.settings.picture.pictureSettingModified.v={expert1:false,cinema:false}}); await K('Escape','Escape'); await p.waitForTimeout(150); await K('ArrowUp','ArrowDown'); await p.waitForTimeout(200); await K('Enter'); await go('picture','Contrast'); await K('ArrowLeft'); await p.waitForTimeout(150);
  ok('mode marked as adjusted',await p.evaluate(()=>{const v=DEMO.settings.picture.pictureSettingModified.v;return v.expert1===true&&v.cinema===false}));
  await p.evaluate(()=>{DEMO.refuse=true}); const was=await V(); await K('ArrowLeft'); await p.waitForTimeout(600); ok('a refused value goes back',(await V())===was,[was,await V()]); await p.evaluate(()=>{DEMO.refuse=false});
  await p.evaluate(()=>{DEMO.calls.length=0}); await K('Escape'); for(let i=0;i<20;i++)await p.keyboard.press('ArrowDown'); await p.waitForTimeout(400); ok('no scans while passing pages',await p.evaluate(()=>DEMO.calls.filter(x=>/findnetworks/.test(x[0])).length)<=1);
  for(let i=0;i<30;i++)await p.keyboard.press(['ArrowDown','ArrowRight','Enter','ArrowLeft','Escape','ArrowUp'][(i*7)%6]); await p.waitForTimeout(700);
  for(let i=0;i<6&&!(await p.evaluate(()=>!document.querySelector('#quick').classList.contains('away')));i++)await K('Escape'); await p.evaluate(()=>{Menu.isOpen()||Menu.open()}); await p.waitForTimeout(400); for(let i=0;i<12&&!(await p.evaluate(()=>document.querySelector('.focus').classList.contains('gear')));i++)await K('ArrowDown'); await K('Enter');
  await go('menu','Shrink while adjusting'); await K('Enter'); await go('picture','Contrast'); await K('ArrowLeft'); ok('shrinks',await p.evaluate(()=>document.querySelector('#full').classList.contains('solo'))); await shot('solo'); await p.waitForTimeout(1600); await K('ArrowRight');await p.waitForTimeout(1700);ok('grows back',!(await p.evaluate(()=>document.querySelector('#full').classList.contains('solo'))));
  await go('info','Pixel cleaning'); await K('Enter'); await shot('clean'); await K('Escape');
  await go('network','Living room'); await go('network','IP address'); await shot('fixed');
  await go('info','Restart the TV'); await K('Enter'); ok('restart asks',(await F())==='Cancel'); await K('Enter');
 }
 await c.close(); }
await b.close(); done('ALL');
