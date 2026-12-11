# Handover — Kimi K3 → Copilot Fusion

> **Para a AI que assume (Fusion):** este arquivo é o seu ponto de partida.
> Leia primeiro a skill `context-recovery` e os arquivos que ela aponta
> (PLAN.md, TODO.md, DECISIONS.md, ai-lessons-learned.md — índices com
> shards). Depois volte aqui para o mapa do terreno, as regras que mais
> doeram quando quebradas, e os padrões de colaboração com o mantenedor.

**Data:** 2026-12-11 · **De:** `kimi-k3` (Moonshot AI) · **Para:** Copilot
Fusion (pool: `mai-code-2`, `mai-code-2-flash`, `gemini-4-carbon`,
`gpt-6-2-astra`, `gpt-6-2-sol`)

---

## 1. O que é este projeto

Repositório **educacional e adotável** de defesa em profundidade contra
ataques de supply chain npm: 12 camadas verificáveis (age gate, assinaturas
de registry, audit, licenças, lockfile, pre-commit integrity, SBOM,
manifesto de adoção com hashes SHA-256, monitor de lifecycle, secrets,
typosquatting, engines) + uma infra de AI completa em `.github/` (skills,
agents, instructions, hooks de runtime) que governa como qualquer AI
(incluindo você) trabalha aqui.

**Versão corrente:** v1.2.0 (2026-12-10) · **Scorecard OpenSSF:** 6.9 ·
**Testes:** 1134 · **Manifest:** 99 arquivos hasheados.

## 2. As cinco regras que você não deve quebrar

1. **Gates provam que checam.** Todo gate tem teste que o faz falhar de
   propósito (convenção "gates-prove-they-check", ADR 2026-11-12). Nunca
   enfraqueça um gate para passar.
2. **Um commit = um intent.** Código, docs e bookkeeping de plano em commits
   separados. O hook `warn-oversized-commit` avisa (não bloqueia).
3. **O plano vive no disco, não na memória da sessão.** PLAN.md vence
   qualquer lembrança; divergiu, atualize o plano no mesmo change.
4. **Sem `npm install <pkg>` direto** — sempre `npm run defence:add` (os 4
   gates: idade, assinaturas, vulnerabilidades, licenças).
5. **Bilíngue sempre:** mudança user-facing = `docs/en/` + `docs/pt-BR/` no
   mesmo commit.

## 3. Armadilhas conhecidas (lições aprendidas, ver shards)

- **Rebase que toca arquivo do manifest → regenere o manifest POR ÚLTIMO**
  (`npm run defence:verify-defences:fix`), senão o CI falha por staleness.
- **Remover versão antiga do runtime (nvm) mata os hooks da sessão viva** —
  o PATH do processo do VS Code aponta para a versão removida. Remova só
  após reiniciar o editor.
- **node:test esconde stdout de child process** — sinais advisory vão no
  NOME do teste, não em console.
- **O hook enforce-security faz match em prosa** — escrever sobre "npm
  install" numa mensagem de commit pode ser bloqueado; reformule.
- **Uma varredura por padrão (grep) NÃO é uma revisão** — pedido de review =
  cada arquivo, linha a linha, veredito por arquivo.
- **Push antes de fetch / link de PR sem verificar o remoto** — sempre
  `git fetch` primeiro; sempre `git ls-remote origin <branch>` depois.
- **"Restrict updates" em rulesets bloqueia QUALQUER merge** — regra para
  refs imutáveis, não para branches de trabalho. Mais restrição ≠ mais
  segurança.

## 4. Estado entregue (o que já existe e funciona)

- **Adoção em 3 contextos provada:** toolkit (referência), Astro blueprint
  (dogfooding real, site no ar), lscad-test (scaffold from scratch).
- **Fase M completa:** `create-defended-project.js`, `scaffold-ai-infra.js`
  (camadas core + defesas auto-detectadas), `ai-infra-discovery.js`
  (evidência → instructions calibradas com MANAGED-block).
- **Infra de AI revisada linha a linha** (2026-12-06/08): registros
  shardados, STE100, ciclo de vida de spec (Faz/Prova/Não-quebra), cadência
  de revisão pré-release.
- **Atribuição multi-modelo funcionando:** trailer `AI-Model:` em todo
  commit + seção AI Attribution no PR template. Use o SEU slug (lista em
  `ai-reviews/README.md`).

## 5. O que vem a seguir (priorizado)

1. **Fase S — Scorecard ≥ 8.0** (TODO.md): provenance no pipeline de release
   (Sigstore keyless + SLSA `.intoto.jsonl` + `gh attestation`). Fato-chave
   verificado: o check Signed-Releases **ignora releases só-código-fonte** —
   a próxima release precisa ter assets para a métrica sair de 0.
2. **Divulgação pública** (decisão 2026-11-12: ampla divulgação após v1.2.0
   — agora desbloqueada, com scorecard público).
3. Backlog P2/P3 no TODO: revisão editorial STE100 dos docs humanos,
   análise de otimização do CHANGELOG, remoção do campo `gaps` morto no
   ai-infra-discovery, changelog assistido, sandbox OS-level, dashboard de
   profiling, docs de agent security.
4. **Avaliações com ADR pendente:** migração ESM (condiciona o marketplace),
   TypeScript (adiado), irmão Rust/cargo.

## 6. Como trabalhar com o mantenedor (Adriano)

- Ele mergeia as PRs; você entrega **link da PR + texto completo** (título +
  corpo no template do repo, com evidência real de gates).
- Ele valoriza **perguntas antes de assumir** em decisões de design — use
  formulários estruturados quando houver escolha real.
- Ele detecta desonestidade de métricas: **nunca** infle números; evidência
  concreta por categoria (regra do project-evaluation).
- Comunicação em **português**; artefatos do repositório (código, docs,
  commits, ADRs) em **inglês** (padrão do projeto), docs humanos em par
  EN/PT-BR.
- Sessões terminam com **destilação**: decisões → ADR, erros → lessons,
  estado → PLAN/TODO, dia → plan-history. Nada fica só na memória.

---

*Este handover é um documento de transição. Registrado em 2026-12-11; pode
ser arquivado no plan-history quando a transição estiver consolidada.*
