# Auditoria da interface e ajustes de navegação

Origem: solicitação direta, sem número de issue informado. Data: 30/11/2026. Base: `3255948`, branch `issue/auditoria-pendencias-interface`. Login e notificações foram retirados do escopo pelo usuário. Este registro descreve ajustes locais e a organização das pendências; não representa implantação em produção.

As pendências descritas abaixo representam o encerramento daquela auditoria. A implementação solicitada em seguida está no [registro de cursos, salas e tags](solicitacao-cursos-salas-tags.md).

## Problema e resultado

A lista misturava funcionalidades existentes, ajustes visuais e fluxos ainda ausentes. A auditoria comparou código, rotas, regras de banco e testes, com agentes responsáveis por aulas/Ligas, sidebar/notebook e landing/edição de cursos, além de revisão independente.

Na landing, os nomes **Catálogo**, **Ligas** e **Criar curso** agora correspondem às páginas de destino. **Ver catálogo** também está disponível no celular. **Ver cursos em destaque** descreve a rolagem para uma seção da própria página. Foi removida uma função estática de rota de curso que não tinha consumidores nem rota correspondente em `Hub.tsx`. Os destinos públicos do rodapé foram conferidos.

No celular, a conta aparece como ícone após Cadernos na lista de navegação. Recolher essa lista fecha as opções da conta e mantém o foco num controle visível. No notebook flutuante, foram retirados os dois botões de ajuste e o formulário de geometria; o editor ocupa a altura disponível. O ícone do seletor de cursos passou a ser um livro aberto.

## Conceitos e caminho dos dados

Uma rota é um destino registrado pelo roteador. Um botão de rolagem muda apenas a posição dentro da página. Distinguir os dois no texto ajuda a antecipar o resultado do clique. Os destinos ficam em `home-page/data.ts`, os componentes descrevem as ações e `navigation.ts` consulta a sessão antes de encaminhar a uma área interna. O comportamento de cadastro existente foi preservado.

Foco é o controle que recebe teclado. Esconder a navegação também esconde o avatar; por isso `SidebarLeft` devolve o foco ao toggle ao recolher. O menu da conta tem rolagem própria para altura curta. Já `CursoNotebook` preserva a árvore do editor e seu rascunho durante resize; CSS flex distribui a altura, enquanto a geometria automática continua limitando a janela à viewport.

## Pendências organizadas

- **Edição de cursos:** existe somente no console técnico. O fluxo principal precisa de entrada para cursos próprios, editor preenchido e respeito às restrições de publicação da migration 0019.
- **Aulas vazias em salas:** bloqueadas no cliente; a RPC existente só atende curso individual. A implementação exige autorização de membro e vínculo sala/curso, operação atômica e idempotente, tentativa finalizada para métricas e isolamento de XP. Precisa de ensaios SQL em banco local descartável.
- **Tags predefinidas:** criação e console aceitam texto livre separado por vírgulas. Falta definir a fonte/lista oficial e a política de tags livres e legadas.

Esses pontos receberam tickets locais separados em `.scratch/auditoria-pendencias-interface/issues/`, com responsáveis técnicos propostos, critérios e dependências. Não foram implementados nesta rodada. Os arquivos locais não acompanham clones nem substituem o YouTrack manual.

## Verificação e limites

Ligas já atualiza suas consultas oficiais a cada minuto visível e ao recuperar foco/visibilidade. Os testes verificam a mudança de XP e a preservação dos dados em falha. Não houve alteração nas regras de XP nem no esquema do banco.

O pipeline e as evidências visuais estão registrados em [Testes](../../testes.md#auditoria-de-interface--30112026). Fixtures HTTP verificam o cliente; não comprovam autorização SQL, dados remotos ou funcionamento em aparelhos físicos. Um teste antigo de revisão usava prazo fixo já vencido; fixar seu relógio tornou o cenário reproduzível, sem alterar o produto.
