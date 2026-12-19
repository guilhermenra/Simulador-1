// RC9: regression tests against actual browser modules, no production storage.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const ctx = vm.createContext({});
for (const name of ['lab-backup.js','lab-state-rc13.js']) vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js',name),'utf8'),ctx,{filename:name});
const backup=ctx.LabBackup;
const state=vm.runInContext('LabStateRC1',ctx);
const core=vm.runInContext('LabCoreRC12',ctx);
function fixture(){
 const hosts=['esxi01.lab.local','esxi02.lab.local'];
 const array=()=>({svms:[{id:1}],lifs:[],vols:[{id:2,svm:1}],luns:[{id:3,vol:2}],groups:[],snaps:[],nodes:[]});
 return {vms:[{id:1,name:'test',host:hosts[0],ds:'Datastore-01',cpu:2,ram:4,disk:40,snaps:[],on:true}],nets:[],tasks:[],host03:Object.fromEntries(hosts.map(h=>[h,{vmks:[],switches:[],nics:[]}])),trunks:Object.fromEntries(hosts.map(h=>[h,[]])),netapp05:{arrays:[array(),array()],datastores:[],mirror:[]}};
}
const plain=x=>JSON.parse(JSON.stringify(x));
test('backup round trip',()=>assert.deepEqual(plain(backup.decode(backup.encode(fixture()))),fixture()));
for(const [name,mutate,expected] of [
 ['duplicate VM',d=>d.vms.push({...d.vms[0]}),/Invalid VM/],
 ['missing datastore',d=>d.vms[0].ds='missing',/Invalid VM/],
 ['duplicate datastore',d=>d.netapp05.datastores.push({name:'Datastore-01'}),/Duplicate datastore/],
 ['broken SVM',d=>d.netapp05.arrays[0].vols[0].svm=99,/Broken storage/],
 ['broken LUN',d=>d.netapp05.arrays[0].luns[0].vol=99,/Broken storage/],
 ['missing host trunk',d=>delete d.trunks['esxi01.lab.local'],/Invalid host/]
]) test(name,()=>{const d=fixture();mutate(d);assert.throws(()=>backup.decode(backup.encode(d)),expected)});
test('unsafe backup key',()=>assert.throws(()=>backup.decode('{"__proto__":{}}'),/Unsafe backup key/));
test('unsupported schema',()=>assert.throws(()=>backup.decode('{"format":"it-infrastructure-lab","schema":2}'),/Unsupported/));
test('storage round trip and legacy key',()=>{const m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};assert.equal(state.write(s,fixture()),true);assert.ok(m.has('it-infrastructure-lab-v01'));assert.deepEqual(plain(state.read(s,()=>null)),fixture())});
test('corrupt storage fallback',()=>{const m=new Map([[state.key,'{bad']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};assert.equal(state.read(s,()=>42),42);assert.equal(m.get(state.corruptKey),'{bad')});
test('quota error propagated',()=>{const s={getItem(){return null},setItem(){throw Error('quota')}};assert.equal(state.write(s,fixture()),false);assert.equal(state.error(),'quota');assert.throws(()=>core.persist(s,fixture()),/quota/)});
test('snapshot isolation',()=>{const d=fixture();const copy=state.snapshot(d);copy.vms[0].name='changed';assert.equal(d.vms[0].name,'test')});
