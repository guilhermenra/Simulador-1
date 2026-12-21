# IT Infrastructure Simulator

Laboratório educacional independente inspirado no vSphere Client. Não executa VMs reais nem se conecta a ambientes de produção. Todos os dados são fictícios.

## Versão 0.1
- Inventário de hosts e VMs
- Criação e configuração de VMs
- Power On/Off, snapshots e migração simulada
- Port groups, datastores e exercícios guiados
- Persistência local no navegador

## Roadmap
- v0.2: interface, menus, assistentes e configuração de hardware
- v0.3: motor de recursos, storage, networking, HA e DRS
- v0.4: consoles e sistemas operacionais simulados
- v0.5: integração de serviços e redes
- v0.6: incidentes e troubleshooting

## Publicação
GitHub Pages: Settings > Pages > Deploy from a branch > main > / (root).

## Estado de homologação — 18/12/2026

RC9.16.6: GPMC, OUs, herança, precedência, vínculos múltiplos e filtragem por membros diretos de grupos de computadores estão implementados em simulação. A saída do domínio limpa OU, resultado aplicado e associação direta a grupos; o contêiner Computers é reservado. Testes específicos em `tests/rc9-gpo.test.cjs` cobrem seis cenários; execução CI ainda a confirmar. Grupos aninhados, ACLs de GPO, regressão integrada e comparação visual continuam pendentes. A versão 1.0 não está homologada; meta de 90% por dimensão exige evidência por procedimento. A consulta pública ao Pages em 18/12/2026 não confirmou publicação.

## RC9.17.3 — evidências de regressão (19/12/2026)

- Commit `f65b1920221270c76eac954cc21732aaaf6ababc`: workflow RC9 regression concluído com sucesso (evento push, consultado em 19/12/2026). O resultado agregado não comprova por si só a execução de cada arquivo de teste.
- `tests/rc9-alarm-lifecycle.test.cjs`: seis casos de supressão, recuperação, falhas simultâneas e escalonamento; execução individual no CI ainda precisa ser confirmada pelos logs.
- Auditoria RC9.18: registrar por procedimento a referência oficial versionada, passos, resultado esperado/observado e evidência. Separar visual, operacional, comportamental e integração; calcular aprovados / total de procedimentos aplicáveis, incluindo não executados no denominador. Não publicar 1.0 antes de atingir 90% em cada dimensão e confirmar publicação.
- Pendências: comparação visual no navegador, regressão integrada com persistência e backups, validação de GPO aninhadas e ACLs, confirmação pública do Pages (consulta de 19/12/2026 indisponível).

## RC9.18.3 — correção de regressão (19/12/2026)

