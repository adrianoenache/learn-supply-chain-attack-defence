# TODO

Open work for the current cycle (v1.2.0). The full history of completed
phases, releases, and decisions lives in [CHANGELOG.md](../../CHANGELOG.md),
[DECISIONS.md](./DECISIONS.md), and [plan-history.md](./plan-history.md).
See [PLAN.md](./PLAN.md) for execution order.

Priorities: `P0` (critical/blocking) → `P1` (important) → `P2` (improvement)
→ `P3` (experimental / post-release).

**Spec de 3 campos (P0/P1):** itens P0/P1 carregam no corpo a spec mínima
antes da execução — **Faz:** o que a mudança faz · **Prova:** como sabemos
que funciona · **Não quebra:** o que deve permanecer intacto. **Ciclo de
vida** (`.github/instructions/spec-lifecycle.instructions.md`): a PR responde
a **Prova** com evidência real (comandos + resultados), e a spec concluída
é arquivada — sai daqui; o registro durável é o shard no plan-history.

> **Regra de higiene (2026-11-12):** uma seção datada ("Próximos passos de
> <data>", "Fila de <data>") morre quando seu último item fecha — ela nunca
> se acumula. Itens concluídos saem do arquivo; o registro fica no
> CHANGELOG/PLAN § Histórico.

---

## Fase AI-6 — Revisão integral da infraestrutura de IA

Primeiro trabalho do Copilot Fusion na retomada em janeiro de 2027.
Pré-requisito para S.1 e para as demais iniciativas estruturais do roadmap.

- [ ] **(P1) AI-6 — Revisar a infraestrutura de IA arquivo por arquivo,
  linha por linha.**
  - **Faz:** inventariar todos os arquivos versionados em `.github/` e
    todos os arquivos que implementam, testam ou documentam a infraestrutura
    de IA fora desse diretório. Incluir **toda a documentação relacionada à
    IA**, independentemente do diretório, e seus pares EN/PT-BR. Executar
    nesta ordem:
    1. **AI-6.1 — Inventário e recuperação de contexto.** Fixar o commit
       base. Conferir instruções de entrada, handover, fontes vigentes e
       referências resolvíveis. Corrigir o alias `AIP` nas instruções
       operacionais que o apresentam como caminho.
    2. **AI-6.2 — Customizações ativas.** Revisar instruções, skills, agentes,
       índices gerados e testes. Conferir descoberta, escopo, sobreposição e
       ferramentas disponíveis.
    3. **AI-6.3 — Execução e adoção.** Revisar hooks, observabilidade,
       fixtures, templates portáveis, scaffold e discovery. Distinguir
       avisos, bloqueios e limites do ambiente testado.
    4. **AI-6.4 — Memória e documentação.** Revisar ADRs, lições, histórico,
       atribuição e toda a documentação relacionada à IA e à adoção da
       infraestrutura. Distinguir política vigente de registro histórico.
    5. **AI-6.5 — Prova e encerramento.** Consolidar as evidências e revisar
       novamente os arquivos alterados durante a fase. Corrigir bloqueadores
       e dar destino aos demais achados. Testar a recuperação de contexto
       numa sessão nova, sem depender de memória anterior.
  - **Prova:** uma matriz única cobre 100% do inventário com veredito e
    evidência por arquivo. Confrontar alegações com implementação e testes
    em todas as etapas. Mostrar casos permitidos e rejeitados para os
    controles críticos. Pelo menos uma superfície recebe revisão de outra
    família de modelos. Registrar o ambiente testado e demonstrar que a
    sessão nova encontra as fontes vigentes e reconstrói o estado do
    projeto. Busca textual e testes de sanidade não substituem leitura
    linha por linha.
  - **Não quebra:** manter os gates existentes, a portabilidade no escopo
    suportado e os registros históricos. Manter separada a revisão
    integral da documentação humana na cadência pré-release existente.
    Não iniciar a Fase S antes de encerrar AI-6.

## Fase S — Proveniência verificável de releases

Iniciar somente após AI-6. O Scorecard de 2026-12-11 registrou **6,9 geral
e Signed-Releases 0/10**. As quatro releases anteriores entram no check:
cada uma tem um SBOM anexado. **A meta estratégica ≥ 8,0 não é critério de
aceite da fase.** Ver a análise no
[ADR de AI-6 e da Fase S](./decisions/2026-12/2026-12-11-ai-audit-before-release-provenance.md).

- [ ] **(P1) S.1 — Proveniência no pipeline de release.**
  - **Faz:** atualizar o workflow e o checklist de release para gerar os
    assets versionados, o SBOM e a proveniência SLSA no mesmo fluxo, com
    GitHub Artifact Attestations e Sigstore keyless. Preparar os assets e o
    bundle de proveniência verificável (`.intoto.jsonl`) para publicação.
    Avaliar releases imutáveis pela proteção de tags e assets, não pela nota.
  - **Prova:** um ensaio sem publicar release gera os assets e o bundle.
    `gh attestation verify` valida os bytes dos assets, o repositório, o
    workflow e o ref/commit esperado. Registrar comandos, resultados e
    identidade da execução. A comprovação sobre os assets públicos fica
    em S.2, não no fechamento do P1.
  - **Não quebra:** manter os gates e o checklist de release, a publicação
    sob controle do mantenedor e as tags e releases históricas intactas.
- [ ] **(P2) S.2 — Verificar a primeira release pública e medir.** Após a
  primeira release produzida pelo pipeline, baixar os assets publicados,
  verificar suas atestações e reprocessar o Scorecard. Registrar a versão
  do avaliador, as releases consideradas, Signed-Releases e a nota geral.
  Julgar o resultado pelo que a evidência mostra, não por uma nota mínima.
- [ ] **(P3) S.3 — Avaliar releases históricas.** Decidir após S.2 se vale
  gerar e anexar proveniência verificável para reconstruções das releases
  v1.0.0–v1.2.0. Identificar qualquer reconstrução como posterior e não
  atribuir a atestação ao build original. Não reescrever tags nem anexar
  artefatos apenas para elevar a nota.
- [x] **Branch-Protection 4/10 — decisão (2026-12-11):** não exigir
  approvals/last-push-approval em um projeto solo. Reavaliar se o modelo
  de revisão mudar. Registrado no ADR de 2026-12-10 sobre o Scorecard.
- [x] **Code-Review 0/10 — decisão (2026-12-11):** estrutural de projeto
  solo; não criar processos artificiais. Mesmo ADR.

## Roadmap — Fase M (alvo v1.2.0)

Dogfooding **iniciado em 2026-12-04**: defesas instaladas no blueprint Astro
7.4 do mantenedor (suite adotada 633/633, pre-commit 12/12, CI com 9 jobs
independentes + deploy no Pages). Achados já corrigidos: PRs #91–#97.

### Achados do dogfooding M.2 (2026-12-04) — backlog

Todos os achados foram corrigidos (PRs #91–#104) e o relatório foi escrito
(`docs/{en,pt-BR}/dogfooding-m2-report.md`).

### Itens principais

- [x] **M.2** `tools/create-defended-project.js`: scaffolding de projeto
  zerado com defesas completas — **entregue 2026-12-05**: package.json com
  engines exatas + scripts/pins lidos do repo (nada hardcoded), toolset via a
  mesma `FILES_TO_COPY` do instalador, manifesto com hashes finais, hash do
  hook no `.sca-defence.config.json`, `--dry-run`/`--force` (templates do
  GitHub). Dogfooding: `lscad-test-new-project-from-scratch` — suite adotada
  646/646, pre-commit 12/12, CI de 7 jobs verde no primeiro run. A opção de
  infra de AI ficou para a M.3.
- [~] **M.3** Scaffolding exclusivo da infra de AI (`.github/`) para projetos
  zerados ou em andamento — **M.3.1 entregue 2026-12-07**:
  `tools/scaffold-ai-infra.js` + `tools/templates/ai-infra/` (pacote portável
  em camadas: núcleo para qualquer projeto Node + camada de defesas
  auto-detectada por script `defence:*` ou forçada com `--with-defences` —
  as 10 skills que orquestram os gates + os hooks ligados às defesas).
  Dogfooding no `lscad-test-new-project-from-scratch` (núcleo + camada de
  defesas: 12 skills, 7 hooks; suite 646/646, pre-commit 12/12).
  **M.3.2 entregue 2026-12-08**: `tools/ai-infra-discovery.js` — discovery
  de tecnologias por evidência + geração calibrada com MANAGED-block +
  relatório consultivo de lacunas. Dogfooding nos 3 contextos: toolkit
  (Node+Shell, preserva, 0 gaps), lscad-test (Node+Shell, 2 instructions),
  Astro (Astro+TS+Node+Shell, 4 instructions).   **Resta:** ~~a avaliação do
  marketplace do VS Code como canal de distribuição~~ — **avaliada e deferida
  (ADR 2026-12-08)**: o formato Agent Plugins 1.0 é real, mas hooks/agents são
  client-specific, um plugin não instala gates de supply-chain (o diferencial
  do projeto), e entrar num marketplace público com um produto CommonJS não
  compensa enquanto a migração ESM está sob avaliação (ADR 2026-12-02).
  Revisita quando o formato suportar hooks/agents como padrão E a avaliação
  ESM estiver resolvida.

## Manutenção

- [ ] **(P2, recorrente — pré-release)** Revisão integral das superfícies
  previstas no [ADR de cadência](./decisions/2026-12/2026-12-06-review-cadence-code-and-docs.md):
  infraestrutura de IA, gates e documentação humana. Ler linha por linha e
  reportar veredito por arquivo. AI-6 é a revisão extraordinária da transição;
  não substitui esta cadência.
  Origem: o review completo de 2026-12-06 pegou 10 achados invisíveis às
  varreduras por padrão (drift semântico, snippets quebrados em docs,
  referências stale, números congelados). Executar com a regra
  "Review Requests" do copilot-instructions.
- [x] **(P2)** `actions/setup-node` atualizado para 7.2.0 via dependabot
  (PR #129, mergeada 2026-12-07) — o item da PR #44 (7.1.0, fechada sem
  merge) foi resolvido pelo canal de dependabot, não pelo fluxo manual.
- [ ] **(P2)** Revisão editorial STE100 da documentação bilíngue: a convenção
  `controlled-writing.instructions.md` (2026-12-05) é obrigatória para texto
  voltado à AI; aplicar o mesmo espírito (termos únicos, frases curtas,
  imperativos) aos docs para humanos (`docs/{en,pt-BR}/`), em passes por
  seção, sem quebrar os pares EN/PT. Avaliar primeiro numa página piloto e
  medir o ganho antes de varrer tudo.
- [x] **(P2)** Revisão VS Code 1.149 + 1.149.1 + 1.150 — **concluída
  2026-12-09**: seção nos ai-guidelines EN/PT. 1.149.1 = 5 fixes de
  segurança (4 em superfícies de agente — validam o modelo de contenção
  hooks-enforce); 1.149 = editor de model routers + detecção de segredos
  no `/security-review` (preview); 1.150 = **sessões multi-root** com caveat
  (instructions só carregam da pasta default — relevante ao dogfooding
  multi-repo), sandbox profiles default-on + reparo Linux. Zero mudanças
  estruturais na infra `.github/`. Lembrete registrado: Local harness
  removido em 2027-02.
- [ ] **(P3)** Análise de otimização do CHANGELOG.md: fora do formato
  shardado (padrão de ecossistema), mas avaliar se cabe um padrão mais
  estrito de escrita (seções fixas, uma linha por mudança, link para PR).

## Fase AI-5 — Reviews multi-AI + atribuição (alvo v1.2.x)

Origem: preparação para Copilot Fusion (2026-12-14) + o "critic on a
different model family" do Cowork, formalizado com evidência persistida.
Decisão do mantenedor (2026-12-01).

- [x] **AI-5.1 (P1)** `ai-reviews/` versionado + template rígido —
  **entregue 2026-12-01**: `README.md` (regras + como a infra consome),
  `TEMPLATE.md` rígido (frontmatter + 6 seções fixas), `TRACKING.md`
  (vereditos accept/reject/defer por sugestão) e um report de exemplo
  format-proving (`2026-12-01-kimi-k3.md`) com vereditos já registrados.
  Modelos Fusion listados: Kimi K3, MAI Code 2, MAI Code 2 Flash,
  GPT-6.2 Astra, GPT-6.2 Sol.
- [x] **AI-5.2 (P2)** Atribuição por AI — **entregue 2026-12-01**: seção
  **AI Attribution** no PR template + trailer `AI-Model: <modelo>` em
  commits (convenção em delivery-choreography.instructions.md) + seção nos
  ai-guidelines EN/PT com os slugs definidos em `ai-reviews/README.md`.
- [x] **AI-5.3 (P2)** Validação `.github/ai/` — **concluído 2026-12-01:
  NÃO migrar.** Verificado contra a referência oficial do VS Code 1.148: a
  descoberta é por path fixo de primeiro nível (`.github/instructions/**`,
  `.github/agents/`, `.github/skills/` padrão aberto, `.github/hooks/`,
  `.github/copilot-instructions.md`); os settings de relocamento estão
  deprecated e não são herdados pelo Copilot CLI/app. Migrar quebraria a
  portabilidade cross-harness. A organização segue pela `.github/ai-planning/`
  (arquivos lidos por conteúdo). ADR 2026-12-01.

## Organização de arquivos (alvo v1.2.x)

- [x] **P2 — `.github/ai-planning/`** — **concluído 2026-12-01** (PR #83):
  PLAN.md, plan-history.md, TODO.md, DECISIONS.md, PROJECT_STATUS_REPORT.md
  e `ai-reviews/` consolidados em `.github/ai-planning/`; todas as
  referências atualizadas (skills, agents, instructions, hooks de runtime,
  docs EN/PT, árvores do architecture). Lição registrada: cache de md-links
  mascarou links quebrados que o CI pega a frio.
- [x] **P2 — package.json → `.sca-defence.config.json`** — **concluído
  2026-12-02**: as 10 chaves custom movidas; package.json 201 → 91 linhas
  (só name/scripts/engines/deps). `config.js` lê defaults ← package.json
  (fallback legado) ← `.sca-defence.config.json` (primário) ←
  `.defence.config.json` (override reservado). O instalador lê a fonte do
  novo arquivo (com fallback) e o copia para o adotante (FILES_TO_COPY +
  manifest). Docs EN/PT (architecture, troubleshooting) atualizadas.
  Descoberta: `.defence.config.json` nunca existiu como arquivo — era um
  path reservado para override opcional.
- [x] **P2 — Revisão VS Code 1.147 + 1.148 (conjunta)** — **concluída
  2026-12-01**: seção nos ai-guidelines EN/PT. Releases de produtividade de
  sessão, zero breaking changes; sandbox profiles (1.148) ligados ao P3
  sandbox OS-level e ao ADR do Permission Model; model routers ligados à
  convenção AI-Model: (AI-5).

## Node.js LTS 26.x (piso) — data explícita

- [ ] **P2 — Subir o piso de engines para Node 26.x** — **executável a
  partir de 2027-10** (quando Node 24.x entra em Maintenance LTS), não
  atrelado a uma versão de release. O CI já valida 26.x continuamente
  (dual-line); até lá, adotantes em 24.x (LTS até abr/2028) não são cortados.
  - **Faz:** `engines.node` → `>=26.x` + `.nvmrc` + docs; avaliar npm bundled.
  - **Prova:** CI dual-line verde; `defence:check-engines` no novo piso.
  - **Não quebra:** nada antes de 2027-10; o piso 24.x permanece.

## Referências conceituais (abstração, sem novas dependências)

- [x] **P2 — OpenSpec: ciclo de vida da spec** — **concluído 2026-12-05**:
  convenção `spec-lifecycle.instructions.md` fecha o loop (a PR responde
  Prova com evidência; spec concluída é arquivada no plan-history). Sem
  instalação — convenção documentada, como decidido.
- [x] **P3 — CAISI AI Agent Containment + STE100 em references.md** —
  **concluído 2026-12-02** (EN/PT, com notas de abstração: containment valida
  a fronteira APPA/hooks; STE100 inspira a convenção de escrita controlada).
  containment de agentes (valida nossa fronteira APPA/hooks) e escrita
  técnica controlada (menos ambiguidade em instructions). Referência EN/PT;
  convenção de escrita controlada nas instructions como follow-up.

## Fase Q — Code Quality sem ferramenta de terceiro (alvo v1.2.x)

Origem: revisão da proposta M365 Copilot (2026-11-22) + warnings do plugin
SonarQube for IDE. Decisão do mantenedor: capturar o **valor** (visibilidade
de qualidade) **sem o acoplamento** a um serviço externo — escrevemos nossos
próprios gates. Ver ADR em DECISIONS.md.

- [x] **Q.1 (P1)** Gate de complexidade próprio `tools/check-complexity.js` —
  **entregue 2026-12-01**: mede linhas de arquivo (400) e de função (80),
  justificativa `// complexity-ok: <motivo>`, advisory por padrão e `--fail`
  para bloquear, config `complexityCheck` (maxFileLines/maxFunctionLines/
  enforce). Baseline medida ao vivo: **11 over-budget** (add-package 881,
  check-updates 845, …). 12 testes incl. prove-it-fails (exit 1 sob --fail).
  Exportável: registrado em FILES_TO_COPY + SCRIPTS_TO_ADD do installer
  (o teste de completude de adoção forçou isso — anti-drift funcionando).
  CI: step advisory até Q.2/Q.3 zerarem a baseline. Docs EN/PT + tools.md.
- [x] **Q.1+ (2026-12-01)** Escopo do gate estendido a `.github/` (o projeto
  também gera código em hooks/agents/skills scripts — baseline limpa, máx 209
  linhas; listSourceFiles agora recursivo). Nova skill agnóstica de linguagem
  **`code-quality-standards`** (rubrica portátil destilada de Power of Ten,
  SonarSource, Node best practices, secure-coding) — a camada de julgamento
  acima dos linters; registrada no índice de skills e na matriz EN/PT.
- [x] **Q.1++ (2026-12-01)** Skill **`generate-quality-instructions`**
  criada e executada aqui (build-here-first, ADR a registrar): discovery
  detectou JavaScript (110 arquivos) + Shell (10), CommonJS, sem TS; gerou
  `code-quality.javascript.instructions.md` e
  `code-quality.shell.instructions.md` — calibradas pela rubrica
  `code-quality-standards`, com bloco `MANAGED` para re-execução segura
  (política preserve-mark). Integração com install-defences/scaffold (rodar
  no projeto-alvo com re-invocação) fica para a Fase M.
- [x] **Q.1# (2026-12-01)** Gate estendido com **complexidade cognitiva**
  (aninhamento por função, orçamento 6 níveis) — resposta à observação do
  mantenedor de que o SonarQube pega mais que tamanho. Ao vivo revelou 4
  achados novos além do tamanho (check-md-links main 9 níveis,
  check-external-urls main 8, registry-cache 8, retry-fetch 7). add-package
  main() confirmado DENTRO do orçamento de aninhamento (5 níveis). Baseline
  agora: 6 arquivos grandes + 3 funções grandes + 4 aninhamentos.
- [x] **Q.1§ (2026-12-01)** Varredura estilo-SonarQube além do tamanho/
  aninhamento: TODOs 0, swallowed errors 0, var 0, igualdade solta só o
  idiomático `!= null`. Achados reais: duplicação inter-arquivo (2 blocos,
  registry-cache require) e **`lib/sync-check.js` imprimindo** — corrigido:
  libs retornam, CLI imprime (`diagnostic` no objeto retornado). Novo gate
  determinístico **`check-lib-prints.js`** (invariante "libs nunca imprimem",
  exceção sancionada `formatters.js`), bloqueante no CI, 6 testes incl.
  prove-it-fails. Convenções "no duplication (extract on 2nd)" e "libraries
  return, callers print" documentadas na rubrica `code-quality-standards`.
- [x] **Q.2 (P2)** — **redefinido para justify-and-guard (2026-12-01)**: a
  análise revelou que a "duplicação" é semântica-defensiva intencional
  (check-updates REJEITA pre-release e desconfia do registry; lib/semver
  aceita cores de engine). `// complexity-ok` documentado nos 2 arquivos +
  a distinção registrada em ambos e no ADR. O gate agora lê a justificativa
  das primeiras 5 linhas (shebang). Baseline 15 → 13. Não-decomposição é a
  decisão — quebrar código de defesa crítico e bem testado para "ficar
  bonito" é o anti-padrão que a Fase Q vetava.
  `check-updates.js` (~970 linhas) e `add-package.js` (~939): extrair lógica
  para `tools/lib/` seguindo o padrão existente. Testes já cobrem.
- [x] **Q.3 (P2)** — **fechado como convenção documentada (2026-12-01)**: a
  classificação mostrou que os 4 tools de relatório estruturado JÁ usam
  formatters (migrados pela Fase N), e os 4 workflows interativos
  (add-package, update-packages, install-defences, setup-bootstrap) DEVEM
  usar console direto (I/O conversacional — um "✓ OK" num prompt é
  semanticamente errado). Migração em massa seria cosmética com risco de
  regressão (veto de Q.2). Convenção registrada na rubrica
  `code-quality-standards` + instruction JS + ADR.
- [x] **Q.4 (P3)** Eixo "complexity and size" adicionado ao
  `code-review-pass` (2026-12-01) — agora **5 eixos** (quality, security,
  dead code, complexity, docs). O eixo roda `defence:check-complexity` e
  tria com a rubrica: justify (coesão documentada) / refactor (faz demais) /
  **nunca refatorar só por tamanho** (o veto de Q.2). Descrição atualizada
  na skill, no índice e na matriz de visibilidade EN/PT. **Fase Q
  concluída.**

## Boas práticas Open Source (para a divulgação pós-v1.2.0)

Da proposta M365 + análise — os itens de valor real novo, não redundantes:

- [x] **P1 — OpenSSF Scorecard** — **entregue 2026-12-01**: workflow
  `.github/workflows/scorecard.yml` (push main + branch-protection change +
  semanal + dispatch; SHA-pinning scorecard-action v2.6.0, hard-runner,
  checkout, upload-artifact; `permissions: read-all` no topo + mínimo por
  job; `publish_results: true` para o dashboard público). Badge OpenSSF no
  README (badge 302→svg + viewer 200 validados; 119 URLs externas checadas).
- [x] **P2 — AI Usage Declaration no PR template** — **concluído 2026-12-01**
  (AI-5.2, PR #70): seção **AI Attribution** no PR template (modelo usado,
  revisão humana, testes, referência opcional a `ai-reviews/`) + trailer
  `AI-Model:` em commits.
- [x] **P2 — Revisão VS Code 1.147 + 1.148** — **concluída 2026-12-01**
  (PR #82): seção nos ai-guidelines EN/PT (releases de produtividade de
  sessão, zero breaking; sandbox profiles ligados ao P3 sandbox OS; model
  routers ligados à convenção AI-Model:).
- [x] **P3 — TokenEconomizer em references.md** — **concluído
  2026-12-02** (EN/PT): controle de custo black-box para coding agents,
  complementa a "eficiência de créditos". Ferramenta de IDE, não dependência.

## Para o próximo release (dev → main)

- [x] **Scorecard: primeiro run publicado no main** — **concluído
  2026-12-10**: badge resolveu após o patch de CI (#147–#149) e a remediação
  (#151); score 5.5 → 6.9. Item release-gated encerrado.

## Avaliações futuras (linguagem/runtime — não iniciar agora)

- [ ] **ESM (CommonJS → ES Modules)** — avaliar migração como decisão
  **independente** da virada Node 26 (pode ser antes ou depois). ESM é o
  default do ecossistema e mais analisável estaticamente (ajuda dead-code e
  complexidade). Custo: 54 arquivos, código de defesa bem testado.
  ADR 2026-12-02.
- [ ] **TypeScript** — **não adotado agora** (ADR 2026-12-02): o
  zero-dependency / sem build step é um pilar do projeto. Revisitar se o
  projeto virar uma lib distribuída (APIs públicas tipadas passariam a
  pagar o custo).
- [ ] **Projeto irmão para Rust/cargo** — a metodologia porta 100% (camadas,
  gates-que-provam, AI governance/infra); as ferramentas seriam reescritas
  para crates.io/cargo (cargo audit, cargo deny, Cargo.lock, cargo sbom).
  Documentado como direção futura, não iniciado.

## Backlog P3

- [ ] **Changelog assistido** — gerador de *draft* a partir de conventional
  commits (`defence:changelog --draft`), nunca sobrescrita automática. O
  CHANGELOG é curado por fase; a automação só prepara o rascunho. (adiado
  2026-11-12)
- [ ] **Sandbox opcional para comandos npm** — wrapper experimental com
  isolamento de OS (namespaces/bubblewrap), Linux-only. **Não** Node
  `--permission` (ADR). Alto esforço/risco; candidato a fase própria.
  (adiado 2026-11-12)
- [ ] **Dashboard de profiling de performance** — flags `--profile` nas tools
  + tendência de CI. Valor marginal com a suíte em ~3s; candidato a fase
  própria. (adiado 2026-11-12)
- [ ] **MCP / Agent security docs** — `docs/agent-security/` (boas práticas
  MCP, threat modeling, tool validation, human approval). Futuro, pós-v1.2.0.

---

## Rejeitados na revisão M365 (2026-11-22) — com justificativa

Propostos pela LLM, **não adotados** (ver ADR):

- **`.ai/` directory** — redundante e conflita: usamos `.github/` (padrão
  pós-VS Code 1.140). A LLM propôs o padrão antigo.
- **Renovate** — duplicaria o Dependabot; nosso fluxo `defence:add`/
  `defence:update` é mais rigoroso (age + signature + license + quarentena).
- **Gitleaks** — tripla redundância: já temos `check-secrets.js` + GitHub
  Secret Scanning.
- **SLSA Level 3 / Sigstore / Cosign** — over-engineering agora; só quando
  houver artefato público distribuído (binário/pacote npm publicado).
- **SonarQube Cloud como gate** — acoplamento a serviço externo; o valor
  (visibilidade de qualidade) é capturado pela Fase Q com gates próprios.

---

## Concluído

Todo o histórico de itens concluídos (fases prévia→N, releases v1.0.0/v1.1.0/
v1.1.1, melhorias Cowork, P3s avaliados) está arquivado em
[plan-history.md](./plan-history.md) e detalhado em
[CHANGELOG.md](../../CHANGELOG.md) e [DECISIONS.md](./DECISIONS.md).
Nada operacional vive aqui.
