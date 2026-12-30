// The sound outputs to choose from are those of LG's menu on that TV: node test/outputs.mjs   (needs playwright)
import {HERE, ok, browser, tv, load, done} from './setup.mjs'; import {createRequire} from 'module';
const {outputs}=createRequire(import.meta.url)(HERE+'/tools/lg-names.js'), is=(n,got,want)=>ok(n,JSON.stringify(got)===JSON.stringify(want),got);
// ---- what the model has, asked at installation
const LG='"tv.model.supportHeadPhone"', C5={'tv.model.supportHeadPhone':false,'tv.model.supportAudioLineOut':false,'tv.model.supportOpticalJack':'On','tv.model.supportWiSA':true,'system.supportBluetoothFeatures':['btsound','bluetoothPlusTvSpeaker']}, P={arc:{support:true},audioRenderer:{enableUsbSoundOutput:false},wowplay:{supportWowCast:true,supportDolbyAtmosFlexConnect:true}};
const NOT=['headphone','tv_speaker_headphone','lineout','usb_speaker'], no=(c={},p={})=>outputs(LG,{...C5,...c},{...P,...p});
is('a C5: no headphones, line out or USB',no(),NOT);
is('headphones and line out are there',no({'tv.model.supportHeadPhone':true,'tv.model.supportAudioLineOut':true}),['usb_speaker']); is('line out only with headphones, as LG',no({'tv.model.supportAudioLineOut':true}),NOT);
is('no optical socket',no({'tv.model.supportOpticalJack':'Off'}).slice(3,5),['external_optical','tv_external_speaker']); is('no WiSA',no({'tv.model.supportWiSA':false}).includes('wisa_speaker'),true);
is('Bluetooth: none, or not together with the TV',[no({'system.supportBluetoothFeatures':[]}).slice(3,5),no({'system.supportBluetoothFeatures':['btsound']}).slice(3,4)],[['bt_soundbar','tv_speaker_bluetooth'],['tv_speaker_bluetooth']]);
is('no ARC, WOWCAST or FlexConnect; USB sound',no({},{arc:{support:false},audioRenderer:{enableUsbSoundOutput:true},wowplay:{supportWowCast:false,supportDolbyAtmosFlexConnect:false}}),['headphone','tv_speaker_headphone','lineout','external_arc','tv_speaker_external_arc','wow_cast','tv_speaker_wow_cast','flex_connector']);
is('nothing is left out where the TV does not answer, or LG’s app does not look',[outputs(LG,{},{}),outputs('',C5,P)],[[],[]]);
// ---- what the menu makes of it
const b=await browser(), ALL=['tv_speaker','tv_speakerbar','external_optical','external_arc','bt_soundbar','wisa_speaker','mobile_phone','lineout','builtin_soundbar','headphone','bt_audio','tv_external_speaker','tv_speaker_headphone','tv_speaker_bluetooth','tv_speakerbar_headphone','tv_speaker_external_arc','usb_speaker','tv_speaker_optical_arc','wow_cast','tv_speaker_wow_cast','flex_connector'];
const FIVE=['tv_speaker','external_optical','external_arc','bt_soundbar','flex_connector'];
const open=async(now,{mine={noOutputs:NOT},wow={device:{}},usb=[],fail=false,all=ALL}={})=>{ const p=await tv(b); await p.addInitScript(([now,mine,wow,usb,fail,all])=>{ localStorage.quickMenu='{"language":"en"}'; window.MENU_TV=mine; let D,C; Object.defineProperty(window,'DEMO',{configurable:true,get:()=>D,set:v=>{D=v;v.settings.sound.soundOutput={v:now,a:all}}});
    Object.defineProperty(window,'demoCall',{configurable:true,get:()=>C,set:f=>{C=(u,q)=>{const own=/getLatestConnectionInfo/.test(u)?wow:/getAttachedNonStorage/.test(u)?{nonStorageDeviceList:usb}:null; if(!own)return f(u,q); D.calls.push([u,q]); return fail?Promise.reject(new Error('denied')):Promise.resolve({returnValue:true,...own})}}}) },[now,mine,wow,usb,fail,all]);
  await load(p,300); await p.evaluate(()=>{Menu.close();Menu.open('full')}); await p.waitForTimeout(600); await p.locator('#rail .tab').nth(await p.evaluate(()=>PAGES.findIndex(x=>x.rows.some(r=>r.k==='soundOutput')))).click(); await p.waitForTimeout(500); return p };
