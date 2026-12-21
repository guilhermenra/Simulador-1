/* RC9.21: original training diagnostics and assessment; no network/OS calls. */
(function(root){
'use strict';
const lines=(head,rows)=>[head.join('  |  '),...rows.map(row=>row.join('  |  '))].join('\n');
const arr=x=>Array.isArray(x)?x:[];
const normalized=q=>String(q??'').trim().toLowerCase().replace(/\s+/g,' ');
const hostCommands=[
 'esxcli network nic list','esxcli network vswitch standard list',
 'esxcli network vswitch standard portgroup list','esxcli network ip interface ipv4 get',
 'esxcli system maintenancemode get','vim-cmd vmsvc/power.getstate VMID'
];
function hostCommand(q,ctx){
 const t=normalized(q),c=ctx.config;
 const vm=/^vim-cmd vmsvc\/power\.getstate (\d+)$/.exec(t);
 if(!hostCommands.includes(t)&&!vm)return null;
 if(!c?.online)return 'Host unavailable in this simulation.';
 if(t===hostCommands[0])return lines(['NIC','Link'],arr(c.nics).map(n=>[n.name,n.link?'Up':'Down']));
 if(t===hostCommands[1])return lines(['Switch','MTU','Uplinks','Active uplinks'],arr(c.switches).map(s=>[s.name,s.mtu,arr(s.up).join(', ')||'None',arr(s.up).filter(n=>arr(c.nics).some(x=>x.name===n&&x.link)).join(', ')||'None']));
 if(t===hostCommands[2])return lines(['Port group','vSwitch','VLAN','Reachability'],arr(ctx.portGroups).map(p=>[p.name,p.sw,p.vlan,p.reason]));
 if(t===hostCommands[3])return lines(['Name','IPv4','Prefix','Port group'],arr(c.vmks).map(v=>[v.name,v.ip,v.prefix,v.pg]));
 if(t===hostCommands[4])return c.maintenance?'Enabled':'Disabled';
 if(vm){const v=arr(ctx.vms).find(v=>String(v.id)===vm[1]);return v?(v.on?'Powered on':'Powered off'):'Virtual machine not found on this host.';}
 return 'Specify a numeric VMID from vim-cmd vmsvc/getallvms.';
}
const guestCommands=[
 'Get-NetAdapter','Get-NetIPAddress -AddressFamily IPv4','Get-NetTCPConnection -State Listen','Get-Service -Name DNS','Get-Service -Name DHCP'
];
function guestCommand(q,ctx){
 const t=normalized(q),g=ctx.network||{},match=/^get-service -name ([a-z0-9_-]+)$/.exec(t);
 if(t==='get-netadapter')return lines(['Adapter','Status','MAC'],[['Ethernet',ctx.link?'Up':'Disconnected',ctx.mac||'Not assigned']]);
 if(t==='get-netipaddress'||t==='get-netipaddress -addressfamily ipv4'){
  const assigned=!!g.ip&&g.ip!=='DHCP';return assigned?lines(['Interface','IPv4','Prefix','Origin'],[['Ethernet',g.ip,g.prefix??'Unknown',ctx.dynamic?'Dhcp':'Manual']]):'No effective IPv4 address in this lab.';
 }
 if(t==='get-nettcpconnection -state listen')return lines(['Local port','State'],[...new Set(arr(ctx.listeners).filter(p=>Number.isInteger(p)&&p>0&&p<=65535))].sort((a,b)=>a-b).map(p=>[p,'Listen']));
 if(match){const key=Object.keys(ctx.services||{}).find(k=>k.toLowerCase()===match[1]&&k!=='SSH');
  return key&&arr(ctx.roles).includes(key)?lines(['Status','Name'],[[ctx.services[key]?'Running':'Stopped',key]]):'Service not installed or not simulated.';
 }
 return null;
}
const storageCommands=['lun igroup show','lun igroup initiator show','lun mapping show'];
function storageCommand(q,ctx){
 const t=normalized(q);if(!storageCommands.includes(t))return null;
 if(!ctx.online)return 'Cluster unavailable in this simulation.';
 const c=ctx.array,svm=id=>arr(c.svms).find(s=>s.id===id)?.name||'Unknown';
 if(t===storageCommands[0])return lines(['Storage VM','Initiator group','Protocol','Members'],arr(c.groups).map(g=>[svm(g.svm),g.name,'iSCSI',arr(g.hosts).length]));
 if(t===storageCommands[1])return lines(['Storage VM','Initiator group','Initiator'],arr(c.groups).flatMap(g=>arr(g.hosts).map(h=>[svm(g.svm),g.name,ctx.iqn(h)])));
 return lines(['Storage VM','Volume','LUN','Initiator group'],arr(c.luns).filter(l=>arr(c.groups).some(g=>g.id===l.group)).map(l=>{
  const v=arr(c.vols).find(v=>v.id===l.vol),g=arr(c.groups).find(g=>g.id===l.group);return [svm(v?.svm),v?.name||'Unknown',l.name,g.name];
 }));
}
const questions=[
 {id:'uplink',area:'ESXi',scenario:'Uma VM está ligada, mas seu port group ficou inacessível depois da desconexão física do host. Qual é o primeiro par de comandos adequado para conferir a ligação entre portas físicas e switches virtuais?',options:['Get-DhcpServerv4Lease e gpresult /r','esxcli network nic list e esxcli network vswitch standard list','vim-cmd vmsvc/getallvms e esxcli storage filesystem list'],correct:1,why:'O primeiro comando mostra o estado das NICs físicas; o segundo relaciona os uplinks aos switches virtuais.'},
 {id:'dhcp',area:'Windows Server',scenario:'Um cliente recém-instalado está configurado para DHCP, mas não recebeu IPv4. Qual sequência separa melhor um problema do escopo de um problema de conectividade?',options:['Aumentar a RAM da VM e reiniciar o ESXi','Excluir o domínio e promover o servidor novamente','Verificar VLAN/port group, serviço e disponibilidade de concessões; então renovar com ipconfig /renew'],correct:2,why:'A atribuição depende da conectividade até o servidor e da capacidade de oferecer uma lease. Alterações no domínio ou na RAM não atacam essa hipótese.'},
 {id:'dns',area:'Active Directory',scenario:'O cliente alcança o IP do controlador de domínio, mas a descoberta de serviços pelo nome falha. Qual informação merece investigação imediata?',options:['Servidor DNS efetivamente configurado no cliente e resolução do nome do domínio','O tamanho do VMDK','A política de afinidade do cluster'],correct:0,why:'A conectividade IP não comprova a resolução de nomes; descubra se o cliente consulta o DNS correto.'},
 {id:'tcp',area:'Troubleshooting',scenario:'O destino responde ao ping, mas a aplicação TCP não abre. Qual evidência ajuda a distinguir serviço parado de bloqueio de firewall?',options:['Quantidade de snapshots do destino','Get-NetTCPConnection -State Listen no destino, depois teste da porta e regras de firewall','Número de vCPUs do cliente'],correct:1,why:'O listener local evidencia se a porta está disponível no destino; o teste de porta e as regras ajudam a investigar o trajeto. Ping não prova acesso TCP.'},
 {id:'nfs',area:'Storage',scenario:'Um datastore NFS é acessível no host A e indisponível no host B. O volume existe e o storage permanece online. O que verificar primeiro?',options:['Desligar todos os servidores de produção','Reinstalar o guest de todas as VMs','Rede de storage/VMkernel do host B e autorização de exportação para ele'],correct:2,why:'Compare a conectividade e a permissão específicas do host antes de atribuir a falha ao volume inteiro.'},
 {id:'iscsi',area:'Storage',scenario:'O host alcança a interface iSCSI do storage, mas a LUN esperada não aparece. Qual conjunto de verificações é adequado?',options:['Adaptador iSCSI, descoberta do target, IQN e mapeamento da LUN','Contas do domínio do guest e GPO de senha','DNS reverso do servidor Windows apenas'],correct:0,why:'A rede alcançável é só uma parte da cadeia; a descoberta e a apresentação da LUN também precisam estar corretas.'},
 {id:'placement',area:'Virtualização',scenario:'Uma VM não pode migrar para outro host embora haja CPU livre. Que outros fatores são relevantes?',options:['Somente o nome da VM','Acesso a datastore e redes, vMotion, restrições de posicionamento, estado e recursos do destino','Apenas a cor do ícone de energia'],correct:1,why:'A capacidade computacional não garante que as dependências e as regras de posicionamento permitam a migração.'},
 {id:'snapshot',area:'Virtualização',scenario:'Antes de uma manutenção alguém cria um snapshot. Qual afirmação é correta?',options:['O snapshot substitui qualquer política de backup','O snapshot sempre protege contra perda do datastore','O snapshot ajuda em rollback de curto prazo, mas não é um backup independente'],correct:2,why:'Snapshots dependem da cadeia de discos e não substituem uma cópia protegida e restaurável fora dela.'},
 {id:'permissions',area:'Administração',scenario:'Um operador precisa ligar uma única VM, mas não administrar o cluster. Qual configuração segue menor privilégio?',options:['Papel restrito à ação necessária com escopo da VM','Administrador global para evitar erros','Compartilhar a conta de administração'],correct:0,why:'Atribua somente as permissões necessárias ao recurso necessário e verifique a negação fora desse escopo.'},
 {id:'gpo',area:'Active Directory',scenario:'Uma GPO existe, mas não aparece como aplicada em um cliente. Qual evidência é mais útil?',options:['O nome do datastore apenas','A OU/vínculo, filtragem, conectividade ao domínio e resultado de gpresult /r','O número de uplinks do storage apenas'],correct:1,why:'A existência de uma política não garante que o cliente esteja dentro do escopo, tenha acesso e consiga processá-la.'}
];
function grade(answers){
 if(!answers||Object.keys(answers).length!==questions.length||questions.some(q=>!Object.hasOwn(answers,q.id)||!Number.isInteger(answers[q.id])||answers[q.id]<0||answers[q.id]>=q.options.length))return null;
 const results=questions.map(q=>({id:q.id,correct:answers[q.id]===q.correct,answer:answers[q.id]}));
 return {score:results.filter(r=>r.correct).length,total:questions.length,results};
}
const api={hostCommands,guestCommands,hostCommand,guestCommand,storageCommands,storageCommand,questions,grade};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LabPracticeRC921=api;
})(typeof globalThis!=='undefined'?globalThis:this);
