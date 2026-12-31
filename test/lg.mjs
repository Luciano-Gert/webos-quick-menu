/* What LG's own menus of webOS 26 (settings and Game Optimizer) look at before each of our rows can be used. Written from LG's code,
   not from app/pages.js: test/limits.mjs compares the two. For a new row, look it up in LG's code first, also in what is
   around it: a whole page or block can be closed, and the row itself says nothing about that. */
const LOCK=['picture.isfMode','picture.pictureMode','other.oledCareMode'], GAME=['other.gameMode'], OUT=['sound.soundOutput'], SYNC=['sound.avSync','sound.avSyncBypassInput','sound.soundOutput'];
export const RULES=new Map; const rule=(looks,...ids)=>{for(const id of ids){if(RULES.has(id))throw new Error('twice: '+id);RULES.set(id,[...looks].sort())}};
const pic=(looks,names)=>rule([...LOCK,...looks],...names.split(' ').map(n=>'picture.'+n));
// Advanced Settings > Brightness, Color, Clarity
pic(['picture.brightnessActive'],'contrast brightness hdrDynamicToneMapping peakBrightness localDimming dynamicContrast expressionEnhancer gamma nearBlackDetail blackLevel filmmakerAmbientLight');
pic(['picture.brightnessActive','picture.energySaving'],'backlight'); pic(['picture.brightnessActive','picture.gamma'],'gammaLevel');
pic(['picture.colorActive'],'color tint colorTemperature colorGamut dynamicColor whiteBalanceMethod wbPoint wbRed wbGreen wbBlue wbLuminance');
pic(['picture.colorActive','picture.dynamicColor'],'colorManagementColorSystem cmsSaturation cmsHue cmsLuminance');
pic(['picture.clarityActive'],'sharpness truMotionMode realCinema superResolution dolbyPrecisionDetail noiseReduction mpegNoiseReduction smoothGradation');
pic(['picture.clarityActive','picture.truMotionMode'],'truMotionJudder truMotionBlur motionPro motionProOLED');   // one block, only there for "user"
rule(['other.oledCareMode'],'picture.eyeComfortMode','picture.filmMakerMode','picture.autoCreatorMode');   // on the page Advanced Settings itself
rule([...LOCK,'picture.applyToAllInput'],'act.copyAll'); rule([...LOCK,'picture.pictureReset'],'act.resetPicture');
rule(OUT,'sound.audioBalance','sound.tvSetupConfiguration','sound.autoVolume','sound.supportATMOS','sound.eArcSupport'); rule([...OUT,'sound.lgSoundSync'],'sound.soundOutputDigital');
rule(SYNC,'sound.avSync','sound.avSyncSpeaker');
rule(GAME,...'gameOptimization inputOptimization enableALLM gameGenre blackStabilizer whiteStabilizer darkMode fpsCounter crosshair enableQFT freesync enable144HzBooster'.split(' ').map(n=>'other.'+n));
rule([...GAME,'sound.soundMode'],'sound.aigamesound');   // up to 2025; later models look at the picture mode, see test/limits.mjs
rule([...GAME,'other.gameOptimization','other.freesync'],'other.lowLevelAdjustment');
rule(['other.enableDolbyVision'],'other.enableDolbyVisionPC');
rule([...GAME,...LOCK],...'gameAdjustContrast gameBlackLevel gameColorDepth gameSharpness'.split(' ').map(n=>'other.'+n));
// Only what the TV itself says counts for these. The picture mode is always there, on purpose: see freeMode in app/tv.js
rule([],'picture.pictureMode','aspectRatio.arcPerApp','aspectRatio.justScan','picture.energySaving','sound.soundMode','sound.soundOutput',...[1,2,3,4].map(n=>'sound.inputAudioFormatHDMI'+n),'sound.tvPowerSound','network.wolwowlOnOff','other.qmsVrr',
  'time.sleepTimer','picture.screenShift','picture.logoLuminanceAdjust','option.screenSaverTimer','other.simplinkEnable','other.simplinkAutoPowerOn','other.uhdDeepColor',...[1,2,3,4].map(n=>'other.444BypassHDMI'+n),'option.quickStartMode','time.autoOff15Min','option.standByLight','option.pointerSpeed','option.pointerSize');
