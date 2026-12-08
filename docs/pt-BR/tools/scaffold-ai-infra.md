# scaffold-ai-infra

`scaffold-ai-infra.js` instala a **infraestrutura de AI portável** (`.github/`) em qualquer projeto Node.js — o complemento das ferramentas de defesa, com zero dependência delas. É a entrega da Fase M.3: a camada de AI como um pacote adotável e independente.

## O que ele instala

- `.github/copilot-instructions.md` — um arquivo always-on genérico (contexto antes da ação, validação antes de concluir, granularidade de commits, sem segredos, continuidade de sessão).
- **Skills portáveis** — `context-recovery` e `self-review` (as duas que não têm acoplamento com o toolkit de defesa).
- **Esqueleto de planejamento** — templates de `ai-planning/PLAN.md`, `TODO.md`, `DECISIONS.md` e o índice `ai-lessons-learned.md`.
- **Hooks genéricos parametrizados** — `enforce-security` (bloqueia chamadas de rede com credenciais, force-push em branches compartilhadas, instalações diretas de dependências) e `enforce-write-paths` (bloqueia escritas em `.env`, `.git`, escapes do workspace; avisa em `.husky/` e `package.json`), além dos helpers compartilhados de hook (`parse-hook-input.js`, `log-hook-event.js`). Os hooks rodam com `node` puro — nenhuma ferramenta de defesa é necessária.

## Camadas

O pacote é dividido por adoção: o **núcleo** chega a qualquer projeto; a
**camada de defesas** (as 10 skills que orquestram os gates — security-audit,
dependency-review, docs-update, docs-completeness, validate-urls,
educational-code-review, project-status-evaluation, pre-commit-hash-sync,
code-review-pass, release-checklist — e os hooks ligados às defesas) é
adicionada quando o alvo já adotou o toolkit de defesa (auto-detectado por
um script `defence:*` no package.json) ou quando `--with-defences` é passado.

Os templates vivem em `tools/templates/ai-infra/` — são as versões portáveis, não cópias dos arquivos `.github/` deste repo (que referenciam ferramentas de defesa).

## Uso

```bash
# Instalar num projeto Node.js
node ./tools/scaffold-ai-infra.js /caminho/do/projeto-alvo

# Pré-visualizar sem escrever
node ./tools/scaffold-ai-infra.js /caminho/do/projeto-alvo --dry-run

# Sobrescrever arquivos existentes (backup criado antes)
node ./tools/scaffold-ai-infra.js /caminho/do/projeto-alvo --force
```

## Regras de segurança

- Exige um `package.json` no alvo (os hooks rodam com `node`).
- Pula arquivos byte-idênticos; recusa arquivos divergentes sem `--force` (backup antes) — o contrato do instalador.
- Nenhuma chamada de rede; tudo deriva dos templates empacotados.

## O que ele deliberadamente NÃO instala

A camada acoplada ao toolkit — os 9 agents de domínio, as skills dependentes de defesa (security-audit, docs-update, …) e os hooks ligados às defesas (`sync-pre-commit-hash`, `suggest-validation`) — só faz sentido quando o projeto adota as ferramentas de defesa (`install-defences.js`). Adote as defesas primeiro; depois este pacote cresce com o `ai-infra-discovery` (M.3.2).

Implementado em [tools/scaffold-ai-infra.js](../../../tools/scaffold-ai-infra.js).
