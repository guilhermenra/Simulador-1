// RC9: exercise actual inline functions without booting the browser or touching storage.
const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const ctx=vm.createContext({});
// These selected declarations occupy one line, except vMotion (closing brace at column zero).
for(const name of ['int03','family90','mediaMatch90','networkError90','partitionError90','resizeErrorRC3','volumeRefsRC3','tcp93','vmotionPairRC22']){
 const start=html.indexOf('function '+name+'(');
 assert.ok(start>=0,name+' missing');
 const end=name==='vmotionPairRC22'?html.indexOf('\n}',start)+2:html.indexOf('\n',start);
 assert.ok(end>start,name+' declaration incomplete');
 vm.runInContext(html.slice(start,end),ctx,{filename:name});
}
const run=(name,...args)=>ctx[name](...args);
const ep={ip:'10.0.0.1',prefix:24,vlan:10,mtu:1500,switchMtu:9000,link:true};
for(const [label,patch,ok] of [['compatible',{},true],['VLAN',{vlan:20},false],['MTU',{mtu:9000},false],['subnet',{ip:'10.0.1.2'},false],['link',{link:false},false],['duplicate',{ip:ep.ip},false],['prefix',{prefix:25},false],['switch MTU',{switchMtu:1400},false]])test('vMotion '+label,()=>assert.equal(run('vmotionPairRC22',ep,{...ep,ip:'10.0.0.2',...patch}),ok));
for(const [size,current,free,min,ok] of [[120,100,30,80,true],[90,100,30,80,false],[140,100,30,80,false],[110,100,30,115,false],[100.5,100,30,80,false]])test('volume resize '+size+'/'+min,()=>assert.equal(run('resizeErrorRC3',size,current,free,min)==='',ok));
test('volume dependency prevents removal',()=>{const c={luns:[],snaps:[],vols:[]},v={id:1};assert.equal(run('volumeRefsRC3',c,v,[],[]),false);assert.equal(run('volumeRefsRC3',c,v,[{key:'nfs:1'}],[]),true);assert.equal(run('volumeRefsRC3',{...c,luns:[{vol:1}]},v,[],[]),true)});
for(const [os,iso,ok] of [['Windows Server 2022','[DS] Windows Server 2022.iso',true],['Windows Server 2022','Windows Server 2019.iso',false],['Ubuntu 24.04','Windows Server 2022.iso',false],['Ubuntu 24.04','ubuntu-24.04.iso',true]])test('ISO '+os+' / '+iso,()=>assert.equal(run('mediaMatch90',os,iso),ok));
const net={hostname:'srv-01',ip:'10.0.0.10',prefix:24,gateway:'10.0.0.1',dns:'10.0.0.2'};
for(const [label,patch,ok] of [['valid',{},true],['broadcast',{ip:'10.0.0.255'},false],['gateway',{gateway:'10.1.0.1'},false],['DNS',{dns:'999.0.0.1'},false],['DHCP',{ip:'DHCP'},true]])test('guest IPv4 '+label,()=>assert.equal(run('networkError90',{...net,...patch})==='',ok));
test('Windows and Linux partition compatibility',()=>{assert.equal(run('partitionError90',80,40,'GPT','EFI','NTFS',true),'');assert.notEqual(run('partitionError90',80,40,'MBR','EFI','NTFS',true),'');assert.equal(run('partitionError90',80,40,'GPT','EFI','ext4',false),'');assert.notEqual(run('partitionError90',80,90,'GPT','EFI','ext4',false),'')});
const a={ready:true,link:true,vlan:10,ip:'10.0.0.1',fw:{enabled:true,rules:[]},listeners:[]};
const b={...a,ip:'10.0.0.2',listeners:[22],fw:{enabled:true,rules:[{direction:'Inbound',port:22,action:'Allow'}]}};
for(const [label,patch,expected] of [['SSH allowed',{},'TCP connection successful (simulated)'],['offline',{ready:false},'Destination guest unavailable'],['VLAN',{vlan:20},'Different VLANs: routing not simulated'],['listener',{listeners:[]},'Destination service not listening'],['default deny',{fw:{enabled:true,rules:[]}},'Inbound firewall default deny'],['block wins',{fw:{enabled:true,rules:[...b.fw.rules,{direction:'Inbound',port:22,action:'Block'}]}},'Inbound firewall blocked']])test('TCP '+label,()=>assert.equal(run('tcp93',a,{...b,...patch},22),expected));
