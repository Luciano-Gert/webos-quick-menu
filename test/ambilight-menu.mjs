import {ok,browser,tv,load,done,LANGUAGES} from './setup.mjs';
const b=await browser(), p=await tv(b);
const calls=[];
let state={on:true,bri:128,lor:0,ps:-1,mainseg:0,seg:[{id:0,fx:0,col:[[255,255,255]]}]} , offline=false;
await p.route(/http:\/\/(?:192\.168\.50\.20|127\.0\.0\.1:8090)\//,async route=>{
 const req=route.request(),url=new URL(req.url()),method=req.method(), headers={'access-control-allow-origin':'*','access-control-allow-methods':'GET, POST, OPTIONS','access-control-allow-headers':'content-type','access-control-allow-private-network':'true'};
 if(method==='OPTIONS')return route.fulfill({status:204,headers});
 calls.push({method,path:url.pathname,data:req.postDataJSON?.()});
 if(offline) return route.fulfill({status:503,headers,body:'offline'});
 let value;
 if(url.pathname==='/json')value={state,info:{live:state.lor===0}};
 else if(url.pathname==='/presets.json')value={'1':{n:'Cinema'},'4':{n:'Evening'}};
 else if(url.pathname==='/json-rpc') { calls[calls.length-1].data=JSON.parse(url.searchParams.get('request')); value={success:true}; }
 else { const data=req.postDataJSON();Object.assign(state,data);if(data.seg)state.seg=[Object.assign({id:0},data.seg)];value={success:true}; }
 await route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify(value)});
});
await p.addInitScript(()=>{if(!localStorage.quickMenu)localStorage.quickMenu='{"ambient":"on","language":"en"}'}); await load(p,900);
const wait=ms=>p.waitForTimeout(ms), row=key=>p.locator('#full .row:visible').filter({has:p.locator('.name', {hasText:new RegExp('^'+key+'$')})});
async function openLighting() {
 await p.locator('.gear').click();await wait(200);
 const i=await p.evaluate(()=>PAGES.findIndex(x=>x.id==='ambient'));
 await p.locator('#rail .tab').nth(i).click();await wait(350);
}
ok('no controller contacted until configured',calls.length===0);
await openLighting();
ok('nothing to set before there is an address',await row('Manage HyperHDR').count()===0&&await row('Controller status').count()===0);
ok('lighting page and address visible',await row('WLED address').count()===1);
await row('WLED address').click();
await p.locator('.field:visible input').fill('192.168.50.20');
await p.locator('.option:visible').filter({hasText:'Save'}).click();await wait(650);
ok('configured address reads WLED and presets',calls.some(x=>x.path==='/json')&&calls.some(x=>x.path==='/presets.json'),calls);
ok('lighting rows visible when connected',await row('LED strip').count()===1&&await row('LED brightness').count()===1);
ok('lighting page and rail fit the existing 1920x1080 panel',await p.evaluate(()=>{
 const rail=document.querySelector('#rail'),tabs=[...rail.querySelectorAll('.tab')],box=rail.getBoundingClientRect();
 return tabs.every(e=>e.getBoundingClientRect().bottom<=box.bottom)&&[...document.querySelectorAll('#full .view:not([hidden]) .row:not([hidden]) .name')].every(e=>e.scrollWidth<=e.clientWidth+1);
}));

