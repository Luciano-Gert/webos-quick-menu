// Opening the menu and visiting every row must never change a setting.
import {ok, browser, tv, load, done} from './setup.mjs';
const b=await browser();
const p=await tv(b); await p.addInitScript(()=>{localStorage.quickMenu='{"ambient":"on"}'}); await load(p,400);   // with the pages that are off by default
const press=k=>p.keyboard.press(k), foc=()=>p.evaluate(()=>document.querySelector('.focus').className), writes=()=>p.evaluate(()=>DEMO.calls.filter(x=>/^(set|reset|connect|disconnect|delete|launch|reboot|turnOff)/.test(x[0].split('/').pop())));
const before=await p.evaluate(()=>JSON.stringify(DEMO.settings));
for(let i=0;i<12&&!/gear/.test(await foc());i++)await press('ArrowDown'); await press('Enter'); await p.waitForTimeout(200);
const pages=await p.evaluate(()=>PAGES.length), been=new Set();
for(let t=0;t<pages;t++){await press('ArrowRight');been.add(await p.evaluate(()=>document.querySelector('.focus').row&&document.querySelector('.tab.current').index));for(let i=0;i<16;i++)await press('ArrowDown');if(!/tab/.test(await foc()))await press('Escape');await press('ArrowDown');await p.waitForTimeout(280)}
await press('Escape');await press('Escape');await p.waitForTimeout(300);
ok('every page was visited',been.size===pages&&!been.has(undefined),[...been]); ok('opening and visiting every row changes nothing',!(await writes()).length&&before===await p.evaluate(()=>JSON.stringify(DEMO.settings)),await writes());
await p.evaluate(()=>{DEMO.settings.picture.backlight.v=30;DEMO.fg='com.webos.app.hdmi2'});
await p.evaluate(()=>{Menu.open();const k=c=>document.dispatchEvent(Object.assign(new KeyboardEvent('keydown',{bubbles:true}),{}));}); await press('ArrowDown');await press('ArrowDown');await press('ArrowRight'); await p.waitForTimeout(500);
ok('a press right after opening starts from the real value',(await p.evaluate(()=>DEMO.settings.picture.backlight.v))===35,await p.evaluate(()=>[DEMO.settings.picture.backlight.v,document.querySelector('.focus').textContent]));
await p.evaluate(()=>{Menu.close()});await p.waitForTimeout(250);await p.evaluate(()=>{DEMO.settings.picture.backlight.v=60;const o=window.demoCall;window.demoCall=(u,q)=>/getSystemSettings/.test(u)?Promise.reject(new Error('x')):o(u,q);Menu.open()});await p.waitForTimeout(200);for(let i=0;i<6&&!/big/.test(await foc());i++)await press('ArrowDown');await press('ArrowRight');await p.waitForTimeout(300);
ok('if the TV does not answer, nothing is changed',(await p.evaluate(()=>DEMO.settings.picture.backlight.v))===60);
{ // pressed, closed and opened again while the TV is slow to answer: that press belongs to the opening it was made in
  const p=await tv(b); await load(p,700); const at=()=>p.evaluate(()=>DEMO.settings.picture.backlight.v); await p.evaluate(()=>Menu.close()); await p.waitForTimeout(300); const was=await at();
  await p.evaluate(()=>{const o=window.demoCall;window.late=[];window.demoCall=(u,q)=>window.slow&&/getSystemSettings$/.test(u)?new Promise(r=>late.push(r)).then(()=>o(u,q)):o(u,q);window.slow=true;Menu.open()}); await p.waitForTimeout(150);
  for(let i=0;i<6&&!await p.evaluate(()=>/big/.test(document.querySelector('.focus').className));i++)await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowRight'); const n=await p.evaluate(()=>late.length); ok('the press waits for the TV',n>0&&await at()===was,[n,await at()]);
  await p.evaluate(()=>{window.slow=false;Menu.close()}); await p.waitForTimeout(300); await p.evaluate(()=>Menu.open()); await p.waitForTimeout(700); await p.evaluate(()=>late.forEach(f=>f())); await p.waitForTimeout(300); ok('and is forgotten in the next opening',await at()===was,[was,await at()]);
  await p.close(); }
{ // levels of white: percent, or the number of a step
  const p=await tv(b); await p.addInitScript(()=>{localStorage.quickMenu=JSON.stringify({language:'en'})}); await load(p,300); const level=async m=>{ await p.evaluate(m=>{const s=DEMO.settings.picture;s.whiteBalanceMethod.v=m;s.whiteBalanceMethod.a=['2','10','22','22code'];s.whiteBalanceCodeValue={v:'21',a:[]};Menu.close()},m); await p.waitForTimeout(300); await p.evaluate(()=>Menu.open('full')); await p.waitForTimeout(400); await p.evaluate(()=>[...document.querySelectorAll('.tab')].find(t=>PAGES[t.index].id==='calibration').press()); await p.waitForTimeout(700);
    return p.evaluate(()=>[...document.querySelectorAll('#full .row')].filter(e=>e.row.spec.k==='wbPoint').map(e=>e.hidden?'hidden':e.querySelector('.value').textContent).join()) };
  const a=await level('22'), c=await level('22code'), d=await level('2'); ok('white balance: percent only where it is one',a==='100%'&&c==='21'&&d==='Bright tones',[a,c,d]); await p.close(); }
{ // Video range: one value, or one for each color system, which all go back
  const p=await tv(b); await load(p,300); const go=v=>p.evaluate(async v=>{DEMO.settings.picture.blackLevel.v=v; const r=await TV.get('picture',['blackLevel']); await TV.set('picture','blackLevel','high'); return [r.values.blackLevel,DEMO.settings.picture.blackLevel.v]},v);
  let r=await go('auto'); ok('video range',r[0]==='auto'&&r[1]==='high',r); r=await go({bt709:'low',bt2020:'auto'}); ok('video range by color system: only the one on screen changes',r[0]==='low'&&JSON.stringify(r[1])==='{"bt709":"high","bt2020":"auto"}',r);
  r=await p.evaluate(async()=>{DEMO.settings.dimensionInfo.colorSystem.v='';DEMO.settings.picture.blackLevel.v={bt709:'low'};const g=await TV.get('picture',['blackLevel']);const w=await TV.set('picture','blackLevel','high').then(()=>'written',()=>'left alone');return [g.values.blackLevel,w,DEMO.settings.picture.blackLevel.v]}); ok('and nothing is written if that is not known',r[0]==null&&r[1]==='left alone'&&r[2].bt709==='low',r); await p.close(); }
await b.close(); done('SAFE');
