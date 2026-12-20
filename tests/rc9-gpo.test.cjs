// RC9.16.6: exercise actual GPO declarations and domain-leave cleanup.
const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const ctx=vm.createContext({});
for(const name of ['policyNameRC916','policyAddRC916','policyResultRC916','leave91']){
 const start=html.indexOf('function '+name+'(');
 assert.ok(start>=0,name);
 const end=name==='policyResultRC916'?html.indexOf('\n}',start)+2:html.indexOf('\n',start);
 vm.runInContext(html.slice(start,end),ctx);
}
const g=(name,ou,extra={})=>({name,ou,enabled:true,order:1,firewall:'Not configured',...extra});
const fixture=()=>({ous:[{name:'Parent'},{name:'Child',parent:'Parent'}],gpos:[g('Domain','(Domain)'),g('Parent','Parent'),g('Child','Child')]});
const names=(p,groups=[])=>Array.from(ctx.policyResultRC916(p,'Child',groups),x=>x.name);
test('GPO hierarchy and persistence',()=>{const p=fixture();assert.deepEqual(names(p),['Domain','Parent','Child']);assert.deepEqual(names(JSON.parse(JSON.stringify(p))),names(p));});
test('block inheritance and enforced domain policy',()=>{const p=fixture();p.ous[1].block=true;assert.deepEqual(names(p),['Child']);p.gpos[0].enforced=true;assert.deepEqual(names(p),['Child','Domain']);});
test('link order, disabled links and security filtering',()=>{const p=fixture();p.gpos.push(g('Low','Child',{order:2}),g('Restricted','Child',{securityGroups:['IT']}),g('Disabled','Child',{enabled:false}));assert.deepEqual(names(p),['Domain','Parent','Low','Child']);assert.ok(names(p,['IT']).includes('Restricted'));});
test('multiple links deduplicate at highest precedence',()=>{const p=fixture();p.gpos[0].extraLinks=[{ou:'Child',enabled:true,order:1}];assert.deepEqual(names(p),['Parent','Domain','Child']);});
test('OU validation and reserved Computers container',()=>{const p=fixture();assert.equal(ctx.policyAddRC916(p,'ous','computers'),false);assert.equal(ctx.policyAddRC916(p,'ous','parent'),false);assert.equal(ctx.policyAddRC916(p,'ous','New OU'),true);assert.equal(ctx.policyAddRC916(p,'invalid','X'),false);});
test('leaving domain clears OU, applied policy and group membership',()=>{const v={id:7,installed:true,os75:{member91:'lab.local',ouRC916:'Child',appliedRC916:{names:['Child']}}};const group={computers:[7,8],members:['alice']};Object.assign(ctx,{data:{vms:[v]},guestReady74:()=>true,confirm:()=>true,dc91:()=>({}),groups91:()=>[group],task:()=>{},membership91:()=>{}});ctx.leave91(7);assert.deepEqual(v.os75,{});assert.deepEqual(group.computers,[8]);assert.deepEqual(group.members,['alice']);});

const nestedStart=html.indexOf('function effectiveComputerGroupsRC919(');
assert.ok(nestedStart>=0);
vm.runInContext(html.slice(nestedStart,html.indexOf('\n',nestedStart)),ctx);
const effective=(groups,id)=>Array.from(ctx.effectiveComputerGroupsRC919(groups,id));
test('nested computer membership propagates across multiple groups and GPO filtering',()=>{const groups=[{name:'Leaf',computers:[7]},{name:'Middle',nestedGroups:['Leaf']},{name:'Root',nestedGroups:['Middle']}];assert.deepEqual(effective(groups,7),['Leaf','Middle','Root']);const p=fixture();p.gpos.push(g('Restricted','Child',{securityGroups:['Root']}));assert.ok(names(p,effective(groups,7)).includes('Restricted'));assert.ok(!names(p,effective(groups,8)).includes('Restricted'));});
test('nested membership handles cycles and missing references without granting unrelated access',()=>{const groups=[{name:'A',nestedGroups:['B','Missing']},{name:'B',nestedGroups:['A']},{name:'C',computers:[7]}];assert.deepEqual(effective(groups,7),['C']);assert.deepEqual(effective(groups,8),[]);});
test('nested membership survives serialization and direct membership removal revokes inherited membership',()=>{const groups=JSON.parse(JSON.stringify([{name:'A',computers:[7]},{name:'B',nestedGroups:['A']} ]));assert.deepEqual(effective(groups,7),['A','B']);groups[0].computers=[];assert.deepEqual(effective(groups,7),[]);});