- CI do commit `cf455b0249d4fdeb6e2ff55f2ddaba00e03c5179`, [run 50507051631](https://github.com/guilhermenra/Simulador-1/actions/runs/50507051631): sintaxe e regressão Node aprovadas; teste Chromium falhou em `restoreState81` com `Invalid storage inventory`.
- Causa: `newArray05` representa nós ONTAP como booleanos, não objetos. Commit `2d19df0ae333e8a88b5191bb711e617ffa88f88d` valida os booleanos separadamente sem alterar o formato de backup; `9ec40f7cfe7995d8f093368538717e3a5369524c` acrescenta fixture realista e rejeição de nó nulo. Revalidação CI pendente de confirmação.
- Pages: consulta pública de 19/12/2026 não confirmou publicação. Homologação 1.0 e aferição das quatro dimensões continuam pendentes.

## RC9.18.4 — recuperação local (19/12/2026)

- `cbcb5a372d2feb7c29c5d2d8c036713afd1c3010`: mantém chave original, guarda estado anterior válido e quarentena local; impede sobrescrita quando não consegue preservar dados. Validação estrutural mínima de VMs, tarefas e redes.
- `3b4b336a9c02743206e0c55970b4cfc6eac9edaa`: seis cenários Node de recuperação, compatibilidade e falhas de quota. Execução CI a confirmar.
- Limitações: cópias consomem quota local; quarentena anterior é preservada e pode bloquear novas gravações; interface de recuperação manual e validação integral pendentes. Pages não acessível na consulta pública de 19/12/2026. Não homologado.

## RC9.18.5 — regressão aprovada (19/12/2026)

- Commit `3c0c02e5ebd9e6d8415422fc45965927926e92e8`, [CI 50549936951](https://github.com/guilhermenra/Simulador-1/actions/runs/50549936951): logs confirmam 99 testes Node aprovados, zero falhas; sintaxe dos módulos e aplicação inline, instalação Chromium e smoke test de inicialização/reload aprovados.
- O resultado não mede fidelidade visual ou operacional. Recuperação manual de quarentena, auditoria por procedimento e confirmação pública do Pages continuam pendentes. Consulta pública em 19/12/2026 não acessível. Não homologado.

## RC9.18.10 — restauração local direta (20/12/2026)

- CI do commit `d1c83fa35706508300f9e75d6d34a0a7da297340`: [run 50577504298](https://github.com/guilhermenra/Simulador-1/actions/runs/50577504298) concluído com sucesso.
- Commit `f3715dbfaba87063bd556b7d83a8f1aed2350122`: botão Restore previous state reutiliza validação portátil e restoreState81, exige confirmação e mantém quarentena sem restauração direta. Testes específicos de confirmação, cancelamento, rollback e navegador pendentes.
- Pages: consulta pública de 20/12/2026 indisponível; homologação 1.0 pendente.

## RC9.19.1 — GPO ACL (20/12/2026)

- CI do commit `2c3fcfe27b52d2909a7e3c8476a58ab355117f88`: workflow 50633411883 concluído com sucesso; logs individuais não inspecionados nesta rodada.
- `0d5dd3ba74faac2d5637ac795f50bb6b260a085c`: Delegation ACL para políticas de computador, Read e Apply obrigatórios, Deny prevalece, grupos aninhados e retorno à filtragem básica. Modelo simplificado, não replica integralmente ACLs do AD.
- `06650423ed957beffaa566ee5c78f0dc47f818dc`: três testes adicionais de permissões, negação, persistência e compatibilidade. CI e navegador pendentes de confirmação.
- Pages: consulta pública em 20/12/2026 indisponível. Auditoria visual, operacional, comportamental e integração ainda não aferidas; 1.0 não homologada.

## RC9.19.2 — integração GPO e firewall (20/12/2026)

- `8bffbb346520276a559fefb20b0555af7b0350db`: inicialização do firewall durante aplicação de GPO; `680de1dd0d14f74077b6476b82cbb8854a2c3aab`: regressão integrada DNS, grupos aninhados, ACL, gpupdate/gpresult e serialização.
- [CI 50665433426](https://github.com/guilhermenra/Simulador-1/actions/runs/50665433426): concluído com sucesso; logs individuais não inspecionados.
- `5c37d6bb4adc8005eae7f160b058ada3e1796e21`: matriz de falhas de conectividade para política de domínio (cliente, controlador, DNS, VLAN e IP estático); execução CI pendente de confirmação.
- Pages: consulta pública de 20/12/2026 indisponível. DHCP integrado, comparação visual e aferição por procedimento ainda pendentes. Não homologado.

## RC9.19.3 — DHCP IPv4 integrado

- DHCP Manager: escopo IPv4 com prefixo CIDR (1–30, máximo de 65.536 IPs), opções 003 gateway e 006 DNS, duração, estado do escopo, serviço, reservas por MAC e tabela de concessões.
- Cliente: MAC local simulado, atribuição por VLAN/port group, exclusão de IPs ocupados/reservados, esgotamento, renovação/liberação e expiração. Ao ligar/configurar a VM ou abrir a console, há tentativa de aquisição quando necessário; uma liberação manual exige nova renovação ou reinicialização/configuração. A lease válida é preservada quando o serviço para.
- Comandos simulados: ipconfig /all, /renew, /release, Get-DhcpServerv4Lease, Get-DhcpServerv4Reservation, nslookup; IPv4 e DNS efetivos são usados pelas verificações AD/GPO e TCP. Dados estáticos, backup schema 1 e chave local foram preservados.
- Limites: um escopo direto por servidor; sem DHCP relay, DORA por pacotes, IPv6, failover, APIPA, atualização DNS dinâmica ou agendamento real de T1/T2. Reservas identificam o adaptador principal da VM; firewall continua modelando TCP, não UDP DHCP. Nenhum sistema operacional ou pacote de rede real é executado.
- Referências: https://learn.microsoft.com/en-us/windows-server/networking/technologies/dhcp/dhcp-scopes e https://learn.microsoft.com/windows-server/administration/windows-commands/ipconfig
- Validação: 138 testes Node locais aprovados (114 anteriores e 24 novos); sintaxe JavaScript aprovada. Teste de navegador específico incorporado ao CI; Chromium local indisponível neste ambiente. Homologação 1.0 e publicação pública ainda não comprovadas.


## RC9.19.4 — organização da barra superior

- Cabeçalho responsivo com identidade e versão do laboratório, troca de módulos e sessão simulada. A navegação principal permanece separada e a altura passa a acompanhar o conteúdo.
- Menus Operations (monitoramento, troubleshooting, diagnósticos, storage e ESXi Shell), Administration (usuários, estado e auditoria) e Learning & help (treinamento e About). Os controles originais são movidos, mantendo suas ações e sem alterar a persistência ou o DHCP.
- O cabeçalho do NetApp mantém pesquisa e controles específicos. Menus fecham ao selecionar uma ação, clicar fora ou pressionar Escape; em telas estreitas expandem no fluxo da página.
- Regressão: cobertura de layout em seis larguras, três modos, navegação por teclado, alternância de módulos e ações dos menus no Chromium do CI. Homologação visual integral 1.0 fora do escopo desta correção.

## RC9.20 — Central de estudos (21/12/2026)

- 14 laboratórios em português com 59 etapas: 40 checagens automáticas do inventário/configuração atual e 19 confirmações manuais para observações que não podem ser inferidas pelo estado.
- Trilha: criação e instalação de Windows, segunda VM e VLAN, AD/DNS, DHCP, GPO, diagnóstico TCP/firewall, Ubuntu, NFS, iSCSI/VMFS, snapshots/backup, posicionamento/HA/DRS, RBAC, OVA e incidentes integrados.
- Acesso pelo menu **Learning & help → Central de estudos** em todos os módulos, pela navegação do vCenter e pelos exercícios clássicos. O guia antigo passou a indicar ESXi 7.0, compatível com os hosts simulados.
- Guia de consulta em `study-guide.html`: a página separada usa o mesmo conteúdo do currículo, permite selecionar o laboratório e não carrega nem altera o estado local; abra lado a lado com a instância editável do simulador.
- Progresso salvo no mesmo estado do laboratório, com identificação individual dos passos. A conclusão exige todos os checks automáticos e manuais; conclusão histórica não garante que a configuração continue válida. Falhas de gravação são reportadas. Atalhos navegam, não executam a configuração pelo aluno.
- Dados de exercício reservados ao simulador: nomes ESTUDO, domínio estudo.lab e endereços de documentação. Não executar estes passos em produção. As lições ensinam o modelo implementado; DHCP relay, tráfego real, hardware/OS real, HA integral e automação completa de todos os procedimentos continuam fora do escopo. Salve backup antes de testar falhas ou restauração.
- Validação local: 149 testes Node (138 anteriores + 11 da central), sintaxe dos scripts; teste Chromium adicional no CI. Fidelidade integral e homologação da 1.0 permanecem pendentes.

## RC9.21 — diagnóstico e avaliação independente (21/12/2026)

- ESXi Shell: corrigida a listagem de NICs físicas; novos comandos de consulta de vSwitch/uplinks, port groups/VLAN, IPv4 VMkernel, manutenção e energia de VM por ID do host selecionado.
- Windows Server: consulta simplificada de adaptador, IPv4 efetivo (incluindo DHCP), listeners TCP e estado de serviços instalados por nome. Saídas derivadas da configuração simulada, não de um SO real.
- ONTAP: consulta de grupos iniciadores, IQNs e mapeamento de LUN por SVM e volume; distingue LUN sem mapeamento e cluster indisponível. Não simula comandos ou protocolo SAN reais.
- Central de estudos: dez perguntas originais de diagnóstico, feedback somente após conclusão, pontuação e explicação; tentativa local à sessão, não muda VMs nem progresso anterior.
- Política de desenvolvimento independente: `THIRD_PARTY_NOTICES.md`; referências oficiais e limites em `TECHNICAL_REFERENCES.md`. Nenhum código de outros simuladores incorporado.
- 162 testes Node locais aprovados (149 anteriores + 13 novos); sintaxe JS. Teste Chromium incluído no CI (executável local ausente). Homologação visual, operacional e comparativos com hardware real seguem pendentes.

## RC9.22 — DDI corporativo e ingresso no domínio

- Simulação independente de IPAM/DDI, externa às VMs: DNS 192.0.2.53, VLAN 100, DHCP com escopo 192.0.2.100–120 e reservas. Não reproduz a interface Cisco; endereços e serviços fictícios. A ativação é explícita.
- Laboratório 3 usa somente AD DS; configuração do provedor externo e publicação de A/SRV LDAP/Kerberos em Corporate DDI. O ingresso e gpupdate consultam o mesmo modelo. O diagnóstico mostra DNS, VLAN e estado esperado; cliente de estudo pré-seleciona estudo.lab.
- Laboratório 4 usa DHCP externo e não exige função DHCP no Windows. Windows DNS/DHCP permanece disponível para outros exercícios e estados antigos; migração do DC requer escolha explícita e preserva registros locais.
- Escopo direto e predefinido, sem DHCP relay, autenticação real, DNSSEC, integração Cisco, SRV completo ou atualização dinâmica segura. O DDI/IPAM corporativo real não foi identificado: esta entrega representa a arquitetura genérica.
- Referências: Cisco Network Registrar (https://www.cisco.com/site/us/en/products/security/network-registrar/index.html); Microsoft Active Directory Servers and Dynamic DNS (https://learn.microsoft.com/en-us/windows/win32/ad/active-directory-servers-and-dynamic-dns).
- 168 testes Node aprovados localmente; teste de fluxo de ingresso e DHCP pelo Chromium incluído no CI. Não homologado em produção.

## RC9.22 — complemento de descoberta AD (21/12/2026)

- `bc149caf991ce3c57c4d9b3f8322de340737ac4e`: sete nomes SRV de LDAP, Kerberos e alteração de senha, portas 389/88/464; `87a58ea17b7803207ac5fd4c79923152d1a73246`: regressão de registros ausentes e republicação. Estados RC9.22 anteriores precisam republicar AD records no DDI para preencher os novos registros; nenhum dado local é apagado.
- Referência: https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/optimize-dc-location-global-catalog . Modelo simplificado de controlador único; GC, PDC, sites, DNS seguro e relay continuam pendentes. CI novo a confirmar; consulta pública Pages em 21/12/2026 indisponível. Não homologado.
