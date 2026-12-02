# Guia de estilos e identidade visual

Diretriz para manter a identidade visual do Athen e referência das variantes já implementadas. Conferido em 2026-10-23 por leitura do TSX e CSS das rotas de [Hub.tsx](../codigo-base/src/Hub.tsx). Esta conferência não é uma homologação visual em navegador nem uma auditoria de contraste de todas as combinações.

## Onde começar uma mudança visual

1. Localize a família da página na tabela abaixo e confira sua implementação.
2. Reaproveite os tokens de [src/index.css](../codigo-base/src/index.css) e a estrutura de [PageLayout.tsx](../codigo-base/src/components/layout/PageLayout.tsx), quando a página a utilizar.
3. Preserve as variantes de conteúdo, como o papel dos cadernos e a cor do módulo na trilha. Uma mudança de tela não implica uniformizar todas as páginas.

| Família | Padrão observado | Fontes |
| --- | --- | --- |
| Página inicial | Fundo escuro violeta, títulos de destaque, brilhos e ações arredondadas; sem sidebar | [HomePage](../codigo-base/src/pages/home-page/HomePage.tsx), [HeroSection](../codigo-base/src/pages/home-page/components/HeroSection.tsx), [Header](../codigo-base/src/pages/home-page/components/Header.tsx) |
| Login e cadastro | `AuthLayout` centralizado em cartão `surface` sobre `canvas`, bordas violetas, ações em cápsula e marca “athen” com ícone e Gabriela | [AuthLayout](../codigo-base/src/components/auth/AuthLayout.tsx), [CSS compartilhado](../codigo-base/src/components/auth/AuthLayout.css), [LoginPage](../codigo-base/src/pages/LoginPage.tsx), [RegisterPage](../codigo-base/src/pages/RegisterPage.tsx) |
| Catálogo, Salas, Amigos, Ligas, Notificações e Configurações | Sidebar, fundo `canvas`, superfícies escuras, cabeçalho comum e destaques dourados | [Catalogo.css](../codigo-base/src/pages/Catalogo.css), [Salas.css](../codigo-base/src/pages/Salas.css), [Amigos.tsx](../codigo-base/src/pages/Amigos.tsx), [Ligas.css](../codigo-base/src/pages/Ligas.css), [Notificacoes.css](../codigo-base/src/pages/Notificacoes.css), [ConfigPage.css](../codigo-base/src/pages/ConfigPage.css) |
| Perfil | Base escura compartilhada, banner, avatar, cartões e botões frequentemente em cápsula | [Profile.tsx](../codigo-base/src/pages/profile/Profile.tsx) |
| Trilha e aula | Fundo e acentos derivados do módulo, nós e carrossel; aula em modal escuro com `--lesson-accent` | [Dashboard.tsx](../codigo-base/src/pages/Dashboard.tsx), [Dashboard.css](../codigo-base/src/pages/Dashboard.css), [LessonModal.css](../codigo-base/src/components/lesson/LessonModal.css) |
| Cadernos | Estante sobre base escura; cartões e editor com aparência de papel, tons creme/ocre e texto marrom | [Notebook.tsx](../codigo-base/src/pages/Notebook.tsx), [CursoNotebook.tsx](../codigo-base/src/components/notebook/CursoNotebook.tsx) |
| Console CRUD | Estilo existente separado, com cinzas, verde e fonte de sistema; divergência em relação à identidade principal | [CrudConsole.css](../codigo-base/src/pages/CrudConsole.css) |

Para uma página interna nova de listagem ou formulário, use a família de Catálogo/Salas/Configurações como referência. O console CRUD é uma implementação distinta, não o modelo visual para expandir o produto.

## Paleta e contraste

A fonte dos valores é `@theme` em [index.css](../codigo-base/src/index.css). Use os tokens em classes Tailwind ou como variáveis CSS, por exemplo `bg-surface` ou `var(--color-surface)`.

