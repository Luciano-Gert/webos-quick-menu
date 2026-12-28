// What LG's own menus switch off is off here too, although the TV itself calls it active: node test/limits.mjs   (needs playwright)
import {ok, browser, tv, load, done} from './setup.mjs';
const b=await browser();
// The rows of a page that are grey, by their key. set: changes the pretend TV before the menu asks it anything
const open=async(set,older=false)=>{const p=await tv(b); await p.addInitScript(([f,older])=>{localStorage.quickMenu='{"language":"en"}'; let D,T; if(older)Object.defineProperty(window,'TV',{configurable:true,get:()=>T,set:x=>{T=x;x.older=true}}); Object.defineProperty(window,'DEMO',{configurable:true,get:()=>D,set:x=>{D=x;delete x.settings.sound.soundOutputDigital.off;(0,eval)('('+f+')')(x.settings)}})},[String(set),older]); await load(p,700); await p.evaluate(()=>document.querySelector('.gear').press()); await p.waitForTimeout(600); return p};
const grey=async(p,page)=>{await p.locator('#rail .tab').nth(await p.evaluate(id=>PAGES.findIndex(x=>x.id===id),page)).click(); await p.waitForTimeout(250); return p.evaluate(()=>[...document.querySelectorAll('#full .view:not([hidden]) .row')].filter(e=>!e.hidden).map(e=>[e.row.spec.k,e.classList.contains('off')]))};
const off=r=>r.filter(x=>x[1]).map(x=>x[0]), same=(a,b)=>[...a].sort().join()===[...b].sort().join();
const none=()=>{}, base={}; { const p=await open(none); for(const id of ['picture','sound','tone','motion','calibration','gaming'])base[id]=off(await grey(p,id)); await p.close(); }
const more=async(p,page)=>off(await grey(p,page)).filter(k=>!base[page].includes(k));

// Sound: what belongs to another output
const SOUND=['audioBalance','tvSetupConfiguration','autoVolume','supportATMOS','eArcSupport','soundOutputDigital'], GREY={tv_speaker:['eArcSupport','soundOutputDigital'],external_arc:['audioBalance','tvSetupConfiguration'],tv_speaker_external_arc:[],external_optical:['audioBalance','tvSetupConfiguration','autoVolume','supportATMOS','eArcSupport'],
  bt_soundbar:['audioBalance','tvSetupConfiguration','autoVolume','eArcSupport','soundOutputDigital'],tv_speaker_bluetooth:['eArcSupport','soundOutputDigital'],headphone:SOUND};
for(const [out,want] of Object.entries(GREY)){ const p=await open(`s=>{s.sound.soundOutput.v='${out}'}`), r=await grey(p,'sound'), has=r.map(x=>x[0]), got=off(r).filter(k=>SOUND.includes(k)); ok('sound over '+out,same(got,want.filter(k=>has.includes(k)))&&has.includes('autoVolume')&&has.includes('eArcSupport'),got); await p.close(); }
{ const p=await open(`s=>{s.sound.soundOutput.v='external_optical';s.sound.lgSoundSync={v:'on',a:['on','off']}}`); ok('LG Sound Sync: no format to choose',off(await grey(p,'sound')).includes('soundOutputDigital')); await p.close(); const q=await open(`s=>{s.sound.soundOutput.v='external_optical';s.sound.lgSoundSync={v:'off',a:['on','off']}}`); ok('without it there is',!off(await grey(q,'sound')).includes('soundOutputDigital')); await q.close(); }
// The output is changed in the menu: grey follows at once
{ const p=await open(none); await grey(p,'sound'); await p.evaluate(()=>[...document.querySelectorAll('#full .row')].find(e=>e.row?.spec.k==='soundOutput').row.write('external_arc')); await p.waitForTimeout(100); const r=await p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('#full .row')].filter(e=>e.row?.spec.c==='sound').map(e=>[e.row.spec.k,e.classList.contains('off')]))); ok('another output is chosen: right at once',!r.eArcSupport&&r.audioBalance,r); await p.close(); }

