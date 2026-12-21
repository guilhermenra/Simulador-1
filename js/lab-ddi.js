/* RC9.22: independent corporate DDI model. No real Cisco or Microsoft connection. */
(function(root){
'use strict';
const ID=-922, IP='192.0.2.53', VLAN=100, DOMAIN='estudo.lab';
const fresh=()=>({active:false,dns:true,dhcp:false,scope:{start:'192.0.2.100',end:'192.0.2.120',prefix:24,gateway:'192.0.2.1',dns:IP,hours:8,enabled:true,reservations:[]},records:[]});
const endpoint=s=>({id:ID,name:'Corporate DDI (IPAM)',installed:true,on:!!s.active,vlan:VLAN,guest74:{ip:IP,prefix:24,dns:IP,gateway:'192.0.2.1'},os75:{roles:['DHCP'],services:{DHCP:!!(s.active&&s.dhcp)},domain80:{scope:s.scope}}});
const withEndpoint=(vms,s)=>s?.active?[...vms,endpoint(s)]:vms;
const api=base=>({vlan:v=>v?.id===ID?VLAN:base.vlan(v),ready:v=>v?.id===ID?!!v.on:base.ready(v),link:v=>v?.id===ID?!!v.on:base.link(v)});
const hostName=(domain,hostname)=>(hostname||'dc01').toLowerCase()+'.'+domain;
const srvNames=domain=>['_ldap._tcp.dc._msdcs.'+domain,'_kerberos._tcp.'+domain,'_ldap._tcp.'+domain,'_kerberos._tcp.dc._msdcs.'+domain,'_kerberos._udp.'+domain,'_kpasswd._tcp.'+domain,'_kpasswd._udp.'+domain,'_ldap._tcp.pdc._msdcs.'+domain,'_ldap._tcp.gc._msdcs.'+domain,'_gc._tcp.'+domain];
const srvPort=name=>name.startsWith('_gc.')||name.startsWith('_ldap._tcp.gc._msdcs.')?3268:name.startsWith('_ldap.')?389:name.startsWith('_kpasswd.')?464:88;
function publish(s,domain,ip,hostname){
 if(!s?.active||!s.dns||!domain||!ip)return false;
 const target=hostName(domain,hostname),alias=hostName(domain),names=[target,alias,...srvNames(domain)];
 s.records=[...s.records.filter(r=>!names.includes(r.name)),{type:'A',name:target,ip},...(target===alias?[]:[{type:'A',name:alias,ip}]),...srvNames(domain).map((name,i)=>({type:'SRV',name,target,port:srvPort(name)}))];return true;
}
function registered(s,domain,ip,hostname){
 if(!s?.active||!s.dns||!domain||!ip)return false;
 const target=hostName(domain,hostname);
 return s.records.some(r=>r.type==='A'&&r.name===target&&r.ip===ip)&&srvNames(domain).every((name,i)=>s.records.some(r=>r.type==='SRV'&&r.name===name&&r.target===target&&r.port===srvPort(name)));
}
function lookup(s,client,name,type='A'){
 if(!s?.active||!s.dns||!client?.ready||!client.link||Number(client.vlan)!==VLAN||client.dns!==IP||!client.ip||client.ip==='DHCP')return null;
 return s.records.find(r=>r.type===type&&r.name===name.toLowerCase())||null;
}
function joinError(client,dc,base){
 if(dc?.dnsProvider!=='external')return base(client,dc);
 if(!dc.ddiReady)return 'Corporate DNS: enable DDI and publish current AD A/SRV records.';
 if(client?.dns!==IP)return 'Configure client DNS to corporate DDI '+IP+'.';
 if(dc.dns!==IP)return 'Configure the controller DNS to corporate DDI '+IP+'.';
 return base({...client,dns:dc.ip},{...dc,dnsRunning:true});
}
const out={ID,IP,VLAN,DOMAIN,fresh,endpoint,withEndpoint,api,publish,registered,lookup,joinError};
root.LabDdiRC922=out;if(typeof module!=='undefined'&&module.exports)module.exports=out;
})(globalThis);