await row('Manage HyperHDR').click();await wait(100);
await row('LED strip').click();await wait(600);
ok('off stops HyperHDR before WLED',calls.some(x=>x.path==='/json-rpc'&&x.data.componentstate.state===false)&&state.on===false&&state.lor===2,calls);
await row('LED strip').click();await wait(600);
ok('on resumes live mode and HyperHDR',state.on===true&&state.lor===0&&calls.some(x=>x.path==='/json-rpc'&&x.data.componentstate.state===true),calls);
await row('WLED preset').click();await wait(100);
ok('named presets in chooser',await p.locator('.option:visible').filter({hasText:'Cinema'}).count()===1);
await p.locator('.option:visible').filter({hasText:'Cinema'}).click();await wait(900);
ok('preset selected and live override engaged',state.ps===1&&state.lor===2,calls);
await p.keyboard.press('Escape');await wait(150);
await row('LED brightness').locator('.name').click();await wait(100);
await p.keyboard.press('ArrowRight');await wait(650);
ok('brightness changed without switching mode',state.bri>128&&state.lor===2,state);
// Long OK from full panel adds the selected row to the existing pin system.
await p.keyboard.down('Enter');await wait(750);await p.keyboard.up('Enter');await wait(100);
ok('lighting control pinnable',await p.evaluate(()=>JSON.parse(localStorage.quickMenu).pins.includes('ambient.ambientBrightness')));
await row('Lighting mode').click();await wait(100);
await p.locator('.option:visible').filter({hasText:/^Live TV$/}).click();await wait(650);await p.keyboard.press('Escape');await wait(150);
await row('LED strip').hover();await p.keyboard.down('Enter');await wait(750);await p.keyboard.up('Enter');await wait(100);
ok('both controls pinned in live mode',state.lor===0&&await p.evaluate(()=>JSON.parse(localStorage.quickMenu).pins.includes('ambient.ambientPower')));
await p.evaluate(()=>Menu.close());await wait(500);
ok('what the strip said last is remembered',await p.evaluate(()=>JSON.parse(localStorage.quickMenuSeen).ambient.strip.on===true));
const end=calls.length;await wait(700);ok('no lighting calls while menu closed',calls.length===end);
await p.evaluate(()=>Menu.open());await wait(1200);
ok('pinned lighting row refreshed on open',await p.locator('#main .row:visible .name').filter({hasText:/^LED brightness$/}).count()===1);
const pinned=p.locator('#main .row:visible').filter({has:p.locator('.name',{hasText:/^LED brightness$/})});
ok('pinned LED slider immediately follows OLED brightness',await pinned.evaluate(e=>e.previousElementSibling.querySelector('.name').textContent==='OLED brightness'));
const oled=p.locator('#main .row:visible').filter({has:p.locator('.name',{hasText:/^OLED brightness$/})});
await oled.locator('.name').click();await p.keyboard.press('ArrowDown');
ok('remote navigation follows the visual brightness order',await pinned.evaluate(e=>e.classList.contains('focus')));
await pinned.locator('.name').click();await wait(150);
const before=state.bri;
await p.keyboard.press('ArrowLeft');await wait(650);
ok('pinned brightness responds to left arrow',state.bri<before,{before,after:state.bri,focus:await p.locator('.focus').textContent()});
await p.keyboard.press('ArrowRight');await wait(650);
ok('pinned brightness responds to right arrow',state.bri===before,{before,after:state.bri});
const track=pinned.locator('.track');
ok('pinned brightness slider visible',await track.isVisible());
const box=await track.boundingBox();await track.click({position:{x:Math.round(box.width*.3),y:3}});await wait(650);
ok('pinned brightness responds to pointer on slider',state.bri>=70&&state.bri<=85&&state.lor===0,state);
const light=p.locator('#main .row:visible').filter({has:p.locator('.name',{hasText:/^LED strip$/})});await light.click();await wait(650);
ok('pinned power still works',state.on===false&&state.lor===2,state);await light.click();await wait(650);
ok('pinned power restores live mode',state.on===true&&state.lor===0,state);
offline=true;await p.evaluate(()=>Menu.close());await wait(400);await p.evaluate(()=>Menu.open());await wait(1200);
ok('failed connection hides stale pinned hardware controls',await p.locator('#main .row:visible .name').filter({hasText:/^LED brightness$/}).count()===0);
await p.close();
// The switch: off unless somebody turns it on, and then still nothing in the quick menu that was not put there
const STRIP=q=>q.route('http://192.168.50.20/**',r=>{asked++;return r.fulfill({headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:JSON.stringify(/presets/.test(r.request().url())?{1:{n:'Cinema'}}:{state:{on:true,bri:128,lor:0,ps:1,mainseg:0,seg:[]},info:{}})})}); let asked=0;
const start=async o=>{const q=await tv(b); await STRIP(q); await q.addInitScript(o=>{if(!localStorage.quickMenu)localStorage.quickMenu=JSON.stringify(o);let D;Object.defineProperty(window,'DEMO',{get:()=>D,set:v=>{D=v;v.names=['Apple TV','PlayStation 5','PC','Nintendo Switch']}})},Object.assign({language:'en'},o)); await load(q,900); return q};
const names=(q,where)=>q.evaluate(w=>[...document.querySelectorAll(w+' .row:not([hidden]) .name')].map(e=>e.textContent),where), QUICK='#quick .view:not([hidden])', tab=q=>q.evaluate(()=>!document.querySelectorAll('.tab')[PAGES.findIndex(x=>x.id==='ambient')].hidden);
{ const q=await start({ambientHost:'192.168.50.20',pins:['ambient.ambientPower']}); ok('off by default: no page, nothing in the quick menu, nobody asked',!(await tab(q))&&!(await names(q,'#quick')).includes('LED strip')&&!asked,asked); await q.close(); }
{ const q=await start({}); const before=(await names(q,'#quick')).join(); await q.locator('.gear').click(); await q.waitForTimeout(200); await q.locator('#rail .tab').nth(await q.evaluate(()=>PAGES.findIndex(x=>x.id==='menu'))).click(); await q.waitForTimeout(300); await q.locator('.row:visible').filter({hasText:'Ambient lighting'}).click(); await q.waitForTimeout(200); ok('turned on: the page is there',await tab(q));
  await q.locator('#rail .tab').nth(await q.evaluate(()=>PAGES.findIndex(x=>x.id==='ambient'))).click(); await q.waitForTimeout(400); ok('with nothing but the address',(await names(q,'#full .view:not([hidden])')).join()==='WLED address',await names(q,'#full .view:not([hidden])')); await q.evaluate(()=>{Menu.close()}); await q.waitForTimeout(300); await q.evaluate(()=>Menu.open()); await q.waitForTimeout(500); ok('and the quick menu is as before',(await names(q,'#quick')).join()===before,await names(q,'#quick')); await q.close(); }
