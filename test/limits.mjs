// What LG's own menus switch off is off here too, although the TV itself calls it active: node test/limits.mjs   (needs playwright)
// Or only some of it, to run them side by side: node test/limits.mjs sound | locked | light | motion | care | game | marks
import vm from 'vm'; import fs from 'fs';
import {ok, browser, tv, load, done, HERE} from './setup.mjs';
import {problems, VALUES} from './lg.mjs';
// First without the menu: every row has its rule of LG's menus, looks at the same things, and only waits for values a TV has
{ const w={}; w.window=w; vm.runInNewContext(fs.readFileSync(HERE+'/app/pages.js','utf8'),w); const bad=problems(w); ok('every row follows its rule in lg.mjs',!bad.length,bad);
  // and the check itself finds what issue 38 was: a value that does not exist, and a row without its condition
  const wrong=problems(w,{...VALUES,'other.oledCareMode':['off']}); ok('a value no TV has is found',wrong.some(x=>/oledCareMode never applies/.test(x)));
  const less={...w,limits:(r,o)=>r.k==='motionPro'?[]:w.limits(r,o)}; ok('a forgotten row is found',problems(less).some(x=>/^picture.motionPro: LG looks at/.test(x))); }
const b=await browser(), parts=new Set, part=n=>{const on=process.argv.length<3||process.argv.includes(n); if(on)parts.add(n); return on};
// The rows of a page that are grey, by their key. set: changes the pretend TV before the menu asks it anything
const open=async(set,older=false)=>{const p=await tv(b); await p.addInitScript(([f,older])=>{localStorage.quickMenu='{"language":"en"}'; let D,T; if(older)Object.defineProperty(window,'TV',{configurable:true,get:()=>T,set:x=>{T=x;x.older=true}}); Object.defineProperty(window,'DEMO',{configurable:true,get:()=>D,set:x=>{D=x;delete x.settings.sound.soundOutputDigital.off;(0,eval)('('+f+')')(x.settings)}})},[String(set),older]); await load(p,700); const odd=await p.evaluate(V=>Object.keys(V).filter(id=>{const [c,k]=id.split('.'), s=DEMO.settings[c][k]; return s&&[].concat(s.v&&typeof s.v==='object'?Object.values(s.v):s.v).some(x=>!V[id].includes(x))}),VALUES); if(odd.length)ok('the pretend TV has only values of a real one',false,odd); await p.evaluate(()=>document.querySelector('.gear').press()); await p.waitForTimeout(600); return p};
const grey=async(p,page)=>{await p.locator('#rail .tab').nth(await p.evaluate(id=>PAGES.findIndex(x=>x.id===id),page)).click(); await p.waitForTimeout(250); return p.evaluate(()=>[...document.querySelectorAll('#full .view:not([hidden]) .row')].filter(e=>!e.hidden).map(e=>[e.row.spec.k,e.classList.contains('off')]))};
const off=r=>r.filter(x=>x[1]).map(x=>x[0]), same=(a,b)=>[...a].sort().join()===[...b].sort().join();
const none=()=>{}, base={}; { const p=await open(none); for(const id of ['picture','sound','tone','motion','calibration','gaming'])base[id]=off(await grey(p,id)); await p.close(); }
const more=async(p,page)=>off(await grey(p,page)).filter(k=>!base[page].includes(k));

