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
