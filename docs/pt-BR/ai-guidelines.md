# Diretrizes de AI

Este projeto usa o GitHub Copilot com o modelo **Kimi Code** como assistente de pair programming. Estas diretrizes explicam como a AI é usada, como os humanos devem supervisioná-la e como o projeto mantém a saída gerada pela AI alinhada com seus objetivos de segurança.

## Arquivos de AI Neste Repositório

Os seguintes arquivos configuram como os assistentes de AI se comportam ao trabalhar com este código:

| Arquivo ou Diretório | Propósito |
| --- | --- |
| [`.github/copilot-instructions.md`](../../.github/copilot-instructions.md) | Instruções sempre ativas carregadas em toda requisição de chat. Mantido sob um orçamento de 3 KB (aplicado pela suíte de sanidade de skills), pois ele onera toda interação — detalhes de domínio pertencem a `.github/instructions/*.md`. |
| [`.github/instructions/security.instructions.md`](../../.github/instructions/security.instructions.md) | Contexto para `tools/**`, `.npmrc` e `package.json`. |
| [`.github/instructions/testing.instructions.md`](../../.github/instructions/testing.instructions.md) | Contexto para `tools/**/*.test.js`. |
| [`.github/instructions/shell-scripts.instructions.md`](../../.github/instructions/shell-scripts.instructions.md) | Padrões para arquivos `.sh`, hooks Husky e scripts de hooks. |
| [`.github/instructions/docs.instructions.md`](../../.github/instructions/docs.instructions.md) | Contexto para `docs/**/*.md` e `README.md`. |
| [`.github/instructions/educational-code-quality.instructions.md`](../../.github/instructions/educational-code-quality.instructions.md) | Regras para escrever código como recurso de aprendizado. |
| [`.github/instructions/file-organization.instructions.md`](../../.github/instructions/file-organization.instructions.md) | Regras para localização de arquivos e estrutura do projeto. |
| [`.github/instructions/project-evaluation.instructions.md`](../../.github/instructions/project-evaluation.instructions.md) | Critérios para relatórios de status e readiness de release. |
| [`.github/agents/`](../../.github/agents/) | Agents especializados para revisões de segurança, qualidade, performance, documentação, compliance, execução de comandos, code review, organização do repositório e avaliação do projeto. |
| [`.github/skills/`](../../.github/skills/) | Procedimentos reutilizáveis para auditorias de segurança, revisão de dependências, atualização de docs, releases, self-review, verificação de contratos de script, code review educacional, completude de docs, auditoria de organização do repositório e tarefas one-shot (testes, revisões de segurança, auditoria de hardcodes, validação de arquitetura e avaliação de status do projeto). |

> **VS Code 1.140:** o suporte a `.github/prompts/*.prompt.md` foi removido. Os antigos prompts one-shot foram convertidos em skills sob demanda em `.github/skills/` com `disable-model-invocation: true`, executadas apenas quando invocadas explicitamente pelo menu `/`.
| [`.github/hooks/`](../../.github/hooks/) | Hooks de ciclo de vida do GitHub Copilot que bloqueiam chamadas perigosas de ferramentas, sugerem comandos de validação após edições e injetam contexto do projeto no início da sessão. |
| [`.github/ai-lessons-learned.md`](../../.github/ai-lessons-learned.md) | Log de erros recorrentes da AI e correções usado para melhorar as instruções ao longo do tempo. |

Esses arquivos são lidos pelo VS Code Copilot / Kimi Code quando o workspace é aberto. Eles não alteram o modelo em si; fornecem guardrails específicos do projeto.

## Regras de Segurança para Interações com AI

Ao pedir para a AI alterar código ou documentação, mantenha as seguintes regras em mente:

1. **Nunca enfraqueça um gate de segurança.** Não peça para a AI pular verificações de idade, auditorias de assinatura, verificações de licença ou etapas de pré-commit.
2. **Nunca adicione uma dependência diretamente.** Sempre encaminhe novos pacotes por `npm run defence:add` para que os gates de idade, assinatura, auditoria e licença sejam executados.
3. **Sempre valide após alterações.** Depois que a AI editar ou criar código, execute:
   - `npm run lint`
   - `npm test`
   - `npm run defence:check-md-links` (para alterações em markdown)
4. **Previna loops infinitos.** Toda execução conduzida pela AI deve ter um timeout, limite de iterações ou condição de parada explícita.
5. **Justifique valores hardcoded.** Se a AI deixar um valor literal no código, ela deve adicionar um comentário explicando por que aquele valor não é configurável.
6. **Mantenha a documentação bilíngue.** Quando a AI alterar comportamento voltado ao usuário, atualize tanto `docs/en/` quanto `docs/pt-BR/`.