| Família | Tokens | Uso na identidade compartilhada |
| --- | --- | --- |
| Amarelo | `gold`, `gold-light`, `gold-pale` | Ações principais, destaques e superfícies de apoio |
| Violeta | `violet`, `violet-mid`, `violet-pale` | Identidade, acentos, texto sobre amarelo e apoio visual |
| Base escura | `canvas`, `surface` | Fundo da página e superfícies elevadas |
| Texto e divisórias | `ink`, `muted`, `line` | Texto principal, texto de apoio e bordas discretas |

Na paleta principal, use texto `violet` sobre os amarelos da identidade, e `ink`/`muted` sobre superfícies escuras conforme a função. Os cremes dos cadernos são superfícies de papel com texto marrom, uma variante distinta dos botões `gold`.

A trilha e o modal de aula têm acentos próprios definidos pelo módulo; os cartões do catálogo também usam variações decorativas locais. Preserve sua função de identificar conteúdo e confira o contraste da combinação, sem convertê-los em novas cores globais por repetição.

Erros e ações destrutivas usam tons de vermelho; acertos na aula usam verde. Esses estados possuem cores locais nas telas, sem uma família semântica global completa em `@theme`. Combine a cor com texto, ícone ou estado acessível.

## Tipografia e herança

| Fonte/token | Diretriz | Implementação observada |
| --- | --- | --- |
| Gabriela / `font-display` | Títulos e destaques; leitura longa em fonte de corpo | Títulos de páginas e blocos; o seletor global aplica a fonte a `h1`, `h2` e `h3` |
| Roboto / `font-body` | Textos, descrições e leitura geral | Base das páginas; controles também podem herdá-la |
| Google Sans / `font-ui` | Controles, metadados e campos novos de interface, com os fallbacks do CSS | Uso explícito na página inicial, em áreas do perfil e nos campos de Configurações; aplicação não uniforme no restante do produto |

Buscas do Catálogo e de Salas ainda herdam a fonte do contexto. Login e cadastro aplicam `font-ui` explicitamente aos campos, rótulos e botões. Portanto, não assuma que todo campo existente já usa Google Sans. Ao ajustar tipografia, confira a cascata, incluindo `font: inherit`, antes de acrescentar outra regra.

`index.css` mantém aliases em `:root`, como `--sans`, `--heading` e `--input-font`, além dos tokens de `@theme`. Preserve os usos existentes ao mudar a definição de uma fonte. A presença de uma importação de fonte no CSS não comprova que ela carregou no navegador.

## Layout e composição

O header público usa Cursos, Como funciona e Gamificação nessa ordem, como links para seções da landing. A partir de 768px, a navegação fica no centro da página com duas colunas laterais iguais para marca e ações. Abaixo de 768px, os destinos aparecem centralizados no menu móvel, que se recolhe ao selecionar uma seção. Para pessoas autenticadas, a ação é **Acessar Plataforma**, que abre `/dashboard`; visitantes têm Entrar e Começar grátis. As seções reservam espaço acima do destino das âncoras. Não há link de criação de curso no header público. O SVG do seletor no Dashboard é centralizado nos dois eixos, sem padding lateral que desloque o ícone dentro do botão de 52px.

As três marcas decorativas da landing preservam dimensões quadradas, sem o limite global de largura das imagens; o excedente é recortado pela seção. O hero mostra alunos, cursos e categorias, sem avaliação média, formulário de e-mail, Criar conta ou Ver como funciona. Pessoas autenticadas conservam o atalho Ver cursos em destaque.

