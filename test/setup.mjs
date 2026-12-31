// What every test here needs. A failed check, or an error in a page, makes the whole test fail.
import path from 'path'; import fs from 'fs'; import vm from 'vm';
let bad=0; export const fail=(...x)=>{bad++;console.log(...x)};
export const HERE=process.env.PROJECT||path.join(import.meta.dirname,'..'), url='file://'+HERE+'/app/index.html';
// Every language of the list in app/languages.js, with its texts. A test for them takes the ones named on its command line, or all.
const read=(f,to)=>vm.runInNewContext(fs.readFileSync(HERE+'/app/'+f,'utf8'),to);
export const TEXTS={}, NAMES=(()=>{const w={};read('languages.js',{window:w,document:{currentScript:{src:''}}});return w.Languages.names})(), LANGUAGES=Object.keys(NAMES), asked=process.argv.length>2?process.argv.slice(2):LANGUAGES;
for(const l of LANGUAGES)read('languages/'+l+'.js',{TEXTS});
export const words=(l,part)=>({...TEXTS.en[part],...TEXTS[l][part]});
export const ok=(n,c,x='')=>c?console.log('ok  ',n):fail('FAIL',n,JSON.stringify(x));
// isCut, in the page: is the text of this element cut off? Exactly, because half a pixel too much already shows the dots.
// spare: room that has to be left on a computer that draws letters narrower than Linux, which GitHub and the TVs run on.
export const watch=p=>{p.on('pageerror',e=>fail('ERR',e.stack.slice(0,300))); p.addInitScript(linux=>{window.isCut=(e,spare=0)=>{const r=document.createRange();r.selectNodeContents(e);return e.scrollWidth>e.clientWidth||r.getBoundingClientRect().width>e.getBoundingClientRect().width-(linux?0:spare)+.01}},process.platform==='linux'); return p};
// ENGINE=firefox or webkit: another browser, for the page on the web. The TV has Chromium.
export const browser=async()=>(await import('playwright'))[process.env.ENGINE||'chromium'].launch();
export const tv=async b=>watch(await b.newPage({viewport:{width:1920,height:1080}}));
// The menu, and some time for the TV's answers. That time starts when the menu is there: a busy machine needs longer to load the page.
const shown=async(p,ms)=>{await p.waitForFunction(()=>document.body.classList.contains('open')&&document.querySelector('.focus')); await p.waitForTimeout(ms)};
export const load=async(p,ms,from=url)=>{await p.goto(from); await shown(p,ms)};
// What the menu wrote into mine/memory.js so far, and a restart of the TV: the page's storage is empty, and only such a file is left.
export const files=p=>p.evaluate(()=>DEMO.calls.filter(c=>/hbchannel.*exec/.test(c[0])&&/memory/.test(c[1].command)).map(c=>decodeURIComponent(escape(atob(/echo (\S+)/.exec(c[1].command)[1])))));
export const restart=async(p,file,ms)=>{await p.addInitScript(f=>{localStorage.clear();(0,eval)(f)},file); await p.reload(); await shown(p,ms)};
// The page again, with its storage. Chromium on a busy computer now and then starts a reloaded file:// page with an empty one, so it is handed over.
export const again=async p=>{await p.addInitScript(k=>Object.assign(localStorage,k),await p.evaluate(()=>({...localStorage}))); await p.reload()};
export const done=name=>{console.log(bad?bad+' PROBLEMS':name+' OK');process.exit(bad?1:0)};