if(part('sound')){
// Sound: what belongs to another output
const SOUND=['audioBalance','tvSetupConfiguration','autoVolume','supportATMOS','eArcSupport','soundOutputDigital'], GREY={tv_speaker:['eArcSupport','soundOutputDigital'],external_arc:['audioBalance','tvSetupConfiguration'],tv_speaker_external_arc:[],external_optical:['audioBalance','tvSetupConfiguration','autoVolume','supportATMOS','eArcSupport'],
  bt_soundbar:['audioBalance','tvSetupConfiguration','autoVolume','eArcSupport','soundOutputDigital'],tv_speaker_bluetooth:['eArcSupport','soundOutputDigital'],headphone:SOUND};
for(const [out,want] of Object.entries(GREY)){ const p=await open(`s=>{s.sound.soundOutput.v='${out}'}`), r=await grey(p,'sound'), has=r.map(x=>x[0]), got=off(r).filter(k=>SOUND.includes(k)); ok('sound over '+out,same(got,want.filter(k=>has.includes(k)))&&has.includes('autoVolume')&&has.includes('eArcSupport'),got); await p.close(); }
{ const p=await open(`s=>{s.sound.soundOutput.v='external_optical';s.sound.lgSoundSync={v:'on',a:['on','off']}}`); ok('LG Sound Sync: no format to choose',off(await grey(p,'sound')).includes('soundOutputDigital')); await p.close(); const q=await open(`s=>{s.sound.soundOutput.v='external_optical';s.sound.lgSoundSync={v:'off',a:['on','off']}}`); ok('without it there is',!off(await grey(q,'sound')).includes('soundOutputDigital')); await q.close(); }
// The output is changed in the menu: grey follows at once
{ const p=await open(none); await grey(p,'sound'); await p.evaluate(()=>[...document.querySelectorAll('#full .row')].find(e=>e.row?.spec.k==='soundOutput').row.write('external_arc')); await p.waitForTimeout(100); const r=await p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('#full .row')].filter(e=>e.row?.spec.c==='sound').map(e=>[e.row.spec.k,e.classList.contains('off')]))); ok('another output is chosen: right at once',!r.eArcSupport&&r.audioBalance,r); await p.close(); }
}

// Picture: locked by a calibrator, or one part closed
const lock=m=>`s=>{s.picture.isfMode={v:{${m}},a:[]}}`, mode=await (async()=>{const p=await open(none), m=await p.evaluate(()=>DEMO.settings.picture.pictureMode.v); await p.close(); return m})();
if(part('locked')){
{ const p=await open(lock(mode+":'day'")), r=await grey(p,'picture'); for(const k of ['backlight','contrast','color','sharpness','colorTemperature'])ok('locked: '+k,off(r).includes(k),r); for(const k of ['pictureMode','eyeComfortMode','filmMakerMode','autoCreatorMode','energySaving','arcPerApp'])if(r.some(x=>x[0]===k)&&!base.picture.includes(k))ok('locked, but not '+k,!off(r).includes(k));
  for(const id of ['tone','motion','calibration']){const x=(await grey(p,id)).filter(x=>x[0]&&x[0]!=='justScan'); ok('locked: all of '+id,x.length>4&&x.every(x=>x[1]),x)}
  await p.evaluate(()=>{Menu.close()}); await p.waitForTimeout(400); await p.evaluate(()=>Menu.open()); await p.waitForTimeout(600); ok('locked: the brightness of the quick menu too',await p.evaluate(()=>document.querySelector('#main .row.big').classList.contains('off'))); await p.close(); }
{ const p=await open(lock(mode+":'none',another:'day'")); for(const id of ['picture','tone','motion','calibration'])ok('another mode is locked: nothing on '+id,!(await more(p,id)).length,await more(p,id)); await p.close(); }
for(const [flag,yes,no] of [['brightnessActive',['picture','contrast'],['picture','color']],['colorActive',['picture','color'],['picture','contrast']],['clarityActive',['picture','sharpness'],['picture','color']]]){ const p=await open(`s=>{s.picture.${flag}={v:false,a:[]}}`), r=off(await grey(p,'picture')); ok(flag+' off: only its part',r.includes(yes[1])&&!r.includes(no[1]),r); await p.close(); }
// The single colours
for(const [now,all,want] of [['off',['off','user'],true],['user',['off','user'],false],['off',['off','high'],false]]){ const p=await open(`s=>{s.picture.dynamicColor={v:'${now}',a:${JSON.stringify(all)}}}`), r=off(await grey(p,'calibration')); ok(`dynamic color ${now} of ${all}: colours ${want?'off':'on'}`,['colorManagementColorSystem','cmsSaturation','cmsHue','cmsLuminance'].every(k=>r.includes(k)===want)&&!r.includes('whiteBalanceMethod'),r); await p.close(); }
}