Páginas públicas complementares crescem com o conteúdo e rolam pelo documento, sem altura fixa global no `#root`. Formulários mantêm margens verticais e mensagens extensas quebram linha; o índice lateral dos documentos legais rola quando excede a altura disponível. O contrato e os limites estão em [Responsividade](responsividade.md#páginas-complementares--01122026).

Login, cadastro e confirmação compartilham `AuthLayout`: cartão de até 440px, recuos menores até 480px, fundo com brilho violeta discreto e rolagem natural em altura curta. A marca é um link para a página inicial, com “athen” em minúsculas, Gabriela, peso 700 e espaçamento de `0.04em`, como no header público. Títulos usam Gabriela e textos usam Roboto. Campos e ações da plataforma têm pelo menos 48px de altura; Mostrar/Ocultar tem 44px, foco visível e estado anunciado. A ação principal usa `gold` com texto `violet`; campos usam `canvas`. O acesso Google usa o botão oficial do Google Identity Services. Para contas novas, a conclusão abre o `Modal` compartilhado com nome e cargo obrigatórios, controles nos mesmos tokens e painel rolável. Tab/Shift+Tab ficam no popup e Escape/Cancelar o fecham sem criar conta; durante o envio os controles e o fechamento ficam bloqueados. Mensagens quebram palavras extensas e são anunciadas por `role="status"`.

`PageLayout` é a estrutura comum das páginas internas que o utilizam. Ele inclui a sidebar e reserva seu deslocamento por padrão. A largura física é `--sidebar-left-width: 260px` em `index.css`; `PageLayout.css` define `--sidebar-left-offset`, igual à largura no desktop e zero até 760px inclusive. Não duplicar a medida nem compensá-la por estilo inline. O contrato móvel e seus limites estão no [guia de responsividade](responsividade.md#incremento-1-implementado--casca-e-salas).

- `contained` fornece o contêiner padrão e a base visual de corpo; `bare` deixa o conteúdo e o estilo principal com a página.
- `offset={false}` transfere à página apenas a responsabilidade pelo deslocamento; a navegação responsiva permanece compartilhada. Dashboard usa agora o offset padrão.
- `overlay` acomoda conteúdo fora do fluxo principal. Confira também posição e empilhamento dos overlays na tela.

Nas páginas da família Catálogo/Salas/Amigos/Ligas/Notificações/Configurações, o padrão recorrente é cabeçalho com caminho pequeno em caixa alta, título Gabriela de destaque, subtítulo discreto e área principal com recuos. Catálogo, Salas, Notificações e Configurações usam títulos de 46px e recuos de 56px/42px, reduzidos perto de 760px para 36px e 20px/28px; confira as variantes em seus próprios arquivos. São referências dessa família, não medidas obrigatórias para a página inicial, o perfil ou a trilha.

A sidebar compartilhada é fixa/rolável no desktop e disclosure superior no fluxo até 760px, inicialmente recolhido. Conta usa disclosure de botões nativos, com Escape hierárquico; não é widget `menu`. Até 760px a conta é um avatar de 40px após Cadernos, no fim da lista horizontal de opções, com a mesma borda e cantos do botão de notificações. Fica oculta quando a navegação é recolhida; o menu abre fixo abaixo do header, com rolagem em altura curta. Recolher a navegação fecha também a conta e preserva o foco no toggle. A trilha mantém geometria, rolagem horizontal e ajustes voltados a desktop. A casca não comprova adaptação móvel integral da trilha.

No desktop, as opções da conta abrem como popup acima do card de perfil, com 8px de intervalo, sem acrescentar altura ao conteúdo da sidebar nem reduzir o card ao abrir. A largura externa continua em 260px e a altura acompanha a janela (`100dvh`). Quando a altura disponível exige rolagem da navegação, a barra é fina e usa violeta sobre fundo transparente.

O Dashboard mantém a trilha e seu fundo em toda a área disponível abaixo da navegação, sem rolagem vertical do documento. Até 760px, os atalhos ficam empilhados à esquerda, na ordem seletor de cursos/salas, revisão (quando disponível) e notebook. Recuo e intervalos encolhem conforme a altura útil, preservando os botões de 52px; com até 211px de altura útil e pelo menos 400px de largura, os atalhos passam a uma linha, evitando o recorte e a sobreposição às setas do carrossel. Sem revisão, notebook ocupa o segundo lugar. Acima de 760px, seletor e revisão ficam no alto à esquerda; notebook permanece no canto inferior esquerdo (84px, recuo de 40px após a sidebar e 1,5rem da base). O botão da TopDown ocupa o canto superior direito. O carrossel permanece na base. O seletor usa cards de dimensões iguais, sem escala no atual ou no hover.

A composição sobreposta também vale em telas estreitas e baixas. A geometria vertical da trilha acompanha a altura disponível via ResizeObserver; apenas a trilha rola horizontalmente. Navegação expandida e painéis têm rolagem própria quando necessário. Notebook e seletor preservam os limites de viewport e os mecanismos de foco descritos no [guia de responsividade](responsividade.md).

## Superfícies, ações e campos

O detalhe de curso no Catálogo reutiliza a moldura, o banner e o rodapé dos detalhes de Salas. Título, educador e edição formam a identidade; tags ficam em uma faixa própria. Descrição e trilha ocupam a coluna principal, com progresso junto às aulas; avaliações e desempenho ficam em painéis separados na lateral. Até 860px, os painéis seguem em uma coluna. Textos de leitura usam 13–14px, títulos de seção 18px e as ações do conteúdo e do rodapé têm altura mínima de 44px. Card, detalhe e seletor de cursos do Dashboard compartilham [IconeCurso](../codigo-base/src/components/course-icon/IconeCurso.tsx): a primeira letra/número do título em maiúscula, preservando acentos e com `?` para título sem caracteres válidos. A inicial é decorativa, acompanhada pelo nome completo. A implementação específica do detalhe fica em [CursoModal](../codigo-base/src/components/catalogo/CursoModal.tsx) e [seu CSS](../codigo-base/src/components/catalogo/CursoModal.css).

Na trilha do detalhe, aulas bloqueadas têm cadeado, rótulo **Bloqueada** e botão nativamente desabilitado, sem feedback de hover. Sem matrícula ativa/concluída, a primeira aula abre `ConfirmDialog` de matrícula; o foco começa em **Não**, permanece na confirmação e retorna à aula ao cancelar. Escape fecha somente a confirmação. A confirmação e os erros usam a identidade compartilhada. A ação principal e as aulas ficam desabilitadas durante o pedido de matrícula. As regras de acesso e navegação estão em [Arquitetura](arquitetura.md#aula-conclusão-e-xp).

No Catálogo, Gerenciar cursos abre a lista de cursos próprios, privados e rascunhos; o editor abre acima dela usando o mesmo formulário da criação. Campos carregam valores existentes; módulos publicados protegidos apresentam aviso e controles desabilitados. Confirmar exclusão e descartar alterações usam `ConfirmDialog`. Durante operações, salvar/excluir/cancelar ficam bloqueados; erro conserva formulário e permite retry. Tags usam checkboxes de opções predefinidas com foco visível, carregamento, erro/retry e remoção explícita de valor legado indisponível. O seletor do Dashboard usa ícone de grade de quatro células, distinto do notebook.

O gerenciador usa cabeçalho com caminho do Catálogo, título Gabriela, descrição e o botão de fechar compartilhado. O corpo tem rolagem própria e cartões em `surface`, com título, selos separados de publicação/visibilidade, descrição limitada a duas linhas e ação de editar com pelo menos 44px. O rodapé reúne contagem e conclusão; até 760px, cada cartão organiza texto e ação em coluna. Carregamento, lista vazia e falha com retry usam a mesma superfície, sem perder o cabeçalho. Os estilos ficam em `CourseEditorModal.css`; a aparência final deste incremento aguarda conferência manual.

No notebook flutuante, o título abre [NotebookPicker](../codigo-base/src/components/notebook/NotebookPicker.tsx), uma lista desenhada com papel `#fff8dc`, amarelo `#edcf82` e texto marrom `#493a25`. O caderno atual tem seleção e marca de confirmação; títulos extensos quebram linha, e a lista limita a altura pela janela disponível. Setas/Home/End navegam, Enter/Espaço selecionam, Escape fecha a lista primeiro e devolve o foco ao título; Tab e clique externo permitem sair. A troca mantém confirmação de salvar/descartar/cancelar e bloqueio enquanto carrega. A janela continua não modal e arrastável pelo restante do cabeçalho.

- **Cartões e listas:** a base recorrente é `surface`, borda `line` e cantos arredondados. Os cartões comuns usam raios próximos de 12–16px; perfil e página inicial também usam raios maiores e cápsulas. Cadernos mantêm seus cantos e sombras de papel.
- **Ação principal da identidade:** fundo `gold`, texto `violet`, hover `gold-light` e estado desabilitado distinguível. Nos modais de aula, a ação principal usa a cor do módulo; login/cadastro têm texto escuro local sobre dourado.
- **Ação secundária:** nas listagens, predomina `surface` ou fundo transparente, borda `line`, texto `violet-pale` e hover mais claro. A combinação violeta/amarelo também aparece em destaques do perfil, sem definir a aparência de toda ação secundária.
- **Campos:** superfícies escuras ou transparentes dentro de uma busca, texto claro e borda/foco distinguíveis. A identidade usa dourado no foco; campos da aula e do caderno têm foco derivado de sua variante.
- **Modais:** fundo escurecido, painel legível com cantos arredondados, espaço para rolagem e ação de fechar. Reaproveite o padrão da família afetada, conferindo o modal no contexto de abertura.

A composição atual mistura utilitários Tailwind, CSS específico e estilos inline. Em arquivos CSS com `@apply`, siga o uso de `@reference` para `index.css` das páginas equivalentes. Nos brilhos e sombras, prefira derivar as cores dos tokens ou do acento de conteúdo já existente.

## Acessibilidade e critérios de conclusão

Para considerar uma mudança visual concluída:

1. Confira carregamento, erro, vazio, seleção e desabilitação nos controles afetados. Registre quais estados foram exercitados.
2. Verifique rótulos, navegação por teclado e foco visível. Em modais, confira entrada/retorno de foco e fechamento; a existência de `role="dialog"` sozinha não comprova esse comportamento.
3. Confira contraste, sobreposição, rolagem e legibilidade nas larguras afetadas. Registre as larguras verificadas; aparência de desktop não comprova adaptação móvel.
4. Confira animações relevantes e a necessidade de reduzir movimento. O Catálogo já tem uma regra local para `prefers-reduced-motion`; ela não equivale a um tratamento global da aplicação.
5. Execute as verificações aplicáveis de [Testes](testes.md) e registre evidência visual da mudança conforme [Convenções](convencoes.md). Confira o alcance da suíte vigente; um teste funcional não equivale à auditoria visual.

Esses critérios orientam alterações; não significam que todas as telas existentes já foram auditadas ou atendem a todos eles. As fontes acima documentam o padrão atual e suas diferenças de implementação.

Na página Ligas, a temporada mostra datas e prazo restante no cabeçalho. O resumo informa o tipo de inscrição conhecido e a projeção recebida do banco. A classificação usa fundo verde/vermelho, setas e rótulos “Sobe”/“Desce”; o usuário recebe contorno dourado que preserva a cor da zona. Fotos respeitam a ocultação de identidade. As seis categorias são informativas, com cursor normal, sem ação ao clicar e sem mudança de cor, borda ou posição no hover. A página atualiza a cada minuto enquanto visível e ao recuperar visibilidade/foco; em falha de atualização, preserva o conteúdo com aviso de dados anteriores. Até 760px, a navegação dessa página passa ao fluxo superior e permite rolagem horizontal, liberando a largura do conteúdo.

A classificação de Ligas exibe as zonas como faixas na própria lista, com título, contagem e contorno verde/vermelho; a permanência usa borda neutra. Faixas consecutivas preservam a ordem de posição recebida do banco, inclusive quando os zeros ainda não têm marca de rebaixamento. Zonas sem elegíveis explicam a regra pertinente (mínimo de dez participantes com XP, piso Bronze ou teto Mestre), em vez de apresentar apenas uma legenda de cores.

## Revisão no Dashboard e no modal

Fontes: [Dashboard.tsx](../codigo-base/src/pages/Dashboard.tsx)/[CSS](../codigo-base/src/pages/Dashboard.css), [LessonModal.tsx](../codigo-base/src/components/lesson/LessonModal.tsx)/[CSS](../codigo-base/src/components/lesson/LessonModal.css), [Notificacoes](../codigo-base/src/pages/Notificacoes.tsx) e [ConfigPage](../codigo-base/src/pages/ConfigPage.tsx). Regras de elegibilidade, nota e prêmio pertencem ao [banco](banco-de-dados/documentacao-bd.md#revisão-de-curso), não ao estado visual.

- **Cartão de revisão:** aparece em modal somente pelo botão de ícone **Revisar**, nos atalhos à esquerda após o seletor de cursos/salas, após a conclusão de todas as aulas atuais no contexto individual. O botão mostra **!** com nome acessível quando o bônus do curso está ativo. O cartão conserva histórico, erros e o botão **Revisar curso**, autorizado pela consulta oficial. Em salas não há entrada de revisão. Escape, fundo e fechar devolvem foco ao botão de abertura.
- **Intro e retomada:** título do curso, quantidade/amostra por módulo e, quando bonificada, bônus/prazo oficiais. Só o clique explícito inicia nova sessão. Loading e falha de consulta não viram curso vazio ou **Marcar como concluída**; há erro anunciado e retry. O estado vazio informa **Este curso não tem questões para revisão**.
- **Questões compartilhadas:** os quatro campos existentes são reutilizados, com progresso e módulo do snapshot. Resposta registrada fica bloqueada; feedback de revisão não promete XP por acerto. Revisão não usa “Finalizar aula”, “Aula concluída” ou “até soma dos XP”.
- **Resultado:** **Revisão finalizada**, acertos/nota/meta e somente XP efetivamente concedido. A reprovação oferece **Tentar novamente** enquanto a ocorrência permite; falha no novo pedido conserva resultado anterior. `already_awarded` explica **Bônus deste período já recebido em outra execução**. Expiração/pagamento não promovem sessão normal a bonificada.
- **Atualização/erro:** o cartão relê disponibilidade, ocorrência e histórico ao recuperar foco/visibilidade, periodicamente e após finalizar. Falha é anunciada e oferece atualização manual; abertura fica desabilitada quando a consulta necessária falha. Uma falha não inventa disponibilidade nem converte navegação bonificada em prática normal.

O diálogo implementa foco inicial no controle de fechar, ciclo Tab/Shift+Tab dentro dos controles, Escape, fechamento pelo fundo/botão e devolução ao gatilho conectado (ou ação de curso como fallback de deep link). Clique interno não fecha. Controles ocupados ficam desabilitados, exceto saída/fechamento; erros usam `role="alert"` e feedback/resultado têm anúncio de estado. Esses mecanismos devem ser exercitados, não apenas inferidos do markup.

O corpo do modal rola sem perder cabeçalho/rodapé. Até 560px, usa margens de 12px, altura limitada por `100dvh`, pares em coluna e ações que quebram linha. A navegação compartilhada permanece no fluxo até 760px; notificações e toggle ficam agrupados com 12px entre si. O cartão de revisão sobrepõe a trilha em modal e não desloca o carrossel. Movimento reduzido continua respeitado.

No popup do cartão de revisão do Dashboard, fechar fica no canto superior direito do próprio cartão interno. O cabeçalho reserva espaço para esse controle e para atualizar em caso de erro; o botão continua sendo o primeiro controle para o foco inicial do modal.

**Evidência local em 2026-11-16:** capturas 390×844/1440×900 foram geradas e inspecionadas sem sobreposição aparente; os E2E exercitam foco inicial/contido/devolvido, Escape, botão/fundo, erro/recuperação, limites do modal e movimento reduzido. Ações do dashboard usam tokens gold/violet e hover gold-light. Há contraste aparente nas capturas, sem auditoria automatizada abrangente de contraste. Os resultados e limites das suítes completas estão em [Testes](testes.md#revisão-de-curso-issue-47).

## Esboços e imagens

Capturas, sketches e vídeos listados no [índice de documentação](../README.md#diagramas-e-histórico) são referências históricas. Confira o código e o comportamento da tela para reproduzir seu estado atual. Mudanças na identidade compartilhada devem manter este guia e os tokens coerentes.
