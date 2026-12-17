const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const ctx=vm.createContext({});
for(const name of ['reconcileRC71','allocationsRC71','injectRC81','finishRC81']){
 const start=html.indexOf('function '+name+'('), end=html.indexOf('\n}',start)+2;
 assert.ok(start>=0 && end>start,name);
 vm.runInContext(html.slice(start,end),ctx);
}
for(const name of ['family90','eligibleServicesRC83']){
 const line=html.split('\n').find(l=>l.startsWith('function '+name+'('));
 assert.ok(line,name);vm.runInContext(line,ctx);
}
const plain=x=>JSON.parse(JSON.stringify(x));
const alarm=(message,severity='Warning')=>({object:'vm1',message,severity});
test('alarm lifecycle preserves acknowledgement until severity changes',()=>{
 let h=ctx.reconcileRC71([], [alarm('capacity 81%')], 't1');h[0].ack=true;
 h=ctx.reconcileRC71(h,[alarm('capacity 85%')],'t2');
 assert.equal(h.length,1);assert.equal(h[0].ack,true);assert.equal(h[0].first,'t1');
 h=ctx.reconcileRC71(h,[alarm('capacity 95%','Critical')],'t3');
 assert.equal(h[0].ack,false);assert.equal(h[0].last,'t3');
 h=ctx.reconcileRC71(h,[],'t4');assert.equal(h[0].closed,'t4');
 h=ctx.reconcileRC71(h,[alarm('capacity 95%','Critical')],'t5');
 assert.equal(h.length,2);assert.equal(h[0].closed,null);assert.equal(h[0].first,'t5');
});
test('closed alarm history bounded without dropping active alarms',()=>{
 const h=Array.from({length:120},(_,i)=>({key:String(i),closed:'old'}));
 const out=ctx.reconcileRC71(h,[alarm('new')],'now');
 assert.equal(out.length,101);assert.equal(out[0].closed,null);
});
test('host allocation follows power state and migration',()=>{
 const v=[{host:'a',on:true,cpu:2,ram:4},{host:'a',on:false,cpu:8,ram:16},{host:'b',on:true,cpu:'4',ram:'8'}];
 assert.deepEqual(plain(ctx.allocationsRC71(v,'a')),{count:1,cpu:2,ram:4});
 v[2].host='a';assert.deepEqual(plain(ctx.allocationsRC71(v,'a')),{count:2,cpu:6,ram:12});
 assert.deepEqual(plain(ctx.allocationsRC71(v,'b')),{count:0,cpu:0,ram:0});
});
const guest=()=>({on:true,installed:true,os:'Ubuntu 24.04',os75:{services:{SSH:true,DNS:true}}});
test('network incident restores absent adapter setting',()=>{
 const v=guest();assert.equal(ctx.injectRC81(v,'network'),true);assert.equal(v.connect,'No');
 assert.equal(ctx.finishRC81(v,false),false);assert.equal(ctx.finishRC81(v,true),true);
 assert.equal(Object.hasOwn(v,'connect'),false);
});
test('manual network recovery preserves user setting',()=>{
 const v=guest();v.connect='Yes';ctx.injectRC81(v,'network');v.connect='Yes';
 assert.equal(ctx.finishRC81(v,false),true);assert.equal(v.connect,'Yes');
});
test('service incident selects only eligible guest services',()=>{
 const v=guest();assert.equal(ctx.injectRC81(v,'service'),true);assert.equal(v.os75.services.SSH,false);
 assert.equal(v.os75.services.DNS,true);assert.equal(ctx.finishRC81(v,false),false);
 assert.equal(ctx.finishRC81(v,true),true);assert.equal(v.os75.services.SSH,true);
});
test('Windows service must have installed role',()=>{
 const v=guest();v.os='Windows Server 2022';v.os75.roles=['DNS'];
 assert.deepEqual(plain(ctx.eligibleServicesRC83(v)),['DNS']);
 assert.equal(ctx.injectRC81(v,'service'),true);assert.equal(v.os75.services.DNS,false);
});
test('unavailable guests and duplicate incidents are rejected',()=>{
 const v=guest();v.on=false;assert.equal(ctx.injectRC81(v,'network'),false);
 v.on=true;v.installed=false;assert.equal(ctx.injectRC81(v,'service'),false);
 v.installed=true;assert.equal(ctx.injectRC81(v,'network'),true);
 assert.equal(ctx.injectRC81(v,'service'),false);
});
