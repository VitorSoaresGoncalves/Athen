# Athen

Plataforma colaborativa de aprendizagem gamificada, desenvolvida na UC de Engenharia de Software. Reúne cursos, aulas com questões, salas de aprendizagem, recursos sociais e cadernos de anotações.

## Começar

- **Agentes de desenvolvimento:** leia [AGENTS.md](AGENTS.md).
- **Executar a aplicação:** siga [Execução local](#execução-local).
- **Encontrar documentação:** consulte o [índice por assunto](#documentação).
- **Entender o produto:** consulte a [visão do projeto](docs/definicao-do-projeto.md) e o [glossário](GLOSSARY.md).

## Estrutura

| Caminho | Conteúdo |
| --- | --- |
| `codigo-base/` | Aplicação React/TypeScript, configurações, testes e SQL do Supabase |
| `docs/` | Referências atuais, regras de desenvolvimento e material histórico identificado |
| `.agents/skills/` | Skills versionadas, compartilhadas por todas as ferramentas |
| `.opencode/` | Especificações do time de agentes e comando de entrega |

A [arquitetura atual](docs/arquitetura.md) explica como o cliente web acessa o Supabase. Dependências e comandos executáveis ficam em [package.json](codigo-base/package.json); a instalação reproduzível usa o lockfile da aplicação.

## Execução local

Use Node.js 22.12.x, a versão configurada no [CI](.github/workflows/ci.yml), e npm. Docker é necessário para executar os ensaios com Supabase local.

Na raiz do repositório:

```sh
cd codigo-base
npm ci
```

Crie `codigo-base/.env.local` a partir de [`.env.example`](codigo-base/.env.example) e configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` para o ambiente desejado. Essas duas variáveis são consumidas pelo [cliente](codigo-base/src/lib/supabase.ts); as variáveis `SUPABASE_TEST_*` do exemplo pertencem aos scripts administrativos.

Execute os comandos abaixo em `codigo-base/`:

```sh
npm run dev
```

Abra o endereço informado pelo Vite. Para gerar e conferir a versão de produção:

```sh
npm run build
npm run preview
```

`npm ci` executa o `prepare`, que configura os hooks do Husky. As referências de agentes ficam em `AGENTS.md` e `.agents/`; `.opencode/` mantém os perfis e o comando `/deliver`, conforme o [protocolo do time](docs/agents/time-opencode.md).

### Cadastro e login com Google

O Google Identity Services confirma a identidade antes da criação da conta no Supabase. Contas novas escolhem nome de usuário e cargo em um popup; contas existentes entram sem modificar o perfil. O endpoint [google-auth.ts](codigo-base/api/google-auth.ts) verifica o token e cria a conta com os metadados que o trigger existente já consome. Não há migração de banco.

Configure no ambiente da Vercel (com diretório raiz `codigo-base`):

- `VITE_GOOGLE_CLIENT_ID`: Client ID web do Google, igual ao configurado no provedor Google do Supabase. É público e precisa estar disponível no build.
- `SUPABASE_SERVICE_ROLE_KEY`: chave administrativa do mesmo projeto Supabase, exclusivamente no servidor; nunca usar prefixo `VITE_`.
- `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`: configuração já usada pela aplicação. `SUPABASE_URL` pode substituir a URL no servidor.
- `APP_ORIGIN`: origem exata de um domínio personalizado, quando necessário. As origens `https://VERCEL_URL` e `https://VERCEL_PROJECT_PRODUCTION_URL` são aceitas automaticamente.

No Client ID do Google Cloud, autorize as origens JavaScript usadas pela aplicação (produção e desenvolvimento). Mantenha o provedor Google habilitado no Supabase com a verificação de nonce ativa. O fluxo usa [ID tokens](https://supabase.com/docs/guides/auth/social-sign-in/auth-google), não precisa de um novo callback OAuth e não envia a chave administrativa ao navegador.

Em desenvolvimento, adicione as variáveis a `.env.local` e configure `APP_ORIGIN` para a origem exata exibida por `npm run dev` (exemplo: `http://localhost:5173`). O Vite serve o mesmo handler em `/api/google-auth`. `npm run preview` serve somente os arquivos estáticos; para testar o endpoint de produção use a Vercel. Após mudar variáveis públicas, refaça o build/deploy.

Novos cadastros Google aceitam Gmail e Google Workspace, para os quais o Google comprova a propriedade atual do endereço; outros endereços recebem orientação para usar cadastro por e-mail. Identidades Google já vinculadas são reconhecidas pelo `sub`. Essa distinção segue a [orientação do Google](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token). Contas existentes não têm cargo corrigido por esse fluxo: alterações administrativas continuam separadas.

Sem Client ID, o acesso Google fica indisponível com mensagem e o cadastro por e-mail continua disponível. Sem credencial de servidor ou com falha de verificação, o endpoint recusa o pedido sem autorizar criação automática com valores padrão. O token Google e o nonce ficam apenas em memória até concluir/cancelar o popup, sem URLs ou armazenamento persistente.

### Estado local do Supabase

Versione `config.toml`, as migrações numeradas e os seeds necessários à reprodução do ambiente. A pasta `codigo-base/supabase/.temp/` contém estado interno local do CLI, incluindo metadados de vínculo e cache de versões; ela fica ignorada e fora do versionamento. Essa separação segue a [documentação do Supabase](https://supabase.com/docs/guides/local-development/cli-workflows#the-supabase).

O cliente web usa as variáveis de ambiente, não essa pasta. O vínculo do CLI é específico de cada máquina. Apagar `.temp` pode exigir refazer o vínculo e recriar seus caches; para limpar apenas a entrega Git, mantenha a pasta local. Consulte o [guia do banco](docs/banco-de-dados/documentacao-bd.md) antes de operar migrações ou ambientes remotos.

## Validação

Execute em `codigo-base/`:

```sh
npm run lint
npm run typecheck
npm run test:run
npm run test:check
npm run build
npm run test:e2e
```

O Playwright exige Chromium, instalado por `npx playwright install chromium`. O E2E padrão usa HTTP simulado e não valida regras SQL. `test:db` e `test:e2e:live` usam o Supabase local descartável e têm preparação própria. Os alvos, a sequência e os limites estão em [Testes e validações](docs/testes.md).

## Documentação

As referências técnicas descrevem o código versionado; registros de execução identificam separadamente data e ambiente. Use a referência do assunto para desenvolvimento e os materiais históricos para contexto.

| Assunto | Referência |
| --- | --- |
| Instruções para agentes | [AGENTS.md](AGENTS.md) |
| Processo de colaboração com IA | [Fluxo de trabalho](docs/fluxo-de-trabalho-ia.md) |
| Time e entrega pelo OpenCode | [Protocolo do time](docs/agents/time-opencode.md) |
| Commits, branches e nomes | [Convenções](docs/convencoes.md) |
| Estrutura e fluxo de dados | [Arquitetura atual](docs/arquitetura.md) |
| Tecnologias e configuração | [Tecnologias](docs/tecnologias-utilizadas.md) |
| Identidade visual | [Guia de estilos](docs/estilo-padrao.md) |
| Layout e acessibilidade móvel | [Responsividade](docs/responsividade.md) |
| Banco, permissões, XP e migrações | [Banco atual](docs/banco-de-dados/documentacao-bd.md) |
| Métricas e leituras de salas | [Estatísticas de sala](docs/banco-de-dados/estatisticas-sala.md) |
| Verificações e resultados | [Testes e validações](docs/testes.md) |
| Cobertura e runners | [Mapa dos testes](docs/mapa-dos-testes.md) |
| Vocabulário do produto | [Glossário](GLOSSARY.md) |
| Tipos de atividade | [Tipos de questão](docs/tipos-de-questao.md) |
| Visão do produto | [Definição do projeto](docs/definicao-do-projeto.md) |
| Dados opcionais de demonstração | [Dados de demonstração](docs/dados-demonstracao.md) |
| Decisões de missões, ligas e PAC | [Respostas do guia](docs/respostas-guia-desenvolvimento-missoes-ligas-e-pac.md) |
| Trabalho local das skills | [Tracker](docs/agents/issue-tracker.md), [triagem](docs/agents/triage-labels.md) e [domínio](docs/agents/domain.md) |
| Registro didático de uma entrega | [Registros de aprendizado](#registros-de-aprendizado) |

### Manutenção da documentação

Atualize a referência responsável quando alterar comportamento ou configuração. Use manifesto, lockfile e scripts como fonte dos comandos e dependências. Diferencie regra atual, proposta e registro histórico; uma captura ou resultado datado não comprova o estado atual. Ao remover ou consolidar um arquivo, atualize os links que apontavam para ele.

## Diagrama de arquitetura

O diagrama abaixo reproduz a [fonte Mermaid atual](docs/diagramas/arquitetura-atual.mmd). Ao atualizar essa fonte, atualize também este bloco. Consulte a [documentação de arquitetura](docs/arquitetura.md) para os detalhes.

```mermaid
flowchart TB
  classDef client fill:#f3eefb,stroke:#54318c,color:#352044;
  classDef data fill:#ffeb99,stroke:#a486d5,color:#54318c;
  classDef remote fill:#f3f4f6,stroke:#6b7280,color:#111827;

  subgraph Client["Client — codigo-base/ (Vite + React + TS)"]
    SPA["React SPA — Main.tsx / Hub.tsx"]:::client
    Guard["ProtectedRoute + SupabaseConnect.tsx<br/>verificação de sessão no navegador"]:::client
    Pages["Telas React<br/>estado e composição dos dados"]:::client
    Cache["SidebarLeft<br/>cache próprio de perfil"]:::client
    Repos["repositories.ts + supabase.ts<br/>consultas, RPCs e SDK tipado"]:::data
    SPA --> Guard
    Guard -->|"rotas internas"| Pages
    SPA -->|"rotas públicas"| Pages
    Pages --> Repos
    Cache --> Repos
    Guard -->|"sessão via SDK"| Repos
  end

  subgraph Supabase["Supabase — backend gerenciado"]
    Auth["Auth / GoTrue"]:::remote
    REST["PostgREST API<br/>tabelas, views e chamadas RPC"]:::remote
    Storage["Storage — avatares<br/>avatar e banner no bucket avatars"]:::remote
    subgraph Database["PostgreSQL — migrações numeradas"]
      Rules["RLS policies + RPC + triggers<br/>políticas e funções SQL no banco"]:::data
      DB[("Dados persistidos")]:::remote
      Rules --> DB
    end
    Edge["Edge Functions"]:::remote
    Auth --> DB
    REST --> Rules
    Edge -->|"acesso a dados"| DB
  end

  subgraph External["Integrações externas"]
    Google["Google OAuth"]:::remote
    SMS["SMS provider (OTP)"]:::remote
    SMTP["Resend SMTP"]:::remote
    Mail["E-mail do destinatário — Gmail"]:::remote
    SMTP -->|"entrega de e-mail"| Mail
  end

  subgraph CI["CI/CD — .github/workflows/ci.yml"]
    GH["GitHub Actions"]:::remote
    Checks["Lint, tipos, testes, build e E2E"]:::data
    CLI["Supabase CLI / migrações"]:::data
    GH --> Checks
  end

  Repos --> Auth
  GoogleSignup["Cadastro Google — endpoint Node na Vercel<br/>verifica ID token e cria conta com nome/cargo"]:::data
  Pages -->|"Google Identity Services"| Google
  Pages -->|"ID token + perfil"| GoogleSignup
  GoogleSignup -->|"JWKS: verifica identidade"| Google
  GoogleSignup -->|"Auth Admin: criação com metadados"| Auth
  Repos --> REST
  Pages -->|"Auth e Storage diretos via SDK"| Repos
  Repos --> Storage
  Auth -->|"OAuth"| Google
  Auth -->|"OTP"| SMS
  Auth -->|"e-mails de autenticação"| SMTP
  Edge -->|"envio de e-mail"| SMTP
  CLI -->|"aplicação de migrações"| Rules
```

### Diagramas e histórico

O diagrama atual representa o cliente React, o SDK, os serviços Supabase, integrações externas e CI/CD. O estado local pertence às telas e à sidebar. A fonte [arquitetura-atual.mmd](docs/diagramas/arquitetura-atual.mmd) e o bloco acima devem permanecer sincronizados.

| Material | Status e uso |
| --- | --- |
| [Diagrama v1](docs/diagramas/athen-arch-diagram-v1.mmd) e [JPG](docs/diagramas/athen-arch-diagram-v1.jpg) | Retrato antigo com pendências da sprint03 |
| [Diagrama v2](docs/diagramas/athen-arch-diagram-v2.mmd) e [PNG](docs/diagramas/athen-arch-diagram-v2.png) | Versão anterior com TanStack Query, diferente do checkout atual |
| [Exportação v3 SVG](docs/diagramas/athen-arch-diagram-v3.svg) e [texto](docs/diagramas/athen-arch-diagram-v3.txt) | Artefatos anteriores; conferir contra a fonte atual |
| [Notas do banco legado](docs/historico/banco-de-dados-legado.md) | Modelo antigo, diferente do SQL numerado atual |
| `docs/sketch-dashboard/`, `docs/sketch-amigos/` e `docs/video-ideia-layout-perfil.mp4` | Esboços e referências de concepção |
| `docs/dashboard/`, `docs/pagina-amigos/` e `docs/pagina-notebook/` | Capturas de snapshots anteriores |
| Imagens e PDF de `docs/banco-de-dados/` | Artefatos de modelagem; equivalência com o SQL atual precisa ser conferida |

As imagens antigas não são renderizações da fonte atual. Ao exportar um novo diagrama, vincule a imagem à fonte correspondente e atualize este índice.

## Registros de aprendizado

Os registros em `docs/aprendizado/issues/` explicam entregas a partir do diff final e das evidências. O [educator](.opencode/agents/educator.md) segue o [protocolo do time](docs/agents/time-opencode.md).

| Registro | Conteúdo |
| --- | --- |
| [Issue 47](docs/aprendizado/issues/issue-47-revisao-esporadica.md) | Revisão de curso, prática/bônus, autoridade do servidor e idempotência |
| [Issue 53](docs/aprendizado/issues/issue-53-responsividade.md) | Responsividade e validação por incrementos |
| [Auditoria de interface](docs/aprendizado/issues/solicitacao-auditoria-interface.md) | Landing, conta móvel, notebook e pendências de cursos, salas e tags |
| [Cursos, salas e tags](docs/aprendizado/issues/solicitacao-cursos-salas-tags.md) | Editor, aulas vazias em salas, tags e seletor de cursos |
| [Fluxo develop e sprint05](docs/aprendizado/issues/solicitacao-fluxo-develop-sprint05.md) | Organização das branches e referências do processo |
| [Checkout principal do OpenCode](docs/aprendizado/issues/solicitacao-fluxo-opencode-worktree-principal.md) | Contrato operacional do time |

### Como escrever um registro

- Use um arquivo `issue-<numero>-<slug>.md` por issue, com o identificador real. Para solicitação sem número, use `solicitacao-<slug>.md` e declare a origem.
- Atualize o mesmo registro ao corrigir a entrega. Identifique data, base Git e revisão do diff quando ainda não houver commit.
- Declare o estado como final quando a entrega estiver validada localmente, ou parcial quando houver critério/validação pendente. PR, aprovação humana e deploy têm estados próprios.
- Comece com origem, data, estado e referência do código. Desenvolva problema, solução e motivo, dois a quatro conceitos, caminho dos dados, verificação e uma atividade curta de exploração quando ela trouxer aprendizado útil.
- Explique os conceitos no primeiro uso e vincule-os ao código real. Em geral, 400–800 palavras bastam para uma funcionalidade; adapte à complexidade. Use trechos curtos correspondentes à revisão analisada e links para evidências, em vez de copiar logs.

Esses registros são históricos. As regras atuais estão nas referências da seção [Documentação](#documentação). Agentes consultam o registro pertinente à tarefa, sem carregar todo o diretório no contexto.
