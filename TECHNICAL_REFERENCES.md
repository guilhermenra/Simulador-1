# Mapa de referências oficiais e validação — RC9.21

As fontes abaixo são públicas para consulta; isso não concede autorização para reproduzir conteúdo, imagens ou código dos fabricantes. A implementação é independente. A documentação "latest" pode corresponder a versões posteriores ao ESXi 7.0 simulado; os procedimentos precisam ser revisados na versão correspondente antes da homologação.

| Área | Referência oficial | Estado do simulador |
|---|---|---|
| ESXi vSwitch, NIC e VMkernel | [Broadcom ESXCLI Networking](https://developer.broadcom.com/xapis/esxcli-command-reference/latest/namespace/esxcli_network.html) | Comandos de consulta e saídas simplificadas, vinculados ao inventário; não reproduzem toda a CLI oficial. |
| vCenter, VM, snapshots, HA/DRS, RBAC | [Broadcom TechDocs](https://techdocs.broadcom.com/) e [vSphere APIs](https://developer.broadcom.com/xapis/vsphere-web-services-api/latest/) | Funções já implementadas em modelos simplificados; comparação individual por versão e procedimento ainda pendente. |
| System Manager, SVM e volumes | [NetApp ONTAP System Manager](https://docs.netapp.com/us-en/ontap/concept_administration_overview.html) e [Gerenciamento de volumes](https://docs.netapp.com/us-en/ontap/volumes/manage-volumes-task.html) | Inventário, SVMs, volumes e operações simuladas; fluxos avançados e paridade de comportamento não homologados. |
| NFS | [Provisionamento NFS ONTAP](https://docs.netapp.com/us-en/ontap/task_nas_provision_linux_nfs.html) | Volume, LIF, permissão de exportação e montagem simulados; sem tráfego real, protocolos ou regras completas. |
| iSCSI | [NetApp igroups](https://docs.netapp.com/us-en/ontap-cli/lun-igroup-show.html) e [Listagem de iniciadores](https://docs.netapp.com/us-en/ontap-cli/lun-igroup-initiator-show.html) | Novas consultas CLI do modelo compartilhado de igroup, IQN e mapeamento de LUN; não valida autenticação, sessões ou multipathing reais. |
| Windows IP/DHCP, diagnóstico TCP | [Get-NetIPAddress](https://learn.microsoft.com/powershell/module/nettcpip/get-netipaddress), [Get-NetTCPConnection](https://learn.microsoft.com/powershell/module/nettcpip/get-nettcpconnection) e [DHCP scopes](https://learn.microsoft.com/en-us/windows-server/networking/technologies/dhcp/dhcp-scopes) | IP efetivo e listeners simulados; sem pacote real e sem cobertura completa de parâmetros. |

## Próxima etapa de homologação
Para cada operação, registrar produto/versão, referência oficial, cenário, passos, resultado esperado, resultado observado, evidência (teste ou screenshot) e limitações. Não equiparar passagem em regressão com porcentagem de fidelidade. A RC9.21 não comprova a meta de 90%.
