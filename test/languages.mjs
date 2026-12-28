// Every language: complete, nothing in it that the menu does not know, and all its letters in our fonts.   node test/languages.mjs
import {HERE, NAMES, LANGUAGES, TEXTS, ok, browser, tv, load, done} from './setup.mjs'; import fs from 'fs';
// The same everywhere: brands, standards and numbers. Whatever else is left out would show up in English.
const SAME=/^names\.(bluetooth|wifi|dns|hours|hz|truMotionMode|motionProOLED|motionPro|realCinema|justScan|supportATMOS|eArcSupport|freesync|simplinkEnable|uhdDeepColor|quickStartMode)$/;
const flat=(o,at='')=>Object.entries(o).flatMap(([k,v])=>v&&typeof v==='object'&&!Array.isArray(v)?flat(v,at+k+'.'):[at+k]), EN=flat(TEXTS.en), known=new Set([...EN,'min','logoPage.This picture cannot be used.','logoPage.At least one input has to stay visible.']);
ok('a file for each language in the list, and no other',fs.readdirSync(HERE+'/app/languages').sort().join()===LANGUAGES.map(l=>l+'.js').sort().join());
for(const l of LANGUAGES){ const has=flat(TEXTS[l]);
  const strange=has.filter(k=>!known.has(k)&&!(k.startsWith('short.')&&known.has('names.'+k.slice(6)))&&!k.startsWith('by.band.')&&!(k.startsWith('by.')&&known.has('values.'+k.split('.').pop()))); ok(l+': nothing unknown',!strange.length,strange);
  const need=[...known].filter(k=>/^(names|help|installer|logoPage)\.|^(hold|unhold|home)$/.test(k)&&!SAME.test(k)), missing=need.filter(k=>!has.includes(k)); ok(l+': complete',l==='en'||!missing.length,missing);
  ok(l+': all the advice about pictures',TEXTS[l].logoPage.tips.length===TEXTS.en.logoPage.tips.length&&TEXTS[l].logoPage.tips.every(t=>t.length===2));
  ok(l+': {n} is still in there',['lookOwn','lookNone'].every(k=>TEXTS[l].help[k].includes('{n}'))); }
// Which fonts the browser really takes for the letters: only ours
const b=await browser(), p=await b.newPage(), cdp=await p.context().newCDPSession(p); await p.goto('file://'+HERE+'/app/index.html'); await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
const others=async(font,text)=>{ await p.evaluate(async([f,t])=>{const e=document.querySelector('#letters')||document.body.appendChild(document.createElement('p')); e.id='letters'; e.style.cssText='visibility:visible;font:'+f; e.textContent=t; await document.fonts.load(f,t); await document.fonts.ready},[font,text]);
  const {root}=await cdp.send('DOM.getDocument'), {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector:'#letters'}); return (await cdp.send('CSS.getPlatformFontsForNode',{nodeId})).fonts.filter(f=>!f.isCustomFont).map(f=>f.familyName+' '+f.glyphCount) };
for(const l of LANGUAGES){ const letters=[...new Set(JSON.stringify(TEXTS[l])+NAMES[l])].join(''), bad=[]; for(const f of ['400 40px Outfit,Manrope','400 40px Manrope','650 40px Manrope'])bad.push(...await others(f,letters)); ok(l+': all letters in our fonts',!bad.length,bad); }
ok('and a missing one would be noticed',(await others('400 40px Outfit','ЖЯ')).length===1);
// A language file that is missing or damaged: the menu opens, in English
{ const q=await tv(b); await q.addInitScript(()=>{localStorage.quickMenu='{"language":"it"}'}); await q.route('**/languages/it.js',r=>r.abort()); await load(q,400); ok('without its file: in English',(await q.innerText('#main')).includes('Sleep timer'),await q.innerText('#main')); await q.close(); }
// Every sound output that the TV offers can be chosen, and has a name
{ const OUT=['tv_speaker','external_arc','external_optical','bt_soundbar','tv_external_speaker','tv_speaker_external_arc','wow_cast','tv_speaker_wow_cast','wisa_speaker','soundbar','lineout','headphone','tv_speaker_headphone','tv_speaker_bluetooth','mobile_phone'], q=await tv(b);
  await q.addInitScript(a=>{let D;Object.defineProperty(window,'DEMO',{get:()=>D,set:v=>{D=v;D.settings.sound.soundOutput.a=a}})},OUT); await load(q,900); await q.evaluate(()=>Menu.close()); await q.evaluate(()=>Menu.open('full')); await q.waitForTimeout(900); await q.keyboard.press('ArrowDown'); await q.waitForTimeout(500);
  const got=await q.evaluate(()=>{const r=[...document.querySelectorAll('.row')].map(e=>e.row).find(r=>r&&r.spec.k==='soundOutput'&&r.values().length>3);return r&&r.values()}); ok('all sound outputs of the TV',JSON.stringify(got)===JSON.stringify(OUT),got); ok('each with a name',OUT.every(o=>TEXTS.en.values[o]),OUT.filter(o=>!TEXTS.en.values[o])); await q.close(); }
// No setting is on a page twice
{ const q=await tv(b); await load(q,100); const two=await q.evaluate(()=>PAGES.flatMap(x=>{const k=x.rows.filter(r=>r.slot===undefined).map(r=>x.id+' '+(r.c||'')+'.'+(r.k||r.act||r.name));return k.filter((n,i)=>k.indexOf(n)!==i)})); ok('no setting is on a page twice',!two.length,two); await q.close(); }
await b.close(); done('LANGUAGES');
