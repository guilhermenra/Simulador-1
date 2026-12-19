const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/lab-backup.js');
const {encode,decode}=globalThis.LabBackup;
const hosts=['esxi01.lab.local','esxi02.lab.local'];
function fixture(){
 const array=()=>({svms:[{id:1}],lifs:[],vols:[{id:2,svm:1}],luns:[{id:3,vol:2}],groups:[],snaps:[],nodes:[true,false]});
 return {vms:[{id:1,name:'Windows',host:hosts[0],ds:'Datastore-01',cpu:2,ram:4,disk:40,snaps:[]}],unregistered04:[],nets:[],tasks:[],host03:Object.fromEntries(hosts.map(h=>[h,{vmks:[],switches:[],nics:[]}])),trunks:Object.fromEntries(hosts.map(h=>[h,[]])),netapp05:{arrays:[array(),array()],datastores:[],mirror:[]},windows:{services:['DNS']},ubuntu:{users:['lab']}};
}
test('round trip preserves all domains',()=>{const d=fixture();assert.deepEqual(decode(encode(d)),d)});
test('legacy optional unregistered inventory',()=>{const d=fixture();delete d.unregistered04;assert.deepEqual(decode(encode(d)),d)});
for(const [name,mutate] of [
 ['null VM',d=>d.vms.push(null)],
 ['duplicate VM across inventories',d=>d.unregistered04.push({...d.vms[0]})],
 ['blank VM name',d=>d.vms[0].name=' '],
 ['blank datastore',d=>d.netapp05.datastores.push({name:' '})],
 ['duplicate datastore',d=>d.netapp05.datastores.push({name:'Datastore-01'})],
 ['missing host trunk',d=>delete d.trunks[hosts[0]]],
 ['invalid node state',d=>d.netapp05.arrays[0].nodes[0]=null],
 ['null storage entry',d=>d.netapp05.arrays[0].vols.push(null)],
 ['orphan volume',d=>d.netapp05.arrays[0].vols[0].svm=99],
 ['orphan LUN',d=>d.netapp05.arrays[0].luns[0].vol=99],
 ['unknown VM datastore',d=>d.vms[0].ds='missing']
]) test(name,()=>{const d=fixture();mutate(d);assert.throws(()=>decode(encode(d)))});
test('unsafe nested key',()=>{const d=fixture();d.extra=JSON.parse('{"__proto__":{}}');assert.throws(()=>decode(encode(d)),/Unsafe/)});
test('malformed JSON',()=>assert.throws(()=>decode('{')));
