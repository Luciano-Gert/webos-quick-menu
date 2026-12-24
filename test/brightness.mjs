// The brightness that is shown the moment the menu opens: node test/brightness.mjs   (needs playwright)
import {ok, browser, tv, load, done} from './setup.mjs';
const b=await browser(), p=await tv(b); await p.addInitScript(()=>{if(!localStorage.quickMenu)localStorage.quickMenu='{"language":"en"}'}); await load(p,1200);
const set=(mode,range,v)=>p.evaluate(([m,r,v])=>{DEMO.settings.picture.pictureMode.v=m;DEMO.settings.picture.backlight.v=v;DEMO.range=r;DEMO.told.forEach(f=>f())},[mode,range,v]);
const close=async()=>{await p.evaluate(()=>Menu.close()); await p.waitForTimeout(400)};
// Every value on the screen from the opening on
const shown=async()=>{await p.evaluate(()=>{window.T=[];(function f(){const v=document.querySelector('#quick .row.big .num').textContent;if(v!==T[T.length-1])T.push(v);window.R=requestAnimationFrame(f)})();Menu.open()}); await p.waitForTimeout(3200); return p.evaluate(()=>{cancelAnimationFrame(R);return T.join()})};
const writes=()=>p.evaluate(()=>DEMO.calls.filter(c=>/setSystemSettings/.test(c[0])).map(c=>c[1].settings));
await close(); let t;
await set('dolbyHdrCinema','dolbyHdr',100); await p.waitForTimeout(100); await shown(); await close();                 // a film, for the first time
await set('expert1','sdr',55); await p.waitForTimeout(100); await shown(); await close();
await set('dolbyHdrCinema','dolbyHdr',100); await p.waitForTimeout(100); t=await shown(); ok('a film: its brightness at once',t==='100',t); await close();
await set('expert1','sdr',55); await p.waitForTimeout(100); t=await shown(); ok('and after it the other one',t==='55',t); await close();
await set('dolbyHdrCinema','dolbyHdr',70); await p.waitForTimeout(100); t=await shown(); ok('changed elsewhere: corrected by what the TV says',t==='100,70',t); await close();
ok('nothing is written to the TV by looking',!(await writes()).length,await writes());
await set('expert1','sdr',55); await p.waitForTimeout(100); await p.evaluate(()=>Menu.open()); await p.waitForTimeout(200); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(100); for(let i=0;i<6&&!(await p.evaluate(()=>document.querySelector('.focus').classList.contains('big')));i++){await p.keyboard.press('ArrowDown');await p.waitForTimeout(60)}
await p.keyboard.press('ArrowRight'); await p.waitForTimeout(2600); ok('a change goes out from the true value',(await writes()).pop()?.backlight===60,await writes());
// Only the range changes, not the name of the mode, and the menu is closed before the TV was asked
await close(); for(let i=0;i<2;i++){ for(const [r,v] of [['hdr10',100],['sdr',55]]){ await set('expert1',r,v); await p.evaluate(()=>Menu.open()); await p.waitForTimeout(i?60:2600); t=await p.evaluate(()=>document.querySelector('#quick .row.big .num').textContent); await close(); if(i)ok('the right one for '+r,t===String(v),t); } }
await b.close(); done('BRIGHTNESS');
