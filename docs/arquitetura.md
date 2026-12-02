# Arquitetura atual

Referência da arquitetura do projeto. O [diagrama atual](diagramas/arquitetura-atual.mmd) apresenta os componentes e suas integrações; versões e imagens anteriores estão identificadas no [índice de diagramas](../README.md#diagramas-e-histórico).

## Caminho de uma interação

1. [Main.tsx](../codigo-base/src/Main.tsx) importa o CSS global e monta `Hub` dentro de `StrictMode`.
2. [Hub.tsx](../codigo-base/src/Hub.tsx) define as rotas. As páginas internas passam por `ProtectedRoute`, em [SupabaseConnect.tsx](../codigo-base/src/components/SupabaseConnect.tsx), que verifica sessão e acompanha mudanças de autenticação.
3. As telas mantêm estado com React e chamam os módulos de consulta em [repositories.ts](../codigo-base/src/data/repositories.ts). Também há chamadas diretas de autenticação e Storage nas telas.
4. O [cliente Supabase](../codigo-base/src/lib/supabase.ts) usa as variáveis de ambiente do Vite e os [tipos gerados](../codigo-base/src/types/database.ts).
5. O SDK acessa Auth, consultas sobre tabelas e views, RPCs SQL e Storage. As políticas RLS e funções SQL controlam as operações permitidas e os cálculos persistidos.
6. O cadastro Google passa por [GoogleAuth](../codigo-base/src/components/auth/GoogleAuth.tsx) e pelo endpoint Node [google-auth.ts](../codigo-base/api/google-auth.ts), servido pela Vercel ou pelo adaptador de desenvolvimento do Vite. [google-registration.ts](../codigo-base/server/google-registration.ts) verifica assinatura, emissor, audiência, validade e nonce do ID token antes de consultar contas com Auth Admin. Contas novas escolhem nome/cargo e são criadas com esses metadados antes de `signInWithIdToken`; contas existentes são preservadas. Configuração e limitações ficam no [README](../README.md#cadastro-e-login-com-google).

A proteção de rota verifica sessão, não permissão de administrador. A autorização de dados deve ser conferida no SQL; ocultar uma ação na tela não substitui essa autorização.

No dashboard, a ausência de matrícula e sala mantém a pessoa na página e apresenta o aviso de matrícula com um link para `/catalogo`. Uma sala com curso disponível pode fornecer a trilha inicial mesmo sem matrícula individual. Links para explorar cursos também usam a rota `/catalogo`, definida em `Hub.tsx`.

O cadastro percorre `auth.users` → `handle_new_user` → `profiles`. A `0056` matricula o perfil no tutorial canônico publicado/público e recupera contas existentes, preservando matrículas anteriores. Se o curso chegar depois, sua inserção/publicação também atende os perfis. A identidade reservada do tutorial é protegida pela `0057`; regras, ausência do curso e estado de aplicação ficam em [Banco de dados](banco-de-dados/documentacao-bd.md).

## Onde localizar uma mudança

Caminhos abaixo são relativos a `codigo-base/`.

| Assunto | Arquivos de entrada | Conhecimento concentrado hoje |
| --- | --- | --- |
| Rotas e sessão | `src/Hub.tsx`, `src/components/SupabaseConnect.tsx` | Rotas públicas/internas, redirecionamento sem sessão e listeners |
| Consultas e RPCs | `src/data/repositories.ts`, `src/lib/supabase.ts` | Acesso tipado ao banco e tradução de erros |
| Catálogo e matrícula | `src/pages/Catalogo.tsx`, `src/components/catalogo/CursoModal.tsx`/`CursoModal.css`, `src/components/course-icon/IconeCurso.tsx` | Página concentra listagem/filtros; detalhe concentra matrícula, aulas, revisão, avaliações e desempenho; card, popup e seletor do Dashboard compartilham a inicial do curso |
| Criação/edição de cursos | `src/pages/criar-curso/CriarCurso.tsx`, `CourseEditorModal.tsx`, `src/components/course-tags/CourseTags.tsx` | Formulário compartilhado, popup preenchido, gerenciamento de cursos próprios/rascunhos, tags e exclusão confirmada |
| Trilha de estudo | `src/pages/Dashboard.tsx` | Seleção de curso, composição de módulos/aulas, conclusões e geometria |
| Execução da aula | `src/components/lesson/LessonModal.tsx` | Questões, entrada de resposta, tentativa, feedback e conclusão |
| Revisão de curso | `src/pages/Dashboard.tsx`, `src/components/lesson/LessonModal.tsx`, `src/data/repositories.ts` | Entrada individual normal/bonificada, recibos na URL, amostra e resultado oficiais; renderização de questões compartilhada com a aula |
| Salas | `src/pages/Salas.tsx` | Participação, criação, detalhe, avisos e missões |
| Perfil e configuração | `src/pages/profile/Profile.tsx`, `src/pages/ConfigPage.tsx` | Edição de perfil, preferências e operações de conta |
| Perfil compartilhado | `src/components/sidebar/SidebarLeft.tsx` | Cache próprio, assinantes e evento de atualização de perfil |
| Caderno | `src/pages/Notebook.tsx`, `src/components/notebook/CursoNotebook.tsx`/`CursoNotebook.css`, `NotebookPicker.tsx`/`NotebookPicker.css`, `notebook-geometry.ts` | Estante separada; janela não modal com clamp da área visível, seleção desenhada de cadernos, editor único e proteção de rascunho |
| Social | `src/pages/Amigos.tsx`, `src/pages/Notificacoes.tsx` | Amizades e notificações |
| Temporadas e classificação | `src/pages/Ligas.tsx` | Grupo, classificação, projeções e histórico de temporada |
| Layout e tema | `src/components/layout/PageLayout.tsx`/`PageLayout.css`, `src/components/sidebar/SidebarLeft.tsx`/`SidebarLeft.css`, `src/index.css` | Reserva única pelo offset efetivo, largura física de 260px e disclosure móvel compartilhado; regras no [guia de estilos](estilo-padrao.md) e [responsividade](responsividade.md) |
| Regras persistidas | `supabase/migrations/` | RLS, tentativas, XP, conclusões, rankings e demais regras SQL |

A implementação atual concentra muita composição de dados nas telas. Não há uma pasta `src/domain/` nem TanStack Query neste checkout; referências antigas a esses módulos não descrevem a estrutura presente. `repositories.ts` é um arquivo compartilhado com vários módulos por conceito. O endpoint de cadastro Google é a exceção ao acesso direto do cliente ao Supabase: sua chave administrativa fica exclusivamente no servidor e seu contrato permite apenas criar a própria conta verificada como Estudante ou Educador, sem atualizar cargos existentes.

## Aula, conclusão e XP

O Catálogo combina cursos públicos publicados com a consulta de matrículas individuais ativas/concluídas. A vitrine mantém somente os públicos publicados; **Meus cursos** também inclui os privados do próprio criador, com acesso ao detalhe e à trilha. A matrícula do criador é criada pelo trigger da `0054`, sem depender de uma segunda requisição do cliente. Participação em sala não é matrícula individual: a `0055` permite ao educador e aos membros ativos lerem o curso privado vinculado e seu conteúdo, que o Dashboard apresenta no contexto da sala. Desvincular o curso ou remover a participação encerra essa leitura quando não há outro vínculo válido. As permissões administrativas anteriores permanecem.

No detalhe do Catálogo, quem não tem matrícula ativa/concluída só pode acionar a primeira aula existente, mesmo que haja módulos iniciais vazios. Esse clique abre confirmação: **Não**, Escape ou fundo apenas fecham a confirmação; **Sim, matricular-me** cria a matrícula ou reativa a abandonada e navega para `/dashboard` com `state.courseId`, selecionando aquele curso sem abrir a aula automaticamente. A ação relê a matrícula antes de gravar, evitando duplicar uma inscrição feita em outra aba. Falha permanece no detalhe com mensagem e permite tentar novamente. Durante carregamento, erro de consulta ou matrícula pendente, não há abertura de aula/novo pedido.

Para matriculados, o popup segue a sequência do Dashboard: a primeira aula, as já concluídas e a aula seguinte a uma conclusão própria individual ficam disponíveis, inclusive entre módulos. Conclusões de sala, de outra pessoa e o percentual/status da matrícula não substituem essas conclusões. As demais aulas são botões desabilitados e o manipulador também rejeita sua abertura. A conclusão de uma aula recarrega o desbloqueio no próprio detalhe. Essas regras de clique são do cliente; não alteram RLS, funções SQL ou permissões de API. A consulta de matrícula distingue ausência (`PGRST116`) de falhas, que são propagadas para não simular ausência de vínculo.

No modo de aula, `LessonModal` carrega questões e inicia uma tentativa ao começar a atividade. Salva cada resposta, solicita feedback opcional e finaliza pela RPC `finalize_attempt`. O resultado oficial vem do banco. Para aula sem questões em curso, usa `complete_empty_lesson`, com zero XP.

Curso e Sala são contextos diferentes de execução e pontuação. A aula vazia em sala usa `complete_empty_room_lesson`, com tentativa zero para métricas e conclusão por sala; não usa a RPC individual nem cria matrícula no curso. Consulte as fontes e os detalhes de idempotência, autorização e progresso em [Banco de dados](banco-de-dados/documentacao-bd.md); uma implementação de teste em memória não comprova essas regras SQL.

O Catálogo oferece **Gerenciar cursos** para incluir cursos próprios privados e rascunhos fora do feed público. Criador/admin também encontra **Editar curso** no detalhe autorizado. O popup reutiliza `FormularioCurso` com os dados e IDs existentes; `save_course_editor` salva a árvore atomicamente. A leitura da árvore pagina módulos, aulas e questões com contagem exata e ordem estável; inconsistência impede abrir o formulário, evitando salvar uma árvore truncada pelo limite da API. Em curso publicado, módulos existentes ficam somente para leitura ao criador; novos módulos podem ser adicionados. Exclusão exige confirmação, preserva o popup em falha e só atualiza a lista após confirmação do servidor. Os modais preservam foco e protegem alterações não salvas; `body-scroll-lock.ts` compartilha a reserva de rolagem entre Modal, ConfirmDialog e LessonModal, restaurando o valor anterior somente após fechar a última camada. Criação, edição e console usam `CourseTags`, que consulta a mesma pool `course_tags`; o banco rejeita opções livres.

## Revisão de curso: fluxo separado

O [Dashboard](../codigo-base/src/pages/Dashboard.tsx) oferece **Revisar** como ícone nos atalhos à esquerda, após o seletor de cursos/salas, apenas quando todas as aulas atuais do curso individual selecionado têm conclusão própria. [CourseReviewCard](../codigo-base/src/components/course-review/CourseReviewCard.tsx) mantém as consultas oficiais de elegibilidade, ocorrência e histórico; o cartão abre em `Modal` pelo botão e o indicador **!** sinaliza bônus ativo. **Revisar curso** fecha esse cartão e abre `LessonModal`, com ocorrência disponível ou prática normal, preservando as regras e recibos existentes. Salas não montam a entrada de revisão. A trilha ocupa a área disponível sem rolagem vertical do documento; controles são sobrepostos, e um `ResizeObserver` adapta a geometria vertical.

`obterUltimaFinalizada` consulta sessões concluídas, filtradas explicitamente por usuário autenticado e curso, ordenadas por finalização/ID, com limite um e RLS de proprietário. O cartão mostra acertos, nota, aprovação, XP oficial e data, distinguindo histórico vazio de falha. Recarrega ao finalizar, por foco/visibilidade e periodicamente; cancela respostas obsoletas ao trocar curso/autenticação.

[Notificacoes](../codigo-base/src/pages/Notificacoes.tsx) resolve a ocorrência própria por RPC antes de navegar para o curso oficial. Ler/apagar o aviso não consome prêmio. A caixa oferece **Remover** em cada aviso e **Limpar lidas** no cabeçalho; a lista só remove IDs confirmados pelo servidor e preserva avisos em caso de falha. A exclusão usa a RLS de destinatário já existente, sem chamar RPC de revisão. A preferência em [ConfigPage](../codigo-base/src/pages/ConfigPage.tsx) controla somente a entrega; a atividade e o bônus continuam descobertos pelo Dashboard mesmo sem aviso.

A RPC `my_current_course_review` seleciona o período calculado pela agenda global (âncora e intervalos de 168 horas), conforme [0045](../codigo-base/supabase/migrations/0045_current_course_review_period.sql). Retorna zero ou uma ocorrência mesmo se uma simulação local alterar a âncora e deixar janelas antigas sobrepostas. Histórico e resolução por ID continuam preservados.

`LessonModal` distingue props de aula e revisão, reutilizando os campos dos quatro tipos de questão e o mesmo diálogo. A revisão não aceita aula/sala/callback de conclusão, não fabrica uma aula e não chama `attempts`, `answers`, `finalize_attempt` ou `complete_empty_lesson`. A intro só consulta dados. **Começar revisão** e **Tentar novamente** geram uma intenção explícita: `pedido=<UUID>` é gravado na URL antes da RPC; o sucesso troca esse recibo por `sessao=<id>`. Retry/reload repete o recibo ou retoma a sessão persistida, sem novo sorteio. Na ocorrência sem recibo, o servidor informa a sessão inacabada mais recente ou o último resultado.

O Catálogo, o seletor e os avisos levam o curso no estado de navegação (`courseId`), sem acrescentar `curso` à URL. Links existentes com `curso=<id>` continuam aceitos. Registrar pedido/sessão e fechar a revisão preservam esse estado, inclusive após reload; fechar remove apenas `revisao`, `pedido` e `sessao`. Trocar curso/sala descarta esses recibos; `sala=<id>` explicita o contexto do seletor e impede montar o cartão ou abrir a revisão. Curso, modo e ocorrência da sessão são conferidos contra a entrada. Cancelamento e versão de requisição impedem que resposta atrasada abra/substitua uma revisão em outro contexto. Uma URL copiada sem `curso` não transporta o estado de navegação para outra aba.

Amostra, respostas fixadas, correção e resultado vêm das RPCs próprias no [repository](../codigo-base/src/data/repositories.ts), que valida os DTOs e preserva código SQL com mensagem pt-BR. A reprovação permite nova sessão/amostra dentro do prazo; não altera o resultado anterior. Só o bônus efetivamente retornado pelo servidor é exibido. Quando premiada, a revisão emite `athen:profile-updated` para reler o perfil, sem somar saldo local nem avançar a trilha.

A agenda global, sorteio semanal de um curso, quotas por módulo, meta, prêmio único, rollout e isolamento dos demais efeitos estão definidos na [referência do banco](banco-de-dados/documentacao-bd.md#revisão-de-curso). Os estados visuais e critérios de acessibilidade estão no [guia de estilos](estilo-padrao.md#revisão-no-dashboard-e-no-modal). A implementação não equivale à aprovação dos ensaios SQL, jornada real ou auditoria visual; consulte [Testes](testes.md#revisão-de-curso-issue-47).

## Hospedagem e integrações

As 12 entradas internas que usam `PageLayout` compartilham o disclosure superior até760px inclusive, sem reserva lateral; acima disso sidebar/reserva usam260px físicos. `--sidebar-left-width` é a dimensão física e `--sidebar-left-offset` a reserva efetiva herdada pelas âncoras do Dashboard/notebook. Catálogo/Ligas não têm mais implementação paralela da casca. `SidebarLeft` concentra estado móvel, foco e opções de conta, sem novas props aos chamadores nem alteração do cache de perfil/eventos. Ela renderiza o avatar após Cadernos no fim da navegação expandida (até 760px) ou o card no rodapé (acima), conforme `estreito`, com o mesmo `perfilRef`/`contaRef`. As regras responsivas da sidebar (incluindo `max-height` e rolagem em altura curta) ficam em `SidebarLeft.css`; `Dashboard.css` guarda só a decoração. Salas adapta listagem/adição com main único; detalhes internos seguem fora desse recorte.

No Dashboard, os controles sobrepõem a trilha em todas as larguras e alturas. Um slot comum mantém a mesma instância do notebook e da `SidebarRight` no carregamento/vazio/erro; sem curso não inventa notebook. A TopDown usa disclosure no canto superior direito, com rolagem interna e sem área transparente interceptando cliques. Seletor reutiliza `Modal`; o cartão de revisão usa portal para ficar acima dos controles. Posições e centralização da trilha são recalculadas por resize mantendo seleção. Notebook separa geometria pura do acesso a dados, limita dimensões antes de posição e não recarrega editor por viewport; o editor ocupa a altura disponível, sem os controles Ajustar à tela/Ajustar janela; falha de salvar interrompe troca/criação encadeada. `ConfirmDialog` contém/devolve foco e intercepta Escape apenas na confirmação superior. Contrato/limites e gates de navegador/zoom: [responsividade](responsividade.md#incremento-2-implementado--notebook-e-dashboard). `/caderno` e demais miolos não foram adaptados por esse incremento.

O Catálogo usa `catalog_course_feed()` para compor carrosséis de recomendações, matrículas recentes e notas ponderadas; os critérios ficam na [referência do banco](banco-de-dados/documentacao-bd.md#catálogo-em-carrosséis-0047). O pop-up mantém a entrada de revisão do curso e a navegação por estado descritas acima. Filtros permitem exibir a grade completa; Escape devolve o foco ao botão de filtros e as setas respeitam redução de movimento.

`Hub.tsx` também define as páginas públicas `/sobre`, `/ajuda`, `/termos` e `/privacidade`, as telas `/acesso-negado`, `/erro`, `/manutencao` e o fallback 404. O header público apresenta Cursos, Como funciona e Gamificação nessa ordem, apontando para `/#cursos`, `/#como-funciona` e `/#gamificacao`, sem exigir login. Os links ficam centralizados no eixo da página; no celular, mantêm a mesma ordem no menu. A landing aplica a âncora após carregar os dados que alteram a posição das seções, inclusive ao chegar de uma página complementar. A ação autenticada **Acessar Plataforma** abre `/dashboard`, substituindo nome, nível e saída no header. Visitantes mantêm Entrar e Começar grátis. “Ver catálogo” abre `/catalogo` pelo guard existente e permanece disponível no celular; “Ver cursos em destaque” rola até a seção local para pessoas autenticadas. O hero não inclui formulário de cadastro, Ver como funciona ou avaliação média. Sobre, Ajuda, Privacidade e Termos no rodapé usam as rotas públicas correspondentes. As páginas de erro não implementam captura global de exceções nem autorização de dados.

`VITE_MAINTENANCE_MODE=true` substitui a aplicação inteira pela página de manutenção. `VITE_MAINTENANCE_UNTIL` aceita uma data ISO opcional para a previsão de retorno; valor inválido omite a previsão. Como são variáveis de build do Vite, alterar o modo exige novo build/deploy. Omitir o modo, ou usar valor diferente de `true`, mantém as rotas normais.

O build produz assets estáticos em `codigo-base/dist/`. Vercel é o destino citado no material histórico; `codigo-base/vercel.json` define o fallback das rotas para `index.html`, sem declarar testes. A configuração local `codigo-base/supabase/config.toml` permite iniciar a pilha de ensaio. Deploy, variáveis e comandos do painel da hospedagem precisam ser verificados no ambiente.

O perfil usa o bucket `avatars` para avatar e banner. A existência do bucket e suas políticas precisam ser verificadas no ambiente; a chamada no cliente não garante o provisionamento do recurso.

No diagrama, `Resend SMTP` representa o envio de e-mails de autenticação e a entrega ao Gmail do destinatário. Google OAuth representa autenticação com uma conta Google, enquanto `SMS provider (OTP)` representa o envio de códigos por SMS.

`Edge Functions` representa a execução de funções no backend, com acesso ao banco e envio de e-mails por meio do Resend SMTP.

O [workflow de CI](../.github/workflows/ci.yml) executa lint, verificação de tipos, Vitest, build e E2E simulados. O job `integration` também inicia Supabase descartável, executa o harness SQL e uma jornada real pelo navegador; veja [Testes](testes.md). O agrupamento CI/CD reúne GitHub Actions e `Supabase CLI / migrações`, com responsabilidades distintas: validação da aplicação e aplicação das migrações SQL, respectivamente.

## Propostas e divergências conhecidas

Uma revisão de arquitetura de 2026-10-23 sugeriu aprofundamentos dos módulos de leitura de curso, execução de aula e perfil. O relatório separado foi removido na limpeza documental; as propostas não constituem decisões aprovadas ou implementação.

A leitura de matrícula entre cartão, detalhe e trilha deve ser conferida nos respectivos fontes antes de modificar um fluxo. Divergências de implementação não constituem regras novas do produto.
