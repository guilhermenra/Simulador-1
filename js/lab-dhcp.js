/* RC9.19.3: browser-only IPv4 DHCP model. No packets, host commands or real network access. */
(function(root){
'use strict';
const MAX_POOL=65536, HOUR=3600000;
const toInt=s=>typeof s==='string'&&/^(0|[1-9]\d{0,2})(\.(0|[1-9]\d{0,2})){3}$/.test(s)&&s.split('.').every(x=>+x<=255)?s.split('.').reduce((n,x)=>n*256+Number(x),0):null;
const toIP=n=>[24,16,8,0].map(b=>Math.floor(n/2**b)%256).join('.');
const subnet=(n,p)=>Math.floor(n/2**(32-p))*2**(32-p);
const unicast=n=>n!==null&&n>=16777216&&n<3758096384&&Math.floor(n/16777216)!==127;
const usable=(n,p)=>unicast(n)&&Number.isInteger(p)&&p>=1&&p<=30&&n>subnet(n,p)&&n<subnet(n,p)+2**(32-p)-1;
const normalizeMac=s=>{const m=String(s||'').trim().replace(/[:-]/g,'').toLowerCase();return /^[0-9a-f]{12}$/.test(m)&&!(parseInt(m.slice(0,2),16)&1)&&m!=='000000000000'?m.match(/../g).join(':'):''};
const macFor=v=>'02:'+Number(v.id).toString(16).padStart(10,'0').slice(-10).match(/../g).join(':');
const config=v=>v.guest74||{};
const isDhcp=v=>!config(v).ip||config(v).ip==='DHCP';
const rawScope=v=>v.os75?.domain80?.scope;
function scope(v){
 const s=rawScope(v);if(!s||typeof s!=='object'||Array.isArray(s))return null;
 return {start:s.start,end:s.end,prefix:s.prefix??24,gateway:s.gateway??config(v).gateway??'',dns:s.dns??(v.os75?.roles?.includes('DNS')?config(v).ip||'':''),hours:s.hours??192,enabled:s.enabled!==false,reservations:Array.isArray(s.reservations)?s.reservations:[]};
}
function scopeError(s,serverIP,serverPrefix){
 if(!s)return 'Configure a DHCP scope.';
 const a=toInt(s.start),b=toInt(s.end),p=s.prefix,ip=toInt(serverIP);
 if(!usable(a,p)||!usable(b,p)||b<a||subnet(a,p)!==subnet(b,p)||b-a+1>MAX_POOL)return 'Use an ordered range of usable IPv4 addresses in one subnet (maximum 65,536 addresses).';
 if(!usable(ip,p)||subnet(ip,p)!==subnet(a,p)||(serverPrefix!=null&&serverPrefix!==p))return 'DHCP server requires a static IPv4 address and matching prefix in this subnet.';
 if(s.gateway){let g=toInt(s.gateway);if(!usable(g,p)||subnet(g,p)!==subnet(a,p))return 'Gateway must be a usable IPv4 address in this subnet.';}
 if(s.dns&&!unicast(toInt(s.dns)))return 'Enter a valid DNS IPv4 address.';
 if(!Number.isInteger(s.hours)||s.hours<1||s.hours>8760)return 'Lease duration must be 1–8760 hours.';
 if(!Array.isArray(s.reservations))return 'Invalid reservations.';
 const macs=new Set(),ips=new Set();
 for(const r of s.reservations){const m=normalizeMac(r?.mac),n=toInt(r?.ip);if(!m||n===null||n<a||n>b||n===ip||r.ip===s.gateway||r.ip===s.dns||macs.has(m)||ips.has(n))return 'Reservations require unique MAC and available in-range addresses.';macs.add(m);ips.add(n);}
 return '';
}
function rawLease(v,api,now=Date.now()){
 const x=v.dhcpLeaseRC9193;
 if(!v.installed||!isDhcp(v)||!x||x.clientId!==v.id||x.mac!==macFor(v)||x.vlan==null||x.vlan!==api.vlan(v)||!usable(toInt(x.ip),x.prefix)||!Number.isFinite(x.obtainedAt)||!Number.isFinite(x.expiresAt)||Math.abs(x.expiresAt)>8640000000000000||Math.abs(x.obtainedAt)>8640000000000000||x.expiresAt<=now||x.obtainedAt>x.expiresAt||!Number.isSafeInteger(x.serverId)||x.gateway&&(!usable(toInt(x.gateway),x.prefix)||subnet(toInt(x.gateway),x.prefix)!==subnet(toInt(x.ip),x.prefix))||x.dns&&!unicast(toInt(x.dns)))return null;
 return x;
}
function occupied(vms,client,ip,vlan,api,now){
 return vms.some(v=>v.id!==client.id&&v.installed&&api.vlan(v)===vlan&&(!isDhcp(v)?config(v).ip===ip:rawLease(v,api,now)?.ip===ip));
}
function lease(v,vms,api,now=Date.now()){
 const x=rawLease(v,api,now);return x&&!occupied(vms,v,x.ip,x.vlan,api,now)?x:null;
}
function effective(v,vms,api,now=Date.now()){
 if(!isDhcp(v))return {ip:config(v).ip,prefix:config(v).prefix??24,gateway:config(v).gateway||'',dns:config(v).dns||'',mode:'Static',lease:null};
 const x=lease(v,vms,api,now);
 return x?{ip:x.ip,prefix:x.prefix,gateway:x.gateway,dns:x.dns,mode:'DHCP',lease:x}:{ip:'DHCP',prefix:config(v).prefix??24,gateway:'',dns:'',mode:'DHCP',lease:null};
}
function scopeConflict(vms,server,s,api){
 const vlan=api.vlan(server),a=toInt(s.start),b=toInt(s.end);
 return vms.some(v=>{const other=scope(v);return v.id!==server.id&&v.installed&&api.vlan(v)===vlan&&other&&v.os75?.roles?.includes('DHCP')&&!scopeError(other,config(v).ip,config(v).prefix)&&a<=toInt(other.end)&&b>=toInt(other.start);});
}
function serverReady(v,api){return v.installed&&!isDhcp(v)&&api.ready(v)&&api.link(v)&&v.os75?.roles?.includes('DHCP')&&v.os75?.services?.DHCP===true;}
function acquire(v,vms,api,now=Date.now()){
 const fail=(reason)=>({ok:false,reason,lease:lease(v,vms,api,now)});
 if(!v.installed||!isDhcp(v))return fail('DHCP client configuration required.');
 if(!api.ready(v)||!api.link(v)||api.vlan(v)==null)return fail('Client guest or network unavailable.');
 const vlan=api.vlan(v),mac=macFor(v),old=lease(v,vms,api,now);
 const servers=vms.filter(s=>s.id!==v.id&&api.vlan(s)===vlan&&serverReady(s,api)).map(s=>({server:s,s:scope(s)})).filter(x=>x.s?.enabled&&!scopeError(x.s,config(x.server).ip,config(x.server).prefix));
 const reserved=x=>x.s.reservations.find(r=>normalizeMac(r.mac)===mac);
 servers.sort((a,b)=>Number(!!reserved(b))-Number(!!reserved(a))||Number(b.server.id===old?.serverId)-Number(a.server.id===old?.serverId)||a.server.id-b.server.id);
 if(!servers.length)return fail('No active DHCP server and valid scope on this VLAN.');
 const allReservations=servers.flatMap(x=>x.s.reservations),matching=servers.filter(reserved);
 for(const {server,s} of matching.length?matching:servers){
  const a=toInt(s.start),b=toInt(s.end),r=s.reservations.find(x=>normalizeMac(x.mac)===mac);
  const available=ip=>ip!==config(server).ip&&ip!==s.gateway&&ip!==s.dns&&!allReservations.some(x=>x.ip===ip&&normalizeMac(x.mac)!==mac)&&!occupied(vms,v,ip,vlan,api,now);
  let ip=r?r.ip:'';
  if(r&&!available(ip))continue;
  if(!r){if(old&&old.serverId===server.id&&toInt(old.ip)>=a&&toInt(old.ip)<=b&&available(old.ip))ip=old.ip;else for(let n=a;n<=b;n++){const candidate=toIP(n);if(available(candidate)){ip=candidate;break;}}}
  if(!ip)continue;
  const next={clientId:v.id,mac,serverId:server.id,vlan,ip,prefix:s.prefix,gateway:s.gateway,dns:s.dns,obtainedAt:now,expiresAt:now+s.hours*HOUR};
  v.dhcpLeaseRC9193=next;delete v.dhcpReleasedRC9193;
  return {ok:true,lease:next,reason:old?.ip===ip?'Lease renewed.':'Lease acquired.'};
 }
 return fail(matching.length?'Reserved address is in conflict.':'DHCP scope exhausted or all addresses are in conflict.');
}
function release(v){if(!isDhcp(v))return false;delete v.dhcpLeaseRC9193;v.dhcpReleasedRC9193=true;return true;}
function leases(vms,server,api,now=Date.now()){return vms.map(v=>({vm:v,lease:rawLease(v,api,now)})).filter(x=>x.lease?.serverId===server.id);}
const api={toInt,toIP,normalizeMac,macFor,isDhcp,scope,scopeError,scopeConflict,rawLease,lease,effective,occupied,acquire,release,leases};
root.LabDhcpRC9193=Object.freeze(api);
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