test('advanced ACL requires both Read and Apply, including grants from separate groups',()=>{const p=fixture();p.gpos[2].aclRC919=[{all:true,read:'Allow',apply:'Not set'},{group:'IT',read:'Not set',apply:'Allow'}];assert.ok(!names(p).includes('Child'));assert.ok(names(p,['IT']).includes('Child'));p.gpos[2].aclRC919[0].read='Not set';assert.ok(!names(p,['IT']).includes('Child'));});
test('explicit deny overrides allow and enforced link for nested membership',()=>{const p=fixture();p.gpos[2].enforced=true;p.gpos[2].aclRC919=[{all:true,read:'Allow',apply:'Allow'},{group:'Blocked',read:'Not set',apply:'Deny'}];const groups=[{name:'Leaf',computers:[7]},{name:'Blocked',nestedGroups:['Leaf']}];assert.ok(!names(p,effective(groups,7)).includes('Child'));assert.ok(names(p,effective(groups,8)).includes('Child'));p.gpos[2].aclRC919[1]={group:'Blocked',read:'Deny',apply:'Not set'};assert.ok(!names(p,effective(groups,7)).includes('Child'));});
test('empty ACL denies, legacy filtering remains compatible, ACL persists',()=>{const p=fixture();p.gpos[2].securityGroups=['IT'];assert.ok(names(p,['IT']).includes('Child'));p.gpos[2].aclRC919=[];assert.ok(!names(p,['IT']).includes('Child'));p.gpos[2].aclRC919=[{all:true,read:'Allow',apply:'Allow'}];assert.ok(names(JSON.parse(JSON.stringify(p))).includes('Child'));delete p.gpos[2].aclRC919;assert.ok(!names(p).includes('Child'));});

test('gpupdate integrates DNS reachability, nested ACL, firewall initialization and persisted result',()=>{
 const p=fixture();p.gpos[2].firewall='Disabled';p.gpos[2].aclRC919=[{group:'Root',read:'Allow',apply:'Allow'}];
 const groups=[{name:'Leaf',computers:[7]},{name:'Root',nestedGroups:['Leaf']}];
 const v={id:7,installed:true,os:'windows',os75:{member91:'lab.local',ouRC916:'Child'}};
 const dc={id:8};let saves=0;const cmd={value:'gpupdate /force'},out={textContent:''};
 const c=vm.createContext({data:{vms:[v,dc]},guestRun74:()=>{},$:id=>id==='guestCmd74'?cmd:out,guestReady74:()=>true,family90:()=> 'windows',os75:x=>x.os75,dc91:()=>dc,guestFacts91:x=>x===dc?{ready:true,link:true,dnsRunning:true,vlan:10,ip:'10.0.0.1'}:{ready:true,link:true,vlan:10,dns:v.dns||'10.0.0.1'},policyRC916:()=>p,groups91:()=>groups,save:()=>saves++});
 for(const name of ['joinError91','fw93','effectiveComputerGroupsRC919','policyResultRC916']){
  const start=html.indexOf('function '+name+'(');assert.ok(start>=0);
  const end=name==='policyResultRC916'?html.indexOf('\n}',start)+2:html.indexOf('\n',start);
  vm.runInContext(html.slice(start,end),c);
 }
 const start=html.indexOf('const shellRC916base=guestRun74;');assert.ok(start>=0);
 vm.runInContext(html.slice(start,html.indexOf('\n',start)),c);
 c.guestRun74(7);assert.equal(v.firewall93.enabled,false);assert.equal(saves,1);
 assert.ok(Array.from(v.os75.appliedRC916.names).includes('Child'));
 const persisted=JSON.parse(JSON.stringify(v));assert.equal(persisted.firewall93.enabled,false);
 v.dns='10.0.0.99';p.gpos[2].firewall='Enabled';c.guestRun74(7);
 assert.equal(saves,1);assert.equal(v.firewall93.enabled,false);assert.match(out.textContent,/DNS/);
 v.dns='10.0.0.1';c.guestRun74(7);assert.equal(v.firewall93.enabled,true);assert.equal(saves,2);
 cmd.value='gpresult /r';c.guestRun74(7);assert.match(out.textContent,/Child/);
});

test('domain policy connectivity rejects unavailable clients, controllers and mismatched VLANs',()=>{
 const c=vm.createContext({});
 const start=html.indexOf('function joinError91(');assert.ok(start>=0);
 vm.runInContext(html.slice(start,html.indexOf('\n',start)),c);
 const client={ready:true,link:true,vlan:10,dns:'10.0.0.1'};
 const dc={ready:true,link:true,vlan:10,ip:'10.0.0.1',dnsRunning:true};
 assert.equal(c.joinError91(client,dc),'');
 for(const patch of [{ready:false},{link:false},{controller:true},{vlan:20},{vlan:null},{dns:'10.0.0.2'}])assert.notEqual(c.joinError91({...client,...patch},dc),'');
 for(const patch of [{ready:false},{link:false},{dnsRunning:false},{ip:'DHCP'},{ip:''}])assert.notEqual(c.joinError91(client,{...dc,...patch}),'');
 assert.notEqual(c.joinError91(client,null),'');
});
