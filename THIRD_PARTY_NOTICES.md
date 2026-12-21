# Desenvolvimento independente e avisos de terceiros

O IT Infrastructure Lab é um simulador educacional independente. Não é um produto oficial das empresas cujas tecnologias são estudadas e não controla infraestrutura real.

## RC9.21 — política
- Implementar funcionalidades e materiais didáticos próprios a partir dos requisitos do laboratório e da documentação técnica pública.
- Não copiar código, textos didáticos, ícones, imagens, temas ou layouts de outros simuladores ou de produtos proprietários. A aparência deve permanecer identificável como a de uma ferramenta independente.
- Antes de incorporar dependências de terceiros, verificar a licença por componente e versão, manter os avisos exigidos, registrar origem, versão, licença, finalidade e eventuais modificações. Um repositório público sem licença explícita não é autorização para copiar.
- Referências a comandos e conceitos técnicos não implicam incorporação do código dos fabricantes.
- Não usar logotipos ou alegar endosso oficial. VMware, vSphere, ESXi, NetApp, ONTAP, Windows Server e Active Directory são nomes de seus respectivos titulares e aparecem para identificar as tecnologias estudadas.

## Registro desta entrega
Nenhum código, asset ou texto de tutorial de outros simuladores foi incorporado na RC9.21. Os novos módulos e testes foram escritos para o modelo existente deste projeto. Não foram adicionadas dependências de runtime.

Referências técnicas de nomenclatura:
- Broadcom ESXCLI: https://developer.broadcom.com/xapis/esxcli-command-reference/latest/namespace/esxcli_network.html
- Microsoft Get-NetIPAddress: https://learn.microsoft.com/powershell/module/nettcpip/get-netipaddress
- Microsoft Get-NetTCPConnection: https://learn.microsoft.com/powershell/module/nettcpip/get-nettcpconnection

## Limitação
Este registro diz respeito às alterações desta entrega; não é uma auditoria retrospectiva de todas as versões, dependências, marcas ou ativos. A revisão de procedência e identidade visual do legado continua pendente para a versão 1.0.
- NetApp ONTAP CLI: https://docs.netapp.com/us-en/ontap-cli/lun-igroup-show.html e https://docs.netapp.com/us-en/ontap-cli/lun-igroup-initiator-show.html
