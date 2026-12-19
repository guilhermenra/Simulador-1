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
