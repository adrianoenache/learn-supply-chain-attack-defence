# Plano de Ação — ciclo v1.2.x (pós-release v1.2.0)

> **Authoritative plan.** This file is the source of truth for the current
> project plan. AI assistants must read it at the start of every session or
> when the user asks to resume/review the plan. Do not rely on session memory.
>
> Last updated: 2026-12-11

## TL;DR

**Estado:** **v1.2.0 publicada (2026-12-10).** 12 camadas de defesa, 1134
testes, ~96% cobertura, 99 arquivos de defesa verificados, zero P0/P1 de
produto abertos. **OpenSSF Scorecard público: 6.9** (era 5.5; remediação de
Token-Permissions, Security-Policy e SAST/CodeQL entregue). Repositório
endurecido: rulesets completos em main/dev, **commits e tags assinados
(SSH) daqui em diante**, private vulnerability reporting, Dependabot
completo, secret scanning + push protection.

**Transição de modelo (2026-12-11):** a família Kimi não entra no pool do
Copilot Fusion. Handover preparado para o Fusion com os modelos MAI Code 2
Flash, MAI Code 2, Gemini 4 Carbon, GPT-6.2 Sol e GPT-6.2 Astra. O sistema
de contexto (este arquivo + TODO + DECISIONS + lessons + sharded records) é
o mecanismo de continuidade — qualquer sessão nova começa pela skill
`context-recovery`.

**Próximo marco — Fase S (scorecard ≥ 8.0):** S.1 provenance no pipeline de
release (Artifact Attestations + Sigstore keyless + SLSA `.intoto.jsonl`),
S.2 medir o efeito no score, S.3 (opcional) provenance retroativa — com a
ressalva verificada: o check **ignora releases só-código-fonte**, então a
métrica só se move quando existir uma release com assets. Itens e prioridades
no TODO.md § Fase S.

**Pronto para divulgação:** projeto pronto desde v1.0.0; a v1.2.0 +
scorecard público completam os pré-requisitos de vitrine. Decisão de ampla
divulgação pós-v1.2.0 mantida (2026-11-12).

**2026-12-10 — v1.2.0 + scorecard + hardening:** release executada pelo
checklist (worktree isolado, matriz verde, merge-back); scorecard publicado
após patch de CI (timeout 45 min + alinhamento com o exemplo oficial v2.6.0
— `cache-mode: none` exigiu `-ignore` sancionado pelo upstream no actionlint
pinado); hardening DevSecOps (rulesets, signed commits forward-only com
bypass único documentado, "Restrict updates" removido — lição: restrição sem
alvo de ameaça não é segurança). ADRs 2026-12-10.

**2026-12-09 — Node 24.24.0 (security) + revisão VS Code 1.149/1.150:**
piso de engines sobe para `>=24.24.0` (16 CVEs, procedimento L.0; npm
inalterado 11.21.3). Revisão VS Code 1.149/1.149.1/1.150 registrada nos
ai-guidelines EN/PT: os fixes de segurança da 1.149.1 em superfícies de
agente (task labels, terminal completion, network policy) validam o modelo
de contenção hooks-enforce; 1.150 traz sessões multi-root com caveat
(instructions só da pasta default — afeta o workflow de dogfooding) e
sandbox profiles default-on. Zero mudanças estruturais na infra `.github/`.
Biome 2.6.10 sai da quarentena em 2026-12-10 → depois release v1.2.0.

**2026-12-01 — Fase Q concluída:** gate de complexidade próprio
(`check-complexity.js`: tamanho + aninhamento cognitivo), invariante
"libraries never print" (`check-lib-prints.js`, bloqueante), rubrica
`code-quality-standards`, gerador `generate-quality-instructions`, eixo de
complexidade no `code-review-pass` (agora 5 eixos). Q.2/Q.3 fechados como
justify-and-guard + convenção documentada (a "duplicação" era
semântica-defensiva; os relatórios já usavam formatters). Resposta à
pergunta do mantenedor: qualidade com gates próprios, zero acoplamento.

