// The Wi-Fi switch shows what the TV is, also when the TV only says "disconnected" after switching it off.
import {url, ok, browser, tv, done} from './setup.mjs';
const b=await browser();
const p=await tv(b); await p.goto(url); await p.waitForTimeout(350);
const K=async(k,ms=80)=>{await p.keyboard.press(k);await p.waitForTimeout(ms)}, is=q=>p.evaluate(q=>!!document.querySelector('.focus').matches(q),q), title=()=>p.evaluate(()=>document.querySelector('#full .view:not([hidden]) .head span').textContent), val=()=>p.evaluate(()=>document.querySelector('.focus').textContent), sets=()=>p.evaluate(()=>DEMO.calls.filter(c=>/setstate/.test(c[0])).map(c=>c[1].state).join());
const openNet=async()=>{for(let i=0;i<12&&!await is('.gear');i++)await K('ArrowDown');await K('Enter',250);for(let i=0;i<4&&!await is('.tab');i++)await K('Escape');for(let i=0;i<12&&await title()!=='Network';i++)await K('ArrowDown');await p.waitForTimeout(400);await K('ArrowRight')};
await openNet(); ok('starts on',/On/.test(await val()),await val()); await K('Enter'); for(const ms of [100,1600,2500]){await p.waitForTimeout(ms);ok('stays off',/Off/.test(await val()),await val())}
await p.evaluate(()=>Menu.close()); await p.waitForTimeout(300); await p.evaluate(()=>Menu.open()); await p.waitForTimeout(400); await openNet(); ok('still off after reopening',/Off/.test(await val()),await val());
await K('Enter'); ok('one press switches it on',await sets()==='disabled,enabled',await sets()); for(const ms of [100,1600,4000]){await p.waitForTimeout(ms);ok('stays on',/On/.test(await val()),await val())}
ok('networks are back',await p.evaluate(()=>/Living room/.test(document.querySelector('#full .view:not([hidden])').innerText)&&/Online/.test(document.querySelector('#full .view:not([hidden]) .head').textContent)));
await b.close(); done('WIFI');
