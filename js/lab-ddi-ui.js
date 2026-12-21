/* Independent corporate DDI adapter; original Windows DNS/DHCP remains optional. */
const ddiRC922=()=>data.ddiRC922||LabDdiRC922.fresh();
const ddiVmsRC922=()=>LabDdiRC922.withEndpoint(data.vms,ddiRC922());
const ddiApiRC922=()=>LabDdiRC922.api(dhcpApiRC9193());
function acquireDhcpRC922(v){const s=ddiRC922(),api=ddiApiRC922(),vms=ddiVmsRC922();if(s.active&&s.dhcp&&Number(api.vlan(v))===100&&LabDhcpRC9193.scopeConflict(data.vms.filter(x=>x.os75?.services?.DHCP&&LabDhcpRC9193.scope(x)?.enabled),LabDdiRC922.endpoint(s),s.scope,api))return {ok:false,reason:'Overlapping active DHCP scopes. Stop the legacy service.',lease:LabDhcpRC9193.lease(v,vms,api)};return LabDhcpRC9193.acquire(v,vms,api);}
function ddiManagerRC922(){
 const s=ddiRC922(),leases=LabDhcpRC9193.leases(data.vms,LabDdiRC922.endpoint(s),ddiApiRC922());
 const scope=s.scope,active=s.active;
 form03('Corporate DDI / IPAM · simulated',
 '<p>Serviço externo às VMs · VLAN 100 · 192.0.2.53/24. DNS e DHCP independentes do Windows Server.</p>'+
 '<p>DDI: <b>'+(active?'Active':'Inactive')+'</b> · DNS: '+(active&&s.dns?'Running':'Stopped')+' · DHCP: '+(active&&s.dhcp?'Running':'Stopped')+'</p>'+
 btn(active?'Deactivate DDI':'Activate DDI','ddiToggleRC922()')+
 (active?btn(s.dns?'Stop DNS':'Start DNS','ddiServiceRC922(\'dns\')')+btn(s.dhcp?'Stop DHCP':'Start DHCP','ddiServiceRC922(\'dhcp\')'):'')+
 '<h2>IPv4 scope · LAB-LAN</h2>'+table(['Pool','Prefix','Gateway','DNS','Lease'],[row([esc(scope.start+' – '+scope.end),'/24',esc(scope.gateway),esc(scope.dns),esc(scope.hours+' h')])])+
 (active?btn('New reservation','ddiReserveFormRC922()'):'')+
 '<h2>Reservations</h2>'+table(['MAC','IPv4'],scope.reservations.map(r=>row([esc(r.mac),esc(r.ip)])))+
 '<h2>Address leases</h2>'+table(['VM','IPv4','MAC'],leases.map(r=>row([esc(r.vm.name),esc(r.lease.ip),esc(r.lease.mac)])))+
 '<h2>DNS records · Active Directory</h2>'+
 (active?btn('Publish AD records','ddiPublishFormRC922()'):'')+
 table(['Type','Name','Value'],s.records.map(r=>row([esc(r.type),esc(r.name),esc(r.type==='A'?r.ip:r.target+':'+r.port)])))+
 '<p class="muted">Treinamento: escopo predefinido no segmento de estudo; não há relay, conexão a equipamentos reais, atualizações DNS seguras, nem implementação completa de DNS.</p>',
 'closeModal()','Close');
}
function ddiToggleRC922(){
 const s=ddiRC922();
 if(!s.active&&LabDhcpRC9193.occupied(data.vms,{id:LabDdiRC922.ID},LabDdiRC922.IP,LabDdiRC922.VLAN,dhcpApiRC9193(),Date.now()))return err03('192.0.2.53 já está em uso na VLAN 100.');
 if(s.active){s.active=false;s.dhcp=false;}else{s.active=true;s.dns=true;}
 data.ddiRC922=s;task(s.active?'Activate corporate DDI':'Deactivate corporate DDI','LAB-LAN');ddiManagerRC922();
}
function ddiServiceRC922(k){
 const s=ddiRC922();if(!s.active||!['dns','dhcp'].includes(k))return;
 if(k==='dhcp'&&!s.dhcp&&LabDhcpRC9193.scopeConflict(data.vms.filter(v=>v.os75?.services?.DHCP&&LabDhcpRC9193.scope(v)?.enabled),LabDdiRC922.endpoint(s),s.scope,ddiApiRC922()))return err03('Existe escopo DHCP sobreposto na VLAN. Pare o serviço DHCP antigo antes de iniciar o DHCP externo.');
 s[k]=!s[k];task('Change corporate '+k.toUpperCase(),'LAB-LAN');ddiManagerRC922();
}
function ddiReserveFormRC922(){const s=ddiRC922();if(!s.active)return;form03('Corporate DDI · reservation',inp03('Client MAC','ddiMac922','')+inp03('Reserved IPv4','ddiIp922','192.0.2.120'),'ddiReserveSaveRC922()');}
function ddiReserveSaveRC922(){
 const s=ddiRC922();if(!s.active)return;
 const mac=LabDhcpRC9193.normalizeMac($('ddiMac922').value),ip=$('ddiIp922').value.trim(),scope={...s.scope,reservations:[...s.scope.reservations,{mac,ip}]};
 const e=LabDhcpRC9193.scopeError(scope,LabDdiRC922.IP,24),client=data.vms.find(v=>LabDhcpRC9193.macFor(v)===mac)||{id:null};
 if(e)return err03(e);
 if(LabDhcpRC9193.occupied(ddiVmsRC922(),client,ip,100,ddiApiRC922(),Date.now()))return err03('Reserved IPv4 is in use.');
 s.scope=scope;task('Create corporate DHCP reservation','LAB-LAN');ddiManagerRC922();
}
function ddiPublishFormRC922(){
 const names=data.vms.filter(v=>v.os75?.domain80?.name&&v.os75.domain80.dnsProviderRC922==='external').map(v=>v.os75.domain80.name);
 if(!names.length)return err03('Promova o DC usando Corporate DDI DNS antes de publicar A/SRV.');
 form03('Corporate DNS · publish AD records',sel03('Forest','ddiDomain922',names,names.includes('estudo.lab')?'estudo.lab':names[0])+'<p>Publica registros A e SRV LDAP/Kerberos do controlador selecionado, no modelo de DNS externo do laboratório.</p>','ddiPublishSaveRC922()');
}
function ddiPublishSaveRC922(){
 const s=ddiRC922(),dc=dc91($('ddiDomain922').value);
 if(!dc||!guestReady74(dc)||!networkState(dc).ok||Number(pg03(dc.host,dc.net)?.vlan)!==100||dc.guest74?.dns!==LabDdiRC922.IP||!ipv03(dc.guest74?.ip||'')||!LabDdiRC922.publish(s,dc.os75.domain80.name,dc.guest74.ip,guestNetwork90(dc).hostname))return err03('DC ligado em VLAN 100, IPv4 estático, DNS 192.0.2.53 e DDI DNS ativo são necessários.');
 task('Publish corporate DNS A/SRV','LAB-LAN');ddiManagerRC922();
}
const promoteOldRC922=domainSave80;
domainForm80=function(id){
 const v=data.vms.find(x=>x.id===id);if(!v?.installed||!guestReady74(v))return;
 form03('AD DS Configuration Wizard',inp03('New forest root domain','domain80',v.name==='ESTUDO-DC01'?'estudo.lab':'lab.local')+sel03('DNS provider','dnsProvider922',['Corporate DDI DNS (external)','Windows DNS (local)'],v.name==='ESTUDO-DC01'?'Corporate DDI DNS (external)':'Windows DNS (local)')+'<p>External DNS requires static IPv4 and corporate DNS 192.0.2.53. Publish AD records in Corporate DDI after promotion.</p>','domainSave80('+id+')');
};
domainSave80=function(id){
 if($('dnsProvider922')?.value!=='Corporate DDI DNS (external)')return promoteOldRC922(id);
 const v=data.vms.find(x=>x.id===id),n=$('domain80').value.trim().toLowerCase(),s=ddiRC922();
 if(!v?.installed||!guestReady74(v)||!v.os75?.roles?.includes('Active Directory Domain Services')||!ipv03(v.guest74?.ip||'')||v.guest74.dns!==LabDdiRC922.IP||!networkState(v).ok||Number(pg03(v.host,v.net)?.vlan)!==100||!s.active||!s.dns||!/^([a-z0-9-]+\.)+[a-z0-9-]+$/.test(n)||v.os75.domain80?.name||data.vms.some(x=>x!==v&&x.os75?.domain80?.name===n))return err03('Instale AD DS, ative Corporate DDI, configure IP estático e DNS 192.0.2.53 na VLAN 100 e escolha um domínio único.');
 const d=domain80(v);d.name=n;d.dnsProviderRC922='external';task('Promote simulated domain controller (external DNS)',v.name);server80(id);
};
function ddiMigrateRC922(id){
 const v=data.vms.find(x=>x.id===id),s=ddiRC922();
 if(!v?.os75?.domain80?.name||!guestReady74(v)||!networkState(v).ok||Number(pg03(v.host,v.net)?.vlan)!==100||!s.active||!s.dns||v.guest74?.dns!==LabDdiRC922.IP||!ipv03(v.guest74?.ip||''))return err03('Configure o DNS do DC como 192.0.2.53, VLAN 100 e ative Corporate DDI primeiro.');
 if(!confirm('Use Corporate DDI instead of the local DNS service? Existing local records and role stay installed; local DNS service is stopped.'))return;
 v.os75.domain80.dnsProviderRC922='external';v.os75.services.DNS=false;task('Switch domain to external DNS',v.name);server80(id);
}
const serverOldRC922=server80;
server80=function(id){serverOldRC922(id);const v=data.vms.find(x=>x.id===id);if(v?.installed&&guestReady74(v)&&v.os75?.domain80?.name){
 $('fields').insertAdjacentHTML('beforeend','<h2>DNS provider</h2><p>'+esc(v.os75.domain80.dnsProviderRC922==='external'?'Corporate DDI · 192.0.2.53':'Windows DNS (local)')+'</p>'+btn('Open Corporate DDI','ddiManagerRC922()')+(v.os75.domain80.dnsProviderRC922!=='external'?btn('Switch domain to Corporate DDI DNS','ddiMigrateRC922('+id+')'):''));
}};
const factsOldRC922=guestFacts91;
guestFacts91=function(v){const f=factsOldRC922(v);if(!f)return f;const d=v.os75?.domain80;return {...f,dnsProvider:d?.dnsProviderRC922,ddiReady:Number(f.vlan)===100&&LabDdiRC922.registered(ddiRC922(),d?.name,f.ip,guestNetwork90(v).hostname)};};
const joinOldRC922=joinError91;
joinError91=function(client,dc){if(!client)return 'Client unavailable.';return LabDdiRC922.joinError(client,dc,joinOldRC922);};
const membershipOldRC922=membership91;
membership91=function(id){
 membershipOldRC922(id);const v=data.vms.find(x=>x.id===id);if(!v?.installed||!guestReady74(v)||family90(v.os)!=='windows')return;
 const select=$('domain91');if(select&&v.name==='ESTUDO-CLI01'&&[...select.options].some(o=>o.value==='estudo.lab'))select.value='estudo.lab';
 const body=document.createElement('div');body.id='ddiJoinStatus922';$('fields').append(body);
 const refresh=()=>{const name=select?.value||v.os75?.member91,dc=name?dc91(name):null,f=guestFacts91(v),d=guestFacts91(dc),e=dc?joinError91(f,d):'Promova o controlador e selecione o domínio.';
 body.innerHTML='<h2>Join diagnostics</h2><p>Cliente: '+esc(f.ip)+' · DNS '+esc(f.dns||'Not configured')+' · VLAN '+esc(f.vlan??'N/A')+'</p><p>Controlador: '+esc(dc?.name||'Not found')+' · IPv4 '+esc(d?.ip||'—')+' · DNS esperado '+esc(d?.dnsProvider==='external'?LabDdiRC922.IP:(d?.ip||'—'))+'</p><p><b>'+esc(e||'Ready / Controller reachable')+'</b></p>'+btn('Edit client IPv4','guestConfig74('+id+')')+btn('Corporate DDI / IPAM','ddiManagerRC922()');
 };if(select)select.addEventListener('change',refresh);refresh();
};
const guestRunOldRC922=guestRun74;
guestRun74=function(id){
 const v=data.vms.find(x=>x.id===id),q=$('guestCmd74').value.trim(),m=/^nslookup\s+(?:(?:-type|-q)=srv\s+)?(\S+)$/i.exec(q);
 if(m&&v?.installed&&guestReady74(v)&&effectiveNetworkRC9193(v).dns===LabDdiRC922.IP){
  const type=/\s-(?:type|q)=srv\s/i.test(q)?'SRV':'A',r=LabDdiRC922.lookup(ddiRC922(),guestFacts91(v),m[1],type);
  $('guestOut74').textContent=r?'Server: Corporate DDI ('+LabDdiRC922.IP+')\nName: '+r.name+'\n'+(r.type==='A'?'Address: '+r.ip:'Target: '+r.target+' Port: '+r.port):'No reachable corporate DNS record. Verify DDI, VLAN, effective IP and published records.';return;
 }return guestRunOldRC922(id);
};
const duplicateOldRC922=duplicateIP90;
duplicateIP90=function(v,g){return duplicateOldRC922(v,g)||(ddiRC922().active&&Number(pg03(v.host,v.net)?.vlan)===100&&g.ip===LabDdiRC922.IP);};
const studyLaunchOldRC922=studyLaunchRC920;
studyLaunchRC920=function(route){if(route==='ddi'){ddiManagerRC922();return;}if(route==='adjoin'){const v=data.vms.find(x=>x.name===LabStudyRC920.CLIENT);if(v?.installed&&guestReady74(v)){go('vm',v.id);membership91(v.id);}else studyLaunchOldRC922('client');return;}return studyLaunchOldRC922(route);};
const renderOldRC922=render;
render=function(){renderOldRC922();const menu=[...document.querySelectorAll('.lab-menu')].find(m=>m.querySelector('summary')?.textContent==='Operations');menu?.querySelector('.lab-menu-panel')?.insertAdjacentHTML('beforeend',btn('Corporate DDI / IPAM','ddiManagerRC922()'));};
render();