// Picture: locked by a calibrator, or one part closed
const lock=m=>`s=>{s.picture.isfMode={v:{${m}},a:[]}}`, mode=await (async()=>{const p=await open(none), m=await p.evaluate(()=>DEMO.settings.picture.pictureMode.v); await p.close(); return m})();
{ const p=await open(lock(mode+":'day'")), r=await grey(p,'picture'); for(const k of ['backlight','contrast','color','sharpness','colorTemperature'])ok('locked: '+k,off(r).includes(k),r); for(const k of ['pictureMode','eyeComfortMode','filmMakerMode','energySaving','arcPerApp'])if(r.some(x=>x[0]===k)&&!base.picture.includes(k))ok('locked, but not '+k,!off(r).includes(k));
  for(const id of ['tone','motion','calibration']){const x=(await grey(p,id)).filter(x=>x[0]&&x[0]!=='justScan'); ok('locked: all of '+id,x.length>4&&x.every(x=>x[1]),x)}
  await p.evaluate(()=>{Menu.close()}); await p.waitForTimeout(400); await p.evaluate(()=>Menu.open()); await p.waitForTimeout(600); ok('locked: the brightness of the quick menu too',await p.evaluate(()=>document.querySelector('#main .row.big').classList.contains('off'))); await p.close(); }
{ const p=await open(lock(mode+":'none',another:'day'")); for(const id of ['picture','tone','motion','calibration'])ok('another mode is locked: nothing on '+id,!(await more(p,id)).length,await more(p,id)); await p.close(); }
for(const [flag,yes,no] of [['brightnessActive',['picture','contrast'],['picture','color']],['colorActive',['picture','color'],['picture','contrast']],['clarityActive',['picture','sharpness'],['picture','color']]]){ const p=await open(`s=>{s.picture.${flag}={v:false,a:[]}}`), r=off(await grey(p,'picture')); ok(flag+' off: only its part',r.includes(yes[1])&&!r.includes(no[1]),r); await p.close(); }
// The single colours
for(const [now,all,want] of [['off',['off','user'],true],['user',['off','user'],false],['off',['off','high'],false]]){ const p=await open(`s=>{s.picture.dynamicColor={v:'${now}',a:${JSON.stringify(all)}}}`), r=off(await grey(p,'calibration')); ok(`dynamic color ${now} of ${all}: colours ${want?'off':'on'}`,['colorManagementColorSystem','cmsSaturation','cmsHue','cmsLuminance'].every(k=>r.includes(k)===want)&&!r.includes('whiteBalanceMethod'),r); await p.close(); }

// Game Optimizer is on or off for each input
for(const [on,want] of [['on',false],['off',true]]){ const p=await open(`s=>{s.other.gameMode={v:{hdmi1:'${on}',hdmi2:'on'},a:[]}}`), r=await grey(p,'gaming'), now=await more(p,'gaming'); ok('Game Optimizer '+on+' for this input',want?now.includes('blackStabilizer')&&now.includes('gameOptimization')&&!now.includes('qmsVrr'):!now.length,r); await p.close(); }

{ const p=await open(`s=>{s.other.gameMode={v:{hdmi1:'on',hdmi2:'off'},a:[]}}`); ok('off for another input: nothing changes',!(await more(p,'gaming')).length); await p.close(); }
// In a game the picture page has the sliders of Game Optimizer
{ const SLIDERS=['gameAdjustContrast','gameBlackLevel','gameColorDepth','gameSharpness'], game=async(set,name,want)=>{ const p=await open(`s=>{s.picture.pictureMode.v='game';${SLIDERS.map(k=>`s.other.${k}=s.other.${k}||{v:'50',r:[0,100]}`).join(';')};${set}}`), r=await grey(p,'picture'); ok(name,SLIDERS.every(k=>r.some(x=>x[0]===k&&x[1]===want)),r); await p.close() };
  await game('','game sliders can be used',false); await game("s.picture.isfMode={v:{game:'day'},a:[]}",'locked: game sliders too',true); await game("s.other.oledCareMode={v:'on',a:['on','off']}",'OLED care: game sliders off',true); await game("s.other.oledCareMode={v:'off',a:['on','off']}",'without it they are not',false); }

// Older TVs have other menus: only what the TV says counts there
{ const p=await open(`s=>{s.sound.soundOutput.v='external_optical';s.picture.isfMode={v:{${mode}:'day'},a:[]}}`,true); const r=off(await grey(p,'sound')); ok('older TV: as it says',!r.includes('autoVolume')&&!off(await grey(p,'picture')).includes('contrast')&&await p.evaluate(()=>TV.older),r); await p.close(); }
await b.close(); done('LIMITS');
