const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const ctx=vm.createContext({});
for(const name of ['firewallCandidatesRC84','injectFirewallRC84','repairFirewallRC84']){
 const start=html.indexOf('function '+name+'('), end=html.indexOf('\n}',start)+2;
 assert.ok(start>=0 && end>start,name);
 vm.runInContext(html.slice(start,end),ctx);
}
const allow=port=>({direction:'Inbound',port,action:'Allow'});
const guest=()=>({on:true,installed:true,listeners93:[22,443,22,0,65536],firewall93:{enabled:true,rules:[allow(22),allow(443)]}});
test('candidate ports are valid, unique and listening',()=>{assert.deepEqual(Array.from(ctx.firewallCandidatesRC84(guest())),[22,443]);});
test('existing block takes precedence',()=>{const v=guest();v.firewall93.rules.push({direction:'Inbound',port:22,action:'Block'});assert.deepEqual(Array.from(ctx.firewallCandidatesRC84(v)),[443]);});
test('disabled firewall cannot inject incident',()=>{const v=guest();v.firewall93.enabled=false;assert.equal(ctx.injectFirewallRC84(v),false);});
test('powered off or uninstalled guest cannot inject',()=>{for(const key of ['on','installed']){const v=guest();v[key]=false;assert.equal(ctx.injectFirewallRC84(v),false);}});
test('injection adds only one tagged block and rejects duplicate incident',()=>{const v=guest();assert.equal(ctx.injectFirewallRC84(v),true);assert.equal(v.firewall93.rules.length,3);assert.equal(v.firewall93.rules[2].incidentRC84,v.incidentRC81.token);assert.equal(ctx.injectFirewallRC84(v),false);assert.equal(v.firewall93.rules.length,3);});
test('manual repair requires readiness and removal of block',()=>{const v=guest();ctx.injectFirewallRC84(v);assert.equal(ctx.repairFirewallRC84(v,false,true),false);v.firewall93.rules.pop();assert.equal(ctx.repairFirewallRC84(v,false,false),false);assert.equal(ctx.repairFirewallRC84(v,false,true),true);assert.equal(v.incidentRC81.active,false);});
test('automatic repair preserves unrelated rules and records history',()=>{const v=guest();ctx.injectFirewallRC84(v);const unrelated={direction:'Inbound',port:443,action:'Block'};v.firewall93.rules.push(unrelated);v.incidentRC81.notes.push('diagnosis');assert.equal(ctx.repairFirewallRC84(v,true,true),true);assert.ok(v.firewall93.rules.includes(unrelated));assert.equal(v.firewall93.rules.length,3);assert.equal(v.incidentHistoryRC82[0].notes[0],'diagnosis');assert.equal(ctx.repairFirewallRC84(v,true,true),false);});
test('incident history is capped at fifty',()=>{const v=guest();v.incidentHistoryRC82=Array.from({length:50},()=>({active:false}));ctx.injectFirewallRC84(v);ctx.repairFirewallRC84(v,true,true);assert.equal(v.incidentHistoryRC82.length,50);});