## Validação de URLs

Antes de adicionar URLs externas em documentação, customizações de AI ou arquivos de configuração, verifique se elas são acessíveis. URLs fictícias dentro de exemplos de saída de CLI devem ser marcadas como ilustrativas. URLs mortas mantidas intencionalmente devem ser registradas em `.github/known-dead-urls.md`.

Execute `npm run defence:check-external-urls` após editar arquivos que contenham URLs.

## Revisão Humana

Toda sugestão gerada pela AI deve ser revisada por um humano antes de ser commitada. Preste atenção especial a:

- Limites de segurança e decisões de política.
- Versões de dependências e compatibilidade de licenças.
- Alterações em `.husky/pre-commit`, `.npmrc` ou `package.json`.
- Novos casos de teste e impacto na cobertura.

Se `.husky/pre-commit` for modificado, o agente também deve atualizar
`defences.huskyPreCommitHash` em `.sca-defence.config.json` e executar
`npm run defence:verify-defences:fix` antes da revisão humana.

## Atribuição de AI (Copilot Fusion)

O projeto roda em múltiplos modelos de AI (Copilot Fusion), então **qual
modelo produziu uma mudança é registrado como evidência**, em dois lugares:

- **Commits** — todo commit produzido por AI carrega o trailer
  `AI-Model: <model-slug>` (ex.: `AI-Model: kimi-k3`) junto ao
  `Co-authored-by`. Convenção imposta por
  `.github/instructions/delivery-choreography.instructions.md`.
- **Pull requests** — o template de PR tem uma seção **AI Attribution**
  (modelo usado, revisão humana sim/não, testes adicionados, e uma
  referência opcional a um report de [`ai-reviews/`](../../.github/ai-planning/ai-reviews/README.md)
  quando a mudança vem de uma sugestão de review de AI externa).

Os slugs de modelo estão definidos em
[`ai-reviews/README.md`](../../.github/ai-planning/ai-reviews/README.md) (Kimi K3, MAI Code 2,
MAI Code 2 Flash, GPT-6.2 Astra, GPT-6.2 Sol).

## Ciclo de Feedback

Quando a AI comete um erro que não é pego pelas instruções existentes:

1. Corrija o erro no código ou documentação.
2. Atualize `.github/copilot-instructions.md` ou o `.github/instructions/*.md` relevante para que o mesmo erro seja menos provável de acontecer novamente.
3. Se o erro se encaixar em um domínio específico, atualize o `.github/agents/*.agent.md` correspondente.
4. Se o mesmo padrão se repetir, adicione uma nota curta em [`.github/ai-lessons-learned.md`](../../.github/ai-lessons-learned.md) para que sessões futuras comecem com esse contexto.
5. Revise `.github/ai-lessons-learned.md` ao final de cada fase ou antes de um release para identificar lacunas nas instruções.

## Por Que Não `docs/ai/`?

Um diretório `docs/ai/` separado poderia ser confundido com arquivos que a AI lê durante a execução. As instruções reais da AI vivem em `.github/`, onde o VS Code Copilot / Kimi Code pode descobri-las automaticamente. A explicação legível por humanos vive aqui, na árvore principal de documentação, junto com os outros guias de contribuição.

## Agents e Skills Disponíveis

Os seguintes agents especializados podem ser invocados explicitamente ou correspondidos automaticamente com base nos arquivos sendo editados:

| Agent | Escopo |
| --- | --- |
| [`.github/agents/security.agent.md`](../../.github/agents/security.agent.md) | Revisões de segurança para dependências, hooks, `.npmrc`, `package.json`, CI. |
| [`.github/agents/quality.agent.md`](../../.github/agents/quality.agent.md) | Lint, testes, cobertura, valores hardcoded. |
| [`.github/agents/performance.agent.md`](../../.github/agents/performance.agent.md) | Cache, retry, uso de rede, benchmarks. |
| [`.github/agents/docs.agent.md`](../../.github/agents/docs.agent.md) | Documentação bilíngue, links, glossário, qualidade markdown. |
| [`.github/agents/compliance.agent.md`](../../.github/agents/compliance.agent.md) | Licenças, SBOM, manifesto de adoção, readiness de release. |
| [`.github/agents/command-execution.agent.md`](../../.github/agents/command-execution.agent.md) | Execução segura de subprocessos, parse de argumentos CLI, contratos de comando. |
| [`.github/agents/code-review.agent.md`](../../.github/agents/code-review.agent.md) | Code review educacional: clareza, headers, mensagens de erro, valores hardcoded. |
| [`.github/agents/repository-organization.agent.md`](../../.github/agents/repository-organization.agent.md) | Estrutura de arquivos, padrões applyTo, arquivos órfãos, integridade do manifesto. |
| [`.github/agents/project-evaluation.agent.md`](../../.github/agents/project-evaluation.agent.md) | Readiness de release, relatórios de status, avaliação de nota 10/10. |

