// What every test here needs. A failed check, or an error in a page, makes the whole test fail.
import path from 'path';
let bad=0; export const fail=(...x)=>{bad++;console.log(...x)};
export const HERE=process.env.PROJECT||path.join(import.meta.dirname,'..'), url='file://'+HERE+'/app/index.html';
export const ok=(n,c,x='')=>c?console.log('ok  ',n):fail('FAIL',n,JSON.stringify(x));
export const watch=p=>{p.on('pageerror',e=>fail('ERR',e.stack.slice(0,300)));return p};
export const browser=async()=>(await import('playwright')).chromium.launch();
export const tv=async b=>watch(await b.newPage({viewport:{width:1920,height:1080}}));
// What the menu wrote into mine/memory.js so far, and a restart of the TV: the page's storage is empty, and only such a file is left.
export const files=p=>p.evaluate(()=>DEMO.calls.filter(c=>/hbchannel.*exec/.test(c[0])&&/memory/.test(c[1].command)).map(c=>decodeURIComponent(escape(atob(/echo (\S+)/.exec(c[1].command)[1])))));
export const restart=async(p,file,ms)=>{await p.addInitScript(f=>{localStorage.clear();(0,eval)(f)},file); await p.reload(); await p.waitForTimeout(ms)};
export const done=name=>{console.log(bad?bad+' PROBLEMS':name+' OK');process.exit(bad?1:0)};
