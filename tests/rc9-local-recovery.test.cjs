const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../js/lab-state-rc13.js'),'utf8');
function setup(){const api=vm.runInNewContext(source+'\nLabStateRC1');const map=new Map();const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};return {api,map,storage}}
const state=n=>({vms:[{id:n}],tasks:[],nets:[]});
const fallback=()=>state(0);
test('legacy state and previous valid copy',()=>{const {api,storage}=setup();assert.equal(api.write(storage,state(1)),true);assert.equal(api.write(storage,state(2)),true);assert.equal(api.read(storage,fallback).vms[0].id,2);assert.equal(JSON.parse(storage.getItem(api.recoveryKey)).vms[0].id,1)});
test('corrupt primary recovered and quarantined',()=>{const {api,storage}=setup();api.write(storage,state(1));api.write(storage,state(2));storage.setItem(api.key,'{bad');assert.equal(api.read(storage,fallback).vms[0].id,1);assert.equal(storage.getItem(api.corruptKey),'{bad');assert.equal(api.write(storage,state(3)),true);assert.equal(storage.getItem(api.corruptKey),'{bad')});
test('invalid structure falls back',()=>{const {api,storage}=setup();storage.setItem(api.key,'{}');assert.equal(api.read(storage,fallback).vms[0].id,0);assert.equal(storage.getItem(api.corruptKey),'{}')});
test('quarantine failure prevents overwrite',()=>{const {api,storage}=setup();storage.setItem(api.key,'broken');const original=storage.setItem;storage.setItem=(k,v)=>{if(k===api.corruptKey)throw Error('quota');original(k,v)};api.read(storage,fallback);assert.equal(api.write(storage,state(2)),false);assert.equal(storage.getItem(api.key),'broken')});
test('existing quarantine is not overwritten',()=>{const {api,storage}=setup();storage.setItem(api.corruptKey,'first');storage.setItem(api.key,'second');api.read(storage,fallback);assert.equal(api.write(storage,state(2)),false);assert.equal(storage.getItem(api.corruptKey),'first');assert.equal(storage.getItem(api.key),'second')});
test('failed recovery copy leaves primary intact',()=>{const {api,storage}=setup();api.write(storage,state(1));const original=storage.setItem;storage.setItem=(k,v)=>{if(k===api.recoveryKey)throw Error('quota');original(k,v)};assert.equal(api.write(storage,state(2)),false);assert.equal(JSON.parse(storage.getItem(api.key)).vms[0].id,1)});
