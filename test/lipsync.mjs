// Lip sync: the switch is LG's bypass turned round, and the delay is the one of the sound output in use: node test/lipsync.mjs   (needs playwright)
import {ok, browser, tv, load, done} from './setup.mjs';
const b=await browser(), LIP='Lip sync', DELAY='Sound delay', KEYS=['avSyncSpeaker','avSyncSpdif','avSyncWisa','avSyncBtSoundbar','avSyncBtSurround'];
const sound=async p=>{await p.evaluate(()=>Menu.close()); await p.waitForTimeout(300); await p.evaluate(()=>Menu.open('full')); await p.waitForTimeout(300); await p.locator('#rail .tab').nth(await p.evaluate(()=>PAGES.findIndex(x=>x.id==='sound'))).click(); await p.waitForTimeout(300)};
// start: changes the pretend TV before the menu asks it anything
const open=async(start,own={})=>{const p=await tv(b); await p.addInitScript(([f,own])=>{localStorage.quickMenu=JSON.stringify({language:'en',...own}); let D; Object.defineProperty(window,'DEMO',{configurable:true,get:()=>D,set:x=>{D=x;(0,eval)('('+f+')')(x.settings.sound)}})},[String(start),own]); await load(p,700); return p};
const row=(p,name,where='#full .view:not([hidden])')=>p.evaluate(([n,w])=>{const r=[...document.querySelectorAll(w+' .row')].find(e=>!e.hidden&&e.querySelector('.name').textContent===n); return r?{off:r.classList.contains('off'),both:r.classList.contains('both'),on:!!r.querySelector('.switch.on'),num:r.querySelector('.num')?.textContent,fill:Number(/scaleX\(([^)]+)/.exec(r.querySelector('.fill')?.style.transform)?.[1])}:null},[name,where]);
const tvs=(p,...k)=>p.evaluate(k=>k.map(x=>DEMO.settings.sound[x]?.v).join(),k), foc=p=>p.evaluate(()=>document.querySelector('.focus .name')?.textContent), K=async(p,k,ms=80)=>{await p.keyboard.press(k);await p.waitForTimeout(ms)};
const to=async(p,n)=>{for(let i=0;i<30&&await foc(p)!==n;i++)await K(p,'ArrowDown'); return await foc(p)===n};

