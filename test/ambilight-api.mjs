import test from 'node:test';
import assert from 'node:assert/strict';
import api from '../app/ambilight.js';
const {address,parseState,presets,client}=api;
test('only explicit private IPv4 addresses are accepted',()=>{
 for(const host of ['192.168.50.20','10.1.2.3','172.16.1.1','172.31.255.255']) assert.equal(address(host),host);
 for(const host of ['','127.0.0.1','8.8.8.8','172.15.0.1','172.32.0.1','192.168.0.256','192.168.00.1','192.168.0.1:80','http://192.168.0.1','wled.local','192.168.0.1/path']) assert.equal(address(host),'');
});
test('reads actual WLED state and preset names without using arbitrary keys',()=>{
 assert.deepEqual(parseState({state:{on:true,bri:128,lor:0,ps:5},info:{live:true}}),{color:'custom',on:true,brightness:50,mode:'live',preset:'5',live:true,override:0});
 assert.equal(parseState({state:{on:false,bri:100,lor:2,ps:-1}}).mode,'manual');
 assert.throws(()=>parseState({state:{on:true,bri:128}}));
 assert.deepEqual(presets({'0':{},'1':{n:'Cinema'},'12':{n:'Christmas'},'251':{n:'Bad'},bad:{n:'Bad'}}),{'1':'Cinema','12':'Christmas'});
});
function fixture(hyper=true,fail=false){
 const calls=[];
 const request=async(method,url,data)=>{
  calls.push({method,url,data});
  if(url.includes('json-rpc')) return {success:!fail};
  if(method==='GET') return {state:{on:true,bri:128,lor:0,ps:3}};
  return {success:true};
 };
 return {calls,c:client('192.168.50.20',hyper,request)};
}
const command=call=>JSON.parse(decodeURIComponent(call.url.split('request=')[1]));
test('off stops LED output first and suppresses realtime before powering off',async()=>{
 const f=fixture();await f.c.write('ambientPower','off','live');
 assert.deepEqual(command(f.calls[0]),{command:'componentstate',componentstate:{component:'LEDDEVICE',state:false}});
 assert.deepEqual(f.calls[1].data,{lor:2,live:false,on:false});
});
test('live resumes WLED first and enables only HyperHDR LEDDEVICE',async()=>{
 const f=fixture();await f.c.write('ambientMode','live');
 assert.deepEqual(f.calls[0].data,{on:true,lor:0});
 assert.equal(command(f.calls[1]).componentstate.state,true);
});
test('manual preset and static color do not restart capture',async()=>{
 const f=fixture();await f.c.write('ambientPreset','3');
 assert.deepEqual(f.calls[1].data,{lor:2,live:false,on:true,ps:3});
 assert.deepEqual(f.calls[3].data,{lor:2,live:false});
 await f.c.write('ambientColor','blue');
 assert.deepEqual(f.calls[5].data,{lor:2,live:false,on:true,seg:{fx:0,col:[[0,0,255]]}});
});
test('WLED-only mode never contacts HyperHDR and brightness does not change mode or power',async()=>{
 const f=fixture(false);await f.c.write('ambientBrightness',75);
 assert.deepEqual(f.calls[0].data,{bri:191});await f.c.write('ambientMode','manual');
 assert.equal(f.calls.length,2);assert.ok(f.calls.every(x=>x.url.startsWith('http://192.168.50.20/')));
});
test('refused HyperHDR stop prevents subsequent WLED changes, unknown commands rejected',async()=>{
 const f=fixture(true,true);await assert.rejects(f.c.write('ambientPower','off'));assert.equal(f.calls.length,1);
 await assert.rejects(f.c.write('ambientPreset','3; reboot'));await assert.rejects(f.c.write('reboot',true));assert.equal(f.calls.length,1);
});
