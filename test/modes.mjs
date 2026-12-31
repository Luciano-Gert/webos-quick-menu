// Every choice has the name LG's menu gives it on that TV, and it fits, in every language: node test/modes.mjs   (needs playwright)
import {HERE, TEXTS, LANGUAGES, ok, browser, tv, load, done} from './setup.mjs'; import fs from 'fs'; import os from 'os'; import path from 'path'; import {createRequire} from 'module'; import {spawnSync} from 'child_process';
const {names,absent}=createRequire(import.meta.url)(HERE+'/tools/lg-names.js'), is=(n,got,want)=>ok(n,JSON.stringify(got)===JSON.stringify(want),got);
// ---- LG's rules, as in the settings app of webOS 26: which TV calls a mode something else
const LG='"tv.model.supportOledTconOrbit","tv.model.logoLight",EV("pictureMode");(_.dolbyHdrCinema=Hs("FILMMAKER MODE")),Hs("Auto Power Save"),R.pictureModeLabel', c=(o={})=>({'tv.hw.turnkeyVersion':'LG','tv.hw.panelResolution':'UD','tv.model.toolType':'C5','tv.model.languageCountrySel':'BR','tv.model.digitalEye':'OTP_eyeSensor','tv.model.supportIsf':true,'tv.model.aiSoundType':'Pro','tv.model.supportOledTconOrbit':true,'tv.model.logoLight':false,...o});
const P={smartSound:{mode:'aiSound'},aiSound:{version:6},advancedSettings:{pictureModeLabel:{cinema:'Cinema'}}}, pic=(o,land='BRA',p=P,code=LG,film)=>names(code,c(o),p,land,film).pictureMode, snd=(o,land='BRA',p=P)=>names(LG,c(o),p,land).soundMode, FMM={dolbyHdrCinema:'filmMaker'};
is('a C5 in Brazil: Cinema in Dolby Vision is the Filmmaker Mode, nothing else',names(LG,c(),P,'BRA'),{pictureMode:FMM,soundMode:{}});
is('8K too',pic({'tv.hw.panelResolution':'8K'}),FMM); is('not on a Full HD TV',pic({'tv.hw.panelResolution':'FHD'}),{}); is('not where LG’s own app does not do it',pic({},'BRA',P,'dolbyHdrCinema:Hs("Cinema"),filmMaker:Hs("FILMMAKER MODE")'),{});
is('another brand: only with a Filmmaker Mode',[pic({'tv.hw.turnkeyVersion':'T2.0'},'BRA',P,LG,true),pic({'tv.hw.turnkeyVersion':'T2.0'},'BRA',P,LG,false)],[{...FMM,eco:'autoSave'},{eco:'autoSave'}]);
is('Eco in the USA',pic({},'USA'),{...FMM,eco:'autoSave'}); is('Eco in Europe, without a light sensor',pic({'tv.model.languageCountrySel':'EU','tv.model.digitalEye':'off'},'DEU'),{...FMM,eco:'basic'});
is('Cinema that LG calls Cinema Home',pic({},'BRA',{...P,advancedSettings:{}}),{...FMM,cinema:'cinemaBright'});
is('Vivid',[pic({'tv.conti.supportEnhancedMode':true}).vivid,pic({'tv.conti.supportDynamicMode':'true'}).vivid],['enhanced','dynamic']);
is('Sports',[snd({'tv.model.supportSoccerMode':true}).sports,pic({'tv.model.supportSoccerMode':true},'IND').sports,snd({'tv.model.supportFootballMode':true}).sports],['soccer','cricket','football']);
is('without ISF',[pic({'tv.model.supportIsf':false}).expert1,pic({'tv.model.supportIsf':false}).expert2],['expertBright','expertDark']);
is('sound: no AI, an older AI, a basic one',[snd({},'BRA',{...P,smartSound:{mode:'none'}}),snd({},'BRA',{...P,aiSound:{version:2}}),snd({'tv.model.aiSoundType':'Basic'})],[{news:'clearVoice'},{news:'clearVoice',aiSoundPlus:'aiSound'},{aiSoundPlus:'aiSound'}]);
is('a TV that answers nothing: the usual names',names('',{},{},undefined,false),{pictureMode:{},soundMode:{}}); is('nor its settings service',names(LG,{},{},'USA',false),{pictureMode:{},soundMode:{}});
is('rows: a C5 has all of them',absent(LG,c(),P),[]); is('no Screen Move on this model',absent(LG,c({'tv.model.supportOledTconOrbit':undefined}),P),['picture.screenShift']); is('a lit logo, a Gallery or Posé: no standby light',[absent(LG,c({'tv.model.logoLight':true}),P),absent(LG,c(),{lifeStyle:{support:true}}),absent(LG,c(),{rollingScreen:{screenType:'atelier'}})],Array(3).fill(['option.standByLight']));
is('Filmmaker ambient light: not without a light sensor',['off','OTP_eyeSensor'].map(e=>absent(LG,c({'tv.model.digitalEye':e}),P).includes('picture.filmmakerAmbientLight')),[true,false]);
is('144 Hz: only on a panel that can, and where the TV does not say',[60,120,144,165].map(n=>absent(LG,c({'tv.hw.panelOutputFrameRate':n+'Hz'}),P).length),[1,1,0,0]);
is('rows: nothing is left out where LG’s app does not look, or the TV does not answer',[absent('',c({'tv.model.supportOledTconOrbit':false}),P),absent(LG,{},{})],[[],[]]);
// ---- the installer writes them for the menu, also when the TV does not answer
{ const T=fs.mkdtempSync(path.join(os.tmpdir(),'modes-')); for(const d of ['tools','app/mine','bin'])fs.mkdirSync(T+'/'+d,{recursive:true}); for(const f of ['tv-logos.js','lg-names.js'])fs.copyFileSync(HERE+'/tools/'+f,T+'/tools/'+f); fs.writeFileSync(T+'/main.js',LG);
  const run=luna=>{ fs.writeFileSync(T+'/bin/luna-send','#!/bin/sh\n'+luna,{mode:0o755}); const r=spawnSync(process.execPath,[T+'/tools/tv-logos.js','/no/font'],{env:{...process.env,PATH:T+'/bin:'+process.env.PATH,LG_SETTINGS:T+'/main.js',GLASSHOUSE:T},encoding:'utf8'}); return [JSON.parse(fs.readFileSync(T+'/app/mine/tv.js','utf8').replace(/^window.MENU_TV = |;\s*$/g,'')).names,r.stdout.trim(),JSON.parse(fs.readFileSync(T+'/app/mine/tv.js','utf8').replace(/^window.MENU_TV = |;\s*$/g,'')).year] };
  let r=run(`case "$*" in *getConfigs*) echo '${JSON.stringify({configs:c()})}';; *getProfiles*) echo '${JSON.stringify({profiles:{...P,productName:'TV_2025_o22n3_W25G_OLED_2.5G'}})}';; *country*) echo '{"settings":{"country":"USA"}}';; *) echo '{"results":[{"ui":{"visible":true}}]}';; esac`);
  is('installer: what the TV says',r[0],{pictureMode:{...FMM,eco:'autoSave'},soundMode:{}}); ok('installer: its message is still there',/^logos from the TV: none/.test(r[1]),r[1]);
  is('installer: the year of the model',r[2],2025); is('installer: no answer',run('exit 1')[0],{pictureMode:{},soundMode:{}}); fs.rmSync(T,{recursive:true}); }
