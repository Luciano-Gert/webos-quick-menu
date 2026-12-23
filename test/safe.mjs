// Opening the menu and visiting every row must never change a setting.
import {url, ok, browser, tv, done} from './setup.mjs';
const b=await browser();
const p=await tv(b); await p.goto(url); await p.waitForTimeout(400);
const press=k=>p.keyboard.press(k), foc=()=>p.evaluate(()=>document.querySelector('.focus').className), writes=()=>p.evaluate(()=>DEMO.calls.filter(x=>/^(set|reset|connect|disconnect|delete|launch|reboot|turnOff)/.test(x[0].split('/').pop())));
const before=await p.evaluate(()=>JSON.stringify(DEMO.settings));
for(let i=0;i<12&&!/gear/.test(await foc());i++)await press('ArrowDown'); await press('Enter'); await p.waitForTimeout(200); await press('Escape');
for(let t=0;t<10;t++){await press('ArrowRight');for(let i=0;i<16;i++)await press('ArrowDown');if(!/tab/.test(await foc()))await press('Escape');await press('ArrowDown');await p.waitForTimeout(280)}
await press('Escape');await press('Escape');await p.waitForTimeout(300);
ok('opening and visiting every row changes nothing',!(await writes()).length&&before===await p.evaluate(()=>JSON.stringify(DEMO.settings)),await writes());
await p.evaluate(()=>{DEMO.settings.picture.backlight.v=30;DEMO.fg='com.webos.app.hdmi2'});
await p.evaluate(()=>{Menu.open();const k=c=>document.dispatchEvent(Object.assign(new KeyboardEvent('keydown',{bubbles:true}),{}));}); await press('ArrowDown');await press('ArrowDown');await press('ArrowRight'); await p.waitForTimeout(500);
ok('a press right after opening starts from the real value',(await p.evaluate(()=>DEMO.settings.picture.backlight.v))===35,await p.evaluate(()=>[DEMO.settings.picture.backlight.v,document.querySelector('.focus').textContent]));
await p.evaluate(()=>{Menu.close()});await p.waitForTimeout(250);await p.evaluate(()=>{DEMO.settings.picture.backlight.v=60;const o=window.demoCall;window.demoCall=(u,q)=>/getSystemSettings/.test(u)?Promise.reject(new Error('x')):o(u,q);Menu.open()});await p.waitForTimeout(200);for(let i=0;i<6&&!/big/.test(await foc());i++)await press('ArrowDown');await press('ArrowRight');await p.waitForTimeout(300);
ok('if the TV does not answer, nothing is changed',(await p.evaluate(()=>DEMO.settings.picture.backlight.v))===60);
await b.close(); done('SAFE');