// Each output has its own delay, and only that one changes
for(const [out,key] of [['tv_speaker','avSyncSpeaker'],['external_arc','avSyncSpdif'],['external_optical','avSyncSpdif'],['wow_cast','avSyncSpdif'],['wisa_speaker','avSyncWisa'],['bt_soundbar','avSyncBtSoundbar'],['tv_speaker_bluetooth','avSyncBtSurround'],['tv_speaker_external_arc','avSyncSpeaker'],['headphone','avSyncSpeaker']]){
  const p=await open(`s=>{s.soundOutput.v='${out}'; Object.assign(s.avSyncBtSoundbar,{r:[0,60],hidden:0}); ${JSON.stringify(KEYS)}.forEach((k,i)=>s[k].v=String(10+i))}`); await sound(p);
  const i=KEYS.indexOf(key), r=await row(p,DELAY); ok(out+': shows '+key,r&&!r.off&&r.num===String(10+i),r);
  await to(p,DELAY); await K(p,'ArrowRight',700); ok(out+': and changes only that one',await tvs(p,...KEYS)===KEYS.map((k,n)=>10+n+(n===i?1:0)).join(),await tvs(p,...KEYS)); await p.close();
}
// The switch: on means no bypass. Off greys out the delay
{ const p=await open(`s=>{s.avSync.v='off'}`); await sound(p); ok('no bypass: lip sync is on, whatever avSync says',(await row(p,LIP)).on&&!(await row(p,DELAY)).off);
  await to(p,LIP); await K(p,'Enter',700); ok('turned off: the bypass is on',await tvs(p,'avSyncBypassInput','avSync')==='on,off',await tvs(p,'avSyncBypassInput','avSync')); ok('the switch is off, the delay grey',!(await row(p,LIP)).on&&(await row(p,DELAY)).off);
  await K(p,'ArrowDown'); ok('the delay is passed over',await foc(p)!==DELAY,await foc(p)); await K(p,'ArrowUp'); await K(p,'Enter',700); ok('and on again',await tvs(p,'avSyncBypassInput','avSync')==='off,off'&&!(await row(p,DELAY)).off);
  // another output, chosen while the page is open. ARC goes from -100 to 60
  await p.evaluate(()=>{DEMO.settings.sound.soundOutput.v='external_arc';DEMO.settings.sound.avSyncSpdif.v='-100'}); await sound(p); let r=await row(p,DELAY); ok('below zero it is drawn from the middle, and stays in its track',r.both&&r.num==='-100'&&r.fill===-1,r);
  await p.evaluate(()=>{DEMO.settings.sound.soundOutput.v='tv_speaker'}); await sound(p); r=await row(p,DELAY); ok('and from the left again for the TV speakers',!r.both&&r.num==='0'&&r.fill===0,r); await p.close(); }
{ const p=await open(`s=>{s.avSyncBypassInput.v='on';s.avSyncBypassInput.off=1}`); await sound(p); ok('a bypass that does not apply greys out only itself',(await row(p,LIP)).off&&!(await row(p,DELAY)).off); await p.close(); }
{ const p=await open(`s=>{s.soundOutput.v='flex_connector'}`); await sound(p); ok('FlexConnect: both grey',(await row(p,LIP)).off&&(await row(p,DELAY)).off); await p.close(); }
{ const p=await open(`s=>{s.avSync.hidden=1}`); await sound(p); ok('hidden by the TV: neither is there',!await row(p,LIP)&&!await row(p,DELAY)); await p.close(); }
// A TV without the bypass and without the other delays: as it always was
{ const p=await open(`s=>{s.avSync.v='off';s.soundOutput.v='external_arc';['avSyncBypassInput','avSyncSpdif','avSyncWisa','avSyncBtSoundbar','avSyncBtSurround'].forEach(k=>delete s[k])}`); await sound(p); ok('older TV: its own switch, its only delay',!(await row(p,LIP)).on&&!(await row(p,DELAY)).off,[await row(p,LIP),await row(p,DELAY)]);
  await to(p,LIP); await K(p,'Enter',700); ok('older TV: the switch still changes avSync',await tvs(p,'avSync')==='on',await tvs(p,'avSync')); await to(p,DELAY); await K(p,'ArrowRight',700); ok('older TV: and the delay',await tvs(p,'avSyncSpeaker')==='1'); await p.close(); }
// Pinned in an earlier version, both are still in the quick menu, there at once at the next opening, and right
{ const p=await open(`s=>{s.soundOutput.v='external_arc';s.avSyncSpdif.v='-20'}`,{pins:['sound.avSync','sound.avSyncSpeaker']}), pinned=n=>row(p,n,'#main'), short=await p.evaluate(()=>[Labels.short('avSync'),Labels.short('avSyncSpeaker')]);
  let r=await pinned(short[1]); ok('pins of before are kept',!!await pinned(short[0])&&r?.num==='-20',r);
  await p.evaluate(()=>Menu.close()); await p.waitForTimeout(500); const kept=await p.evaluate(()=>{const m=JSON.parse(localStorage.quickMenuSeen||'{}');return Object.values(m.by||{}).map(x=>[x.vals.sound,Object.keys(x.desc.sound||{})])}); ok('remembered with the delay that is shown',kept.some(([v,d])=>v?.avSyncSpdif==='-20'&&v.soundOutput==='external_arc'&&d.includes('avSyncSpdif')&&!d.includes('avSyncWisa')),kept);
  await p.reload(); await p.waitForFunction(()=>document.body.classList.contains('open')); await p.waitForTimeout(700); r=await pinned(short[1]); ok('and after a restart of the page',r?.num==='-20',r); await p.close(); }
await b.close(); done('LIPSYNC');
