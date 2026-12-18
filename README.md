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

A série RC9 está em regressão; a versão 1.0 ainda não está homologada. O código atual contém administração de domínio, usuários e grupos AD, DNS, DHCP e serviços Linux. GPMC, OUs, vínculos de GPO e aplicação efetiva de políticas ainda precisam de implementação e validação. A aprovação de testes isolados não comprova fidelidade visual, operacional, comportamental ou de integração. A meta é 90% por dimensão, com evidências por procedimento. O acesso público ao Pages não pôde ser verificado nesta revisão.
