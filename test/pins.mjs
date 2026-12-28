// Holding OK pins a setting to the quick menu, and holding it again removes it, from either place.
import {ok, browser, tv, load, done} from './setup.mjs';
const b=await browser();
const p=await tv(b); await load(p,400);
const K=async(k,ms=70)=>{await p.keyboard.press(k);await p.waitForTimeout(ms)}, H=async()=>{await p.keyboard.down('Enter');for(let i=0;i<8;i++){await p.waitForTimeout(90);await p.keyboard.down('Enter')}await p.keyboard.up('Enter');await p.waitForTimeout(100)};
const foc=()=>p.evaluate(()=>{const f=document.querySelector('.focus');return f.classList.contains('gear')?'gear':f.classList.contains('tab')?'tab':(f.querySelector('.name')||f).textContent}), pins=()=>p.evaluate(()=>(JSON.parse(localStorage.quickMenu||'{}').pins||[]).join()), quick=()=>p.evaluate(()=>[...document.querySelectorAll('#main .row .name')].map(e=>e.textContent).join()), hint=()=>p.evaluate(()=>document.querySelector('#help .hold').textContent), val=k=>p.evaluate(k=>DEMO.settings.picture[k].v,k);
const to=async n=>{for(let i=0;i<20&&await foc()!==n;i++)await K('ArrowDown');return await foc()===n}, full=async()=>{await to('gear');await K('Enter',250);if(await foc()==='tab')await K('ArrowRight')}, leave=async()=>{for(let i=0;i<4&&await p.evaluate(()=>!document.querySelector('#full').classList.contains('away'));i++)await K('Escape',150)};
await full(); const c=await val('contrast'),s=await val('sharpness');
for(const n of ['Contrast','Sharpness','Color depth']){ok('reach '+n,await to(n),await foc());await H()} ok('three added',(await pins()).split(',').length===3,await pins()); ok('the hint says remove',/remove/.test(await hint()),await hint());
await H(); ok('removed in the full panel',!/color/.test(await pins()),await pins()); ok('the hint says add',/add/.test(await hint()),await hint());
await leave(); ok('both are in the quick menu',/Contrast,Sharpness/.test(await quick()),await quick());
ok('reach Contrast',await to('Contrast'),await foc()); await K('ArrowLeft',500); ok('it still adjusts',await val('contrast')!==c,await val('contrast')); await K('ArrowRight',500); ok('and back',await val('contrast')===c);
await H(); ok('removed in the quick menu',!/contrast/.test(await pins())&&!/Contrast/.test(await quick()),[await pins(),await quick()]); ok('the next one is selected',await foc()==='Sharpness',await foc());
const box=await p.evaluate(()=>{const r=document.querySelector('.focus').getBoundingClientRect();return [r.left+60,r.top+r.height/2]}); await p.mouse.move(...box); await p.mouse.down(); await p.waitForTimeout(750); await p.mouse.up(); await p.waitForTimeout(100);
ok('removed with the pointer',(await pins())===''&&!/Sharpness/.test(await quick()),[await pins(),await quick()]); ok('the row above is selected',await foc()==='Sleep timer',await foc()); ok('no value was changed',await val('contrast')===c&&await val('sharpness')===s);
await to('gear'); await K('Enter',250); ok('OK still works after a hold',await p.evaluate(()=>!document.querySelector('#full').classList.contains('away')));
// Turning the screen off: always in the quick menu, except while playing, unless it is added there
{ const shown=()=>p.evaluate(()=>[...document.querySelectorAll('#main .row:not([hidden]) .name')].filter(e=>e.textContent==='Screen off').length), play=on=>p.evaluate(async on=>{const m=on?'game':'expert1'; Menu.close(); await new Promise(r=>setTimeout(r,400)); DEMO.settings.picture.pictureMode.v=m; Menu.open(); await new Promise(r=>setTimeout(r,900))},on), off=()=>p.evaluate(()=>DEMO.calls.filter(x=>/turnOffScreen/.test(x[0])).length);
  if(!await p.evaluate(()=>Menu.isOpen()))await p.evaluate(()=>Menu.open()); await play(false); ok('Screen off is there',await shown()===1,await shown()); await play(true); ok('not while playing',await shown()===0,await shown());
  await to('gear'); await K('Enter',250); await p.locator('#rail .tab').nth(await p.evaluate(()=>PAGES.findIndex(x=>x.id==='tv'))).click(); await p.waitForTimeout(250); ok('it is on the TV page',await to('Screen off'),await foc()); await H(); ok('holding it adds it, and leaves the screen on',await pins()==='act.screenOff'&&await off()===0,[await pins(),await off()]);
  await play(true); ok('added: also while playing',await shown()===1,await shown()); await play(false); ok('and never twice',await shown()===1,await shown());
  await play(true); await to('Screen off'); await K('Enter',800); ok('and it turns the screen off',await off()===1,await off()); }
await b.close(); done('PINS');
