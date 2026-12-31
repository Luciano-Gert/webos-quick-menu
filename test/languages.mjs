// Every language: complete, nothing in it that the menu does not know, and all its letters in our fonts.   node test/languages.mjs
import {HERE, NAMES, LANGUAGES, TEXTS, ok, browser, tv, load, done} from './setup.mjs'; import fs from 'fs';
// The same everywhere: brands, standards and numbers. Whatever else is left out would show up in English.
const SAME=/^names\.(bluetooth|wifi|dns|hours|hz|truMotionMode|motionProOLED|motionPro|realCinema|justScan|supportATMOS|eArcSupport|freesync|simplinkEnable|uhdDeepColor|hdmi|enableDolbyVisionPC|quickStartMode)$/;
const flat=(o,at='')=>Object.entries(o).flatMap(([k,v])=>v&&typeof v==='object'&&!Array.isArray(v)?flat(v,at+k+'.'):[at+k]), EN=flat(TEXTS.en), known=new Set([...EN,'min','logoPage.This picture cannot be used.']);
// Values intentionally left to English. See CZECH.md for the translation checklist.
const shared = {
  cs: ['16:9','4:3','4K','PCM','HDMI ARC','Bluetooth','TV + Bluetooth','TV + HDMI ARC','WOWCAST','TV + WOWCAST','WiSA','LG Sound Sync','USB','FlexConnect',
    'Eco','Filmmaker','sRGB','Adobe RGB','21:9','14:9','32:9','32:12','AI Sound Pro','AI Sound','DTS Virtual:X','Pagode','Sertanejo',
    '1.9','2.2','2.4','BT.1886','Liquid Glass','UiUi Glass','Level','Router','Cloudflare','Quad9','AdGuard','Google']
};
const slots=s=>(s.match(/\{\w+\}/g)||[]).sort().join();
function check(source,translation,allowed,at=''){
  const issues=[];
  for(const [key,value] of Object.entries(source)){
    const path=at+key, local=translation?.[key];
    if(typeof value==='object') issues.push(...check(value,local,allowed,path+'.'));
    else if(local===undefined){
      if(allowed && /^(values|by)\./.test(path) && !allowed.includes(value)) issues.push('Translate '+path+' = '+value);
    }else if(typeof local!=='string'||!local.trim()) issues.push('Empty or invalid '+path);
    else if(slots(local)!==slots(value)) issues.push(path+' expected ['+slots(value)+'], got ['+slots(local)+']');
  }
  return issues;
}
ok('a file for each language in the list, and no other',fs.readdirSync(HERE+'/app/languages').sort().join()===LANGUAGES.map(l=>l+'.js').sort().join());
ok('the English look notes include {n}',['lookOwn','lookNone'].every(k=>TEXTS.en.help[k].includes('{n}')));
for(const l of LANGUAGES){ const has=flat(TEXTS[l]);
  const strange=has.filter(k=>!known.has(k)&&!(k.startsWith('short.')&&known.has('names.'+k.slice(6)))&&!k.startsWith('by.band.')&&!(k.startsWith('by.')&&known.has('values.'+k.split('.').pop()))); ok(l+': nothing unknown',!strange.length,strange);
  const need=[...known].filter(k=>/^(names|help|installer|logoPage)\.|^(hold|unhold|home)$/.test(k)&&!SAME.test(k)), missing=need.filter(k=>!has.includes(k)); ok(l+': complete',l==='en'||!missing.length,missing);
  ok(l+': all the advice about pictures',TEXTS[l].logoPage.tips.length===TEXTS.en.logoPage.tips.length&&TEXTS[l].logoPage.tips.every(t=>t.length===2));
  const issues=check(TEXTS.en,TEXTS[l],shared[l]);
  ok(l+': values and placeholders',!issues.length,issues); }
// Which fonts the browser really takes for the letters: only ours
const b=await browser(), p=await b.newPage(), cdp=await p.context().newCDPSession(p); await p.goto('file://'+HERE+'/app/index.html'); await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
const others=async(font,text)=>{ await p.evaluate(async([f,t])=>{const e=document.querySelector('#letters')||document.body.appendChild(document.createElement('p')); e.id='letters'; e.style.cssText='visibility:visible;font:'+f; e.textContent=t; await document.fonts.load(f,t); await document.fonts.ready},[font,text]);
  const {root}=await cdp.send('DOM.getDocument'), {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector:'#letters'}); return (await cdp.send('CSS.getPlatformFontsForNode',{nodeId})).fonts.filter(f=>!f.isCustomFont).map(f=>f.familyName+' '+f.glyphCount) };
for(const l of LANGUAGES){ const letters=[...new Set(JSON.stringify(TEXTS[l])+NAMES[l])].join(''), bad=[]; for(const f of ['400 40px Outfit,Manrope','400 40px Manrope','650 40px Manrope'])bad.push(...await others(f,letters)); ok(l+': all letters in our fonts',!bad.length,bad); }
ok('and a missing one would be noticed',(await others('400 40px Outfit','ЖЯ')).length===1);
// A language file that is missing or damaged: the menu opens, in English
{ const q=await tv(b); await q.addInitScript(()=>{localStorage.quickMenu='{"language":"it"}'}); await q.route('**/languages/it.js',r=>r.abort()); await load(q,400); ok('without its file: in English',(await q.innerText('#main')).includes('Sleep timer'),await q.innerText('#main')); await q.close(); }
// No setting is on a page twice
{ const q=await tv(b); await load(q,100); const two=await q.evaluate(()=>PAGES.flatMap(x=>{const k=x.rows.filter(r=>r.slot===undefined).map(r=>x.id+' '+(r.c||'')+'.'+(r.k||r.act||r.name));return k.filter((n,i)=>k.indexOf(n)!==i)})); ok('no setting is on a page twice',!two.length,two); await q.close(); }
await b.close(); done('LANGUAGES');
