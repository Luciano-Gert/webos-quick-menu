// A TV that takes its time: what is on the screen in the end is what the TV has: node test/slow.mjs   (needs playwright)
import {ok, browser, tv, load, done} from './setup.mjs';
const b=await browser();
// set: how long a change takes. get: how long an answer takes, which tells what was true half way
await Promise.all([[600,400],[450,250],[900,200],[15,15]].flatMap(t=>[[...t,false],[...t,true]]).map(async([set,get,refuse])=>{
  const p=await tv(b); await load(p,900);
  await p.evaluate(([set,get,refuse])=>{ const real=window.demoCall, after=(ms,f)=>new Promise((ok,no)=>setTimeout(()=>f().then(ok,no),ms)); DEMO.refuse=refuse;
    window.demoCall=(u,q)=>/setSystemSettings/.test(u)?after(set,()=>real(u,q)):/getSystemSettings$/.test(u)?after(get/2,()=>real(u,q).then(r=>after(get/2,()=>Promise.resolve(r)))):real(u,q);
    window.row=[...document.querySelectorAll('#main .row')].find(e=>!e.hidden&&e.row.spec.k==='backlight'); row.dispatchEvent(new MouseEvent('mousemove',{bubbles:true})); },[set,get,refuse]);
  const num=()=>p.evaluate(()=>row.querySelector('.num').textContent), was=await num(); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(60); const now=await num(), seen=[now];
  for(let i=0;i<30;i++){await p.waitForTimeout(100);seen.push(await num())}
  const has=await p.evaluate(()=>String(DEMO.settings.picture.backlight.v)), name=`a change takes ${set} ms, an answer ${get}${refuse?', refused':''}: `;
  ok(name+'shown at once',now!==was,[was,now]); ok(name+'then what the TV has',seen.at(-1)===has&&(has===was)===refuse,{seen:seen.join(' '),has}); if(!refuse)ok(name+'and nothing else in between',new Set(seen).size===1,seen.join(' '));
  await p.close(); }));
// An answer that leaves inputs out, or all of them: they stay in the menu, and so does the selection
await Promise.all([['one input is missing',"r.devices=r.devices.filter(d=>d.id!=='HDMI_1')"],['no input at all','delete r.devices'],['only the names are new',"r.devices.forEach(d=>{d.label='New '+d.id})"]].map(async([name,change])=>{ const p=await tv(b); await load(p,900);
  const see=()=>p.evaluate(()=>[[...document.querySelectorAll('#inputs .input')].filter(e=>e.offsetHeight).map(e=>e.ref).join(),document.querySelectorAll('.focus').length,(document.querySelector('.focus')||{}).ref].join('|')), was=await see();
  await p.evaluate(change=>{const real=window.demoCall,f=new Function('r',change);window.asked=0;window.demoCall=(u,q)=>Promise.resolve(real(u,q)).then(r=>{if(/getAllInputStatus/.test(u)){asked++;f(r)}return r})},change);
  for(let i=0;i<2;i++){ await p.evaluate(()=>Menu.close()); await p.waitForTimeout(400); await p.evaluate(()=>Menu.open()); await p.waitForTimeout(700); }
  const n=await p.evaluate(()=>asked), now=await see(); ok(name+': the inputs and the selection stay',n>1&&now===was&&/HDMI_1,HDMI_2,HDMI_3,HDMI_4\|1\|HDMI_/.test(now),[n,was,now]); await p.close(); }));
await b.close(); done('SLOW');