if(part('light')){
// Energy saving sets the brightness itself in two of its steps: grey on the picture page and in the quick menu
for(const [how,want] of [['off',false],['min',false],['med',false],['max',true],['auto',true]]){ const p=await open(`s=>{s.picture.energySaving.v='${how}'}`), r=off(await grey(p,'picture')); ok('energy saving '+how+': OLED brightness '+(want?'off':'on'),r.includes('backlight')===want&&!r.includes('energySaving')&&!r.includes('contrast'),r);
  await p.evaluate(()=>Menu.close()); await p.waitForTimeout(400); await p.evaluate(()=>Menu.open()); await p.waitForTimeout(600); ok('and in the quick menu',await p.evaluate(()=>document.querySelector('#main .row.big').classList.contains('off'))===want); await p.close(); }
}

if(part('motion')){
// What belongs to TruMotion is for "user" only, and follows at once: also in the quick menu, where TruMotion itself is not
{ const KEYS=['truMotionJudder','truMotionBlur','motionPro','motionProOLED'], T2="for(const k of ['truMotionJudder','truMotionBlur'])s.picture[k]={v:'3',r:[0,10]};s.picture.motionPro={v:'off',a:['on','off']};s.picture.motionProOLED={v:'off',a:['off','low','high']};", all=(r,x)=>KEYS.every(k=>r.find(y=>y[0]===k)?.[1]===x);
  for(const [how,want] of [['natural',true],['off',true],['cinemaClear',true],['user',false]]){ const p=await open(`s=>{localStorage.quickMenu='{"language":"en","pins":["picture.motionPro","picture.truMotionBlur"]}';${T2}s.picture.truMotionMode.v='${how}'}`); await grey(p,'motion'); await p.waitForFunction(()=>[...document.querySelectorAll('#full .row')].some(e=>e.row?.spec.k==='truMotionMode'&&!e.hidden)); const r=await grey(p,'motion'); ok('TruMotion '+how+': De-judder, De-blur and OLED Motion '+(want?'off':'on'),all(r,want),r);
    if(how==='natural'){ await p.evaluate(()=>[...document.querySelectorAll('#full .row')].find(e=>e.row?.spec.k==='truMotionMode').row.write('user')); await p.waitForTimeout(150); ok('changed to user: they can be used at once',all(await grey(p,'motion'),false)); } await p.close();
    const q=await tv(b); await q.addInitScript(([f])=>{let D; Object.defineProperty(window,'DEMO',{configurable:true,get:()=>D,set:x=>{D=x;(0,eval)('('+f+')')(x.settings)}})},[`s=>{localStorage.quickMenu='{"language":"en","pins":["picture.motionPro","picture.truMotionBlur"]}';${T2}s.picture.truMotionMode.v='${how}'}`]); await load(q,900); const m=await q.evaluate(()=>[...document.querySelectorAll('#main .row')].filter(e=>!e.hidden&&/^(motionPro|truMotionBlur)$/.test(e.row?.spec.k)).map(e=>e.classList.contains('off'))); ok('and in the quick menu, never opened further',m.length===2&&m.every(x=>x===want),m); await q.close(); } }
}

