// "Pointer in this menu" turned off: out of sight, points at nothing, and a click is OK: node test/pointer.mjs   (needs playwright)
import {ok, browser, tv, load, done} from './setup.mjs';
const K=async(p,...k)=>{for(const x of k){await p.keyboard.press(x);await p.waitForTimeout(60)}}, F=p=>p.evaluate(()=>document.querySelector('.focus .name')?.textContent), to=async(p,n)=>{for(let i=0;i<30&&(await F(p))!==n;i++)await K(p,'ArrowDown'); return (await F(p))===n};
const b=await browser(), p=await tv(b); await p.addInitScript(()=>{localStorage.quickMenu='{"language":"en"}';window.cursors=[];window.webOSSystem={setCursor:c=>cursors.push(c)}}); await load(p,900);
ok('normally the pointer is left alone',!(await p.evaluate(()=>cursors.length)));
await p.evaluate(()=>{Menu.close()}); await p.waitForTimeout(250); await p.evaluate(()=>Menu.open('full')); await p.waitForTimeout(300); await p.locator('#rail .tab').nth(await p.evaluate(()=>PAGES.findIndex(x=>x.id==='menu'))).click(); await p.waitForTimeout(400);
const cursor=()=>p.evaluate(()=>getComputedStyle(document.body).cursor+' '+cursors.join()); ok('its switch is in This menu',await to(p,'Pointer in this menu')); await K(p,'Enter'); await p.waitForTimeout(100); ok('off: out of sight',(await cursor())==='none blank',await cursor());
const box=await p.locator('#full .view:not([hidden]) .row:not([hidden])').first().boundingBox(), f=await F(p); await p.mouse.move(box.x+30,box.y+20); await p.waitForTimeout(100); ok('it selects nothing',(await F(p))===f,await F(p));
await K(p,'ArrowUp'); const g=await F(p); await p.mouse.click(5,5); await p.waitForTimeout(150); ok('a click beside the menu does not close it',await p.evaluate(()=>Menu.isOpen())&&(await F(p))===g); await K(p,'ArrowDown');
await p.mouse.down(); await p.waitForTimeout(80); await p.mouse.up(); await p.waitForTimeout(150); ok('a click is OK for what is selected: the pointer is back',(await cursor())==='default blank,default',await cursor()); await p.mouse.move(box.x+34,box.y+22); await p.waitForTimeout(100); ok('and points again',(await F(p))==='Menu brightness',await F(p));
await b.close(); done('POINTER');
