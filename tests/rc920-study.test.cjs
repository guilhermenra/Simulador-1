const test=require('node:test'),assert=require('node:assert/strict');
const api=require('../js/lab-study.js');
const vm=(id,name,extra={})=>({id,name,os:'Windows Server 2022',cpu:2,ram:4,disk:60,net:'LAB-LAN',host:'esxi01.lab.local',on:true,installed:true,setup90:{scheme:'GPT',fs:'NTFS'},guest74:{ip:'192.0.2.10',prefix:24,dns:'192.0.2.10'},...extra});
const fresh=()=>({vms:[],nets:[],tasks:[]});
const ctx=state=>({state,network:v=>v.n||v.guest74||{},storage:(h,n)=>h==='esxi01.lab.local'&&n.startsWith('DS-ESTUDO'),tcp:()=> 'TCP connection successful (simulated)',allowed:(u,a,v)=>v?.name===api.CLIENT&&a==='power'});
const step=(state,id,s)=>api.evaluate(api.byId(id),ctx(state)).find(x=>x.id===s);
test('14 unique lessons, nonempty steps, only earlier prerequisites',()=>{
 assert.equal(api.lessons.length,14);
 assert.equal(new Set(api.lessons.map(l=>l.id)).size,14);
 for(const [i,l] of api.lessons.entries()){
  assert.ok(l.steps.length>=2);assert.equal(new Set(l.steps.map(s=>s.id)).size,l.steps.length);
  for(const n of l.needs)assert.ok(api.lessons.findIndex(x=>x.id===n)>=0&&api.lessons.findIndex(x=>x.id===n)<i);
  for(const s of l.steps){assert.ok(s.title&&s.how&&s.expect);assert.ok(s.route);}
 }
 assert.deepEqual(api.summary(fresh()),{total:14,done:0,automatic:40,manual:19});
});
test('empty lab has no false positive automatic results or completions',()=>{
 const state=fresh(),before=JSON.stringify(state);
 for(const l of api.lessons){assert.ok(api.evaluate(l,ctx(state)).every(s=>!s.ok));assert.equal(api.complete(ctx(state),l.id),null);}
 assert.equal(JSON.stringify(state),before);
});
test('first VM checks exact hardware, installed disk and network separately',()=>{
 const state=fresh(),v=vm(1,api.DC);state.vms.push(v);
 assert.equal(step(state,'vm','create').ok,true);assert.equal(step(state,'vm','install').ok,true);assert.equal(step(state,'vm','network').ok,true);
 v.cpu=8;assert.equal(step(state,'vm','create').ok,false);v.cpu=2;
 v.guest74.ip='DHCP';assert.equal(step(state,'vm','network').ok,false);
 v.setup90.fs='ext4';assert.equal(step(state,'vm','install').ok,false);
});
test('manual checkbox cannot bypass an automatic result or mutate state',()=>{
 const state=fresh();assert.equal(api.change(state,'vm','create',true),null);
 assert.equal(api.change(state,'unknown','x',true),null);
 const r=api.change(state,'vm','explain',true);assert.equal(r.manual.explain,true);assert.equal(state.studyRC920,undefined);
 state.studyRC920={vm:r};assert.equal(api.complete(ctx(state),'vm'),null);
});
test('successful completion and persistence, historical completion distinct from current state',()=>{
 let state=fresh();state.vms.push(vm(1,api.DC));
 state.studyRC920={vm:api.change(state,'vm','explain',true)};
 state.studyRC920.vm=api.complete(ctx(state),'vm','2026-12-21T00:00:00Z');
 assert.equal(api.summary(state).done,1);state=JSON.parse(JSON.stringify(state));
 assert.equal(api.record(state,'vm').completedAt,'2026-12-21T00:00:00Z');
 state.vms[0].on=false;assert.equal(step(state,'vm','network').ok,false);assert.equal(api.complete(ctx(state),'vm'),null);assert.equal(api.summary(state).done,1);
});
test('AD role, domain and records require respective data',()=>{
 const state=fresh(),d=vm(1,api.DC,{os75:{roles:['Active Directory Domain Services'],services:{DNS:true},domain80:{name:'estudo.lab',records:[{name:'dc01.estudo.lab',ip:'192.0.2.10'}],users:['estudo-user'],groups91:[{name:'ESTUDO-IT',members:['estudo-user']}]}}});
 state.vms.push(d,vm(2,api.CLIENT,{os75:{member91:'estudo.lab'}}));
 for(const id of ['role','forest','dns','user','join'])assert.equal(step(state,'ad',id).ok,true,id);
 d.os75.domain80.records[0].ip='192.0.2.99';assert.equal(step(state,'ad','dns').ok,false);
});
test('DHCP checks exact options, active scope, real lease and exact MAC reservation',()=>{
 const state=fresh(),s={start:'192.0.2.100',end:'192.0.2.120',prefix:24,gateway:'192.0.2.1',dns:'192.0.2.10',hours:8,enabled:true,reservations:[{mac:'02:00:00:00:00:02',ip:'192.0.2.120'}]};
 const d=vm(1,api.DC,{os75:{roles:['DHCP'],services:{DHCP:true},domain80:{scope:s}}}),cl=vm(2,api.CLIENT,{n:{mode:'DHCP',ip:'192.0.2.120',dns:'192.0.2.10',lease:{serverId:1,mac:'02:00:00:00:00:02'}}});
 state.vms.push(d,cl);for(const id of ['role','scope','lease','reservation'])assert.equal(step(state,'dhcp',id).ok,true,id);
 cl.n.lease.serverId=99;assert.equal(step(state,'dhcp','lease').ok,false);assert.equal(step(state,'dhcp','reservation').ok,false);
 s.enabled=false;assert.equal(step(state,'dhcp','scope').ok,false);
});
test('GPO requires OU link and actual applied result',()=>{
 const state=fresh();state.vms.push(vm(1,api.DC,{os75:{domain80:{policyRC916:{ous:[{name:'ESTUDO-SERVIDORES'}],gpos:[{name:'ESTUDO-FIREWALL',ou:'ESTUDO-SERVIDORES',enabled:true,firewall:'Enabled'}]}}}}),vm(2,api.CLIENT,{os75:{ouRC916:'ESTUDO-SERVIDORES',appliedRC916:{domain:'estudo.lab',names:['ESTUDO-FIREWALL']}},firewall93:{enabled:true}}));
 for(const id of ['ou','gpo','apply'])assert.equal(step(state,'gpo',id).ok,true);
 state.vms[1].os75.appliedRC916.names=[];assert.equal(step(state,'gpo','apply').ok,false);
});
test('storage exact object key and accessible mounted datastore required',()=>{
 const state=fresh();state.netapp05={arrays:[{vols:[{id:'v',name:'vol_estudo_nfs',protocol:'NFS'}],luns:[{id:'l',name:'lun_estudo'}]}],datastores:[{name:'DS-ESTUDO-NFS',type:'NFS',key:'nfs:v',hosts:['esxi01.lab.local']},{name:'DS-ESTUDO-ISCSI',type:'VMFS6',key:'lun:l',hosts:['esxi01.lab.local']}]};
 assert.equal(step(state,'nfs','mount').ok,true);assert.equal(step(state,'iscsi','mount').ok,true);
 state.netapp05.datastores[0].key='nfs:wrong';assert.equal(step(state,'nfs','mount').ok,false);
 state.netapp05.datastores[1].hosts=[];assert.equal(step(state,'iscsi','mount').ok,false);
});
test('OVA must be imported, not merely have the expected name',()=>{
 const state=fresh();state.vms.push(vm(1,api.OVA));assert.equal(step(state,'ova','deploy').ok,false);state.vms[0].imported=true;assert.equal(step(state,'ova','deploy').ok,true);
});
test('permission milestone rejects excess effective privilege',()=>{
 const state=fresh();state.vms.push(vm(1,api.DC),vm(2,api.CLIENT));state.rbac94={users:['estudo-operador'],roles:{'ESTUDO-Power':['power']},grants:[{principal:'user:estudo-operador',role:'ESTUDO-Power',scope:'VM:2'}]};
 assert.equal(step(state,'rbac','grant').ok,true);
 const c=ctx(state);c.allowed=()=>true;assert.equal(api.evaluate(api.byId('rbac'),c).find(x=>x.id==='grant').ok,false);
});
