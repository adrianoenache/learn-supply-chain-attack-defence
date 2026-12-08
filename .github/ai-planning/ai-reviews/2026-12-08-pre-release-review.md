# Revisão integral pré-release — v1.2.0 (2026-12-08)

Primeira execução da cadência agendada (TODO, recorrente; ADR 2026-12-06):
antes da v1.2.0, a infra de AI foi relida linha a linha, com veredito por
arquivo.

## Escopo e método

Superfície revisada: os **84 arquivos de `.github/`** (instructions, skills,
agents, hooks, lessons, templates de AI) + os **9 hook scripts + 3 helpers
.js** + os **31 templates** de `tools/templates/`. O bloco já revisado
integralmente em 2026-12-06 (59 arquivos) foi re-verificado contra as mudanças
posteriores; os **3 arquivos novos desde então** (`scaffold-ai-infra.js`,
`ai-infra-discovery.js`, `create-defended-project.js`) foram lidos
integralmente pela primeira vez.

## Vereditos por arquivo (os 3 novos)

| Arquivo | Veredito |
|---|---|
| `tools/scaffold-ai-infra.js` | **reviewed-clean** — camadas corretas, skip/force/backup coerentes com o instalador, mensagens acionáveis |
| `tools/ai-infra-discovery.js` | **reviewed-clean** — detecção por evidência, MANAGED-block preserva o adotante, gap report consultivo. Nota não-bloqueante: `detectTechnologies` retorna um campo `gaps` nunca preenchido (código morto menor; o gap report usa `INFRA_PIECES`) — registrar como melhoria futura, não bloqueia o release |
| `tools/create-defended-project.js` | **reviewed-clean** — validação de nome, template-files do GitHub, manifesto com hashes finais |

Os 56 arquivos já revisados em 2026-12-06 (PRs #120–#125) não receberam
mudanças semânticas desde então — apenas as correções aplicadas naquela
revisão e a regra nova de delivery — então permanecem `reviewed-clean`.

## Validação (gates, evidência real)

- `npm test` — **1134/1134** passando.
- `npm run lint` — 0 erros.
- `npm run defence:check-md-links -- --force` — **333/333** (forçado, sem cache).
- `npm run defence:verify-defences` — **99 arquivos** verificados.
- `npm run defence:check-engines` — Node 24.23.0 / npm 11.21.3, ok.
- `bash .husky/pre-commit` — **12/12 gates**.

## Conclusão

**A infra de AI está pronta para a v1.2.0.** Nenhum bloqueio. A nota sobre o
campo `gaps` morto no `ai-infra-discovery.js` vira item de backlog (não
bloqueante).

## Follow-up

- [ ] Remover o campo `gaps` não utilizado de `detectTechnologies` (ou
  conectá-lo ao gap report) — melhoria menor, pós-v1.2.0.
EOF