// Three settings of the strip during a game: it still fits, in every language
await Promise.all(LANGUAGES.map(async l=>{ const q=await start({ambient:'on',language:l,pins:['ambient.ambientBrightness','ambient.ambientPreset','ambient.ambientMode'],ambientHost:'192.168.50.20'}); await q.evaluate(()=>{DEMO.settings.picture.pictureMode.v='game';DEMO.range='hdrALLM';DEMO.vrr='VRR';DEMO.video.videoInfo.hdrType='HDR10';DEMO.told.forEach(f=>f())}); await q.waitForTimeout(3200);
  const h=await q.evaluate(()=>{const r=e=>e.getBoundingClientRect(),v=[...document.querySelectorAll('#quick .row:not([hidden])')],q=r(document.querySelector('#quick'));return {rows:v.length,last:Math.round(r(v[v.length-1]).bottom),panel:Math.round(q.bottom),low:Math.min(...v.map(e=>Math.round(r(e).height))),cut:[...document.querySelectorAll('#quick .row:not([hidden]) .name')].filter(e=>isCut(e)).map(e=>e.textContent)}}); ok(l+': the longest game view still fits',h.last<=h.panel&&h.panel<=1080&&h.low>=46&&!h.cut.length,h); if(process.env.SHOTS)await q.screenshot({path:process.env.SHOTS+'/game-'+l+'.png'}); await q.close(); }));
await b.close();done('AMBILIGHT');