// ---- every value a TV with webOS 26 can give (switches left out), and more modes that LG's code knows
const VALUES={
  blackLevel: 'auto low high',
  colorGamut: 'auto native wide extended dynamic adobeRGB dci-p3',
  colorManagementColorSystem: 'red green blue cyan magenta yellow',
  dynamicColor: 'off low medium high user',
  dynamicContrast: 'off low medium high',
  energySaving: 'auto off min med max',
  expressionEnhancer: 'off detail highlight',
  gamma: 'low medium high1 high2 mediumHavingLevel',
  hdrDynamicToneMapping: 'on off HGIG',
  localDimming: 'off low medium high',
  logoLuminanceAdjust: 'off light strong',
  motionProOLED: 'off low medium high auto',
  mpegNoiseReduction: 'off low medium high auto',
  noiseReduction: 'off low medium high auto',
  peakBrightness: 'off low medium high',
  pictureMode: 'personalized hdrPersonalized dolbyHdrPersonalized vivid hdrVivid normal eco cinema hdrStandard hdrEco hdrCinemaBright hdrCinema sports game photo hdrGame filmMaker creator hdrCreator dolbyHdrCreator hdrFilmMaker dolbyHdrVivid dolbyHdrStandard dolbyHdrCinemaBright dolbyHdrCinema dolbyHdrGame expert1 expert2',
  smoothGradation: 'off low medium high',
  superResolution: 'off low medium high',
  truMotionMode: 'off cinemaClear natural smooth user clear',
  whiteBalanceColorTemperature: 'cool medium warm1 warm2 warm3',
  whiteBalanceMethod: '2 10 22 10code 22code',
  darkMode: 'off level1 level2',
  fpsCounter: 'off topLeft topRight bottomRight bottomLeft',
  gameGenre: 'Standard FPS RPG RTS Sports USER',
  inputOptimization: 'auto on',
  uhdDeepColor: 'off 4k',
  crosshair: 'off redCross greenCross redDot greenDot',
  arcPerApp: '16x9 original full_wide 4x3 vertZoom allDirZoom 32x9 32x12 twinZoom',
  justScan: 'auto on off',
  inputAudioFormatHDMI1: 'bitstream pcm',
  soundMode: 'personalized aiSoundPlus aiSound aiSound_soundbar standard movie news newsHigh sports music game game_rts game_fps dtsVirtualX custom bassBlast voiceEnhance bassBoost customEq',
  soundOutput: 'tv_speaker tv_speakerbar external_optical external_arc bt_soundbar wisa_speaker mobile_phone lineout builtin_soundbar headphone bt_audio tv_external_speaker tv_speaker_headphone tv_speaker_bluetooth tv_speakerbar_headphone tv_speaker_external_arc usb_speaker tv_speaker_optical_arc wow_cast tv_speaker_wow_cast flex_connector',
  soundOutputDigital: 'pcm auto passThrough',
  tvSetupConfiguration: 'stand wall_mount',
  volumeControl: 'low medium high',
  sleepTimer: 'off 10 20 30 60 90 120 180 240',
  pointerSize: 'small medium large',
  pointerSpeed: 'very_slow slow normal fast',
  screenSaverTimer: '3 10 20 30'
};
VALUES.pictureMode+=' hdrExternal hdrEffect dolbyHdrDarkAmazon wallScreen hdrBrightPJT'; VALUES.soundMode+=' pagode sertaWego brazilianPunk precision';
// Every TV lists these too, but LG's menu has no place for them on any, nor a name: they are never offered, see test/outputs.mjs
const NAMELESS=['tv_speakerbar','builtin_soundbar','bt_audio','tv_speakerbar_headphone','tv_speaker_optical_arc'];
const b=await browser();
for(const [n,mine,want] of [['this model does not have it',['picture.screenShift'],true],['the others do',[],false]]){ const p=await tv(b); await p.addInitScript(a=>{localStorage.quickMenu='{"language":"en"}';window.MENU_TV={absent:a}; let D;Object.defineProperty(window,'DEMO',{configurable:true,get:()=>D,set:v=>{D=v;v.settings.picture.screenShift={v:'on',a:['on','off']}}})},mine); await load(p,300); await p.evaluate(()=>{Menu.close();Menu.open('full')}); await p.waitForTimeout(500); await p.locator('#rail .tab').nth(await p.evaluate(()=>PAGES.findIndex(x=>x.id==='tv'))).click(); await p.waitForTimeout(400);
  const r=await p.evaluate(()=>[...document.querySelectorAll('#full .row')].find(e=>e.row?.spec.k==='screenShift').hidden); ok('Screen Move, '+n,r===want,r); await p.close(); }
{ const p=await tv(b); await load(p,100); const raw=await p.evaluate(([V,no])=>Object.entries(V).flatMap(([k,vs])=>vs.split(' ').map(v=>v.replace('_slow',' slow')).filter(v=>!no.includes(v)).map(v=>{let id=v; if(k==='pictureMode')id=v.replace(/^(dolbyHdr|hdr)([A-Z])/,(m,a,c)=>c.toLowerCase());
    const E=TEXTS.en, known=x=>(E.by[k]||{})[x]||E.values[x]; return known(id)||/^\d+(\.\d+)?$/.test(v)||v==='HGIG'||Labels.value(k,v)!==Labels.value('',v)?'':k+'.'+v})).filter(Boolean),[VALUES,NAMELESS]); ok('every choice has a name',!raw.length,raw);
  const say=(k,v,tvNames)=>p.evaluate(([k,v,n])=>{window.MENU_TV=n?{names:n}:{};Labels.use('en',()=>{});return Labels.value(k,v)},[k,v,tvNames]);
  is('Dolby Vision on that TV',await say('pictureMode','dolbyHdrCinema',{pictureMode:FMM}),'Filmmaker'); is('its other Cinemas stay',[await say('pictureMode','hdrCinema',{pictureMode:FMM}),await say('pictureMode','cinema',{pictureMode:FMM})],['Cinema','Cinema']);
  is('Eco, also in HDR',[await say('pictureMode','eco',{pictureMode:{eco:'autoSave'}}),await say('pictureMode','hdrEco',{pictureMode:{eco:'autoSave'}})],['Auto Power Save','Auto Power Save']);
  is('installed by an older version: as before',await say('pictureMode','dolbyHdrCinema'),'Cinema');
  is('names of LG’s own',[await say('colorGamut','dci-p3'),await say('pictureMode','dolbyHdrDarkAmazon'),await say('pictureMode','hdrExternal'),await say('logoLuminanceAdjust','strong'),await say('pointerSpeed','normal'),await say('soundMode','aiSoundPlus')],['Cinema','Cinema Home','Standard','High','Medium','AI Sound Pro']); await p.close(); }
