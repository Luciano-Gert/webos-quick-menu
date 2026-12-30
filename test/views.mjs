// The quick menu's views: normal, playing with and without a variable frame rate, and what the info line says.
import {asked, ok, browser, tv, load, done} from './setup.mjs';
const b=await browser();
const HDR={hdrType:'HDR10',allmEnabled:1}, V=(h,hz,i)=>({sink:'MAIN',connected:true,connectedSource:'HDMI',width:h*16/9,height:h,frameRate:hz,videoInfo:i});
const CASES={
 film:{fg:1,video:V(2160,60,{hdrType:'dolbyVision'}),audio:'AUDIO_CODEC_MAT_ATMOS',mode:'cinema',line:'4K 60Hz|Dolby Vision|Dolby Atmos',rows:'OLED brightness,Picture,Sound,Screen off,Sleep timer'},
 sdr:{fg:1,video:V(2160,60,{hdrType:'none'}),mode:'expert1',line:'4K 60Hz|SDR|PCM',rows:'OLED brightness,Picture,Sound,Screen off,Sleep timer'},
 vrr:{fg:2,video:V(2160,120,HDR),vrr:'vrr',fps:119,mode:'hdrGame',range:'hdrALLM',line:'4K|HDR10|VRR|Low latency',hero:'119/120',rows:'Picture,Tone mapping,Dark areas,Brightness,Game genre,Input delay,FPS counter,Sound'},
 quiet:{fg:2,video:V(2160,120,HDR),vrr:'vrr',fps:119,mode:'hdrGame',range:'hdrALLM',own:{counters:'off'},line:'4K 120Hz|HDR10|VRR',rows:'Picture,Tone mapping,Dark areas,Brightness,Game genre,Input delay,FPS counter,Sound'},
 quietest:{fg:4,video:V(1440,120,{hdrType:'dolbyVision',allmEnabled:1}),vrr:'freesync',fps:104,mode:'hdrGame',range:'hdrALLM',own:{counters:'off'},line:'1440p 120Hz|Dolby Vision|FreeSync',rows:'Picture,Tone mapping,Dark areas,Brightness,Game genre,Input delay,FPS counter,Sound'},
 novrr:{fg:2,video:V(2160,60,HDR),mode:'hdrGame',range:'hdrALLM',line:'4K 60Hz|HDR10|Low latency',rows:'Picture,Tone mapping,Dark areas,Brightness,Game genre,Input delay,FPS counter,Sound'},
 switch1:{fg:4,video:V(1080,60,{hdrType:'none'}),mode:'game',line:'1080p 60Hz|SDR',rows:'Picture,Dark areas,Brightness,Game genre,Input delay,FPS counter,Sound'},
 switch2:{fg:4,video:V(1440,120,HDR),vrr:'freesync',fps:104,mode:'hdrGame',range:'hdrALLM',line:'1440p|HDR10|FreeSync|Low latency',hero:'104/120',rows:'Picture,Tone mapping,Dark areas,Brightness,Game genre,Input delay,FPS counter,Sound'}
};
for(const lang of asked) for(const pins of [0,3]) for(const [n,o] of Object.entries(CASES)){
 const p=await tv(b);
 await p.addInitScript(([lang,pins,o])=>{localStorage.quickMenu=JSON.stringify({language:lang,pins:['picture.contrast','picture.colorTemperature','other.darkMode'].slice(0,pins),...o.own});let D;Object.defineProperty(window,'DEMO',{get:()=>D,set:v=>{D=v;v.fg='com.webos.app.hdmi'+o.fg;v.video=o.video;v.vrr=o.vrr||'off';v.fps=o.fps||60;v.audio=o.audio||'AUDIO_CODEC_PCM';v.range=o.range||'sdr';v.every=30;if(v.settings.picture.pictureMode){v.settings.picture.pictureMode.v=o.mode;delete v.settings.picture.hdrDynamicToneMapping.off}}})},[lang,pins,o]);
 await load(p,0); await p.addStyleTag({content:'html{background:linear-gradient(120deg,#e8b070,#7a4a68 45%,#23405e)!important}'}); await p.waitForTimeout(1300);
 const s=await p.evaluate(()=>{const t=e=>e.textContent,m=document.querySelector('#main'),h=document.querySelector('#hero');return{line:[...document.querySelector('#line').children].map(e=>t(e)||e.querySelector('img').alt).join('|'),hero:h.hidden?undefined:[...h.querySelectorAll('b')].map(t).join('/'),rows:[...m.querySelectorAll('.row:not([hidden]) .name')].map(t).join(),h:m.scrollHeight-m.clientHeight,line_gap:document.querySelector('#line').getBoundingClientRect().top-Math.max(...[...m.querySelectorAll('.row:not([hidden])')].map(e=>e.getBoundingClientRect().bottom)),over:[...m.querySelectorAll('.name,.value')].filter(e=>e.offsetParent&&isCut(e)).map(t),wide:[...m.querySelectorAll('#line')].filter(e=>e.scrollWidth>e.clientWidth).length,time:t(document.querySelector('.time'))}});
 const id=[lang,n,pins+' pins'].join(' ');
 if(lang==='en'&&!pins){ok(id+' line',s.line===o.line,s.line);ok(id+' readout',s.hero===o.hero,s.hero);ok(id+' rows',s.rows===o.rows,s.rows); ok(id+' the screen can be turned off',o.rows.includes('Screen off')||await p.evaluate(()=>[...document.querySelectorAll('#full .act-screenOff')].length===1&&PAGES.find(x=>x.id==='tv').rows.some(r=>r.act==='screenOff')))}
 ok(id+' fits',s.h<=0&&s.line_gap>=0&&!s.over.length&&!s.wide,s); ok(id+' clock',/^\d\d:\d\d/.test(s.time),s.time);
 if(process.env.SHOTS)await p.screenshot({path:`${process.env.SHOTS}/v-${lang}-${n}-${pins}.png`,clip:{x:0,y:0,width:540,height:1080}});
 const cut=[]; for(let i=0;i<14;i++){await p.keyboard.press('ArrowDown'); cut.push(...await p.evaluate(()=>[...document.querySelectorAll('#main .focus .name,#main .focus .value')].filter(e=>e.offsetParent&&isCut(e)).map(e=>e.textContent)))}
 ok(id+' fits when selected',!cut.length,[...new Set(cut)]); await p.close();
}
// The fullest game view: every added setting applies there, and the TV info line is on. Liquid Glass has a layout of its own.
for(const lang of asked) for(const theme of ['black','liquid']) for(const vrr of ['vrr','off']) for(const pins of [0,1,2,3]){
 const p=await tv(b);
 await p.addInitScript(([lang,theme,pins,vrr])=>{localStorage.quickMenu=JSON.stringify({language:lang,theme,tvInfo:'on',pins:['picture.colorTemperature','other.darkMode','other.whiteStabilizer'].slice(0,pins)});let D;Object.defineProperty(window,'DEMO',{get:()=>D,set:v=>{D=v;v.fg='com.webos.app.hdmi2';v.vrr=vrr;v.video.videoInfo.hdrType='HDR10';v.range='hdrALLM';v.every=30;if(v.settings.picture.pictureMode){v.settings.picture.pictureMode.v='hdrGame';delete v.settings.picture.hdrDynamicToneMapping.off}}})},[lang,theme,pins,vrr]);
 await load(p,1300); if(process.env.SHOTS&&lang===asked[0])await p.screenshot({path:`${process.env.SHOTS}/full-${theme}-${vrr}-${pins}.png`,clip:{x:0,y:0,width:540,height:1080}});
 const s=await p.evaluate(()=>{const m=document.querySelector('#main'),r=[...m.querySelectorAll('.row:not([hidden])')],y=e=>e.getBoundingClientRect();return{pinned:r.filter(e=>e.row.spec.pinned).length,h:m.scrollHeight-m.clientHeight,row:Math.min(...r.map(e=>y(e).height)),gap:y(document.querySelector('#line')).top-Math.max(...r.map(e=>y(e).bottom)),about:!document.querySelector('#about').hidden}});
 ok([lang,theme,'fullest game view',vrr,pins,'pins fits'].join(' '),s.pinned===pins&&s.h<=0&&s.gap>=0&&s.about,s); await p.close();
}
// The longest picture and sound mode, beside their names: not cut, and not when selected either.
for(const lang of asked){ const p=await tv(b);
 await p.addInitScript(lang=>{localStorage.quickMenu=JSON.stringify({language:lang});let D;Object.defineProperty(window,'DEMO',{get:()=>D,set:v=>{D=v;v.fg='com.webos.app.hdmi4';if(v.settings.picture.pictureMode){v.settings.picture.pictureMode.v='game';v.settings.sound.soundMode.v='game'}}})},lang); await load(p,900);
 const cut=await p.evaluate(()=>[...document.querySelectorAll('#main .row:not([hidden])')].filter(e=>/^(pictureMode|soundMode)$/.test(e.row.spec.k)).flatMap(e=>['','focus'].flatMap(c=>{if(c)e.classList.add(c);const r=[...e.querySelectorAll('.name,.value')].filter(x=>isCut(x)).map(x=>c+' '+x.textContent);if(c)e.classList.remove(c);return r})));
 ok(lang+' game mode names fit',!cut.length,cut); await p.close(); }