if(part('care')){
// OLED Care closes the page Advanced Settings, with all three parts and the buttons on it
for(const how of ['off','comfortCare','cinemaCare','kidsCare']){ const on=how!=='off', p=await open(`s=>{s.other.oledCareMode={v:'${how}',a:['off','comfortCare','cinemaCare','kidsCare']}}`), miss=[];
  for(const [id,keys] of [['picture',['backlight','contrast','brightness','color','sharpness','colorTemperature','eyeComfortMode','filmMakerMode','autoCreatorMode']],['tone',null],['motion',null],['calibration',null]]){ const r=(await grey(p,id)).filter(x=>x[0]!=='justScan'); for(const [k,g] of r){ if(id==='picture'&&!keys.includes(k)){ if(g&&on&&!base.picture.includes(k))miss.push(k+' is off'); } else if(on?!g:g&&k&&!base[id].includes(k))miss.push(id+' '+k) } if(id==='calibration'&&r.filter(x=>!x[0]).length!==2)miss.push('buttons'); }
  const quick=await (async()=>{ await p.evaluate(()=>Menu.close()); await p.waitForTimeout(400); await p.evaluate(()=>Menu.open()); await p.waitForTimeout(600); return p.evaluate(()=>document.querySelector('#main .row.big').classList.contains('off')) })();
  ok('OLED Care '+how+': the picture settings are '+(on?'off':'on')+', the others stay',!miss.length&&quick===on,[miss,quick]); await p.close(); }
// The brightness can still be changed on a TV that does not know OLED Care, and answers a question for that alone with an error
{ const p=await tv(b); await p.addInitScript(()=>{localStorage.quickMenu='{"language":"en"}'; let c; Object.defineProperty(window,'demoCall',{configurable:true,get:()=>(u,q)=>q&&q.category==='other'&&q.keys&&q.keys.join()==='oledCareMode'?Promise.reject(new Error('no result')):c(u,q),set:x=>{c=x}})}); await load(p,700); const at=()=>p.evaluate(()=>DEMO.settings.picture.backlight.v), was=await at();
  await p.evaluate(()=>document.querySelector('#main .row.big').row.write(33)); await p.waitForTimeout(500); ok('no OLED Care on this TV: the brightness works',await at()===33&&!await p.evaluate(()=>document.querySelector('#main .row.big').classList.contains('off')),[was,await at()]); await p.close(); }
}

if(part('light')){
// The fine step of gamma belongs to one of its values
for(const [how,extra,want] of [['mediumHavingLevel','',false],['high2','',true],['mediumHavingLevel','s.picture.gamma.off=1;',true]]){ const p=await open(`s=>{s.picture.gamma={v:'${how}',a:['high2','mediumHavingLevel']};${extra}}`), r=await grey(p,'tone'), g=r.find(x=>x[0]==='gammaLevel'); ok('gamma '+how+(extra?', closed':'')+': its fine step '+(want?'off':'on'),!!g&&g[1]===want,r); await p.close(); }
}

// What LG's menus note beside a change is noted here too, and nothing else is
if(part('marks')){
for(const [id,key,c,note,mode] of [['picture','contrast','picture','pictureSettingModified','expert1'],['motion','truMotionMode','picture','pictureSettingModified','expert1'],['picture','energySaving','picture','energySavingModified'],['picture','eyeComfortMode'],['tv','screenShift'],['gaming','blackStabilizer','other','gameSettingModified','Standard']]){
  const p=await open(`s=>{s.picture.pictureMode.v='expert1';s.picture.pictureSettingModified={v:{expert1:false,cinema:false},a:[]};s.picture.energySavingModified={v:'false',a:[]};s.picture.screenShift=s.picture.screenShift||{v:'off',a:['on','off']};s.other.gameSettingModified={v:{Standard:false,FPS:false},a:[]}}`); await grey(p,id); await p.waitForTimeout(150);
  await p.evaluate(k=>{const r=[...document.querySelectorAll('#full .row')].find(e=>e.row?.spec.k===k).row, v=r.value(), s=DEMO.settings[r.spec.c][k]; r.write(s.a?s.a.find(x=>x!==v):Number(v)+(Number(v)>s.r[0]?-1:1))},key); await p.waitForTimeout(500);
  const got=await p.evaluate(()=>{const s=DEMO.settings, on=o=>Object.keys(o.v).filter(k=>o.v[k]===true).join(); return {'picture.pictureSettingModified':on(s.picture.pictureSettingModified),'picture.energySavingModified':s.picture.energySavingModified.v==='true'?'true':'','other.gameSettingModified':on(s.other.gameSettingModified)}}), want=c&&c+'.'+note;
  ok(key+(c?' is noted in '+note:' is not noted'),Object.keys(got).every(k=>got[k]===(k===want?mode||'true':'')),got); await p.close(); }
}