// ---- they fit: each one as the current value, on the page, with the longest names a TV can have
await Promise.all(LANGUAGES.map(async l=>{ const p=await tv(b); await p.addInitScript(l=>{localStorage.quickMenu=JSON.stringify({language:l})},l); await load(p,300); await p.evaluate(()=>Menu.close()); await p.evaluate(()=>Menu.open('full')); await p.waitForTimeout(700);
  for(let i=0;i<10;i++){ await p.keyboard.press('ArrowDown'); await p.waitForTimeout(150); }   // every page is only there once it was opened
  const measure=where=>p.evaluate(([where,ks])=>{ const out=[], seen=new Set, was=Labels.value; let n=0; const by=TEXTS[document.documentElement.lang].by||{};
    document.querySelectorAll(where).forEach(v=>{const shut=v.hidden;v.hidden=false; v.querySelectorAll('.row').forEach(e=>{const s=e.row&&e.row.spec; if(!s||!ks[s.k]||e.hidden)return; const val=e.querySelector('.value'); if(!val||e.querySelector('.switch'))return; seen.add(s.k);
      for(const x of Object.keys(TEXTS.en.by[s.k]||{})){n++; const w=(by[s.k]||{})[x]||TEXTS.en.by[s.k][x]; Labels.value=(k,y)=>k===s.k?w:was(k,y); e.row.update(); if(!val.textContent.includes(w.replace(/^ISF /,'')))out.push('not shown '+w); if(isCut(val)||isCut(e.querySelector('.name')))out.push(where+' '+s.k+': '+w)}
      Labels.value=was; e.row.update()}); v.hidden=shut}); return [out,n,[...seen]] },[where,VALUES]);
  const full=await measure('#full .view'); await p.evaluate(()=>Menu.close()); await p.evaluate(()=>Menu.open()); await p.waitForTimeout(700); const small=await measure('#main'), cut=[...full[0],...small[0]];
  ok(l+': measured on the pages and in the quick menu',['pictureMode','colorGamut','truMotionMode','soundMode'].every(k=>full[2].includes(k))&&small[2].includes('pictureMode'),[full[1],full[2],small[1],small[2]]);
  ok(l+': all of them fit',!cut.length,cut); await p.close(); }));
await b.close(); done('MODES');