const row=p=>p.evaluate(()=>[...document.querySelectorAll('#full .row')].map(e=>e.row).find(r=>r?.spec.k==='soundOutput').values());
const check=async(name,now,o,want)=>{ const p=await open(now,o); is(name,await row(p),want); await p.close() };
const plus=(l,at,x)=>l.flatMap(y=>y===at?[y,x]:[y]);
await Promise.all([
  check('a C5 with nothing connected','tv_speaker',{},FIVE),
  check('ARC in use: also together with the TV','external_arc',{},plus(FIVE,'external_arc','tv_speaker_external_arc')),
  check('and the way back from there','tv_speaker_external_arc',{},plus(FIVE,'external_arc','tv_speaker_external_arc')),
  check('optical','external_optical',{},plus(FIVE,'external_optical','tv_external_speaker')),
  check('Bluetooth','bt_soundbar',{},plus(FIVE,'bt_soundbar','tv_speaker_bluetooth')),
  check('WOWCAST connected','tv_speaker',{wow:{device:{state:'connected'}}},[...FIVE.slice(0,4),'wow_cast','flex_connector']),
  check('WOWCAST known, but off','tv_speaker',{wow:{device:{state:'disconnected'}}},FIVE),
  check('WOWCAST in use together with the TV','tv_speaker_wow_cast',{},[...FIVE.slice(0,4),'wow_cast','tv_speaker_wow_cast','flex_connector']),
  check('a WiSA transmitter','tv_speaker',{usb:[{deviceType:'WIFIDONGLE'},{deviceType:'WISADONGLE'}]},[...FIVE.slice(0,4),'wisa_speaker','flex_connector']),
  check('a TV that does not say what is connected keeps both','tv_speaker',{fail:true},[...FIVE.slice(0,4),'wisa_speaker','wow_cast','flex_connector']),
  check('one that should not be there, but is in use','mobile_phone',{},[...FIVE.slice(0,4),'mobile_phone','flex_connector']),
  check('installed by an older version: only without LG’s unused ones','tv_speaker',{mine:{}},['tv_speaker','external_optical','external_arc','bt_soundbar','lineout','headphone','usb_speaker','flex_connector']),
  check('a TV that names few','headphone',{mine:{},all:['tv_speaker','headphone','tv_speaker_headphone']},['tv_speaker','headphone','tv_speaker_headphone']),
]);
// ---- in the open list: choosing one brings its combination, right below it, and the selection stays where it is
{ const p=await open('tv_speaker'), at=()=>p.evaluate(()=>({all:[...document.querySelectorAll('.item.option')].map(e=>e.val),focus:document.querySelector('.focus')?.val,on:document.querySelector('.item.option.on')?.val})), K=async(k,ms=250)=>{await p.keyboard.press(k);await p.waitForTimeout(ms)};
  await (await p.evaluateHandle(()=>[...document.querySelectorAll('#full .row')].find(e=>e.row?.spec.k==='soundOutput'))).click(); await p.waitForTimeout(300); is('the list',await at(),{all:FIVE,focus:'tv_speaker',on:'tv_speaker'});
  await K('ArrowDown'); await K('ArrowDown'); await K('Enter',700); is('ARC chosen',await at(),{all:plus(FIVE,'external_arc','tv_speaker_external_arc'),focus:'external_arc',on:'external_arc'});
  await K('ArrowDown'); await K('Enter',700); is('together with the TV',await at(),{all:plus(FIVE,'external_arc','tv_speaker_external_arc'),focus:'tv_speaker_external_arc',on:'tv_speaker_external_arc'});
  await K('ArrowUp'); await K('ArrowUp'); await K('ArrowUp'); await K('Enter',700); is('back to the TV speakers',await at(),{all:FIVE,focus:'tv_speaker',on:'tv_speaker'}); await K('Enter',400); ok('the same one again closes the list',!(await at()).all.length); await p.close(); }
await b.close(); done('OUTPUTS');
