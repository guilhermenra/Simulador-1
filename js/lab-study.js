/* RC9.20: independent curriculum and read-only milestones for the simulated lab. */
(function(root){
'use strict';
const DC='ESTUDO-DC01', CLIENT='ESTUDO-CLI01', LINUX='ESTUDO-LNX01', OVA='ESTUDO-OVA01';
const list=x=>Array.isArray(x)?x:[], vm=(c,n)=>list(c.state.vms).find(v=>v.name===n);
const d=c=>vm(c,DC), cl=c=>vm(c,CLIENT), lx=c=>vm(c,LINUX), dom=c=>d(c)?.os75?.domain80;
const installed=(v,os)=>!!(v?.installed&&v.os===os);
const iswin=v=>installed(v,'Windows Server 2022');
const net=(c,v)=>v?c.network(v):{};
const sameNet=v=>v?.net==='LAB-LAN';
const ready=c=>!!(d(c)?.on&&cl(c)?.on&&iswin(d(c))&&iswin(cl(c)));
const arrays=c=>list(c.state.netapp05?.arrays);
const svm=(c,n)=>arrays(c).flatMap(a=>list(a.svms)).find(s=>s.name===n);
const vol=(c,n)=>arrays(c).flatMap(a=>list(a.vols)).find(s=>s.name===n);
const lun=(c,n)=>arrays(c).flatMap(a=>list(a.luns)).find(s=>s.name===n);
const storageReady=(c,n,type,key)=>!!key&&list(c.state.netapp05?.datastores).some(s=>s.name===n&&s.type===type&&s.key===key&&list(s.hosts).includes('esxi01.lab.local')&&c.storage('esxi01.lab.local',n));
const auto=(id,title,how,expect,check,route)=>({id,title,how,expect,check,route});
const manual=(id,title,how,expect,route)=>({id,title,how,expect,route});
const lessons=[
{id:'vm',area:'Virtualização',level:'Iniciante',title:'Criar e instalar a primeira VM Windows',goal:'Entender a relação entre host, datastore, rede, hardware virtual e sistema convidado.',needs:[],steps:[
 auto('create','Criar ESTUDO-DC01','Em VMs and Templates → New Virtual Machine, escolha Create a new virtual machine. Nome ESTUDO-DC01; host esxi01.lab.local; Datastore-01; ESXi 7.0 and later; Windows Server 2022. Customize hardware: 2 vCPU, 4 GB, 60 GB, Thin, LAB-LAN, EFI. Selecione a ISO WindowsServer2022.iso (ou mídia Windows Server 2022 disponível no datastore). Finish.','VM com CPU, RAM, disco, SO e port group solicitados.',c=>{let v=d(c);return v?.os==='Windows Server 2022'&&v.cpu===2&&v.ram===4&&v.disk===60&&sameNet(v)},'vms'),
 auto('install','Instalar o Windows','Abra ESTUDO-DC01 → Power On → Launch Console → Install OS (simulated). Selecione Language, Desktop Experience, aceite os termos do laboratório, GPT / NTFS, 60 GB. Na rede, hostname estudo-dc01; IPv4 mode Static; 192.0.2.10/24, gateway 192.0.2.1, DNS 192.0.2.10. Install and restart.','Windows instalado; partição GPT/NTFS.',c=>iswin(d(c))&&d(c).setup90?.scheme==='GPT'&&d(c).setup90?.fs==='NTFS','dc'),
 auto('network','Conferir IPv4 e console','Na console → System configuration confirme hostname, IP e DNS; Terminal → ipconfig /all. A VM deve estar ligada. Um IP estático é essencial para o controlador e DHCP do laboratório.','IPv4 192.0.2.10/24, DNS 192.0.2.10, VM ligada.',c=>iswin(d(c))&&d(c).on&&d(c).guest74?.ip==='192.0.2.10'&&d(c).guest74?.prefix===24&&d(c).guest74?.dns==='192.0.2.10','dc'),
 manual('explain','Conferir o inventário','Volte a Hosts and Clusters; identifique o host, datastore e LAB-LAN. Explique a diferença entre disco virtual, datastore e ISO.','Você consegue localizar os três recursos sem o assistente.','inventory')
]},
{id:'client',area:'Virtualização',level:'Iniciante',title:'Criar uma segunda VM e revisar a rede virtual',goal:'Relacionar a conectividade do guest com o port group e VLAN do host.',needs:['vm'],steps:[
 auto('create','Criar ESTUDO-CLI01','Repita o assistente: Windows Server 2022, ESXi 7.0 and later, 2 vCPU, 4 GB RAM, 60 GB, Datastore-01, LAB-LAN, ISO Windows, EFI.','Duas VMs Windows distintas no LAB-LAN.',c=>iswin(d(c))&&cl(c)?.os==='Windows Server 2022'&&sameNet(cl(c)),'vms'),
 auto('install','Instalar o segundo Windows','Power On → Launch Console → Install OS (simulated). Desktop Experience, GPT / NTFS, 60 GB; hostname estudo-cli01; inicialmente Static 192.0.2.20/24, gateway 192.0.2.1, DNS 192.0.2.10.','Cliente instalado e ligado na mesma rede lógica.',c=>iswin(cl(c))&&cl(c).on&&sameNet(cl(c)),'client'),
 manual('vlan','Identificar o caminho de rede','Abra Networking no vCenter ou ESXi Host Client → Networking → Port groups. Localize LAB-LAN, VLAN 100 e vSwitch0. Confirme que ambas as VMs usam esse port group e volte à central.','Você identifica VM → port group → vSwitch → uplink/VLAN.','network'),
 auto('pg','Criar um port group de teste','No ESXi Host Client (esxi01) → Networking → Port groups → Add port group. Nome ESTUDO-ACCESS, VLAN 200, vSwitch0. Não altere a rede de gerenciamento.','Port group ESTUDO-ACCESS com VLAN 200 no host.',c=>list(c.state.nets).some(n=>n.name==='ESTUDO-ACCESS'&&(!n.hosts||list(n.hosts).includes('esxi01.lab.local'))&&Number(n.overrides?.['esxi01.lab.local']?.vlan??n.vlan)===200&&(n.overrides?.['esxi01.lab.local']?.sw??n.sw)==='vSwitch0'),'hostnet')
]},
{id:'ad',area:'Windows Server',level:'Iniciante',title:'Active Directory, DNS e associação ao domínio',goal:'Instalar AD DS, promover servidor, criar DNS e conectar um cliente ao domínio.',needs:['vm','client'],steps:[
 auto('role','Instalar AD DS','ESTUDO-DC01 → Launch Console → Server Manager → Add server role → Active Directory Domain Services → Save.','Role AD DS instalada.',c=>list(d(c)?.os75?.roles).includes('Active Directory Domain Services'),'dc'),
 auto('forest','Promover para controlador','Server Manager → AD DS / DNS / DHCP / Shares → Promote to domain controller. New forest root domain: estudo.lab. A promoção simulada habilita DNS.','Forest estudo.lab e serviço DNS ativo.',c=>dom(c)?.name==='estudo.lab'&&d(c)?.os75?.services?.DNS===true,'dc'),
 auto('dns','Criar registro A','Administrative tools → DNS Manager → Add A record. FQDN dc01.estudo.lab, IPv4 192.0.2.10 → Save.','Registro A dc01.estudo.lab → 192.0.2.10.',c=>list(dom(c)?.records).some(r=>r.name==='dc01.estudo.lab'&&r.ip==='192.0.2.10'),'dc'),
 auto('user','Criar usuário e grupo de exemplo','Em AD DS, Create domain user → estudo-user. Abra o gerenciador de grupos AD (AD security groups → New security group), crie grupo ESTUDO-IT e adicione estudo-user.','Usuário existente e associado ao grupo ESTUDO-IT.',c=>list(dom(c)?.users).includes('estudo-user')&&list(dom(c)?.groups91).some(g=>g.name==='ESTUDO-IT'&&list(g.members).includes('estudo-user')),'dc'),
 auto('join','Associar o cliente','ESTUDO-CLI01 → Launch Console → System configuration: Static 192.0.2.20/24 e DNS 192.0.2.10 (ou lease válida da próxima lição). Server Manager → Domain / workgroup → estudo.lab → Join domain (simulated).','A segunda VM é membro de estudo.lab e recebe DNS do DC.',c=>cl(c)?.os75?.member91==='estudo.lab'&&net(c,cl(c)).dns==='192.0.2.10','client'),
 manual('lookup','Verificar a resolução','No terminal do cliente execute nslookup dc01.estudo.lab. Deve indicar endereço 192.0.2.10. Se falhar, confira DNS, VLAN, serviço e IP efetivo.','Consegue localizar e corrigir uma falha de resolução.','client')
]},
{id:'dhcp',area:'Windows Server',level:'Intermediário',title:'DHCP: escopo, opções, lease e reserva',goal:'Entender como um servidor entrega endereçamento e opções ao cliente na VLAN do laboratório.',needs:['ad'],steps:[
 auto('role','Instalar o DHCP','No ESTUDO-DC01 → Server Manager → Add server role → DHCP. Mantenha IP estático.','Role DHCP instalada.',c=>list(d(c)?.os75?.roles).includes('DHCP'),'dc'),
 auto('scope','Criar o escopo IPv4','AD DS / DNS / DHCP / Shares → Open DHCP Manager → Configure scope. Start 192.0.2.100; End 192.0.2.120; Prefix 24; Gateway 192.0.2.1; DNS 192.0.2.10; Lease 8 hours; Active → Save. Start DHCP service.','Escopo ativo, serviço iniciado e opções de rede corretas.',c=>{let s=dom(c)?.scope;return s?.start==='192.0.2.100'&&s.end==='192.0.2.120'&&s.prefix===24&&s.gateway==='192.0.2.1'&&s.dns==='192.0.2.10'&&s.hours===8&&s.enabled===true&&d(c)?.os75?.services?.DHCP===true},'dc'),
 auto('lease','Obter endereço no cliente','ESTUDO-CLI01 → System configuration → IPv4 mode DHCP → Save. Na console abra IPv4 / DHCP client → Renew DHCP lease. Verifique ipconfig /all e o DHCP Manager do servidor.','Cliente tem lease válida desse servidor e DNS 192.0.2.10.',c=>{let n=net(c,cl(c));return n.mode==='DHCP'&&!!n.lease&&!!d(c)&&n.lease.serverId===d(c).id&&n.dns==='192.0.2.10'},'client'),
 auto('reservation','Reservar endereço por MAC','Copie o MAC em IPv4 / DHCP client ou ipconfig /all. Libere a lease antes de reservar se necessário. No DC → DHCP Manager → New reservation: MAC do cliente e 192.0.2.120. No cliente, Renew DHCP lease.','Reserva 192.0.2.120 e lease efetiva nesse IP.',c=>{let n=net(c,cl(c));return n.lease?.serverId===d(c)?.id&&n.ip==='192.0.2.120'&&list(dom(c)?.scope?.reservations).some(r=>r.mac===n.lease?.mac&&r.ip===n.ip)},'dc'),
 manual('renew','Praticar release e renew','No terminal do cliente: ipconfig /release, ipconfig /all (sem lease), ipconfig /renew, ipconfig /all (IP reservado). Teste nslookup dc01.estudo.lab. Pare e reinicie o serviço DHCP, observando que uma lease válida não desaparece imediatamente.','Serviço restaurado e cliente com IP reservado. Sem DHCP relay, failover ou pacotes reais.','client')
]},
{id:'gpo',area:'Windows Server',level:'Intermediário',title:'GPO: OU, vínculo e aplicação de política',goal:'Entender a organização de computadores e a aplicação de uma política de domínio.',needs:['ad','dhcp'],steps:[
 auto('ou','Criar OU','ESTUDO-DC01 → Server Manager → AD DS / DNS / DHCP / Shares → Group Policy Management. Name ESTUDO-SERVIDORES → New OU. Em Computers localize ESTUDO-CLI01 → Move → ESTUDO-SERVIDORES → Save.','OU criada e cliente movido.',c=>list(dom(c)?.policyRC916?.ous).some(o=>o.name==='ESTUDO-SERVIDORES')&&cl(c)?.os75?.ouRC916==='ESTUDO-SERVIDORES','dc'),
 auto('gpo','Criar e vincular GPO','Name ESTUDO-FIREWALL → New GPO. Na linha do GPO, Edit: Link to OU ESTUDO-SERVIDORES, Link state Enabled, Enforced No, Link order 1, Computer firewall Enabled → Save.','GPO ativa vinculada à OU.',c=>list(dom(c)?.policyRC916?.gpos).some(g=>g.name==='ESTUDO-FIREWALL'&&g.enabled&&g.ou==='ESTUDO-SERVIDORES'&&g.firewall==='Enabled'),'dc'),
 auto('apply','Atualizar política','ESTUDO-CLI01 → Launch Console → Terminal; execute gpupdate /force, depois gpresult /r.','Resultado aplicado contém ESTUDO-FIREWALL e firewall habilitado.',c=>cl(c)?.os75?.appliedRC916?.domain==='estudo.lab'&&list(cl(c)?.os75?.appliedRC916?.names).includes('ESTUDO-FIREWALL')&&cl(c)?.firewall93?.enabled===true,'client'),
 manual('review','Revisar herança e filtragem','Na GPMC, inspecione Links, Security filtering e Delegation ACL. Observe que a OU e os grupos determinam onde a política pode ser aplicada. Preserve a política ativa.','Você distingue GPO, vínculo, OU e filtragem de segurança.','dc')
]},
{id:'tcp',area:'Troubleshooting',level:'Intermediário',title:'Diagnosticar acesso TCP e firewall',goal:'Isolar falha de escuta, rede e regra de firewall; não confundir teste de porta com ping.',needs:['ad','dhcp'],steps:[
 auto('listener','Configurar serviço de teste','Em ESTUDO-DC01 → Launch Console → Server Manager → Guest firewall / TCP diagnostics → Configure simulated listener: 59300, Start.','Porta TCP 59300 simulada em escuta.',c=>list(d(c)?.listeners93).includes(59300),'dc'),
 manual('deny','Observar bloqueio','Com firewall do DC habilitado e sem Allow inbound 59300, no cliente abra Guest firewall → Test TCP connection, selecione ID do DC e porta 59300. Leia o diagnóstico.','Resultado de bloqueio inbound, não de falha de DNS ou VLAN.','client'),
 auto('rule','Permitir somente a porta necessária','Servidor → Server Manager → Guest firewall / TCP diagnostics → Add TCP rule: Inbound, TCP 59300, Allow. Mantenha firewall Enabled.','Regra inbound Allow TCP 59300, firewall ligado.',c=>d(c)?.firewall93?.enabled===true&&list(d(c)?.firewall93?.rules).some(r=>r.direction==='Inbound'&&r.port===59300&&r.action==='Allow'),'dc'),
 auto('test','Validar o fluxo','Cliente → Server Manager → Guest firewall / TCP diagnostics → Test TCP connection → DC ID, 59300. O simulador verifica rede, IP, firewall e listener; não envia pacotes reais.','A lógica TCP do laboratório indica conexão bem-sucedida.',c=>ready(c)&&c.tcp(cl(c),d(c),59300)==='TCP connection successful (simulated)','client')
]},
{id:'ubuntu',area:'Linux',level:'Intermediário',title:'Ubuntu Server: terminal, usuários e serviços',goal:'Praticar filesystem, permissões, serviço SSH e comandos de administração.',needs:['vm'],steps:[
 auto('install','Instalar Ubuntu na VM','Crie ESTUDO-LNX01 no vCenter: ESXi 7.0, Ubuntu Linux (64-bit), 2 vCPU, 4 GB RAM, disco 40 GB, LAB-LAN, EFI e Ubuntu.iso ou ISO Ubuntu disponível. Power On → Launch Console → Install OS. Default server, GPT, ext4, 40 GB; hostname estudo-lnx01, Static 192.0.2.30/24, DNS 192.0.2.10.','Ubuntu instalado, GPT/ext4 e VM ligada.',c=>!!lx(c)?.installed&&/ubuntu/i.test(lx(c).os)&&lx(c).on&&lx(c).setup90?.fs==='ext4','vms'),
 auto('file','Criar diretório e arquivo','Console → Terminal: mkdir /tmp/estudo; echo hello > /tmp/estudo/info; cat /tmp/estudo/info; chmod 600 /tmp/estudo/info; stat /tmp/estudo/info. Execute um comando por vez.','Arquivo /tmp/estudo/info com modo 600.',c=>list(lx(c)?.os75?.fsRC6?.nodes).some(n=>n.path==='/tmp/estudo/info'&&n.mode==='600'),'linux'),
 auto('user','Criar usuário local','No terminal: useradd -m estudo; su estudo; whoami; pwd; exit. A conta root do laboratório é simulada.','Usuário estudo consta no inventário local.',c=>list(lx(c)?.os75?.users).includes('estudo'),'linux'),
 auto('ssh','Habilitar SSH','No terminal como root: systemctl enable ssh; systemctl start ssh; systemctl is-enabled ssh; systemctl is-active ssh.','Serviço SSH ativo.',c=>lx(c)?.os75?.services?.SSH===true,'linux'),
 manual('review','Conferir resultado','Execute ip addr, ip route, ls /tmp/estudo e stat /tmp/estudo/info. Observe o que cada comando mostra, sem executar nada no computador real.','Você diferencia endereço, rota, proprietário, modo de arquivo e serviço.','linux')
]},
{id:'nfs',area:'NetApp e storage',level:'Intermediário',title:'ONTAP: SVM, LIF, volume NFS e datastore',goal:'Relacionar storage lógico e rede VMkernel ao datastore usado pelo ESXi.',needs:['client'],steps:[
 auto('array','Inicializar o AFF C250','Abra NetApp System Manager → selecione LAB-AFF/AFF C250. Ligue o storage e use Initialize cluster; escolha management IPv4 192.0.2.31 se ainda não configurado. Não reinicialize um array existente.','AFF ligado e inicializado.',c=>arrays(c).some(a=>a.model==='AFF C250'&&a.power&&a.initialized),'netapp'),
 auto('svm','Criar Storage VM e LIF','Storage → Storage VMs → Add Storage VM: svm_estudo_nfs, NFS. Network → Network Interfaces → Add LIF: lif_estudo_nfs, SVM criada, 198.51.100.21/24, VLAN 100, Node 1.','SVM NFS e LIF com VLAN e IP esperados.',c=>{let s=svm(c,'svm_estudo_nfs');return s?.protocol==='NFS'&&arrays(c).some(a=>list(a.lifs).some(l=>l.svm===s.id&&l.ip==='198.51.100.21'&&l.vlan===100&&l.up))},'netapp'),
 auto('vol','Provisionar volume e export','Storage → Volumes → Add volume: vol_estudo_nfs, SVM criada, 100 GB. Export policy: permita esxi01.lab.local.','FlexVol NFS RW de 100 GB, exportado para esxi01.',c=>{let v=vol(c,'vol_estudo_nfs');return v?.protocol==='NFS'&&v.size===100&&list(v.allowed).includes('esxi01.lab.local')},'netapp'),
 auto('vmk','Criar interface VMkernel de storage','ESXi Host Client → escolha esxi01 → Networking → VMkernel NICs → Add VMkernel NIC. LAB-LAN, 198.51.100.11/24, Service None, MTU 1500. Se o IP já estiver configurado, reutilize-o.','VMkernel NIC no LAB-LAN com IP 198.51.100.11/24.',c=>list(c.state.host03?.['esxi01.lab.local']?.vmks).some(v=>v.pg==='LAB-LAN'&&v.ip==='198.51.100.11'&&v.prefix===24&&v.service==='None'),'hostnet'),
 auto('mount','Montar o NFS no ESXi','No mesmo ESXi → Storage → Datastores, execute Discover NFS / rescan iSCSI e Create / mount datastore para o alvo vol_estudo_nfs como DS-ESTUDO-NFS. Se não descobrir, confira LIF, VLAN, VMkernel, export policy e storage ligado.','Datastore NFS montado e acessível.',c=>{let v=vol(c,'vol_estudo_nfs');return !!v&&storageReady(c,'DS-ESTUDO-NFS','NFS','nfs:'+v.id)},'hoststorage')
]},
{id:'iscsi',area:'NetApp e storage',level:'Intermediário',title:'ONTAP: LUN, igroup e datastore iSCSI/VMFS',goal:'Diferenciar storage de arquivos (NFS) de blocos (iSCSI) e praticar mapping.',needs:['nfs'],steps:[
 auto('svm','Criar SVM e LIF iSCSI','Storage VMs → Add Storage VM: svm_estudo_iscsi, iSCSI. Network Interfaces → Add LIF: lif_estudo_iscsi, 198.51.100.22/24, VLAN 100, Node 1.','SVM iSCSI e LIF operacional.',c=>{let s=svm(c,'svm_estudo_iscsi');return s?.protocol==='iSCSI'&&arrays(c).some(a=>list(a.lifs).some(l=>l.svm===s.id&&l.ip==='198.51.100.22'&&l.vlan===100&&l.up))},'netapp'),
 auto('vol','Criar volume e LUN','Volumes → Add volume: vol_estudo_iscsi, 100 GB, SVM iSCSI. Storage → LUNs → Create LUN: lun_estudo, tamanho 50 GB, volume criado.','LUN 50 GB no volume iSCSI.',c=>{let v=vol(c,'vol_estudo_iscsi'),l=lun(c,'lun_estudo');return v?.protocol==='iSCSI'&&l?.vol===v.id&&l.size===50},'netapp'),
 auto('map','Criar igroup e mapear','Storage → Initiator Groups (ou LUNs): Create initiator group ig_estudo, SVM iSCSI, esxi01.lab.local. Na LUN, Map LUN → ig_estudo.','LUN mapeada no grupo de iniciadores esxi01.',c=>{let l=lun(c,'lun_estudo');return !!l&&arrays(c).some(a=>list(a.groups).some(g=>g.id===l.group&&g.name==='ig_estudo'&&list(g.hosts).includes('esxi01.lab.local')))},'netapp'),
 auto('mount','Descobrir e montar o dispositivo','ESXi esxi01 → Storage → Adapters: habilite software iSCSI; rescan/discover. Em Datastores monte o dispositivo como DS-ESTUDO-ISCSI (VMFS). Reutilize o VMkernel do lab NFS.','Datastore iSCSI/VMFS acessível pelo host.',c=>{let l=lun(c,'lun_estudo');return !!l&&storageReady(c,'DS-ESTUDO-ISCSI','VMFS6','lun:'+l.id)},'hoststorage'),
 manual('compare','Comparar os protocolos','Abra Storage connectivity. Identifique tipo, capacidade e acessibilidade dos dois datastores. NFS usa export; iSCSI usa LUN e mapping.','Você explica as duas cadeias de provisionamento.','inventory')
]},
{id:'snap',area:'Virtualização',level:'Intermediário',title:'Snapshots, edição de hardware e recuperação',goal:'Praticar mudança controlada e entender por que snapshot não substitui backup.',needs:['client'],steps:[
 auto('snapshot','Criar snapshot antes de mudança','Abra ESTUDO-CLI01 → Actions → Take Snapshot. Nome ESTUDO-ANTES.','Snapshot ESTUDO-ANTES presente.',c=>list(cl(c)?.snaps).some(s=>s.name==='ESTUDO-ANTES'),'client'),
 manual('edit','Alterar configuração de forma controlada','Use uma VM de estudo, desligue-a antes da alteração conforme exigido pelo simulador. Edit Settings → altere CPU ou memória; compare a Summary.','Você identifica configuração original e nova.','client'),
 manual('revert','Reverter e inspecionar','Na VM → Snapshots (ou Actions), selecione ESTUDO-ANTES → Revert, confirme. Verifique a configuração original e o estado do guest. Use apenas um snapshot recém-criado e exporte backup primeiro; se o snapshot for antigo, crie um novo em VM descartável.','Você validou reversão em VM de estudo.','client'),
 manual('backup','Exportar backup do laboratório','Em Hosts and Clusters localize Lab backup / restore → Export JSON. Guarde o JSON; restauração substitui o inventário local, portanto só teste após salvar.','Backup exportado conscientemente; sem dados reais.','inventory')
]},
{id:'placement',area:'Virtualização',level:'Avançado',title:'Regras de posicionamento, DRS e HA',goal:'Entender restrições de alocação, migração e resposta simulada a falhas.',needs:['client'],steps:[
 auto('rule','Criar uma regra de afinidade VM/host','VM/Host Rules → Add rule: ESTUDO-FIXAR-DC, Type Must run on, Enforcement Required; selecione ESTUDO-DC01 e o host atual da VM. Save.','Regra obrigatória ativa para o controlador no host atual.',c=>list(c.state.rules92).some(r=>r.name==='ESTUDO-FIXAR-DC'&&r.kind==='Must run on'&&r.enabled&&r.required&&list(r.ids).includes(d(c)?.id)&&list(r.hosts).includes(d(c)?.host)),'rules'),
 manual('migration','Testar bloqueio de migração','Com a VM saudável, tente migrá-la para o outro host pelo menu Migrate compute e observe a rejeição. Pré-requisitos de storage e vMotion também podem bloquear; leia o motivo exibido.','Você identifica regra obrigatória versus requisito de rede/storage.','dc'),
 manual('ha','Revisar HA e DRS','Hosts and Clusters → Configure; consulte HA/DRS, recomendações e estado de hosts. Abra Infrastructure monitoring. Não injete falha em host com a VM de domínio sem antes exportar backup.','Você distingue disponibilidade, migração e balanceamento modelados.','inventory')
]},
{id:'rbac',area:'Virtualização',level:'Avançado',title:'Usuários, funções e permissões do vCenter',goal:'Praticar menor privilégio no escopo de uma VM.',needs:['client'],steps:[
 auto('user','Criar usuário de laboratório','Administration → Users & permissions → New user: estudo-operador. Não use credenciais reais.','Usuário estudo-operador existente.',c=>list(c.state.rbac94?.users).includes('estudo-operador'),'admin'),
 auto('role','Criar papel restrito','New role: ESTUDO-Power; selecione apenas power.','Role contém power e não contém snapshot/migration.',c=>{let r=c.state.rbac94?.roles?.['ESTUDO-Power'];return Array.isArray(r)&&r.length===1&&r[0]==='power'},'admin'),
 auto('grant','Atribuir ao cliente','Assign permission: Principal user:estudo-operador; Role ESTUDO-Power; Scope VM: ID de ESTUDO-CLI01.','Concessão específica do cliente, sem autorização de power no DC nem snapshot no cliente.',c=>!!cl(c)&&!!d(c)&&list(c.state.rbac94?.grants).some(g=>g.principal==='user:estudo-operador'&&g.role==='ESTUDO-Power'&&g.scope==='VM:'+cl(c).id)&&c.allowed('estudo-operador','power',cl(c))&&!c.allowed('estudo-operador','power',d(c))&&!c.allowed('estudo-operador','snapshot',cl(c)),'admin'),
 manual('test','Testar e retornar ao administrador','Switch identity → estudo-operador. Teste uma ação negada em outra VM e uma permitida na VM cliente (restaure seu estado). Volte a Administration e Switch para Administrator.','Permissões testadas; não se trata de autenticação real.','admin')
]},
{id:'ova',area:'Virtualização',level:'Intermediário',title:'Deploy de appliance OVA/OVF',goal:'Treinar importação simulada e seleção de destino, sem carregar software externo.',needs:['vm'],steps:[
 auto('deploy','Executar o assistente de deploy','VMs and Templates → Deploy OVF Template. Escolha Deploy a virtual machine from an OVF or OVA file, Next. Nome ESTUDO-OVA01 → Use training OVA → Next. Datastore-01; Training appliance profile Linux appliance (small); network mapping LAB-LAN; Thin. Revise o resumo, Finish e aguarde tarefa Completed.','Inventário contém ESTUDO-OVA01 implantada no LAB-LAN.',c=>vm(c,OVA)?.imported===true&&sameNet(vm(c,OVA)),'vms'),
 manual('validate','Verificar antes de ligar','Inspecione Summary, hardware, disco, NIC e Tasks. Não execute um OVA real. Observe diferenças entre criar uma VM vazia e importar um appliance.','Você conhece os dados a conferir antes do Power On.','vms')
]},
{id:'incident',area:'Troubleshooting',level:'Avançado',title:'Investigar e recuperar um incidente integrado',goal:'Diagnosticar dependências da VM e registrar hipótese, ação e recuperação.',needs:['tcp','nfs'],steps:[
 manual('baseline','Escolher a VM e estabelecer baseline','Operations → Troubleshooting. Escolha VM de estudo saudável; Diagnose. Anote estado de host, datastore, rede e guest. Faça backup antes de simular falhas.','Baseline observado sem falhas abertas.','troubleshoot'),
 manual('fault','Injetar uma falha de treinamento','No painel da VM selecionada, Training incident → Start hidden fault. Não selecione uma VM com trabalho que você não queira interromper. Inspecione Diagnose e Operations → Infrastructure monitoring.','Falha simulada identificada por evidência.','troubleshoot'),
 manual('recover','Corrigir e verificar','Use o diagnóstico para restaurar a dependência na ferramenta correta (ESXi/NetApp/rede). Retorne ao painel Training incident e use Verify repair. Se necessário, restaure somente em uma VM de estudo.','Estado saudável e incidente encerrado; explique a causa e o teste de recuperação.','troubleshoot'),
 manual('summary','Revisar o procedimento','Registre fora do simulador: sintoma, impacto, evidência, causa, ação, validação. Diferencie correlação de causa confirmada.','Registro de troubleshooting completo.','inventory')
]}
];
const byId=id=>lessons.find(l=>l.id===id);
function record(state,id){
 const r=state?.studyRC920?.[id];return {manual:r?.manual&&typeof r.manual==='object'?r.manual:{},completedAt:typeof r?.completedAt==='string'?r.completedAt:null};
}
function evaluate(lesson,ctx){
 const r=record(ctx.state,lesson.id);
 return lesson.steps.map(s=>{
  if(!s.check)return {id:s.id,kind:'manual',ok:r.manual[s.id]===true};
  try{return {id:s.id,kind:'auto',ok:s.check(ctx)===true};}catch{return {id:s.id,kind:'auto',ok:false};}
 });
}
function change(state,id,step,value){
 const l=byId(id),s=l?.steps.find(x=>x.id===step);if(!s||s.check)return null;
 const r=record(state,id);return {...r,manual:{...r.manual,[step]:value===true}};
}
function complete(ctx,id,now=new Date().toISOString()){
 const l=byId(id);if(!l||!evaluate(l,ctx).every(r=>r.ok))return null;
 const r=record(ctx.state,id);return {...r,completedAt:r.completedAt||now};
}
function summary(state){return {total:lessons.length,done:lessons.filter(l=>!!record(state,l.id).completedAt).length,automatic:lessons.reduce((n,l)=>n+l.steps.filter(s=>s.check).length,0),manual:lessons.reduce((n,l)=>n+l.steps.filter(s=>!s.check).length,0)};}
const api=Object.freeze({lessons,byId,record,evaluate,change,complete,summary,DC,CLIENT,LINUX,OVA});
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LabStudyRC920=api;
})(typeof globalThis!=='undefined'?globalThis:this);