// Settings of the TV that LG's menus of webOS 26 do not offer, so there is no rule to follow. These colours are together with the others
export const ABSENT=['sound.volumeControl','other.lgLogoDisplay',...[1,2,3,4].flatMap(n=>['other.gameOptimizationHDMI'+n,'other.uhdDeepColorHDMI'+n])];
rule([],...ABSENT); export const OURS=['picture.skinColor','picture.grassColor','picture.skyColor','picture.whiteBalanceColorTemperature']; pic(['picture.colorActive'],OURS.map(x=>x.slice(8)).join(' '));
/* What they write beside a row: that something of this picture mode, or of this game genre, was changed */
const STEPS='other.gameAdjustContrast other.gameBlackLevel other.gameColorDepth other.gameSharpness other.blackStabilizer other.whiteStabilizer'.split(' ');
export const markOf=id=>id==='picture.energySaving'?'energySavingModified':STEPS.includes(id)?'gameSettingModified':/^picture\./.test(id)&&(RULES.get(id)||[]).some(n=>/^picture\.(brightness|color|clarity)Active$/.test(n))?'pictureSettingModified':undefined;
/* Every value these can have, as a TV with webOS 26 answers: a condition that waits for any other never works. */
const ONOFF=['on','off'], YESNO=[true,false];
export const VALUES={'picture.brightnessActive':YESNO,'picture.colorActive':YESNO,'picture.clarityActive':YESNO,'picture.isfMode':['none','day','night'],'picture.energySaving':['auto','off','min','med','max'],'picture.truMotionMode':['off','cinemaClear','natural','smooth','user','clear'],
  'picture.gamma':['low','medium','high1','high2','mediumHavingLevel'],'picture.dynamicColor':['off','low','medium','high','user'],'other.oledCareMode':['off','comfortCare','cinemaCare','kidsCare'],'other.gameMode':ONOFF,'other.gameOptimization':ONOFF,'other.freesync':ONOFF,'other.enableDolbyVision':ONOFF,'sound.lgSoundSync':ONOFF,'sound.avSync':ONOFF,'sound.avSyncBypassInput':ONOFF,
  'sound.soundMode':['personalized','aiSoundPlus','aiSound','aiSound_soundbar','standard','movie','news','newsHigh','sports','music','game','game_rts','game_fps','dtsVirtualX','custom','bassBlast','voiceEnhance','bassBoost','customEq'],
  'sound.soundOutput':['tv_speaker','tv_speakerbar','external_optical','external_arc','bt_soundbar','wisa_speaker','mobile_phone','lineout','builtin_soundbar','headphone','bt_audio','tv_external_speaker','tv_speaker_headphone','tv_speaker_bluetooth','tv_speakerbar_headphone','tv_speaker_external_arc','usb_speaker','tv_speaker_optical_arc','wow_cast','tv_speaker_wow_cast','flex_connector']};
/* The rows of app/pages.js with their conditions, and what is wrong with them. Also used on the Mac with the real TV. */
export const rowsOf=w=>{const all=new Map; for(const r of [...w.PAGES.flatMap(p=>p.rows),...w.QUICK.rows])if(!/^(menu|net|ambient)$/.test(r.c)&&(r.k||w.limits(r,false).length))all.set(w.specId(r),r); return all};
const full=(id,n)=>/[.@]/.test(n)?n.replace('@','.'):id.split('.')[0]+'.'+n;
export const looksAt=(w,id,r)=>[...new Set(w.limits(r,false).flatMap(l=>l.needs.map(n=>full(id,n))))].filter(n=>!/avSync(Speaker|Spdif|Wisa|Bt)/.test(n)).sort();   // the delays are only which key the row stands for
export const problems=(w,values=VALUES)=>{ const bad=[], rows=rowsOf(w);
  for(const [id,r] of rows){ if(!RULES.has(id)){bad.push(id+': a new row. Look up in LG’s menus when it can be used, and write it down in test/lg.mjs');continue} const now=looksAt(w,id,r), want=RULES.get(id), less=want.filter(x=>!now.includes(x)), more=now.filter(x=>!want.includes(x)); if(less.length)bad.push(id+': LG looks at '+less+', the menu does not'); if(more.length)bad.push(id+': the menu looks at '+more+', LG does not'); const note=(w.marks(r)||{}).k; if(note!==markOf(id))bad.push(id+': LG notes a change in '+markOf(id)+', the menu in '+note); }
  // The conditions of a row are tried with every value the TV can give: each thing they look at has to make a difference somewhere
  for(const [id,r] of rows){ const list=w.limits(r,false);
    const needs=[...new Set(list.flatMap(l=>l.needs.map(n=>full(id,n))))].filter(n=>values[n]||n==='picture.pictureMode'||/applyToAll|pictureReset/.test(n));
    const states=needs.map(n=>{const vs=n==='picture.pictureMode'?['expert1','cinema']:n==='sound.avSyncBypassInput'?[...values[n],undefined]:values[n]||[undefined]; return vs.flatMap(v=>/gamma$|avSync|applyToAll|pictureReset/.test(n)?[[v,true],[v,false]]:[[v,true]])});
    const answer=pick=>{ const v={},d={}; for(const c of ['picture','other','sound']){v[c]={};d[c]={}} v.other.gameInput='hdmi1'; needs.forEach((n,i)=>{const [c,k]=n.split('.'), [x,active]=pick[i]; v[c][k]=k==='isfMode'?{expert1:x}:k==='gameMode'?{hdmi1:x}:x; d[c][k]={active,values:values[n]||[]}}); const c=id.split('.')[0]; return list.some(l=>l.off(v[c],d[c],v,d)) };
    let all=[[]]; for(const s of states)all=all.flatMap(a=>s.map(x=>[...a,x])); const result=new Map(all.map(a=>[JSON.stringify(a),answer(a)]));
    needs.forEach((n,i)=>{ if(!all.some(a=>states[i].some(x=>{const b=[...a];b[i]=x;return result.get(JSON.stringify(b))!==result.get(JSON.stringify(a))})))bad.push(id+': its condition for '+n+' never applies, with any value the TV has') });
  }
  return bad };
