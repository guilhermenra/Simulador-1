const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const names=['portableRecoveryRC9189','restoreLocalRecoveryRC9190','restoreState81'];
const source=names.map(n=>{const line=html.split('\n').find(l=>l.startsWith('function '+n+'('));assert.ok(line,n);return line}).join('\n');
function setup(opts={}){
 const calls=[],old={vms:[]},next={vms:[{id:1}]};
 const ctx={Blob,data:old,stores:['old'],running:new Set(opts.running?[1]:[]),localStorage:{getItem:()=>opts.missing?null:'{}'},LabStateRC1:{recoveryKey:'previous'},LabBackup:{encode:JSON.stringify,decode:s=>{JSON.parse(s);return next}},confirm:()=>{calls.push('confirm');return !opts.cancel},alert:s=>calls.push(s),closeModal:()=>calls.push('close'),go:s=>calls.push(s),init05:()=>ctx.stores.push('new'),diagnostics700:()=>opts.invalid?[['inventory','FAIL']]:[],normalize:()=>{},LabCoreRC12:{persist:()=>{if(opts.quota)throw Error('quota');calls.push('persist')}}};
 vm.createContext(ctx);vm.runInContext(source,ctx);return {ctx,calls,old,next};
}
test('manual recovery confirms, persists and navigates',()=>{const {ctx,calls,next}=setup();ctx.restoreLocalRecoveryRC9190();assert.equal(ctx.data,next);assert.deepEqual(calls,['confirm','persist','close','inventory'])});
test('manual recovery cancellation leaves state unchanged',()=>{const {ctx,calls,old}=setup({cancel:true});ctx.restoreLocalRecoveryRC9190();assert.equal(ctx.data,old);assert.deepEqual(calls,['confirm'])});
test('missing recovery copy never asks for confirmation',()=>{const {ctx,calls,old}=setup({missing:true});ctx.restoreLocalRecoveryRC9190();assert.equal(ctx.data,old);assert.deepEqual(calls,['Recovery copy unavailable'])});
for(const [name,opts,msg] of [['active tasks',{running:true},'Wait for active VM tasks'],['diagnostic failure',{invalid:true},'inventory: FAIL'],['quota failure',{quota:true},'quota']]){
 test('manual recovery rollback: '+name,()=>{const {ctx,calls,old}=setup(opts);ctx.restoreLocalRecoveryRC9190();assert.equal(ctx.data,old);assert.deepEqual(ctx.stores,['old']);assert.deepEqual(calls,['confirm',msg])});
}
test('UTF-8 byte limit rejects oversized recovery',()=>{const {ctx}=setup();assert.throws(()=>ctx.portableRecoveryRC9189('"'+ 'é'.repeat(2500000)+'"'),/5 MB/)});
