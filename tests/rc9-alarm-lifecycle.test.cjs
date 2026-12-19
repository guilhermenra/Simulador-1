const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const ctx=vm.createContext({});
for(const name of ['reconcileRC71','suppressedRC9172']){
 const start=html.indexOf('function '+name+'(');assert.ok(start>=0,name);
 const end=html.indexOf('\n}',start)+2;vm.runInContext(html.slice(start,end),ctx);
}
const alarm=(message,object='vm',severity='Warning')=>({message,object,severity});
const fixture=()=>{const v={name:'vm',on:true,os75:{member91:'lab',services:{DNS:false}}};const state={host:true,storage:true,network:true};const api={hostOnline:()=>state.host,storage:()=>state.storage,network:()=>state.network};return {v,state,suppress:h=>ctx.suppressedRC9172(h,[v],api)}};
test('host outage suppresses existing service alarm; recovery reactivates same record',()=>{const {state,suppress}=fixture();const a=alarm('DNS: Stopped');let h=ctx.reconcileRC71([], [a],'t1',suppress);state.host=false;h=ctx.reconcileRC71(h,[],'t2',suppress);assert.equal(h[0].suppressed,true);assert.equal(h[0].closed,null);state.host=true;h=ctx.reconcileRC71(JSON.parse(JSON.stringify(h)),[a],'t3',suppress);assert.equal(h.length,1);assert.equal(h[0].first,'t1');assert.equal(h[0].suppressed,false);assert.equal(h[0].last,'t3');});
test('storage outage suppresses service but not storage alarm itself',()=>{const {state,suppress}=fixture();state.storage=false;assert.equal(suppress(alarm('DNS: Stopped')),true);assert.equal(suppress(alarm('Storage inaccessible')),false);});
test('network outage suppresses domain but not local service or TCP checks',()=>{const {state,suppress}=fixture();state.network=false;assert.equal(suppress(alarm('Controller unavailable')),true);for(const m of ['DNS: Stopped','Inbound TCP 53: blocked','Ubuntu service stopped: cron','Network disconnected'])assert.equal(suppress(alarm(m)),false,m);});
test('independent capacity and host alarms never suppressed',()=>{const {state,suppress}=fixture();state.host=false;for(const m of ['Host unavailable','Datastore capacity 90%'])assert.equal(suppress(alarm(m)),false);});
test('simultaneous host and storage outages preserve history until actual recovery',()=>{const {state,suppress}=fixture();let h=ctx.reconcileRC71([], [alarm('DNS: Stopped')],'t1',suppress);state.host=false;state.storage=false;h=ctx.reconcileRC71(h,[],'t2',suppress);state.host=true;h=ctx.reconcileRC71(h,[],'t3',suppress);assert.equal(h[0].suppressed,true);state.storage=true;h=ctx.reconcileRC71(h,[],'t4',suppress);assert.equal(h[0].closed,'t4');assert.equal(h[0].suppressed,false);});
test('capacity changes preserve identity and reset acknowledgement on escalation',()=>{let h=ctx.reconcileRC71([], [alarm('Datastore capacity 90%','ds')],'t1');h[0].ack=true;h=ctx.reconcileRC71(h,[alarm('Datastore capacity 100%','ds','Critical')],'t2');assert.equal(h.length,1);assert.equal(h[0].ack,false);assert.equal(h[0].first,'t1');});