**2026-12-01 — revisão de curso (5 pontos do mantenedor):** VS Code 1.148
(zero breaking; sandbox profiles conversa com o P3 sandbox OS), engines —
piso sobe para Node 26.x **em 2027-10** (Maintenance LTS do 24.x), não por
release. Novos itens: **Fase AI-5** (reviews multi-AI em `ai-reviews/` +
template rígido + atribuição `AI-Model:` — prepara Copilot Fusion),
organização (`.github/ai-planning/` para PLAN/TODO/DECISIONS/STATUS_REPORT;
`.github/ai/` pendente de validação do VS Code 1.148), package.json →
`.sca-defence.config.json` (10 chaves custom). Referências abstraídas:
OpenSpec (ciclo de vida da spec), CAISI (containment de agentes — valida a
fronteira APPA/hooks), STE100 (escrita controlada nas instructions).
Scripts `defence:*` mantidos no package.json (revisitar no futuro).
ADR 2026-12-01.

**2026-11-22 — revisão da proposta M365 Copilot ("Secure AI Supply Chain
Framework"):** a LLM propôs 14 épicos sem conhecer o repositório. Mapeamento
completo (já implementado / parcial / redundante / conflito) e decisões no
TODO.md e ADR 2026-11-22. **Adotados:** OpenSSF Scorecard (P1), AI Usage
Declaration no PR template (P2), revisão VS Code 1.147 (P2), TokenEconomizer
em references (P3). **Rejeitados com justificativa:** `.ai/` dir, Renovate,
Gitleaks, SLSA L3/Sigstore agora, SonarQube Cloud como gate. **O valor real
que o mantenedor viu no SonarQube** (warnings de qualidade) vira a
**Fase Q — code quality com gates próprios, zero acoplamento externo.**

## Fases do ciclo v1.2.0 (a detalhar quando iniciadas)

- **Fase M.2 — Scaffolding completo:** `tools/create-defended-project.js`
  cria projeto zerado com as 12 camadas (opção de incluir a infra de AI).
  Driver: o projeto de teste Astro 7.4.
- **Fase M.3 — Scaffolding de infra AI:** somente `.github/` para
  projetos existentes; avaliar o marketplace do VS Code como canal
  (sinal 1.145: `enabledPlugins` gerenciado impede desinstalação).
- **Fase Q — Code quality sem ferramenta de terceiro:** gate de
  complexidade próprio (`check-complexity.js`), refatoração dirigida dos
  dois maiores módulos, migração de `console.*` para `formatters.js`, eixo
  de complexidade no `code-review-pass`. Detalhes e specs no TODO.md.

## Regras permanentes (valem para todo ciclo)

- **Pós-release: arquivar.** Ao fechar um release, fases concluídas viram
  uma entrada de registro no topo de `.github/plan-history.md` (padrão fixo:
  tipo · PRs · release · 2–4 linhas de "o quê e por quê"). Uma seção datada
  morre quando seu último item fecha — nunca se acumula (regra de higiene,
  ADR 2026-11-12).
- **Fonte da verdade:** este arquivo vence qualquer memória de sessão;
  divergências são resolvidas aqui antes de agir (skill `context-recovery`).
- **Gates por mudança:** `npm test`, `npm run lint`,
  `defence:check-md-links` (se markdown), pre-commit — sempre.
- **Commits granulares:** 1 commit = 1 intent; pares EN/PT juntos no mesmo
  commit; bookkeeping (PLAN/TODO/DECISIONS) separado de código.
- **Branch protection:** nada entra em `main`/`dev` sem PR verde (12 checks)
  — ver inventário exato das regras em
  `docs/{en,pt-BR}/repository-organization.md`.
- **Dependências:** somente via `defence:add` / `defence:update` — nunca
  instalação direta de pacotes fora dos gates.

## Histórico

O histórico completo de fases e releases concluídas foi movido para
[`plan-history.md`](./plan-history.md) (arquivo morto de consulta, mais
recente no topo). Detalhes operacionais em `CHANGELOG.md` e `DECISIONS.md`.
