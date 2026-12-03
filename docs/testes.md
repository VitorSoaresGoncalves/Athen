# Testes e validações

## Seletor de curso no E2E de criação de sala — 03/12/2026

O push `fa6b530` para `main` alterou o rótulo para **Curso da sala**, mas o cenário de criação em `salas-responsive.spec.ts` ainda procurava **Curso da sala (opcional)**. A [execução 47115091396](https://github.com/VitorSoaresGoncalves/Athen/actions/runs/47115091396) aprovou quality e integração Supabase e falhou somente nesse E2E: 211 passaram e o cenário excedeu 30 segundos nas três tentativas, aguardando `selectOption` no rótulo antigo.

A mesma falha foi reproduzida localmente com timeout de oito segundos. Atualizado apenas o seletor para o combobox com nome acessível exato **Curso da sala**, o cenário passou em 1,2 segundo. As verificações de preservação após resize/navegação e de curso, PAC, educador e código no payload continuam intactas. Não houve alteração de código da aplicação ou do banco.

Passaram build, lint, tipos da aplicação e dos testes, **107 Vitest em 17 arquivos** e **212 E2E Chromium**, sem retries. O E2E completo usou preview isolado em 4187 e a mesma configuração de navegador/fixtures do CI. Mantém-se o aviso conhecido de bundle acima de 500 kB; SQL e jornadas reais não foram repetidos localmente, pois a alteração é restrita ao teste simulado.

## Tipos Node na compilação das funções Vercel — 02/12/2026

O `tsconfig.json` principal agora declara `compilerOptions.types: ["node"]`. A referência a `tsconfig.node.json` não herda suas opções para a compilação separada das funções. Uma compilação isolada da entrada `api/google-auth.ts`, usando as opções principais e resolução NodeNext, reproduziu **11 erros TS2591** antes da declaração e **zero diagnósticos** depois dela. `@types/node` já era dependência do projeto; não houve instalação adicional.

Passaram build (incluindo os projetos TypeScript), tipos dos testes e `git diff --check`. O aviso conhecido de bundle acima de 500 kB permanece. A alteração afeta configuração de tipos; não modifica o fluxo de cadastro, variáveis de ambiente ou banco. O resultado local não substitui a confirmação do próximo deploy na Vercel.

## Nome e cargo no cadastro Google — 02/12/2026

O fluxo anterior criava a conta no retorno OAuth ao dashboard e pulava os metadados preenchidos no cadastro por e-mail. O fluxo novo verifica o ID token Google no servidor antes de criar qualquer conta. Novos usuários escolhem nome e cargo no popup; o endpoint cria `auth.users` com os metadados consumidos pelo trigger existente, e então o navegador inicia a sessão. Contas existentes são preservadas, inclusive quando o pedido inclui um cargo diferente.

Passaram lint, tipos da aplicação e dos testes, build, **107 Vitest em 17 arquivos** e **212 E2E Chromium**, sem retentativas. Após os ajustes finais de timeout e limpeza do efeito em StrictMode, passaram novamente build, **27 testes direcionados** e **25 E2E de autenticação**. A cobertura inclui assinatura/audiência/emissor/expiração, nonce, paginação de contas, cargo permitido, nome, colisão, origem HTTP, respostas sem credenciais, Client ID ausente e inicialização única do botão.

Os E2E exercitam primeiro acesso pelos botões de login/cadastro, conta existente, confirmação, cancelamento por botão/Escape sem sessão, conflito de nome com retry, pedido pendente sem duplicação e token expirado. Capturas **390×844 e 1280×720** em `codigo-base/test-results/google-profile-*.png` foram inspecionadas; Tab/Shift+Tab permanecem no popup e o token não aparece em armazenamento persistente ou URL. O servidor administrativo não aparece no bundle do cliente. Mantém-se o aviso conhecido de bundle acima de 500 kB.

O E2E simula Google e Supabase HTTP; os testes criptográficos usam chaves reais locais. Não foi efetuado cadastro real com Google nem consulta/escrita remota. Sem migrações, alterações de RLS, funções SQL ou tipos gerados; os ensaios SQL não foram repetidos. A ativação em produção depende das variáveis e origens documentadas no [README](../README.md#cadastro-e-login-com-google).

## Consolidação de documentação e estado local do CLI — 02/12/2026

Os índices e guias dos READMEs foram reunidos no [README da raiz](../README.md), incluindo execução local, documentação, diagramas e registros de aprendizado. Os READMEs das subpastas foram removidos; links e instruções do educator apontam às novas seções. Referências aos relatórios já excluídos na limpeza foram corrigidas, preservando os registros históricos restantes. O diagrama embutido permanece igual à fonte Mermaid.

Os dois arquivos rastreados de `supabase/.temp` foram retirados do índice Git, mantendo a pasta local e as regras de ignore. A aplicação usa as variáveis do cliente e não depende desses arquivos no repositório. Não houve execução de comandos contra o banco remoto.

Passaram lint, tipos da aplicação pelo build, **80 Vitest em 14 arquivos**, tipos dos testes e build. A checagem de caminhos Markdown não encontrou destinos locais ausentes nos documentos do projeto; exemplos das skills foram excluídos dessa checagem. Os links de seção para o README e a existência de um único README do projeto também foram conferidos. `git diff --check` passou. Permanece o aviso conhecido de bundle acima de 500 kB; E2E e SQL não foram repetidos nesta revisão documental e de assets sem referências.

## Matrícula e desbloqueio no popup do Catálogo — 02/12/2026

As duas regressões iniciais de [catalog-lesson-access.spec.ts](../codigo-base/tests/e2e/catalog-lesson-access.spec.ts) falharam antes da correção: a primeira aula abria diretamente sem confirmação e uma aula posterior permanecia habilitada sem matrícula. O manipulador do popup ignorava matrícula e sequência de conclusões, embora o Dashboard já calculasse o bloqueio sequencial.

Os **12 cenários novos** cobrem Não/Escape sem escrita, contenção e retorno de foco, confirmação com matrícula nova/abandonada e seleção do curso correto mesmo com outro curso matriculado, módulo inicial vazio, matrículas ativa/concluída, bloqueio entre módulos, conclusões de sala/outra pessoa, falha/retry, atualização após concluir aula, pedido pendente sem duplicação e matrícula criada em outra aba. A consulta de matrícula agora distingue ausência de falha; erro de leitura não autoriza aula ou inscrição. A fixture de conclusão do teste de componente passou a informar o usuário/contexto real que a consulta retorna.

Passaram lint, tipos da aplicação e dos testes, **80 Vitest em 14 arquivos**, build e **206 E2E Chromium**, sem retentativas. O build foi executado pelo servidor da suíte completa; permanece o aviso conhecido de bundle acima de 500 kB. `git diff --check` passou. Foram inspecionadas capturas da confirmação em **390×844 e 1280×720**, guardadas em `codigo-base/test-results/`. Tab/Shift+Tab permanecem na confirmação, Não recebe foco inicial e Escape devolve foco à aula sem fechar o detalhe.

Correção restrita ao cliente, sem migrações, alterações de RLS/funções SQL ou escrita remota. HTTP simulado valida cliques e contratos de requisição, sem comprovar regras do banco real. Arquitetura e estilo atualizados; alterações locais, sem commit/push.

## Identidade visual de login e cadastro — 02/12/2026

Login, cadastro e confirmação agora compartilham [AuthLayout](../codigo-base/src/components/auth/AuthLayout.tsx) e seu CSS, usando os tokens da plataforma. A marca usa ícone e “athen” em Gabriela, como no header público; o navegador confirmou Gabriela e Google Sans carregadas, além das famílias computadas para marca/títulos e controles. Campos têm autocomplete explícito; Mostrar/Ocultar anuncia seu estado e as mensagens usam `role="status"`.

Passaram lint, tipos da aplicação e dos testes, **80 Vitest em 14 arquivos**, build e **194 E2E Chromium**, sem retentativas. A suíte inclui login válido/inválido, cadastro aceito/recusado, OAuth Google, mensagens extensas e acesso ao conteúdo em 320×480, 844×390, 1024×360 e 1280×720; a confirmação também é exercitada em 320×201. O build rodou pelo servidor da suíte completa e mantém o aviso conhecido de bundle acima de 500 kB. `git diff --check` passou.

Foram inspecionadas capturas de login/cadastro em **390×900 e 1440×900**, além de carregamento, erro e confirmação em **320×480**; Mostrar/Ocultar foi acionado por teclado e as ações de autenticação permaneceram bloqueadas durante o pedido pendente. Evidências locais: `.scratch/auth-*.png`. HTTP simulado não comprova autenticação remota nem entrega de e-mail; não houve mudança de regras de autenticação/persistência, migração ou teste com teclado virtual/dispositivo físico. Estilo e responsividade documentados. Alterações locais, sem commit/push.

## Ajustes da landing — 02/12/2026

O teste geométrico de [home-page.spec.ts](../codigo-base/tests/e2e/home-page.spec.ts) reproduziu a marca de fundo com **320×640px** em viewport de 320px. A causa era o limite global de largura das imagens combinado à altura fixa. As três marcas decorativas agora preservam dimensões quadradas, com o excedente recortado pelas seções. O teste passou em 320 e 390px após a correção.

O header navega para Cursos, Como funciona e Gamificação sem exigir conta, e oferece **Acessar Plataforma** para `/dashboard` quando autenticado. A suíte cobre os destinos em desktop/mobile para visitantes/autenticados, fechamento do menu, alinhamento em 768/1024/1440px, chegada de uma página complementar e ausência de formulário, Criar conta, Ver como funciona e avaliação média no hero. A chegada de `/sobre` inicialmente falhou por tentar rolar antes da montagem da landing; a aplicação da âncora após carregar o conteúdo resolveu o caso.

Passaram lint, tipos da aplicação e dos testes, **80 Vitest em 14 arquivos**, build e **194 E2E Chromium**, sem retentativas. O build foi executado pelo servidor da suíte completa; permanece o aviso conhecido de bundle acima de 500 kB. `git diff --check` passou. Foram inspecionadas capturas em **320×844, 390×900 e 1440×900**, e o menu móvel foi operado com Enter/Tab, confirmando a seleção de Cursos e o recolhimento. Capturas da suíte ficam em `codigo-base/test-results/`; a captura adicional de 320px está em `.scratch/landing-20261202-mobile-320.png`.

HTTP simulado não comprova backend real; não houve mudança de persistência, ensaio SQL ou teste em dispositivo físico. Documentação de estilo e arquitetura atualizada. Alterações locais, sem commit/push.

## Expectativas E2E do PR #79 — 01/12/2026

O [CI 123](https://github.com/VitorSoaresGoncalves/Athen/actions/runs/46777391755) passou em qualidade, integração SQL e jornada real, mas teve **189 E2E aprovados e dois reprovados**, repetidos nas duas retentativas. Os dois casos reproduziram localmente: `course-editor.spec.ts` ainda procurava o texto vazio com ponto final, que virou um título sem ponto no gerenciador; `course-review.spec.ts` esperava um único botão no cartão após recuperação, embora fechar tenha sido movido para dentro dele.

A correção altera somente as expectativas: o primeiro verifica o título pelo papel/nome no diálogo correto e a ausência de ações de editar; o segundo verifica revisão habilitada, fechar visível e remoção da ação de atualizar após recuperação. As verificações de confirmação, rascunho preservado, erro e retry continuam. Passaram os **dois E2E focais sem retentativas**, lint, **80 Vitest em 14 arquivos**, tipos dos testes e build/tipos da aplicação. Não houve alteração de produto/banco nem inspeção de screenshots. O pipeline remoto completo é executado novamente pelo push no PR; o aviso conhecido de bundle acima de 500 kB permanece.

## Páginas complementares — 01/12/2026

A primeira execução focal reproduziu seis falhas: topo de login/cadastro inacessível, texto de erro extenso cortado e últimos links do índice legal fora da janela baixa. A regra global de `height: 100%` em `HomePage.css` comprimia os filhos flex do `#root`; foi removida em favor da altura natural/mínima existente. Formulários receberam margens verticais e quebra de mensagens, e o índice legal passou a ter altura limitada/rolagem própria no desktop.

[complementary-pages-layout.spec.ts](../codigo-base/tests/e2e/complementary-pages-layout.spec.ts) cobre login, cadastro, 401, 403, 404 com caminho extenso, 500, manutenção, Sobre, Ajuda, Termos e Privacidade em **320×480, 844×390, 1024×360 e 1280×720**. Mede texto e caixas para detectar corte horizontal, alcance de títulos/controles/rodapé e recorte por ancestrais; também verifica rolagem real com a roda do mouse, menu móvel aberto, respostas da Ajuda expandidas, busca sem resultado e mensagens extensas de autenticação. A confirmação do cadastro é exercitada após resize para **320×201**.

Passaram lint, **80 Vitest em 14 arquivos**, tipos dos testes e build (inclui tipos da aplicação). A rodada com o novo arquivo e as regressões de landing/Dashboard passou **25 E2E Chromium**; após acrescentar a roda do mouse e a confirmação em altura mínima, lint/tipos e os **nove cenários complementares** passaram novamente. O Dashboard conservou a ausência de rolagem vertical prevista no seu contrato. `git diff --check` passou; permanece o aviso conhecido de bundle acima de 500 kB.

Verificação focada em estrutura e geometria, sem inspeção de screenshots, conforme preferência do usuário. HTTP simulado não acessa banco real; não houve alteração de autenticação/persistência, ensaio SQL, suíte E2E completa, outros navegadores, dispositivos físicos ou teclado virtual. A estética final aguarda conferência manual. Contrato atualizado em [Responsividade](responsividade.md#páginas-complementares--01122026).

## Sidebar estável ao abrir a conta — 01/12/2026

O teste focal reproduziu a rolagem extra em 1280×650: sidebar externa de **260px**, card de 232×126px e área rolável aumentando de **650 para 788px** ao abrir as opções. Nesse Chromium com barra sobreposta, a largura do card não mudou; o consumo de largura pela barra nativa em outros navegadores é uma explicação compatível com o relato, sem validação nesses navegadores. A causa confirmada foi a entrada do menu no fluxo. Agora ele se sobrepõe acima do card no desktop; a rolagem necessária por altura curta recebe barra fina com a paleta da página.

Passaram os **dois cenários geométricos** de [sidebar-profile-layout.spec.ts](../codigo-base/tests/e2e/sidebar-profile-layout.spec.ts), em 1280×650 e 1280×500: largura de 260px, card e largura útil estáveis, altura rolável sem aumento, opções alcançáveis e Escape com retorno de foco. Passaram também lint, **80 Vitest**, tipos dos testes e o build executado pelo servidor do teste focal. Não houve matriz visual, inspeção de screenshots ou testes em outros navegadores. Fixtures HTTP locais não acessam o banco real. Alterações preservadas localmente, sem commit/push.

## Fechar dentro do cartão de revisão — 01/12/2026

O botão de fechar do popup de revisão do Dashboard foi movido para o próprio cartão interno, no canto superior direito, com espaço reservado no cabeçalho. A estrutura mantém esse botão como primeiro controle para o foco inicial e conserva a ação de fechamento existente. Passaram lint, **80 Vitest**, tipos dos testes, build e conferência do diff. A inspeção foi de estrutura/código; navegador/E2E e aparência final ficam para conferência manual, conforme preferência do usuário. Alteração local, sem commit/push.

## Publicação remota de cursos privados e tutorial (0054–0057) — 01/12/2026

Solicitação explícita de push das migrações locais. O projeto vinculado `testeAthen` corresponde à API configurada no cliente. A leitura inicial confirmou histórico até `0053`, ausência das cinco funções novas, 145 perfis, zero contas sem perfil, três matrículas no tutorial e uma matrícula ausente para criador privado. O dry-run listou somente `0054–0057`.

As quatro fontes foram executadas no remoto dentro de transação com rollback, sem contas ou conteúdo fictícios. O ensaio criou as **143 matrículas previstas** (142 no tutorial e uma de criador privado), preservando integralmente os 145 perfis/XP, os cursos, as 26 matrículas anteriores e as políticas preexistentes. Verificações compararam corpos normalizados por hash das cinco funções, `SECURITY DEFINER`/invoker, `search_path`, ACLs, cinco triggers e quatro políticas de leitura. O ensaio passou e foi revertido antes do push definitivo.

`supabase db push --linked --skip-vault --yes` aplicou `0054`, `0055`, `0056` e `0057`, sem seeds ou roles extras. A leitura pós-aplicação confirmou versão **0057**, **169 matrículas totais**, **145 no tutorial**, zero perfis sem matrícula no tutorial e zero criadores privados sem matrícula. As definições/permissões conferem com as fontes; o dry-run final retornou **Remote database is up to date**. Todos esses comandos concluíram com saída zero.

Os gates de cliente e SQL local da etapa anterior continuam registrados abaixo; não foram repetidos testes visuais/navegador nesta publicação. Código e documentação permanecem locais, sem commit/push Git. Scripts de ensaio e conferência estão em `.scratch/catalogo-incrementos/remote/`, fora dos clones.

## Notebook, iniciais e matrícula no tutorial — parte 2, 01/12/2026

Alterações locais na mesma branch, preservando a parte 1 e sem commit/push. O título do notebook abre `NotebookPicker`, uma lista desenhada com a paleta de papel. Catálogo, detalhe e seletor de cursos do Dashboard usam `IconeCurso`, com a inicial do título. A leitura de metadados do remoto identificou **Primeiros Passos no Athen** como tutorial canônico; não houve escrita de matrículas nem aplicação de migrações no remoto.

As migrações `0056–0057` foram aplicadas somente ao Supabase descartável local. `test:tutorial-enrollment` verifica cadastro por `auth.users` e matrícula legível, curso ausente, rascunho/privado, homônimo com outro ID, inserção/publicação tardia, renomeação, permissões e recusa do ID reservado para cliente comum. O upgrade executa a fonte real da `0056` sobre fixtures legadas, comparando matrículas e perfis completos antes/depois, com rollback. Duas corridas entre conexões reais observam a espera pelo advisory lock, com cadastro antes e depois da publicação; conferem matrícula única e removem as fixtures próprias. Se houver tutorial preexistente no banco local, somente essas corridas adicionais são puladas para preservá-lo; nesta execução ambas passaram.

Passaram lint, **80 Vitest em 14 arquivos**, tipos dos testes, build (inclui tipos da aplicação), compilação estrita separada do harness TypeScript e `test:db` completo. A pilha local foi encerrada com backup e volumes preservados. O seletor tem cobertura de setas/Home/End, seleção por Enter, Tab/clique externo, Escape da lista inclusive após Shift+Tab, retorno de foco e cancelar/descartar/falha de salvar conservando rascunho. Os seletores de E2E foram adaptados à nova lista; não houve execução de navegador/E2E ou inspeção visual, conforme preferência do usuário. A aparência final aguarda conferência manual; o aviso conhecido de bundle acima de 500 kB permanece.

## Gerenciador e acesso a cursos privados — parte 1, 01/12/2026

Na mesma branch `issue/auditoria-pendencias-interface`, sem commit/push, o gerenciador recebeu cabeçalho, lista rolável, cartões e rodapé alinhados ao Catálogo. A listagem combina publicados públicos e matrículas individuais; privados próprios aparecem somente em **Meus cursos**. A matrícula automática do criador e a leitura pelo educador/membros ativos da sala foram ensaiadas apenas no banco local descartável, com as migrações `0054–0055`. O remoto permanece sem este incremento.

O teste focal do Catálogo falhou antes da correção por não encontrar o card privado em **Meus cursos**, mesmo com matrícula ativa; passou após ajustar a consulta. O harness SQL novo falhou antes da migração (`P0004`, asserção de matrícula do criador) e passou depois. O gate inclui criação autenticada, rascunho, mudança para privado, preservação de matrícula, recusa de matrícula por terceiro, leitura do conteúdo na sala sem matrícula individual/edição, retirada de leitura ao remover membro/desvincular curso e exclusão em cascata. O ensaio de upgrade executa a fonte real da `0054` em transação revertida, sobre fixtures legadas sem trigger, preservando matrículas concluídas/abandonadas, datas e progresso.

Passaram lint, **77 Vitest em 14 arquivos**, tipos dos testes, build (inclui tipos da aplicação) e `test:db` completo, com concorrência real. A pilha local foi encerrada com backup e volumes preservados. Permanece o aviso conhecido de bundle acima de 500 kB. Não houve rodada de navegador/E2E ou inspeção visual, conforme preferência do usuário; aparência final fica para conferência manual. Notebook, iniciais dos cursos e matrícula automática no tutorial pertencem à parte 2 e ainda não foram alterados nesta etapa.

## Recuperação remota do XP antigo — 01/12/2026

Pedido explícito do usuário após o push de `0051–0053`. A definição/permissões das funções foram conferidas novamente antes da execução. O dry-run da RPC oficial `reconcile_room_xp_isolation(true,null)` avaliou 11 tentativas: oito sem diferença e três com crédito positivo, totalizando **14 XP**, dois participantes e duas salas. As três tentativas tinham histórico anterior em outro contexto. Não houve registro marcado para revisão manual.

`reconcile_room_xp_isolation(false,null)` foi executada em transação, com locks de usuário, exigindo correspondência exata entre o plano conferido e os ajustes aplicados. Asserções conferiram respostas/tentativas, preservação de créditos anteriores, delta do saldo por participante/sala, ledger e preservação de XP global/nível. Uma segunda execução dentro da transação aplicou zero ajustes; então ocorreu o commit.

A leitura independente pós-commit confirmou **três eventos de ajuste / 14 XP**, zero diferenças positivas restantes e zero pendências manuais. Métricas do educador: **LP-2026/2 = 10 XP, 100% de progresso, 100% de acerto de primeira**; **Turma de Lógica 2025 = 4 XP, 14,29% de progresso, 100% de acerto de primeira**. Os dois saldos eram zero antes da recuperação. Não houve escrita direta de créditos fora da função, fixtures remotas, alteração de código/schema ou testes visuais nesta manutenção. Plano, script atômico e resultados agregados estão em `.scratch/room-xp/recovery/` (local, fora dos clones).

## Publicação remota do isolamento de XP (0051–0053) — 01/12/2026

Após autorização do usuário para o push, o remoto confirmou histórico em `0050` e pendência de `0051–0052`. O primeiro ensaio com rollback apontou que `finalize_attempt` já tinha execução pública herdada antes dessas migrações. A [0053](../codigo-base/supabase/migrations/0053_finalize_attempt_permissions.sql) restringe a finalização a autenticados e servidor; a nova asserção C0 falhou antes da aplicação local (`anon pode finalizar tentativa`) e o `test:db` completo passou depois, incluindo **14 casos SQL C0–C13** e concorrência real. A pilha local foi encerrada com backup e volumes preservados.

O ensaio remoto das três fontes com rollback passou. O push aplicou somente `0051`, `0052` e `0053`, sem seeds ou roles extras. A conferência posterior validou os corpos das duas funções por hash normalizado contra as migrações, `SECURITY DEFINER`, execução de finalização para `authenticated/service_role` e recusa para `anon`, além da recusa de reconciliação para `anon/authenticated`. O histórico final mostrou `0053` com as três migrações, e o dry-run final retornou `upToDate: true`, sem pendências. Todos os comandos dessa aplicação final concluíram com saída zero.

Houve respostas temporárias `502` na API de gerenciamento durante a preparação; as operações foram repetidas e concluídas. O primeiro ensaio abortado não aplicou alterações. Não houve harness com fixtures ou reconciliação de saldos antigos no remoto, nem testes visuais nesta publicação. Scripts de ensaio e conferência ficam em `.scratch/room-xp/remote-0052/`, fora dos clones. Os testes de cliente/build da rodada local anterior continuam registrados abaixo; esta mudança adicional foi somente de permissões SQL.

## Correção da reconciliação de XP (0052) — 01/12/2026

A [0052](../codigo-base/supabase/migrations/0052_room_xp_reconciliation_guards.sql) encerra os dois bloqueadores da verificação abaixo. Foi aplicada somente ao banco local descartável `athen-issue47` com `supabase migration up --local`, preservando os dados e a migração `0051` original. Não houve aplicação nem reconciliação no remoto nesta rodada.

O teste novo C9 falhou antes da correção com `delta negativo alterou respostas`. Após a migração, `test:xp-context` passou os **13 cenários SQL C1–C13** e a corrida entre duas conexões reais. A corrida confirmou **10 XP** em respostas, tentativa, saldo e ledger, com um único evento de ajuste. Os ensaios independentes que antes falharam também passaram: o recálculo menor preserva os valores, e chamadas simultâneas não duplicam o saldo. Há cobertura de ajuste misto sem reduzir créditos já pagos, alteração posterior do valor de questão sem novo pagamento, dry-run positivo sem escrita e rollback integral após falha provocada no crédito.

O `test:db` completo passou, incluindo revisões/temporadas, leituras, aulas vazias e concorrência de cursos/editor, além da suíte de contexto ampliada. Passaram também lint, **75 Vitest**, tipos da aplicação e dos testes e build; o aviso de bundle acima de 500 kB permanece. Os tipos foram regenerados pelo CLI a partir do schema local `0001–0052`, em UTF-8 sem BOM. O harness TypeScript de contexto foi conferido separadamente, pois não está incluído no tsconfig dos componentes. Após o ajuste final das fixtures para registrar os créditos originais no ledger, a suíte focal foi repetida e passou novamente.

Os cenários SQL usam rollback. A corrida cria fixtures exclusivas persistidas entre conexões e as limpa em `finally`, verificando ausência de usuários, cursos, salas, tentativas e eventos remanescentes. Não houve rodada de navegador nem testes visuais, conforme preferência do usuário. Scripts diagnósticos complementares ficam em `.scratch/room-xp/`, fora dos clones.

## Verificação independente da 0051 — 01/12/2026

**Resultado antes da 0052:** o harness `npm run test:xp-context` foi repetido no banco local descartável `athen-issue47`, versão `0051`, e passou nos oito cenários existentes. Isso confirmou o isolamento para novas atividades, incluindo curso→sala, sala→curso, salas distintas, repetição, ordinal e replay. Naquele snapshot, a recuperação do XP antigo apresentou dois bloqueadores reproduzidos em ensaios adicionais:

- **Concorrência na reconciliação:** duas conexões reconciliaram a mesma tentativa legada de 10 XP. O saldo interno recebeu **20 XP**, enquanto tentativa e ledger registraram **10 XP**. A chave idempotente evita duplicar o evento, mas não impede somar o delta novamente no saldo; o cursor usa o estado anterior sem serialização/releitura adequada.
- **Diferença negativa:** após reduzir os valores atuais das questões da fixture de 4/6 para 2/3, a reconciliação alterou `answers.xp_earned` para somar **5 XP**, preservando `attempts.xp_earned` em **10 XP**. As respostas são atualizadas antes de decidir que o delta negativo deve ser preservado, e o ramo posterior não desfaz essa escrita.

Os dois ensaios constam de `.scratch/room-xp/verify-local-reconciliation.mjs` (local, fora dos clones) e encerraram com saída 1 pelas falhas esperadas. O ensaio de diferença negativa usou rollback; o de concorrência criou fixtures exclusivas com IDs aleatórios e as removeu em `finally`, conferindo zero usuários restantes. Não foram alteradas fontes da aplicação/migração nem o banco remoto nesta verificação. A aprovação anterior dos oito casos não cobre essas condições; a reconciliação precisa dessas correções antes de ser considerada pronta. A pilha local iniciada para a conferência foi encerrada com backup e volumes preservados.

## Isolamento de XP por contexto (migração 0051) — verificações executadas

Branch `issue/auditoria-pendencias-interface`. A migração [0051](../codigo-base/supabase/migrations/0051_attempt_context_isolation.sql) corrige a interferência entre o histórico de XP do curso individual e das salas em `finalize_attempt` e acrescenta `reconcile_room_xp_isolation`. O harness dedicado fica em [`testes-isolamento-xp-contexto`](../codigo-base/supabase/testes-isolamento-xp-contexto/) e entra no `test:db` pelo script `test:xp-context`.

**Ambientes alterados:** apenas o **banco local descartável** (`127.0.0.1:55322`, projeto `athen-issue47`), recriado por `db reset` e parado ao fim (`supabase stop`, dados preservados no volume). O remoto `testeAthen` **não** foi alterado: permanece em `0050`, sem a `0051`. A reconciliação (`reconcile_room_xp_isolation`) só foi executada dentro do harness local, em transação revertida; **não** rodou no remoto.

**Verificações executadas (local, com saída zero):**

```bash
# na pasta codigo-base/, Supabase local de pé
npx supabase db reset           # aplicou 0001–0051 limpo, sem erro
npm run test:xp-context         # harness novo: PASS
npm run test:db                 # suíte SQL completa: todos PASS
```

- `db reset` aplicou as 51 migrações em sequência, incluindo a `0051`, sem erro — confirma a validade sintática/estrutural da migração sobre o schema completo.
- `test:xp-context` (harness dedicado) passou os oito cenários: curso→sala, sala→curso, sala A→sala B, repetição na mesma sala, erros por contexto no ordinal, replay sem duplicação, aula vazia com zero XP e reconciliação idempotente. O caso C1 confirma a correção do bug: acerto no curso rende 10 XP global e a sala rende 10 XP interno independentes (antes: zero).
- `test:db` completo passou sem regressão: issue-42 (XP/ledger/anti-regrind/finalização em sala), issue-47 (revisão de curso + concorrência real 0044), leituras (issue-56/catálogo), aulas-vazias-sala (incluindo concorrência), cursos/tags e concorrência editor×finalize.

**Correção encontrada durante a validação:** a primeira execução do harness falhou com `column reference "room_id" is ambiguous (42702)` no `UPDATE public.room_members` dentro de `reconcile_room_xp_isolation` — a coluna de saída `room_id` da `returns table` colidia com a coluna da tabela. Corrigido qualificando o UPDATE com alias (`update public.room_members rm ... where rm.room_id = ...`); o reset e o harness foram reexecutados e passaram.

O harness abre uma transação e faz `rollback` ao fim; nada persiste. O runner recusa qualquer alvo que não seja `127.0.0.1:55322/postgres`. **Não** rodar o harness contra o remoto.

**Aplicação ao remoto (pendente, autorização do usuário):** `0051` é aditiva (redefine `finalize_attempt` e cria `reconcile_room_xp_isolation`). Aplicar com `supabase db push` após ensaio em transação com rollback. A reconciliação do XP perdido é uma etapa separada e manual: rodar primeiro `select * from public.reconcile_room_xp_isolation(true, <sala>)` (dry-run) para inspecionar os deltas, e só então `reconcile_room_xp_isolation(false, <sala>)` para aplicar.

## Aplicação remota de cursos, salas e tags — 01/12/2026

Após autorização explícita do usuário, o dry-run mostrou somente `0048_empty_room_lessons.sql`, `0049_predefined_course_tags.sql` e `0050_course_editor.sql`. Um ensaio em transação com rollback passou no remoto, conferindo as oito funções, permissões, RLS, consistência de conclusões e conversão de tags. As mesmas fontes foram aplicadas com `supabase db push --linked --skip-vault --yes`, sem seeds ou roles extras. A consulta posterior confirmou versão `0050`, 34 tags, oito cursos convertidos e corpos das funções iguais às migrações.

O diagnóstico da API passou de `404/PGRST202` para `401/42501` em duas chamadas anônimas, confirmando resolução da função e recusa sem autenticação. Um ensaio SQL com papel `authenticated` e claims de participante ativo concluiu uma aula vazia em uma sala existente: uma tentativa/conclusão, replay idempotente, zero XP de aprendizagem e matrícula individual preservada. A transação foi revertida integralmente; nenhum efeito do teste ficou gravado. Não houve teste visual nem jornada de navegador; os testes locais anteriores não foram repetidos nesta aplicação sem mudanças das fontes. Consulte a [referência de banco](banco-de-dados/documentacao-bd.md).

O dry-run final passou com `upToDate: true` e lista vazia de migrações pendentes. Todos os comandos da aplicação, consultas e ensaios concluíram com saída zero.

## Diagnóstico da conclusão vazia em sala — 01/12/2026

No diagnóstico anterior à aplicação descrita acima, foi reproduzido diretamente na API configurada o erro `404/PGRST202`: `Could not find the function public.complete_empty_room_lesson(p_lesson_id, p_room_id) in the schema cache`. O ensaio sem sessão de estudante e com UUIDs fictícios repetiu a falha quatro vezes. A API corresponde ao projeto vinculado; a leitura do histórico apontou `0048–0050` pendentes, e consulta ao catálogo confirmou ausência da função e de `completions.room_id`. O frontend e a definição SQL usam a mesma assinatura. A causa era a migração `0048` ainda não aplicada. Detalhes na [referência de banco](banco-de-dados/documentacao-bd.md).

Não houve clique no navegador, teste visual, alteração de código da aplicação ou escrita de dados nesse diagnóstico. Os ensaios locais anteriores continuam restritos ao banco descartável e não representam homologação do schema remoto. Scripts de diagnóstico ficam em `.scratch/empty-room-rpc/` e não acompanham clones.

## Detalhe de curso no Catálogo — 01/12/2026

O popup foi extraído para `components/catalogo/CursoModal.tsx`, com CSS próprio, mantendo a moldura compartilhada de Salas e o ícone do card. A conferência estrutural comparou os estados, efeitos e funções de ação com a versão anterior: não houve alteração dessa lógica, além dos IDs acessíveis de título/comentário. Os seis casos de [Catalogo.test.tsx](../codigo-base/tests/components/Catalogo.test.tsx) cobrem matrícula/navegação, edição, acordeão/aula/revisão individual, progresso, envio/atualização/remoção da avaliação, erro e seções acessíveis.

Passaram lint, tipos da aplicação (`tsc -b` no build), **75 Vitest**, test:check e build. O aviso de bundle acima de 500 kB permanece. Por solicitação do usuário, a validação deste incremento priorizou código e componentes: não houve rodada de navegador, screenshots ou E2E; aparência, contraste e disposição final ficam para sua conferência manual. Não houve mudança de persistência ou autorização.

## Header público e ícone do seletor — 01/12/2026

O header apresenta **Dashboard, Catálogo e Ligas**, sem link de criação de curso, com navegação centralizada no eixo do hero. O SVG do seletor no Dashboard fica centralizado nos dois eixos do alvo de 52px. Passaram lint, typecheck, **70 Vitest**, test:check, build e **25 E2E focais** de landing/revisão/correções visuais, com saída zero e sem retries. A repetição final concluiu a validação interrompida pelo pedido de pausa; o preview temporário foi encerrado após todas as asserções para liberar o runner no Windows.

As verificações de navegação cobrem visitante/autenticado, ordem dos destinos e ausência de Criar curso. A geometria compara o centro dos links com o título em 768/1024/1440px, incluindo nome longo da conta; o menu móvel foi exercitado em 390px. O centro do SVG é comparado ao botão nas sete viewports de `visual-corrections.spec.ts`. Capturas inspecionadas: [landing desktop](evidencias-header-seletor/landing-desktop.png), [menu móvel](evidencias-header-seletor/landing-mobile.png) e [seletor móvel](evidencias-header-seletor/seletor-mobile.png).

A execução completa anterior teve **178/180** aprovados; duas fixtures de revisão expiraram em 01/12 às 12h UTC. `course-review.spec.ts` agora fixa o relógio em 20/11/2026, mantendo timers reais e os casos expirados no passado. Os 14 cenários desse arquivo passaram na rodada focal posterior, junto dos 11 de landing/correções visuais. Essa manutenção afeta somente os testes. Logs e resumo final: `.scratch/header-seletor/e2e-final/` (local, fora dos clones).

SQL/live não foram repetidos neste ajuste de UI, sem alteração de persistência ou autorização. Fixtures HTTP não comprovam banco remoto, outros navegadores ou aparelhos físicos; nenhum deploy foi realizado. O aviso de bundle acima de 500 kB permanece.

## Cursos, salas e tags — 01/12/2026

Na branch `issue/auditoria-pendencias-interface`, base `3255948`, passaram lint, typecheck, **70 Vitest em 13 arquivos**, test:check, build, **180 E2E Chromium** e **cinco jornadas reais locais**, todos com saída zero na versão final. O pipeline **test:db** completo também passou: regressões de temporadas/revisão/leituras, aulas vazias em salas, edição/tags e concorrência entre conexões. Os tipos foram gerados do schema local `0001–0050`. O aviso de bundle acima de 500 kB permanece.

A rodada final simulada usou `npm run test:e2e -- --workers=1 --reporter=list --output=../.scratch/cursos-salas-tags/e2e-final-serial`, sem falhas, skips ou retries. Uma rodada anterior com dois workers teve `net::ERR_NO_BUFFER_SPACE` antes de carregar uma página; o caso isolado passou e a rodada serial integral encerrou o gate. A configuração versionada de workers foi preservada. Os previews temporários foram encerrados após as asserções quando o runner ficou aguardando no Windows.

`npm run test:e2e:live` passou com Auth, PostgREST e PostgreSQL reais do projeto local descartável `athen-issue47`, API 55321/DB 55322. A nova jornada verifica edição/publicação com IDs preservados, tags, adição de módulo/aula, conclusão vazia na sala, reload, zero XP de aprendizagem, ausência de matrícula individual e exclusão/cascatas. A trilha avança automaticamente para o próximo módulo após concluir; o teste seleciona o módulo original para verificar seus 100%, além de conferir 50% na sala com uma de duas aulas concluídas. As quatro jornadas existentes de estudo/revisão também passaram. A nova fixture e as de revisão são limpas; `local-study` mantém sua conta/atividade de diagnóstico conforme o contrato anterior.

Os novos harnesses SQL cobrem upgrade com rollback, autorização, replay, duas salas, missões/XP, persistência atômica e fronteira de publicação. Duas chamadas de conclusão simultâneas geram uma única tentativa/conclusão. Editor e estudo usam ordem consistente de locks: editor×aula vazia concluem; exclusão×finalize retorna `40001` sem deadlock nem efeitos parciais. A revisão independente também encontrou e encerrou o risco de truncamento pela API: o editor pagina a árvore inteira, com contagem exata e ordem estável; seis regressões verificam 1001 itens nos três níveis e falhas de leitura. Outra regressão reproduziu e corrigiu a rolagem bloqueada ao fechar duas camadas simultâneas.

Foram inspecionadas capturas do editor com erro recuperável em [390×844](evidencias-cursos-salas-tags/editor-mobile.png) e [1440×900](evidencias-cursos-salas-tags/editor-desktop.png), além do [seletor em 390×844](evidencias-cursos-salas-tags/seletor-mobile.png). Não se observou sobreposição indevida nos controles alterados; o corpo do editor rola para alcançar campos e ações. Logs e artefatos complementares ficam em `.scratch/cursos-salas-tags/`, fora dos clones. O Supabase de ensaio foi encerrado com backup, preservando dados/volumes; Docker Desktop foi mantido disponível.

Nenhum bloqueador permaneceu na revisão independente. Banco remoto, CI, PR, deploy, outros navegadores e aparelhos físicos não foram alterados ou homologados nesta rodada. Migrações `0048–0050` precisam acompanhar a publicação do frontend no destino. Consulte o [registro didático](aprendizado/issues/solicitacao-cursos-salas-tags.md).

## Auditoria de interface — 30/11/2026

Na branch `issue/auditoria-pendencias-interface`, base `3255948`, passaram lint, typecheck, **53 Vitest**, test:check, build e **173 E2E Chromium** (exit 0, sem retries). A execução completa inclui rotas da landing, atualização de XP em Ligas, conta móvel após Cadernos e notebook sem ajustes manuais. Depois de ampliar as asserções e capturas da landing, passaram novamente test:check e os **8 E2E da landing**; nenhum arquivo de produto mudou depois da suíte completa. O build mantém o aviso de bundle acima de 500 kB.

Os testes da landing verificam nomes e destinos Catálogo/Ligas/Criar curso em 390/1440px, visitante/autenticado, CTA final, Ver catálogo no celular, rodapé público e rolagem local. Notebook verifica rascunho, resize, crescimento do editor, salvar em 320×201 e falha de persistência. Sidebar verifica foco, Escape, ocultação/recolhimento e breakpoint. Um teste de revisão tinha fixture vencida em 27/11; agora fixa `Date.now` na data da fixture e restaura o relógio após cada caso, mantendo timers reais.

Capturas inspecionadas: notebook 390×844, conta do Dashboard 390×844 e landing 390×900/1440×900, sem sobreposição indevida observada nos controles alterados. Os artefatos locais ficam em `.scratch/auditoria-pendencias-interface/evidencias/` e `landing-results/`; não acompanham clones. Revisão independente estática de produto e referências técnicas sem bloqueadores. Os dois previews temporários foram encerrados após as asserções para liberar o runner no Windows; ambos retornaram exit 0.

Fixtures HTTP comprovam somente o contrato do cliente. Edição de cursos e aulas vazias em salas foram auditadas e organizadas, permanecendo sem implementação no fluxo principal. Tags aguardam definição de catálogo. Login e notificações não receberam mudanças. SQL/live, outros navegadores, aparelhos físicos, CI, PR e deploy não foram executados nesta rodada. Consulte o [registro didático](aprendizado/issues/solicitacao-auditoria-interface.md).

## Correção dos atalhos do Dashboard — PR #72

Os dois novos casos de `dashboard-review-layout.spec.ts` reproduziram o recorte do notebook em 568×320 com navegação expandida: a borda inferior chegava a 341px, tanto com curso concluído quanto em andamento. A correção adapta os intervalos da pilha à altura útil e, em paisagem curta, usa uma linha de atalhos para preservar também as setas do carrossel. Sem revisão, notebook ocupa o segundo lugar.

As regressões exigem botões inteiros e separados, hit testing dos atalhos e das duas setas, espaço reservado para o título, seletor e notebook inteiros no viewport, abertura/fechamento e retorno de foco, além da volta ao retrato. Os seis casos anteriores de revisão mantêm os critérios de geometria e foco em 390×844, 568×320 e desktop. Capturas inspecionadas em 568×320: [com revisão](evidencias-responsividade/dashboard-atalhos-paisagem-com-revisao.png) e [sem revisão](evidencias-responsividade/dashboard-atalhos-paisagem-sem-revisao.png). Também foram inspecionados os diálogos de revisão em 390×844 e 1440×900. HTTP simulado não comprova SQL/RLS nem dispositivos físicos.

**Gate local em 25/11/2026:** branch `issue/53-botao-revisao-celular`, atualizada com `develop` contendo o PR #71. Lint, typecheck, **53 Vitest**, test:check, build e **164 E2E Chromium** passaram, com saída zero e sem retries. O E2E usou a configuração local `.scratch/pr-72-correction/playwright.config.ts`, derivada da versionada e preservando testes/projeto/workers; apenas build/preview e encerramento do servidor foram gerenciados externamente para evitar a pendência do webServer no Windows. O preview temporário foi encerrado. Revisões independentes de padrões e escopo encerraram os bloqueadores. O aviso de bundle acima de 500 kB permanece; SQL/live não foram repetidos localmente nesta correção de apresentação. CI do novo commit e aprovação remota são posteriores a esse registro.

## Correções visuais de responsividade — 24/11/2026

**Gate de publicação do PR:** após os commits de código `ca3c5b0`, `50a1551` e `cdb113a`, passaram novamente lint, typecheck, 52 Vitest, test:check, build e os 160 E2E Chromium (zero falhas, skips ou retries). Essa rodada inclui o alinhamento desktop final de 40px. Evidências visuais versionadas: [Dashboard mobile 390×844](evidencias-responsividade/dashboard-mobile-390.png), [Dashboard desktop 1440×900](evidencias-responsividade/dashboard-desktop-1440.png) e [revisão em paisagem 568×320](evidencias-responsividade/revisao-paisagem-568.png). São capturas de Chromium com dados HTTP simulados, não de dispositivos físicos ou de banco real.

**Alinhamento desktop posterior:** seletor e notebook passam a compartilhar recuo esquerdo de 40px após a sidebar, ponto médio dos 16px e 64px anteriores. Posições verticais e mobile preservados. Build com tipos, test:check e os 19 E2E de `dashboard.spec.ts`/`visual-corrections.spec.ts` passaram. Esta rodada focal é posterior à suíte completa de 160 casos abaixo; o JSON do runner guarda a execução mais recente.

**Ajuste desktop posterior:** sidebar/reserva ampliadas para 260px, com links/perfil acompanhando a largura e notificação mantendo o recuo direito; notebook de 84px restaurado ao canto inferior esquerdo acima de 760px (64px após a sidebar e 1,5rem da base). Até 760px permanece abaixo do seletor. Build com tipos, lint, 52 Vitest, test:check e os 160 E2E Chromium passaram novamente, sem falhas ou retries. Os testes conferem o espaço entre marca/notificação e a borda direita em 768/1023/1024/1025/1440px, além da posição do notebook nas fronteiras 760/761px e em 1024/1440px. Captura de 1440px inspecionada; alterações ainda locais nessa rodada.

Avatar mobile da sidebar: passaram Vitest (52) e E2E Chromium (160). Os testes de `SidebarLeft.test.tsx`, `responsive-shell.spec.ts`, `dashboard.spec.ts` e `visual-corrections.spec.ts` acompanham o avatar visível com a navegação recolhida e a nova ordem de Tab. A suíte não cobre Firefox, WebKit nem aparelhos reais.

**Regressão do PR #71 — independência dos controles:** `SidebarLeft.test.tsx` usa cliques completos (`userEvent.click`, incluindo `mousedown`) para abrir conta→navegação e navegação→conta, recolher somente a navegação e fechar a conta por clique externo sem roubar foco. O teste novo falhou antes da correção e os oito testes do componente passaram depois. `responsive-shell.spec.ts` acrescenta os dois sentidos e Escape/foco em Salas e Dashboard, nas dimensões 390×844 e 568×320. Capturas inspecionadas de ambos os controles abertos: [Salas 390×844](evidencias-responsividade/sidebar-conta-mobile-390.png) e [Dashboard 568×320](evidencias-responsividade/sidebar-conta-paisagem-568.png). As fixtures HTTP verificam somente o cliente, sem comprovar SQL/RLS ou dispositivos físicos.

**Validação local da correção em 25/11/2026:** lint, typecheck, **53 Vitest**, test:check, build e **162 E2E Chromium** passaram, todos com saída zero. Após as asserções E2E, foi necessário encerrar somente o preview temporário pendente no Windows para liberar o encerramento do runner. Revisões independentes de padrões e escopo não encontraram bloqueadores. O aviso de bundle acima de 500 kB permanece. Sem mudança de banco/autorização, SQL/live não foram repetidos localmente; CI do novo commit e aprovação remota são etapas posteriores a esse registro.

Na branch `issue/53-responsividade`, passaram lint, typecheck, **52 testes Vitest**, test:check, build e **160 E2E Chromium** na execução final. O build conserva o aviso de bundle acima de 500 kB. A suíte usa HTTP simulado; SQL/live, dispositivos físicos, teclado virtual e outros navegadores não foram executados nesta alteração.

O preview foi iniciado separadamente em `127.0.0.1:4173`, com build apontando para o endpoint fictício das fixtures. O runner usou a configuração local `.scratch/issue-53/visual-playwright.config.ts`, derivada da configuração versionada, mantendo os testes/projeto Chromium e retirando apenas a inicialização automática do servidor. Isso contornou o encerramento do webServer que ficou pendente no Windows nas primeiras execuções. Resultado final: `.scratch/issue-53/visual-results.json`, **160 aprovados, zero falhas**, exit 0. O servidor temporário foi encerrado após os ensaios.

`visual-corrections.spec.ts` verifica ausência de scroll vertical, notebook abaixo do seletor no mobile e alinhado a 40px após a sidebar no desktop, TopDown à direita sem interceptação de cliques, cards iguais, notificações junto ao toggle e categorias de Ligas sem feedback de interação. Também verifica que matrícula com progresso 100% não substitui conclusões próprias para mostrar Revisar; após a conclusão, o botão abre o cartão e indica bônus ativo, sem iniciar sessão por simples abertura. As suítes de revisão preservam casos de erro, histórico, troca de curso, expiração, foco, recibos e ausência de revisão em salas.

Foram inspecionadas capturas do Dashboard em 320/390/1440px e paisagem 568×320, além do cartão em 390×844 e 568×320. `dashboard-review-layout.spec.ts` exige a ação inteira dentro do diálogo, corpo rolável em altura curta, retorno de foco e geometria da trilha/carrossel preservada ao abrir/fechar. As capturas finais ficam em `codigo-base/test-results/`. Evidências anteriores neste documento pertencem aos respectivos snapshots.

Referência dos comandos versionados neste checkout. Execute-os em `codigo-base/`. O [mapa detalhado dos testes](mapa-dos-testes.md) explica as suítes anteriores, sua utilidade, páginas cobertas, diagramas e limites. As fontes executáveis são [package.json](../codigo-base/package.json) e [ci.yml](../.github/workflows/ci.yml); a revisão de curso tem os critérios adicionais abaixo.

## Preparação

Instale as dependências e o navegador usado pelo runner:

```bash
npm ci
npx playwright install chromium
```

O MCP Playwright é uma ferramenta de exploração para o agente. Não é necessário instalá-lo para executar as suítes versionadas pelo terminal ou pelo GitHub Actions.

## Pipeline local para mudanças de código

```bash
npm run lint
npm run typecheck
npm run test:run
npm run test:check
npm run build
npm run test:e2e
```

| Verificação | Alcance |
| --- | --- |
| `lint` | Regras configuradas no ESLint; não comprova aderência completa aos guias |
| `typecheck` | Tipos dos projetos da aplicação e Vite |
| `test:run` | Suítes Vitest de configuração de questões, prazos/contextos de missões e componentes; contagem depende dos arquivos presentes |
| `test:check` | Tipos de `src`, `tests`, Vitest e configurações Playwright |
| `build` | TypeScript e assets de produção Vite |
| `test:e2e` | Cenários Chromium com HTTP simulado; não comprovam regras SQL |

Os exemplos de soma e contador foram removidos por não cobrirem comportamento do produto. As regressões de dashboard/ligas foram mantidas e os testes de missões passaram a comparar valores e navegação real. O [catálogo](mapa-dos-testes.md) relaciona os casos por página e arquivo.

O [Husky](../codigo-base/.husky/pre-commit) executa somente lint-staged/ESLint nos arquivos staged compatíveis. Não substitui o pipeline. Use `npm test` para acompanhar Vitest durante desenvolvimento e `npm run test:run -- tests/components/Modal.test.tsx` para focar um arquivo.

## Interface determinística

O pipeline SQL `test:db` inclui `npm run test:read-models`: o runner em [testes-leituras](../codigo-base/supabase/testes-leituras/run-harness.ts) executa o harness da issue 56 e o catálogo da 0047, em série e com rollback. Recusa alvo diferente de `127.0.0.1:55322/postgres`; usa o banco local descartável com as migrações atuais. Não imprime credenciais. Esse gate também participa do job de integração que já chama `test:db`.

As fixtures HTTP incluem `catalog_course_feed` com DTOs controlados, sem recalcular o algoritmo SQL. O E2E do catálogo usa o painel de filtros atual e confere retorno de foco por Escape; o da landing verifica “Ver todos” até `/catalogo` autenticado. A nova descrição do ranking distingue notas publicadas sem corte temporal e matrículas dos últimos sete dias.

A [configuração principal](../codigo-base/playwright.config.ts) inicia seu próprio build/preview em `127.0.0.1:4173`, com URL/chave Supabase fictícias. Não reutiliza servidor existente: libere a porta antes de executar. Usa dois workers, Chromium, pt-BR e fuso de Brasília.

As novas suítes usam [fixtures HTTP](../codigo-base/tests/e2e/support/platform.ts) independentes por teste, sem reproduzir algoritmos SQL. Dashboard e ligas mantêm seus cenários controlados específicos. O fluxo padrão simulado está em [study-journey.spec.ts](../codigo-base/tests/e2e/study-journey.spec.ts).

Para a casca responsiva e o recorte da página Salas da issue 53 r2, `responsive-shell.spec.ts` verifica disclosure/foco nas 12 rotas em 320/360/390px, ativação dos destinos e histórico back/forward, Shift+Tab, falhas/perfil lento, breakpoint e reserva entre 759/760/761/1023/1024/1025px nos consumidores Dashboard/Catálogo/Salas/Ligas; compara requisições mutadoras ao abrir/recolher navegação/conta. `salas-responsive.spec.ts` verifica vazio/carregando/erro/busca, matriz vazia/adicionar, conteúdo de 80 caracteres sem espaços, entrada válida/inválida, criação positiva com curso/PAC e detalhe educador com respostas fixas das RPCs 0046; respostas HTTP simuladas não comprovam SQL/RLS. `dashboard.spec.ts` mantém a regressão S1 em altura curta desktop e navegação em 568×320, e verifica overlays SidebarRight/notebook abertos no desktop sem deslocar âncoras ou casca. Esses cenários cobrem o contrato cliente deste recorte; não homologam os miolos explicitamente fora do escopo nem os defeitos móveis conhecidos de notebook/SidebarRight.

**Validação local issue 53 r2 em 2026-11-23:** branch `issue/53-responsividade`, contrato r2, implementação r2-dev2 mais diff de tester (hash reproduzível e manifesto em `.scratch/issue-53/fingerprint-r2.json`). Lint, typecheck, 41 testes Vitest, tipos dos testes, build e 125 E2E Chromium passaram; três suítes afetadas passaram focalmente (39 casos: 12 responsividade da casca, 11 Salas, 16 Dashboard). A inspeção com zoom nativo confirmou orientação 844×390 e 100/200/400%, com viewport efetiva de 640/320 CSS px; a 200%, viewport 760,5px comprovada com as media queries fracionárias e breakpoint do produto desktop. **Correção da evidência visual:** os `salas-zoom-*.png` antigos usam raster de tamanho CSS (por exemplo, 320×201 em 400%) e permanecem preservados, mas não são screenshots físicos da viewport. Os novos `salas-zoom-*-physical-viewport.png` usam CDP `Page.captureScreenshot` com superfície, capturam o viewport físico completo (1280×804; 1521×804 na largura 760,5 CSS px) e os JSON pareados confirmam a relação pixels CSS×DPR. Complemento T1: a zoom nativo real de 200/400%, Tab alcançou Ver perfil/Configuração/Sair com rolagem, Escape devolveu foco conta→navegação; em Salas, formulário e seleções sobreviveram ao erro de código, e entrada/criação foram operadas por click real sem `force`, com sucesso HTTP simulado e payload registrado. Em 400% a viewport é 320×201 CSS px; os CTAs foram alcançados por rolagem vertical normal, sem exigir que estivessem na primeira dobra. Capturas físicas e JSON de ações estão em `.scratch/issue-53/evidence-zoom-actions/`; fixtures HTTP não provam SQL/RLS. Os cliques coordenados anteriores no toggle/logo/notificações também estão medidos em `evidence-zoom-capture-investigation/diagnostic.json`. Logs, capturas e limites, inclusive `test:db` já executado no banco local descartável e sem acesso remoto, estão no registro `.scratch/issue-53/testes-r2.md`. A revisão independente encerrou S1/T2/T3 e fingerprint; a nova evidência T1 ainda não recebeu revisão própria. Não se afirma homologação dos miolos explicitamente fora do escopo, notebook/SidebarRight móvel ou produto integral.

```bash
npm run test:e2e -- tests/e2e/platform-pages.spec.ts
npm run test:e2e -- --list
```

Falhas guardam screenshot/trace em `test-results/`; o relatório padrão fica em `playwright-report/`. Capturas de sucesso dos testes antigos não são comparação automática com baseline visual. `--list` apenas descobre casos, sem executar asserções.

## Issue 53 r3 — execução local e limites

Em 2026-11-23, contrato r3, implementação `r3-dev1`, branch `issue/53-responsividade`, base `1b371689ba81b20fc9c4aa34b808fa5dbb3ab976`: o pipeline final passou em lint, typecheck, **52 Vitest**, test:check, build e **146 E2E Chromium**. Os três casos novos do seletor passaram focalmente, e o arquivo `dashboard-responsive.spec.ts` completo passou 10/10 após sua última edição. O gate anterior de 143 casos e os 24 focais eram de outro snapshot e não foram usados para validar os três novos casos. A fixture do primeiro curso longo foi corrigida com módulo/aula próprios; o cenário 503 aguarda as retentativas sem retirar a verificação de erro. Produto e evidências T1/T2 não mudaram. Comandos, bytes do teste e logs finais: `.scratch/issue-53/gate-r3-final.md`; rastreabilidade geral: `testes-r3.md`. O manifesto `fingerprint-r3-final.json` identifica separadamente 16 arquivos executáveis, cinco documentos técnicos e o conjunto dos 21 caminhos atribuídos ao incremento; exclui alterações preexistentes exclusivas de r2, cache da CLI e artefatos locais. Identificar bytes não substitui comprovar sua execução. O manifesto do tester é separado e não representa o produto inteiro.

**Zoom nativo (T1): PASSOU** a 200% e 400%, com extensão MV3/`chrome.tabs.setZoom`, viewport efetiva 640×402/DPR2 e 320×201/DPR4. Foram operados notebook aberto/editado antes do zoom, ajustes geométricos, salvar, primeira/última página, erro de gravação com rascunho preservado e cancelamento; seletor vazio/erro/lista longa, curso/sala, SidebarRight, trilha, carrossel e CTA/intro individual sem iniciar revisão. Os 32 pares PNG/JSON finais usam captura física CDP 1280×804, não raster CSS recortado, em `.scratch/issue-53/evidence-zoom-actions-r3/`; nota `zoom-r3-final.md`. O pré-voo antigo tinha uma colisão de IDs na fixture: o curso alternativo duplicava o ID do inicial em 200%. A unicidade foi corrigida e verificada no roteiro; não foi demonstrado defeito de `src` por aquele pré-voo. Tentativas incompletas ficam preservadas como diagnóstico, não aprovação.

**Matriz/gestos (T2): PASSOU** em 11 cenários, com 24 pares PNG/JSON: Dashboard 320/768 nos contextos individual/sala/sem curso; SidebarRight longo com último conteúdo alcançável, Tab livre/Escape; arraste/resize reais, cancelamento confiável e resize da viewport interrompendo o gesto sem perder rascunho; roda compacta, Ctrl+wheel e extremos desktop liberados. Nota `t2-r3-final.md`, artefatos em `.scratch/issue-53/evidence-t2-r3/`. O reviewer encerrou T1/T2/T3/T4/T5 e a sugestão N1: recorte técnico aprovado localmente, sem bloqueadores abertos em Spec ou Normas.

Esses ensaios validam o cliente no recorte notebook/Dashboard, não a issue inteira. Fixtures HTTP não comprovam SQL/RLS/XP; SQL/live não são gates deste incremento sem alteração de persistência/autorização. Firefox/WebKit, dispositivos físicos e teclado virtual, CI, deploy e revisão humana/PR não foram executados. Os registros `.scratch/` são locais e não acompanham clones.

## Issue 53 r4 — Criar Curso

Em 2026-11-23, a implementação r4-dev1 passou no gate local da revisão 4. Os quatro casos novos verificam os editores em 320/390/768/1440px, resize/paisagem/sidebar sem escrita, operações de adicionar/remover, validação e falha HTTP preservando dados, e submissão dos quatro formatos com payload. O caso existente de criação como rascunho e o redirecionamento de visitante em `/criar-curso` também passaram sem alteração. O foco foi esta rota; não implica homologação de outras páginas, SQL/RLS, Firefox/WebKit ou dispositivos físicos.

Os quatro casos novos e a regressão existente passaram focalmente (5/5). Pipeline serial: lint, typecheck, **52 Vitest**, test:check, build e **150 E2E Chromium**, todos exit 0. Capturas de 320px, erro de dependência em 320px e 1440px foram inspecionadas. Comandos, hashes, logs e evidências locais: `.scratch/issue-53/testes-r4.md`.

## Issue 53 r5 — Caderno

Em 2026-11-24, na branch `issue/53-responsividade`, contrato r5 e implementação estável `r5-dev1`, foram acrescentados quatro cenários em `/caderno`: estante vazia/preenchida em 320/390/768/1440px e busca sem resultado; editor em resize/paisagem/sidebar sem escritas; busca/edição/salvamento com payload preservado, página final e “Nova página” operadas por teclado; proteção de rascunho e erro HTTP mantendo o conteúdo. A regressão existente de criação/salvamento/proteção também passou; total focal 5/5.

Pipeline serial executado em `codigo-base/`, todos exit 0: lint, typecheck, **52 Vitest**, test:check, build e **154 E2E Chromium** (16 arquivos). Capturas da estante e editor em 320/1440px, mais erro de salvamento em 320px, foram inspecionadas. Hash/bytes do novo teste, comandos, logs e PNGs estão em `.scratch/issue-53/testes-r5.md` e `.scratch/issue-53/evidence-r5/`. HTTP simulado não comprova SQL/RLS; não houve alteração de persistência/autorização, portanto testes de banco e jornada live não se aplicam. Firefox/WebKit, dispositivos físicos, CI, deploy e revisão humana/PR não foram executados.

## Issue 53 r6 — Perfil e demais páginas, sem CRUD

Em 2026-11-24, na mesma branch/base, o recorte agregado inclui Perfil, Amigos, Missões/detalhe, Notificações, Configurações, Catálogo, Ligas e detalhes aluno/educador de Salas. Três cenários compactos em `remaining-pages-responsive.spec.ts` cobrem as entradas em 320/1440px, painéis, resize de Mural/Configurações, erro de Perfil e cancelamento de exclusão, reaproveitando as regressões funcionais existentes.

Lint, typecheck, **52 Vitest**, test:check e build passaram; o E2E inicial encontrou setas móveis ocultas no Catálogo. Corrigido somente o CSS, foram repetidos build e E2E: **157/157 Chromium passaram**. Os demais gates permanecem válidos, sem repetição desnecessária. Capturas selecionadas foram inspecionadas, incluindo setas em 320/390px; detalhes, hashes finais, logs e falhas históricas estão em `.scratch/issue-53/testes-r6.md`. Comportamentos compartilhados de foco/Tab/Escape/fundo do Modal reutilizam a cobertura existente.

CRUD foi explicitamente excluído. Este é um gate local selecionado, não uma homologação integrada final: a conferência manual opcional do usuário não foi realizada. Sem nova campanha de zoom real/hardware/Firefox/WebKit, SQL/RLS/live, CI, deploy ou aprovação humana de PR. HTTP simulado não comprova autorização nem persistência real.

## Banco de dados atual e jornada real

Use **banco local descartável de ensaio**, com migrações numeradas e `supabase/seed.sql`. Não use produção. Com Docker iniciado:

```bash
npx supabase start -x studio,imgproxy,storage-api,realtime,edge-runtime,logflare,vector,supavisor,postgres-meta,mailpit
```

Forneça `SUPABASE_DB_URL` no ambiente do processo. Para a configuração local versionada, em PowerShell:

```powershell
$env:SUPABASE_DB_URL = 'postgresql://postgres:postgres@127.0.0.1:55322/postgres'
npm run test:db
npm run test:e2e:live
```

`test:db` executa **`test:issue42 && test:issue47 && test:read-models && test:empty-room && test:course-editor && test:xp-context && test:tutorial-enrollment`**, em série e interrompendo em falha. O [runner da issue 42](../codigo-base/supabase/testes-issue-42/run-harness.ts) executa `harness.sql`, `live-standings.sql`, `missions.sql` e `review-fixes.sql`. Habilita asserções PL/pgSQL, limita conexão/query e reverte os ensaios. O quarto script recebe a transação pelo runner. Há limpeza temporária de tabelas em alguns ensaios: rollback não elimina bloqueios/interferência durante a execução; mantenha o alvo isolado.

A [jornada real](../codigo-base/tests/live/local-study.spec.ts) usa [configuração própria](../codigo-base/playwright.live.config.ts), preview em 4175 e URL/chave da pilha **local**, obtidas sem imprimir segredos por `supabase status -o json`. Recusa API não loopback. Cadastra uma conta aleatória, faz login, matricula-se no curso do seed, responde uma aula, verifica XP/progresso após reload, lê missões e sai. Não usa interceptação HTTP ou sessão fictícia. Não gera traces de credenciais; mantém screenshots de falha. Sem backend local, falha explicitamente na preparação.

A jornada `local-study` deixa sua conta e atividade no banco descartável para diagnóstico. As jornadas de revisão usam fixtures próprias e as removem ao concluir, preservando dados preexistentes. Os testes SQL e as jornadas reais devem rodar sequencialmente. As suítes real e simulada também devem rodar sequencialmente, pois ambas escrevem `dist/`. `local-study` não exige `SUPABASE_DB_URL`; as jornadas de revisão exigem essa variável para preparar e conferir fixtures por conexão PostgreSQL local, além de usar Auth/PostgREST reais no navegador.

Os [ensaios complementares da issue 42](../codigo-base/supabase/testes-issue-42/) incluem fixtures e checagens de upgrade que exigem migração entre etapas, na mesma transação revertida. Entrega real do alerta e operação do cron não são comprovadas pelos testes de interface.

## Revisão de curso (issue 47)

O [runner da issue 47](../codigo-base/supabase/testes-issue-47/run-harness.ts), chamado por `npm run test:issue47`, executa o [harness SQL](../codigo-base/supabase/testes-issue-47/harness.sql) com rollback e regressões de concorrência em conexões independentes. Recusa alvo fora de `127.0.0.1:55322/postgres`, usa timeouts e saída não zero em falha, sem imprimir a URL/credenciais. Fixtures de concorrência precisam ser visíveis entre conexões: são exclusivas da execução, persistidas para o ensaio e limpas em `finally`. Isso não autoriza executar o gate sobre um banco pessoal só porque usa a mesma porta.

Antes do gate, confirme posse/isolamento do projeto e volumes, aplicação de `0001–0045` e seed. Banco restaurado de backup não é evidência de instalação limpa. Ensaie também instalação limpa e upgrade `0041→0042→0043→0044→0045`, sem apagar um alvo preexistente para fazê-lo parecer novo. Os [tipos](banco-de-dados/documentacao-bd.md#tipos-locais-da-revisão-de-curso) devem corresponder ao esquema ensaiado, sem restaurar definições remotas legadas à mão.

A configuração versionada usa `project_id = "athen-issue47"` para a pilha local descartável. Essa identidade é intencional: preserva os volumes do projeto `codigo-base` usado anteriormente e evita direcionar a jornada real a esse banco preexistente. Confirme os containers `supabase_*_athen-issue47`, a API em `127.0.0.1:55321` e o PostgreSQL em `127.0.0.1:55322` antes de executar os ensaios. Nomes diferentes isolam volumes, mas não portas; os dois projetos não podem estar ativos simultaneamente nas mesmas `553xx`. Nunca use reset ou remoção de volumes para resolver essa disputa de portas. A alteração é local ao CLI, sem aplicar migrações em um projeto remoto vinculado.

Critérios a evidenciar na versão final:

- **SQL/ACL:** elegibilidade por conclusões próprias de todas as aulas atuais; quotas `ceil(20% por módulo)`, sem teto global e com módulo vazio contribuindo zero; snapshots e respostas fixas; início idempotente por UUID; dados/RPCs alheios negados como anon/A/B, sem testar só como owner; grants efetivos de perfil, notificações e helpers.
- **Calendário/entrega:** uma agenda global, primeiro vencimento em sete dias, apenas a janela corrente, um curso escolhido uma vez por ocorrência; ausência de candidatos e recuperação dentro do prazo; rollout com data histórica nula, marco novo sem renovação; opt-out e falha de entrega sem bloquear bônus, nem ressorteio/reenvio por leitura/exclusão.
- **Resultado/prêmio:** amostra inteira, comparação exata de 70%, reprovação congelada seguida de nova intenção, um evento/+10 global por ocorrência; aprovações concorrentes com `awarded` e `already_awarded`; replay após prazo; saldo aditivo, rollback integral e ausência dos efeitos de aula/missões/temporadas.
- **Corridas reais:** tick×tick, mesmo request×mesmo request, respostas distintas×fechamento, aprovações simultâneas, primeiras conclusões e outra fonte de XP. Incluir conclusão de aula vazia com missão premiada × revisão bonificada para demonstrar a ordem corrigida em `0044`, além de aula com questões/upsert.
- **Componente/E2E simulado:** quatro tipos no mesmo `LessonModal`; intro não cria sessão; prática normal distinta do bônus; `pedido`/`sessao` na URL, reload/retry sem novo sorteio; reprovação→nova sessão→aprovação, resposta atrasada/troca de curso/sala, `already_awarded`, erro versus vazio e preservação de preferências. Cartão inferior direito com histórico isolado por usuário/curso, CTA único e bônus separado; ausência de cartão/abertura em salas. Fixtures HTTP não devem reproduzir o algoritmo SQL para “validá-lo”.
- **Jornada local real:** Auth/PostgREST/SQL, prática zero XP, aviso e bônus sem aviso no Dashboard, reprovação/retake/pagamento/reload e recusa de outra conta. Apenas a conexão privilegiada do ensaio ajusta a âncora de fixture; credencial de autoridade não vai ao navegador.
- **Acessibilidade/visual:** entrada/contenção/devolução de foco, Tab/Shift+Tab/Esc, clique interno/fundo, estados ocupados/erro/retry e capturas em **390×844 e 1440×900**, com rolagem, contraste e redução de movimento.

Regressões adicionais: [layout do cartão](../codigo-base/tests/e2e/dashboard-review-layout.spec.ts) compara a geometria da trilha/carrossel com e sem o modificador do cartão e verifica ausência de scroll desktop/sobreposição. [Limpeza de notificações](../codigo-base/tests/e2e/notifications-cleanup.spec.ts) cobre remoção individual/lidas, persistência, falha/retry e aviso novo preservado. O harness SQL verifica períodos sobrepostos e exclusão própria/alheia sem alterar prêmio ou reenviar; a jornada real de aviso reproduz duas simulações, remoção individual, limpeza em lote e histórico após excluir.

**Verificação local em 2026-11-16:** contrato revisão 4, diff 9 sobre `3d22c6a`, branch `issue/47-revisao-esporadica`. Lint, tipos, 32 testes Vitest, tipos dos testes, build, 94 E2E simulados, `test:db` (issues 42 e 47) e quatro jornadas reais passaram com exit 0. Os ensaios incluem corridas reais, bloco de rollout extraído da migração versionada, opt-out, falha de aviso, prêmio único, rollback e acesso por outra conta. A regressão autenticada comprova que conclusões exclusivamente de sala não autorizam revisão normal/bonificada. O cron local registrou 13 execuções `succeeded`; isso não comprova operação no destino remoto. A instalação limpa e a aplicação incremental até 0044 foram registradas na etapa anterior; nesta correção foi aplicada incrementalmente a 0045, sem reset. CI, Preview, migração remota, revisão humana e deploy não foram executados ou aprovados por esses resultados.

Execute pipeline, gate SQL e jornadas em série conforme a coordenação: `build`/E2E/live compartilham `dist/`; SQL/live compartilham o banco. Não rode dois ensaios concorrentes sobre o mesmo alvo. Ao acrescentar testes de revisão, confira as fixtures do Dashboard/Notificações/Configurações que agora recebem RPCs adicionais.

## Material SQL legado

`npm run test:db:legacy` preserva o menu antigo de `supabase/testes/` para consulta histórica. Ele usa tabelas antigas, resolve SQL pelo diretório atual, persiste mudanças e não propaga todas as falhas corretamente. **Não é gate do esquema atual nem integra a CI.** Seu detalhamento e limitações estão no [mapa](mapa-dos-testes.md).

## Automação

O GitHub Actions executa, em eventos elegíveis:

O workflow também aceita disparo manual (`workflow_dispatch`) sobre uma referência selecionada, executando os mesmos jobs. Isso permite validar a revisão exata da entrega quando o evento automático de PR não inicia uma execução.

1. `quality`: lint, tipos, Vitest, tipos dos testes e build.
2. Após `quality`, `e2e`: os casos simulados descobertos pelo Playwright.
3. Também após `quality`, `integration`: Supabase descartável, harness SQL e jornada real; encerra a pilha mesmo em falha.

Os gatilhos e artefatos estão no [workflow](../.github/workflows/ci.yml). A integração de `test:issue47` em `test:db` não comprova sucesso do job; aprovação remota depende da execução do workflow.

O job `integration` fornece `SUPABASE_DB_URL` da pilha descartável local tanto ao harness SQL quanto às jornadas reais de revisão, que também precisam preparar e conferir fixtures PostgreSQL.

A Vercel tem apenas [rewrite de rotas versionado](../codigo-base/vercel.json), sem comando de testes declarado. Configuração de Preview/build no painel não foi inspecionada. Um build de hospedagem não equivale à execução das suítes.

## Mudanças exclusivamente documentais

Confira links e caminhos locais, comandos contra o manifesto e afirmações contra as fontes. Relate separadamente leitura, descoberta de testes e execução das asserções. Não execute novamente todo o pipeline apenas para alterar texto sem efeito no código.
