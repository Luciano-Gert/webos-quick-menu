// The names typed in Glasshouse, in the menu as well: node test/names.mjs   (needs playwright)
import {HERE, ok, browser, tv, load, done} from './setup.mjs'; import fs from 'fs'; import os from 'os'; import path from 'path'; import {spawnSync} from 'child_process';
const T=fs.mkdtempSync(path.join(os.tmpdir(),'names-')), G=T+'/tvweb'; fs.mkdirSync(G); for(const d of ['app','tools'])fs.cpSync(path.join(HERE,d),T+'/'+d,{recursive:true,filter:f=>!/app\/mine/.test(f)}); fs.mkdirSync(T+'/app/mine');
const run=()=>spawnSync('node',[T+'/tools/inputs.js','names'],{env:{...process.env,GLASSHOUSE:G},encoding:'utf8'}).stdout.trim(), home=o=>fs.writeFileSync(G+'/home.json',typeof o==='string'?o:JSON.stringify(o)), file=()=>fs.readFileSync(T+'/app/mine/names.js','utf8');
ok('no Glasshouse: no names',run()==='changed'&&/= \{\};/.test(file())); ok('and nothing new after that',run()==='same');
home({deviceNames:{hdmi2:'PC','hdmi3:switch2-game':'Switch 2',hdmi4:'PlayStation 5',appletv:'x'},order:[]}); ok('taken over',run()==='changed'&&/"HDMI_2":"PC","HDMI_3":"Switch 2","HDMI_4":"PlayStation 5"\}/.test(file()),file());
home({deviceNames:{hdmi2:'PC','hdmi3:switch2-game':'Switch 2',hdmi4:'PlayStation 5'},order:['new']}); ok('something else saved: not new',run()==='same');
home('{"deviceNames":{"hdmi2":"</script>'); ok('a broken file does no harm',run()==='changed'&&/= \{\};/.test(file())); home({deviceNames:{hdmi2:'</script><b>'}}); run(); ok('nothing gets out of the text',!/</.test(file()),file());
const b=await browser(), names={HDMI_2:'PC',HDMI_3:'Switch 2',HDMI_4:'PlayStation 5'}, look=p=>p.evaluate(()=>[...document.querySelectorAll('.input:not(.free)')].map(e=>[e.querySelector('.name').textContent,e.firstChild.logo.replace(/logos\/|\.\w+$/g,'')].join('=')).join());
const start=async(theme,n,mine)=>{const p=await tv(b); await p.addInitScript(([t,n,m])=>{localStorage.quickMenu=JSON.stringify({language:'en',theme:t}); if(n)window.MENU_NAMES=n; if(m)window.MENU_MINE=m; Object.defineProperty(window,'DEMO',{configurable:true,set(v){v.names=['Apple TV','HDMI 2','Switch2 Game Console','PlayStation 5'];Object.defineProperty(window,'DEMO',{value:v,writable:true})}})},[theme,n,mine]); await load(p,700); const r=await look(p); await p.close(); return r};
let r=await start('black',null); ok('without them: what the TV says, Switch2 in one word too',r==='Apple TV=appletv,HDMI 2=hdmi,Nintendo Switch=switch,PlayStation 5=ps5',r);
for(const t of ['black','glass','liquid']){ r=await start(t,names); ok(t+': with them their names, and the logos that go with them',r==='Apple TV=appletv,PC=pc,Switch 2=switch,PlayStation 5=ps5',r); }
r=await start('black',{HDMI_1:'Den'}); ok('a name that tells nothing keeps the logo of the device',r.startsWith('Den=appletv,'),r);
r=await start('black',names,{HDMI_2:{name:'Tower',preset:'mac'}}); ok('the logo page goes first',r==='Apple TV=appletv,Tower=mac,Switch 2=switch,PlayStation 5=ps5',r);
for(const k of ['appletv','ps5','switch','mac','pc'])for(const x of ['png','astc'])ok(k+'.'+x+': its black screen',fs.existsSync(path.join(HERE,'splash/presets',k+'.'+x)));
const size=f=>fs.readFileSync(path.join(HERE,'splash/presets',f)), A=size('mac.astc'), P=size('pc.astc'); ok('that of the PC in the format of the others',A.length===P.length&&A.slice(0,16).equals(P.slice(0,16)));
await b.close(); fs.rmSync(T,{recursive:true}); done('NAMES');