if(part('game')){
// Game Optimizer is on or off for each input
for(const [on,want] of [['on',false],['off',true]]){ const p=await open(`s=>{s.other.gameMode={v:{hdmi1:'${on}',hdmi2:'on'},a:[]}}`), r=await grey(p,'gaming'), now=await more(p,'gaming'); ok('Game Optimizer '+on+' for this input',want?now.includes('blackStabilizer')&&now.includes('gameOptimization')&&now.includes('crosshair')&&now.includes('enable144HzBooster'):!now.length,r); await p.close(); }

{ const p=await open(`s=>{s.other.gameMode={v:{hdmi1:'on',hdmi2:'off'},a:[]}}`); ok('off for another input: nothing changes',!(await more(p,'gaming')).length); await p.close(); }
// The AI sound for games: up to 2025 it belongs to the game sound mode, later to the game picture mode
for(const [year,sound,picture,on,want] of [[2025,'game','expert1','on',false],[2025,'movie','game','on',true],[undefined,'game','expert1','on',false],[2026,'movie','game','on',false],[2026,'game','expert1','on',true],[2025,'game','expert1','off',true],[2026,'movie','game','off',true]]){ const p=await open(`s=>{window.MENU_TV={year:${year}};s.sound.soundMode.v='${sound}';s.picture.pictureMode.v='${picture}';s.other.gameMode={v:{hdmi1:'${on}',hdmi2:'on'},a:[]}}`), r=await grey(p,'gaming'); ok(`AI game sound, ${year}: sound ${sound}, picture ${picture}, Game Optimizer ${on}: ${want?'off':'on'}`,r.find(x=>x[0]==='aigamesound')?.[1]===want,r); await p.close(); }
// Fine tuning of dark areas: with VRR or FreeSync on, and Game Optimizer
for(const [vrr,free,on,want] of [['on','off','on',false],['off','on','on',false],['off','off','on',true],['on','on','off',true],['on!','off','on',true]]){ const p=await open(`s=>{const no='${vrr}'==='on!'?1:0;s.other.gameOptimization={v:'${vrr.slice(0,3).replace('!','')}',a:['on','off'],off:no};s.other.freesync={v:'${free}',a:['on','off']};s.other.gameMode={v:{hdmi1:'${on}',hdmi2:'on'},a:[]}}`), r=await grey(p,'gaming'); ok(`Dark areas: VRR ${vrr}, FreeSync ${free}, Game Optimizer ${on}: ${want?'off':'on'}`,r.find(x=>x[0]==='lowLevelAdjustment')?.[1]===want,r); await p.close(); }
// The HDMI page: 4:4:4 of this input only, and Dolby Vision from a PC needs Dolby Vision
for(const [dv,want] of [['on',false],['off',true],[null,false]]){ const p=await open(dv?`s=>{s.other.enableDolbyVision={v:'${dv}',a:['off','on'],hidden:1}}`:none), r=await grey(p,'hdmi'); ok('Dolby Vision '+dv+': from a PC '+(want?'off':'on'),r.find(x=>x[0]==='enableDolbyVisionPC')?.[1]===want,r); ok('4:4:4 of this input only',r.filter(x=>/^444/.test(x[0])).map(x=>x[0]).join()==='444BypassHDMI1',r); await p.close(); }
// The TV page asks only for what is the same on every input, and the answer names none: the menu still knows which one is on
{ const p=await open(none); await grey(p,'tv'); await p.waitForTimeout(500); const r=await grey(p,'hdmi'); await p.waitForTimeout(500); const h=await p.evaluate(()=>document.querySelector('#full .view:not([hidden]) .head').textContent); ok('from the TV page to HDMI: still this input, with its 4:4:4',/Apple TV/.test(h)&&r.some(x=>x[0]==='444BypassHDMI1'),[h,r]); await p.close(); }
// Deep Color off takes Game Optimizer with it, for this input and only if it was on. On again leaves it alone
for(const [n,was,to,want] of [['off',{hdmi1:'on',hdmi2:'on'},'off',{hdmi1:'off',hdmi2:'on'}],['off, without a game mode here',{hdmi1:'off',hdmi2:'on'},'off',{hdmi1:'off',hdmi2:'on'}],['on',{hdmi1:'off',hdmi2:'on'},'4k',{hdmi1:'off',hdmi2:'on'}]]){ const p=await open(`s=>{s.other.gameMode={v:${JSON.stringify(was)},a:[]};s.other.uhdDeepColor={v:'${to==='off'?'4k':'off'}',a:['off','4k']}}`); await grey(p,'hdmi'); await p.waitForTimeout(200);
  await p.evaluate(v=>[...document.querySelectorAll('#full .row')].find(e=>e.row?.spec.k==='uhdDeepColor').row.write(v),to); await p.waitForTimeout(500); const got=await p.evaluate(()=>[DEMO.settings.other.uhdDeepColor.v,DEMO.settings.other.gameMode.v]); ok('Deep Color '+n,JSON.stringify(got)===JSON.stringify([to,want]),got); await p.close(); }
{ const p=await open(`s=>{delete s.other.gameMode;s.other.uhdDeepColor={v:'4k',a:['off','4k']}}`); await grey(p,'hdmi'); await p.waitForTimeout(200); await p.evaluate(()=>[...document.querySelectorAll('#full .row')].find(e=>e.row?.spec.k==='uhdDeepColor').row.write('off')); await p.waitForTimeout(500); ok('Deep Color on a TV without Game Optimizer',await p.evaluate(()=>DEMO.settings.other.uhdDeepColor.v)==='off'); await p.close(); }
// In a game the picture page has the sliders of Game Optimizer
{ const SLIDERS=['gameAdjustContrast','gameBlackLevel','gameColorDepth','gameSharpness'], game=async(set,name,want)=>{ const p=await open(`s=>{s.picture.pictureMode.v='game';${SLIDERS.map(k=>`s.other.${k}=s.other.${k}||{v:'50',r:[0,100]}`).join(';')};${set}}`), r=await grey(p,'picture'); ok(name,SLIDERS.every(k=>r.some(x=>x[0]===k&&x[1]===want)),r); await p.close() };
  await game('','game sliders can be used',false); await game("s.picture.isfMode={v:{game:'day'},a:[]}",'locked: game sliders too',true); for(const how of ['comfortCare','cinemaCare','kidsCare'])await game(`s.other.oledCareMode={v:'${how}',a:['off','comfortCare','cinemaCare','kidsCare']}`,'OLED Care '+how+': game sliders off',true); await game("s.other.oledCareMode={v:'off',a:['off','comfortCare','cinemaCare','kidsCare']}",'without it they are not',false); }

// Older TVs have other menus: only what the TV says counts there
{ const p=await open(`s=>{s.sound.soundOutput.v='external_optical';s.picture.isfMode={v:{${mode}:'day'},a:[]}}`,true); const r=off(await grey(p,'sound')); ok('older TV: as it says',!r.includes('autoVolume')&&!off(await grey(p,'picture')).includes('contrast')&&!(await grey(p,'gaming')).some(x=>x[0]==='crosshair')&&await p.evaluate(()=>TV.older),r); await p.close(); }
}

ok('ran: '+[...parts],process.argv.slice(2).every(x=>parts.has(x))&&parts.size,process.argv.slice(2)); await b.close(); done('LIMITS');