// Fonts that arrive after the menu has measured its names: it measures again, and nothing stays cut.
await Promise.all(asked.map(async lang=>{ const p=await tv(b); await p.route(u=>/\/fonts\//.test(u.href),async r=>{await new Promise(n=>setTimeout(n,900)); await r.continue()});
 await p.addInitScript(lang=>{localStorage.quickMenu=JSON.stringify({language:lang});let D;Object.defineProperty(window,'DEMO',{get:()=>D,set:v=>{D=v;v.fg='com.webos.app.hdmi2';v.vrr='vrr';v.every=30;v.range='hdrALLM';if(v.settings.picture.pictureMode){v.settings.picture.pictureMode.v='hdrGame';delete v.settings.picture.hdrDynamicToneMapping.off}}})},lang);
 await load(p,300); await p.waitForFunction(()=>[...document.fonts].filter(f=>f.family==='Outfit'||f.weight==='normal').every(f=>f.status==='loaded')); await p.waitForTimeout(500);
 const cut=new Set; for(let i=0;i<14;i++){await p.keyboard.press('ArrowDown'); (await p.evaluate(()=>[...document.querySelectorAll('#main .focus .name,#main .focus .value')].filter(e=>e.offsetParent&&isCut(e)).map(e=>e.textContent))).forEach(x=>cut.add(x))}
 ok(lang+' names fit when the fonts come late',!cut.size,[...cut]); await p.close(); }));
// Out of the game picture mode from the quick menu itself, and back into it: the same row stays selected.
{ const p=await tv(b); await p.addInitScript(()=>{localStorage.quickMenu=JSON.stringify({language:'en'});let D;Object.defineProperty(window,'DEMO',{get:()=>D,set:v=>{D=v;v.fg='com.webos.app.hdmi4';v.every=30;if(v.settings.picture.pictureMode)v.settings.picture.pictureMode.v='game'}})}); await load(p,1300);
 const at=()=>p.evaluate(()=>[document.querySelector('.focus .name')?.textContent,document.querySelector('#main').classList.contains('game'),DEMO.settings.picture.pictureMode.v]);
 for(let i=0;i<6&&(await at())[0]!=='Picture';i++)await p.keyboard.press('ArrowDown');
 const list=await p.evaluate(()=>document.querySelector('.focus').row.values()), i=list.indexOf('game'), [there,back]=i>0?['ArrowLeft','ArrowRight']:['ArrowRight','ArrowLeft'];
 let s=await at(); ok('picture mode is in the game view',s[0]==='Picture'&&s[1],s);
 await p.keyboard.press(there); await p.waitForTimeout(1500); s=await at(); ok('out of the game mode',s[0]==='Picture'&&!s[1]&&s[2]===list[i>0?i-1:1],s);
 await p.keyboard.press(back); await p.waitForTimeout(1500); s=await at(); ok('and back into it',s[0]==='Picture'&&s[1]&&s[2]==='game',s); await p.close(); }
// The large numbers, turned off and on again from the menu's own page during a game. Older TVs have the switch only while they show the signal.
for(const [older,theme] of [[false,'black'],[false,'liquid'],[true,'black']]){ const p=await tv(b), id=older?'older TV:':theme+':'; await p.addInitScript(([older,theme])=>{if(!localStorage.quickMenu)localStorage.quickMenu=JSON.stringify({language:'en',theme});let D,T;if(older)Object.defineProperty(window,'TV',{configurable:true,get:()=>T,set:x=>{T=x;x.older=true}});Object.defineProperty(window,'DEMO',{get:()=>D,set:v=>{D=v;v.version='1.6.5';v.fg='com.webos.app.hdmi2';v.vrr='vrr';v.fps=119;v.every=30;v.range='hdrALLM';if(v.settings.picture.pictureMode)v.settings.picture.pictureMode.v='hdrGame'}})},[older,theme]); await load(p,1300);
 const K=async(k,ms=250)=>{await p.keyboard.press(k);await p.waitForTimeout(ms)}, shown=()=>p.evaluate(()=>!document.querySelector('#hero').hidden), there=k=>p.evaluate(k=>[...document.querySelectorAll('#full .row:not([hidden])')].some(e=>e.row.spec.c==='menu'&&e.row.spec.k===k),k), fresh=()=>p.evaluate(()=>[...document.querySelectorAll('#full .row')].find(e=>e.row.spec.k==='counters').classList.contains('fresh'));
 const page=async()=>{await p.evaluate(()=>document.querySelector('.gear').press());await p.waitForTimeout(400);await p.locator('#rail .tab').nth(await p.evaluate(()=>PAGES.findIndex(x=>x.id==='menu'))).click();await p.waitForTimeout(300)}, flip=async k=>{for(let i=0;i<20&&await p.evaluate(()=>document.querySelector('.focus').row?.spec.k)!==k;i++)await K('ArrowDown',60);await K('Enter')}, back=async()=>{for(let i=0;i<4&&await p.evaluate(()=>!document.querySelector('#full').classList.contains('away'));i++)await K('Escape');await p.waitForTimeout(500)};
 if(older){ ok(id+' no numbers and no mark at first',!await shown()&&!await fresh()); await page(); ok(id+' no switch without the signal',!await there('counters')); await flip('signal'); await p.waitForTimeout(500); ok(id+' with the signal it is there',await there('counters')); await back() }
 else ok(id+' the switch is marked as new',await fresh());
 ok(id+' the numbers are on',await shown()); await page(); await flip('counters'); await back(); ok(id+' and off',!await shown()); await p.evaluate(()=>Menu.close()); await p.waitForTimeout(400); await p.evaluate(()=>Menu.open()); await p.waitForTimeout(900); ok(id+' the next time too',!await shown());
 if(process.env.SHOTS)await p.screenshot({path:`${process.env.SHOTS}/quiet-${older?'older':theme}.png`,clip:{x:0,y:0,width:560,height:1080}});
 await page(); if(process.env.SHOTS)await p.screenshot({path:`${process.env.SHOTS}/page-${older?'older':theme}.png`,clip:{x:0,y:0,width:760,height:1080}}); await flip('counters'); await back(); ok(id+' and on again',await shown()&&await p.evaluate(()=>document.querySelector('#hero b').textContent)==='119'); if(process.env.SHOTS)await p.screenshot({path:`${process.env.SHOTS}/loud-${older?'older':theme}.png`,clip:{x:0,y:0,width:560,height:1080}}); await p.close(); }
// Every setting that can be pinned, with its short name, a few at a time: beside its value, and with its arrows when selected.
// A slider needs no spare room: the menu hides it when the name is too long.
await Promise.all(asked.map(async lang=>{ const p=await tv(b); await load(p,300); const cut=new Set, seen=new Set, ids=await p.evaluate(()=>[...new Set([].concat(...PAGES.map(x=>x.rows)).filter(r=>r.k&&!r.map&&!/^(menu|net)$/.test(r.c)&&r.k!=='pictureMode').map(r=>r.c+'.'+r.k))]);
 for(let i=0;i<ids.length;i+=5){ await p.evaluate(([language,pins])=>{localStorage.quickMenu=JSON.stringify({language,pins})},[lang,ids.slice(i,i+5)]); await load(p,250);
  const r=await p.evaluate(()=>[...document.querySelectorAll('#main .row:not([hidden])')].filter(e=>e.row.spec.pinned).map(e=>{const long=()=>[...e.querySelectorAll('.name,.value')].some(x=>x.offsetParent&&isCut(x,x.matches('.name')&&!e.querySelector('.track')?5:0));let bad=long();const was=e.className;e.classList.add('focus');bad=long()||bad;e.className=was;return[e.row.spec.k,bad&&e.textContent]}));
  for(const [k,t] of r){seen.add(k);if(t)cut.add(k+': '+t)} }
 ok(lang+' pinned settings fit, '+seen.size+' of '+ids.length+' are there',!cut.size&&seen.size>30,[...cut]); await p.close(); }));
await b.close(); done('VIEWS');