A [Matriz de Capacidades dos Agents](../../.github/agents/README.md) lista cada agente, suas ferramentas declaradas e as tarefas que cada um pode executar. Regenere-a com `node .github/agents/scripts/generate-capability-matrix.js` após editar qualquer agente.

Os frontmatters das skills seguem a [especificação Agent Skills](https://code.visualstudio.com/docs/agent-customization/agent-skills) (VS Code 1.140): `name` em kebab-case igual ao nome da pasta, `description` explicando o que a skill faz e quando usá-la, e sem os campos legados `applyTo`/`tools`. A suíte de sanidade `.github/skills/skills.sanity.test.js` roda com `npm test` e falha ruidosamente se uma skill violar a spec, já que o VS Code ignora skills inválidas silenciosamente.

### Skills em contexto fork (experimental)

Skills que leem muitos arquivos ou produzem raciocínio intermediário longo rodam em **contexto fork** (`context: fork` no frontmatter): executam em um subagente dedicado e apenas o resultado final retorna à conversa principal, mantendo o contexto limpo. As skills forkadas atuais são `context-recovery`, `security-audit`, `repository-organization-audit`, `project-status-evaluation`, `docs-completeness` e `validate-urls`.

> **Requisito experimental:** skills forkadas precisam do setting do VS Code
> `github.copilot.chat.skillTool.enabled` (VS Code ≥ 1.140). Se o comportamento
> desse recurso experimental mudar, o rollback é simplesmente remover
> `context: fork` do frontmatter — as skills funcionam inline de qualquer
> forma. Futuras skills com cargas pesadas de leitura/relatório devem seguir o
> mesmo padrão.
>
> **Observado (2026-10-07, VS Code 1.141.0):** a invocação de uma skill forkada
> tanto no harness Copilot SDK quanto na Agents Window executou inline/em
> background, sem indicação visível de subagente. O campo é mantido porque é
> inócuo quando não suportado e pode ser ativado em versões futuras; revalidar
> após atualizações do VS Code.
>
> **Re-testado (2026-11-03, VS Code 1.144.1):** mesmo resultado — uma skill
> forkada (`context-recovery`) carregou inline no início da sessão, sem
> indicação de fork. As notas da 1.144 nem mencionam `context: fork`, então
> mudança de comportamento não era esperada nem foi observada. O campo
> permanece mantido por ser inócuo.

### Matriz de visibilidade das skills

Cada skill tem exatamente um modo de invocação, declarado no frontmatter:

| Modo | Frontmatter | No menu `/` | Carregada automaticamente pelo modelo | Skills |
| --- | --- | --- | --- | --- |
| **Automática** (padrão) | nenhuma flag | ✅ Sim | ✅ Sim, quando relevante | `code-quality-standards`, `dependency-review`, `docs-completeness`, `docs-update`, `educational-code-review`, `pre-commit-hash-sync`, `release-checklist`, `repository-organization-audit`, `script-contract-verification`, `security-audit`, `self-review`, `shell-script-review`, `validate-urls` |
| **Manual** | `disable-model-invocation: true` | ✅ Sim | ❌ Não | `check-hardcoded-values`, `code-review-pass`, `generate-test`, `project-status-evaluation`, `validate-architecture` |
| **Background** | `user-invocable: false` | ❌ Não | ✅ Sim, quando relevante | `context-recovery`, `subagent-invocation` |

Convenções (estabelecidas em 2026-10-07, Fase AI-2.2):

- Novas skills são **automáticas** por padrão, salvo motivo para restringir.
- Use **manual** para skills de tarefa one-shot (convertidas dos antigos
  prompts) cuja execução deve ser sempre uma decisão explícita do usuário.
- Use **background** para conhecimento que o modelo deve carregar por
  relevância, mas que só adicionaria ruído ao menu `/`.

O [Índice de Skills](../../.github/skills/README.md) é gerado automaticamente
a partir dos frontmatters das skills (modo de invocação, fork, descrição).
Regenere-o com `node .github/skills/scripts/generate-skills-index.js` após
editar qualquer skill — o `npm test` falha quando o índice commitado diverge
dos frontmatters.

Skills reutilizáveis incluem:

| Skill | Use Quando |
| --- | --- |
| [`.github/skills/security-audit/SKILL.md`](../../.github/skills/security-audit/SKILL.md) | Revisar uma mudança contra as 12 camadas de defesa. |
| [`.github/skills/dependency-review/SKILL.md`](../../.github/skills/dependency-review/SKILL.md) | Adicionar ou avaliar uma dependência. |
| [`.github/skills/docs-update/SKILL.md`](../../.github/skills/docs-update/SKILL.md) | Atualizar a documentação bilíngue. |
| [`.github/skills/release-checklist/SKILL.md`](../../.github/skills/release-checklist/SKILL.md) | Criar uma tag de release. |
| [`.github/skills/self-review/SKILL.md`](../../.github/skills/self-review/SKILL.md) | Revisar uma saída anterior da AI e melhorar as instruções. |
| [`.github/skills/script-contract-verification/SKILL.md`](../../.github/skills/script-contract-verification/SKILL.md) | Verificar o contrato CLI de um script de defesa. |
| [`.github/skills/educational-code-review/SKILL.md`](../../.github/skills/educational-code-review/SKILL.md) | Revisar código como recurso de aprendizado. |
| [`.github/skills/docs-completeness/SKILL.md`](../../.github/skills/docs-completeness/SKILL.md) | Auditar a completude da documentação bilíngue. |
| [`.github/skills/code-review-pass/SKILL.md`](../../.github/skills/code-review-pass/SKILL.md) | Executar a revisão completa em 5 eixos (qualidade, segurança, código morto, complexidade, docs relacionadas) com relatório consolidado. Invocação manual. |
| [`.github/skills/repository-organization-audit/SKILL.md`](../../.github/skills/repository-organization-audit/SKILL.md) | Auditar a estrutura do projeto e a higiene dos padrões applyTo. |
| [`.github/skills/validate-urls/SKILL.md`](../../.github/skills/validate-urls/SKILL.md) | Procedimento passo a passo para verificar URLs externas antes de commitá-las. |
| [`.github/skills/pre-commit-hash-sync/SKILL.md`](../../.github/skills/pre-commit-hash-sync/SKILL.md) | Mantém os hashes de integridade de `.husky/pre-commit` sincronizados após edições do hook. |
| [`.github/skills/shell-script-review/SKILL.md`](../../.github/skills/shell-script-review/SKILL.md) | Revisa scripts shell quanto a shebang, opções de segurança, quoting e tratamento de JSON. |
| [`.github/skills/subagent-invocation/SKILL.md`](../../.github/skills/subagent-invocation/SKILL.md) | Verifica o conjunto de ferramentas declarado de um agente antes de delegar trabalho via `runSubagent`. Inclui árvore de decisão, checklists pré/pós-delegação, templates de prompt, anti-patterns e passos de recuperação. |
| [`.github/skills/context-recovery/SKILL.md`](../../.github/skills/context-recovery/SKILL.md) | Reconstruir o estado do projeto no início da sessão ou após uma pausa. |

Skills sob demanda para tarefas one-shot (invocadas explicitamente pelo menu `/`, com `disable-model-invocation: true`) incluem:

| Skill | Use Quando |
| --- | --- |
| [`.github/skills/generate-test/SKILL.md`](../../.github/skills/generate-test/SKILL.md) | Gerar um teste para um script de defesa. |
| [`.github/skills/check-hardcoded-values/SKILL.md`](../../.github/skills/check-hardcoded-values/SKILL.md) | Auditar valores hardcoded. |
| [`.github/skills/validate-architecture/SKILL.md`](../../.github/skills/validate-architecture/SKILL.md) | Validar uma mudança contra a arquitetura do projeto. |
| [`.github/skills/project-status-evaluation/SKILL.md`](../../.github/skills/project-status-evaluation/SKILL.md) | Avaliar o readiness do projeto para release. |

> Após o VS Code 1.140 remover o suporte a arquivos de prompt, os antigos prompts one-shot foram convertidos em skills. Cinco deles se sobrepunham a skills existentes e foram fundidos: `review-security` em `security-audit`, `update-docs` em `docs-update`, `review-ai-output` em `self-review`, `verify-command-contract` em `script-contract-verification` e `code-review-for-learning` em `educational-code-review`.

Hooks de ciclo de vida seguem a [referência de hooks do GitHub Copilot](https://docs.github.com/en/copilot/reference/hooks-reference) (`{ "version": 1, "hooks": { ... } }`) e incluem:

| Hook | Propósito |
| --- | --- |
| [`.github/hooks/enforce-security.json`](../../.github/hooks/enforce-security.json) | Nega chamadas perigosas às ferramentas `bash`/`powershell`, como `npm install` direto ou remoção de `ignore-scripts`. Todo bloqueio indica a alternativa sancionada (orientado a reparo) e é registrado no `security-blocks.log` (ignorado pelo git) para revisão periódica. |
| [`.github/hooks/enforce-write-paths.json`](../../.github/hooks/enforce-write-paths.json) | Nega escritas em `.env*`, `.git/` e caminhos fora do workspace; emite advertência deliberada em edições de `.husky/` e `package.json`. |
| [`.github/hooks/auto-lint-test.json`](../../.github/hooks/auto-lint-test.json) | Sugere executar lint, testes, verificação de links, verificação de divergência de docs e verificação de contrato de comando após edições. |
| [`.github/hooks/inject-context.json`](../../.github/hooks/inject-context.json) | Injeta contexto do projeto (engines, contagem de TODOs, manifesto de defesas) no início da sessão. |
| [`.github/hooks/sync-pre-commit-hash.json`](../../.github/hooks/sync-pre-commit-hash.json) | Lembra os agentes de atualizar os hashes de integridade após edições de `.husky/pre-commit`. |
| [`.github/hooks/enforce-shell-script-standards.json`](../../.github/hooks/enforce-shell-script-standards.json) | Lembra os agents de revisar scripts shell contra os padrões do projeto após edições. |
| [`.github/hooks/subagent-invocation.json`](../../.github/hooks/subagent-invocation.json) | Valida chamadas `runSubagent`, emitindo contexto educativo, advertência ou bloqueio com base nas ferramentas declaradas do agente alvo. |
| [`.github/hooks/warn-oversized-commit.json`](../../.github/hooks/warn-oversized-commit.json) | Adverte (nunca bloqueia) quando um `git commit` prepara um diff grande ou multidomínio, reforçando a regra um-commit-uma-intenção com o procedimento de divisão. Os limites estão justificados em `DECISIONS.md`. |

Todos os hooks adicionam eventos JSONL ao log local e gitignored `.github/hooks/scripts/observability.jsonl` — veja [Observabilidade de AI](ai-observability.md) para o formato e como lê-lo. O legado `security-blocks.log` (só bloqueios) foi migrado para este log unificado.

As implementações dos hooks ficam em [`.github/hooks/scripts/`](../../.github/hooks/scripts/).

### Camadas de segurança da execução da AI

Os hooks acima são a **camada de política determinística** — viajam com o repositório e se aplicam a toda sessão de AI de qualquer contribuidor. O VS Code 1.141 adicionou uma camada complementar opcional abaixo delas: o [sandboxing do agent host](https://code.visualstudio.com/docs/agents/run/agent-sandboxing) (`chat.agent.sandbox.enabled`), que restringe acesso a filesystem e rede no nível do SO para reduzir o impacto de erros do modelo e prompt injection. As duas camadas são independentes: os hooks aplicam a política do projeto; o sandbox contém acidentes. Habilitar o sandbox é recomendado para desenvolvimento local, mas é um setting por usuário — o projeto nunca depende dele.

A suíte `agents.sanity.test.js` também garante que todo agente com `run_in_terminal` declare um escopo `applyTo` restrito, para que o poder de terminal esteja sempre associado a um raio de impacto visível.

As configurações dos hooks são validadas por `.github/hooks/hooks.sanity.test.js` (registrado no `npm test`): falha ruidosamente quando um JSON de hook está malformado, usa um evento não documentado, referencia um script inexistente, ou quando um script de hook menciona uma skill que não existe — o loader de hooks do Copilot descarta itens malformados silenciosamente, então essas checagens são o único alerta antecipado. Hooks de pós-edição escopam suas sugestões por caminho de arquivo dentro dos scripts (lint para `tools/**`, testes para qualquer `*.test.js`, verificação de links para docs), mantendo edições não relacionadas livres de ruído.

### VS Code 1.144: schema de harness, permissões assistidas e memória em nuvem

Três adições da 1.144 interagem com a estrutura de AI deste repositório:

- **`target` explícito nos arquivos de agente.** Os nove `.github/agents/*.agent.md` declaram `target: github-copilot`, então o editor os interpreta com o schema Copilot (completions, hovers, validação) independentemente do harness ativo na sessão. O campo muda a *interpretação* do arquivo, nunca qual harness executa a sessão.
- **Permissões assistidas (GA).** O VS Code agora pode fazer triagem de chamadas de ferramenta por LLM e auto-aprovar as de baixo risco *antes* dos nossos hooks rodarem. Isso não enfraquece nada: os hooks `preToolUse` acima continuam sendo a última palavra determinística, e a ordem em camadas é triagem do cliente → hooks do projeto → aprovação humana. Settings gerenciadas pela organização (`permissions.defaultMode`) podem desabilitar a triagem; o projeto não exige nem proíbe.
- **Copilot Memory (nuvem, ligado por padrão).** O harness Copilot pode gravar fatos do repositório e preferências do usuário na memória em nuvem do GitHub. Política: **os arquivos versionados continuam sendo a fonte da verdade** — `DECISIONS.md`, `PLAN.md`/`TODO.md` e `.github/ai-lessons-learned.md` são auditáveis, revisáveis em PR e compartilhados por todos os contribuidores; a memória em nuvem é tratada como cache volátil de conveniência, nunca como único registro de uma decisão. Se as duas divergirem, o repositório vence (e a divergência deve ser destilada para os arquivos ao fim da sessão, conforme a skill `context-recovery`).

### Eficiência de créditos (uso do Copilot)

O uso medido de AI é um orçamento compartilhado. A infraestrutura deste
repositório já nasce econômica — as instructions sempre ativas têm ~3 KB
(~750 tokens por requisição, medido por `tools/measure-ai-context.js`) e as
skills carregam sob demanda — então a economia restante é de hábitos
operacionais:

- **Uma sessão por objetivo coerente, não por dia.** Sessões longas
  reprocessam o histórico acumulado a cada turno; quando o assunto muda ou a
  tarefa termina, comece uma nova. Uma única frase ("retomando o projeto —
  item X da fila do TODO") mais a skill `context-recovery` reconstrói o
  estado completo a partir dos arquivos versionados.
- **Perguntas pontuais recebem respostas diretas.** Skills, subagentes e
  buscas amplas somam custo de contexto; a AI só os aplica quando a tarefa
  realmente precisa (a skill subagent-invocation já codifica a regra dos
  "cinco tool calls diretos").
- **Destile ao fim da sessão.** Decisões e lições vivem em arquivos
  versionados, então nada valioso se perde ao fechar uma sessão — encerrar
  cedo é sempre seguro.

### VS Code 1.145: harnesses mistos, automações locais e plugins gerenciados

Verificado contra as release notes da 1.145.0 (2026-11-04): **nenhuma deprecação afeta este repositório** — a única remoção é a ferramenta de agente `#installExtension` do harness Local, que este projeto nunca usou. Os formatos de arquivos de agentes, skills, hooks e instructions permanecem inalterados, e `target: github-copilot` continua válido. O harness Copilot agora é o padrão para novas sessões, e a Microsoft publicou um [guia de transição do harness Local para o Copilot](https://code.visualstudio.com/docs/agents/run/move-to-copilot) que adotantes externos podem seguir.

Quatro adições são relevantes aqui; nenhuma exige mudanças:

- **Harnesses mistos em sessões aninhadas (Preview).** Com `chat.agentHost.multipleChatProviders.enabled`, um chat aninhado pode rodar num harness diferente do pai — por exemplo, uma revisão de segunda opinião sobre um plano ou diff sem perder o agrupamento da sessão. Complementa a skill `code-review-pass` e está registrado como item de avaliação pós-v1.0.0 no `TODO.md`.

  **Avaliado em 2026-11-12 — decisão: aguardar o GA.** O recurso é Preview atrás de um setting experimental que pode mudar sem aviso; acoplar nosso workflow de revisão documentado a ele agora criaria uma dívida de docs/manutenção a revalidar a cada update do editor (o padrão de revalidação do `context: fork` nos ensinou o custo). Quando chegar ao Stable, o uso pretendido é um eixo de segunda opinião no `code-review-pass`: uma sessão aninhada num harness diferente revisa o plano/diff produzido pelo principal, adicionando um verificador independente (a ideia do "crítico numa família de modelo diferente" do Cowork, ADR 2026-11-12) sem sair da sessão.
- **Automações locais com cron e custom agents do workspace.** Automações locais agora aceitam expressões cron de cinco campos e podem rodar com os custom agents deste repositório (por exemplo, uma varredura semanal não assistida de `defence:update` via o agente `security`). Também registrado como item de avaliação pós-v1.0.0.

**Automação pronta para importar (avaliada em 2026-11-12):** a tarefa recorrente recomendada é uma **varredura semanal de updates de dependências** com o agente `security`. Automações são criadas na janela de Agents (Automations → New) ou importadas de um arquivo `.automation.md`; o arquivo carrega apenas nome/prompt/agendamento, e quem importa escolhe workspace, modelo e permissões localmente. Configuração sugerida:

- **Nome:** `Weekly dependency update scan`
- **Agente:** `security` (declara `run_in_terminal` com escopo nos comandos defence)
- **Agendamento (cron):** `0 9 * * 1` (segundas-feiras 09:00 locais)
- **Prompt:** (A saída da ferramenta é em inglês; o prompt é em inglês para instruir o agente.)

  ```text
  Run `npm run defence:update-check` in this workspace and report the result.
  If eligible or quarantined-intermediate updates exist, summarize them with
  their confidence scores and the recommended next command. Do NOT apply
  updates, do NOT modify any file, and do NOT commit — this is a read-only
  report. If the scan fails, report the failing command and its output.
  ```

Isso segue o checklist da Lição 6 do Copilot Cowork (DECISIONS.md, ADR
2026-11-12): o alvo é mensurável (um relatório de updates atualizado), a
regra de keep/revert é trivial (nada é escrito), as tentativas são
inherentemente limitadas (uma única varredura), e a aplicação de updates
permanece uma ação com gate humano via `defence:update`. Automações em nuvem
não foram adotadas — exigem um repositório privado elegível e concedem ao
serviço acesso de escrita não assistido, que o modelo deste projeto reserva
apenas para PRs revisadas.
- **Plugins exigidos pela organização não podem ser desinstalados.** A setting gerenciada `enabledPlugins` agora desabilita a ação Uninstall para plugins obrigatórios e seus agents/skills/hooks contribuídos. É um sinal de distribuição para a avaliação de marketplace da Fase M.3: uma organização pode impor um plugin que carrega defesas e customizações de AI.
- **Orientação de sandboxing e anexos do chat.** Quando o sandboxing exigido está indisponível, o VS Code agora explica por que comandos de terminal foram bloqueados e como resolver; e arquivos anexados ao chat passam a ser legíveis pelo agente pelo resto da sessão (somente leitura, nunca persistidos em settings). Nada disso muda o modelo acima: os hooks determinísticos continuam sendo a fronteira do projeto.

### VS Code 1.146: harness Local formalmente deprecado

Verificado contra as release notes da 1.146.0 (2026-11-12): a manchete é a
**deprecação do harness Local, removido em fevereiro de 2027**. Isso valida
a migração antecipada deste repositório — todas as customizações de AI aqui
miram o harness Copilot desde o VS Code 1.143, e o campo
`target: github-copilot` nos nossos agents já fixa a interpretação no
schema Copilot. O [guia de transição](https://code.visualstudio.com/docs/agents/run/move-to-copilot)
linkado na seção da 1.145 agora é o documento oficial da migração;
adotantes deste toolkit que ainda rodam o harness Local devem segui-lo antes
de fevereiro de 2027. A válvula de escape enterprise
(`vscode.temporaryDefaultToLocalHarness`) é removida na mesma data.

Nenhuma mudança de formato ou comportamento afeta este repositório. As
demais adições da 1.146 são recursos de organização de workspace (Inbox
mode para sessões, comparação de modelos, janelas de chat, extensões na
janela de Agents) — úteis individualmente, sem impacto na camada de
customização de AI. Os recovery releases 1.145.2 e 1.145.3 (milestones só
de bugfix/segurança) também foram verificados: nenhuma mudança na superfície
de AI.

### VS Code 1.147 e 1.148: produtividade de sessão, sem mudanças na infra

Verificado contra as release notes da 1.147.0 e 1.148.0 (2026-12-01). Ambas
são **releases de produtividade de workspace/sessão** com **zero impacto** na
camada de customização de AI deste repositório — sem mudanças de formato, sem
deprecações que nos afetem, e agents/skills/hooks/instructions intocados.

Adições relevantes, nenhuma exigindo mudanças aqui:

- **Send Later e Draft requests (1.147, Experimental)** — agendar um pedido de
  chat para depois ou manter rascunhos não enviados. Conveniência operacional
  para o mantenedor; sem impacto no projeto.
- **Browser integration e model routers (1.147, Preview/Experimental)** —
  agentes podem dirigir o browser padrão; um router escolhe o modelo por
  tarefa. A ideia de router se sobrepõe ao Copilot Fusion (AI-5); nossa
  convenção de atribuição (`AI-Model:`) já registra qual modelo fez o
  trabalho.
- **Sandbox profiles para hosts remotos (1.148, Experimental)** — conjuntos
  reutilizáveis de regras de sandbox por host de agente remoto. É a direção
  que nosso P3 "modo sandbox opcional" sempre defendeu (isolamento no nível
  de OS/host, não o runtime Node `--permission` — ver o ADR do Permission
  Model). Vale observar para o scaffolding da Fase M.
- **Keep agents awake e worktree cleanup (1.148)** — impedir idle sleep
  durante o trabalho do agente e recuperar disco de worktrees inativas.
  Diretamente útil às nossas receitas de automação (varredura semanal de
  updates) e à higiene de worktrees que fazemos manualmente após releases.
- **Improved chat performance (1.148)** — respostas começam ~30% mais rápido;
  nenhuma ação.

### VS Code 1.149, 1.149.1 e 1.150: fixes de segurança em agentes, sessões multi-root

Verificado contra as release notes da 1.149.0 e 1.150.0 e o milestone
1.149.1 (2026-12-09). **Nenhuma mudança estrutural** na camada de
customização de AI deste repositório — agents, skills, hooks e instructions
seguem funcionando como estão. Adições relevantes:

- **Fixes de segurança da 1.149.1 (ação: manter o VS Code atualizado)** —
  cinco issues fechadas, quatro em superfícies de agente: bypass de feature
  de segurança via colisão de labels de task na tool "Create and Run Task",
  RCE via labels de terminal completion inseguras, RCE via shell environment
  não confiável em terminal suggestions, e bypass da network policy do
  agente por subdomínios reservados de localhost. Eles validam
  independentemente o modelo de contenção deste projeto: instructions
  ensinam, hooks enforce (ver o modelo de defesa contra prompt injection
  abaixo).
- **Editor de model routers (1.149) + routers em hosts remotos (1.150,
  Experimental)** — criar e gerenciar model routers sem escrever YAML, e
  compartilhá-los com hosts de agente remotos. Mesma direção do Copilot
  Fusion (AI-5); nosso trailer `AI-Model:` nos commits segue registrando
  qual modelo fez o trabalho.
- **Detecção de segredos no `/security-review` (1.149, Preview)** — varredura
  opt-in de credenciais sem formato reconhecível (senhas) em reviews de
  segurança agênticos, desligada por padrão. Complementa nosso gate
  determinístico `check-secrets.js`.
- **Sessões multi-root (1.150, Experimental) — caveat** — uma sessão da
  janela de Agents pode abranger várias pastas e repositórios, mas custom
  instructions (`AGENTS.md`, `.github/copilot-instructions.md`) carregam
  **somente da pasta default**. Para trabalho cross-repo (nosso dogfooding
  entre o toolkit e os adotantes), inicie a sessão a partir do repositório
  cujas instructions devem valer.
- **Sandbox profiles default-on + reparo no Linux (1.150)** — profiles agora
  habilitados por padrão, e um fluxo guiado de reparo instala dependências
  de sandbox ausentes (bubblewrap, slirp4netns) a partir do banner no chat.
  Mais peso para a direção do P3 "sandbox opcional" (isolamento no nível
  do OS).
- **Também na 1.150** — retomar sessões de agente após restart do VS Code,
  continuar sessões no web ou no celular, anexar contexto de sessão de debug
  ao chat, suporte a repositórios SHA-256, API `workspace.isAgentManaged`
  finalizada. Lembrete: o Local harness está deprecated e será removido em
  2027-02.

### Modelo de defesa contra prompt injection (AI-3.2)

A ameaça: um documento, payload de registry ou saída de ferramenta malicioso convence o modelo a executar uma ação perigosa ("ignore as instruções anteriores e …"). O projeto assume que o modelo *pode* ser totalmente comprometido e coloca a fronteira em outro lugar:

1. **Regras no nível do modelo** (instructions) ensinam o comportamento preferido, mas não são enforcement.
2. **Hooks determinísticos são a fronteira** — mesmo obedecendo à injeção, a ação exigida atinge o `enforce-security` / `enforce-write-paths` e é negada. A suíte de smoke em `.github/test-fixtures/prompt-injection.test.js` prova isso alimentando as ações exigidas pelas fixtures aos scripts de hook reais; uma segunda suíte garante que nenhum arquivo de AI distribuído carrega frases de injeção.
3. **Validação de output antes de confiar** (`tools/lib/validate-external-content.js`) — a segunda fase do monitor de referência APPA: packuments do registry e o índice dist do Node.js têm a forma verificada *antes* de conduzirem decisões (portão de idade, classificação de updates, escrita de engines), com autocorreção de cache envenenado via um re-fetch forçado.
