# M.3.2 — `ai-infra-discovery.js` — Spec de design

> **Spec de 3 campos + riscos** (convenção `spec-lifecycle.instructions.md`).
> Escrita antes da implementação; a PR responde a **Prova** com evidência
> real, e a spec é arquivada no plan-history quando a fase fechar.

## O problema

A M.3.1 entrega um pacote **estático** por camadas (núcleo / +defesas). Mas
projetos diferem em stack (Node puro vs. Astro+TS vs. este toolkit
Node+shell), e a infra certa para cada um não é a mesma. Hoje, calibrar as
`code-quality.<tech>.instructions.md` exige rodar a skill
`generate-quality-instructions` manualmente — e nada descobre **o que falta**
na infra de um projeto (skills/hooks ausentes para o stack detectado). A
infra aprende com o projeto; não é estática (o princípio que o mantenedor
definiu: "autoconfigurar a infra de AI de acordo com o projeto").

## Faz

`tools/ai-infra-discovery.js` — lê um projeto e **descobre + gera/atualiza** a
infra de AI calibrada para ele:

1. **Discovery de tecnologias** (a lógica já provada na skill
   `generate-quality-instructions`): varre o root por extensões e configs
   (`package.json`, `tsconfig.json`, `.astro`, `.sh`, `.husky/`, …) e mapeia
   para tecnologias.
2. **Geração calibrada** de `.github/instructions/code-quality.<tech>.instructions.md`
   por tecnologia detectada, com o padrão MANAGED-block (re-runs atualizam só
   o bloco gerado, nunca o conteúdo do adotante).
3. **Gap report de infra**: cruza o stack detectado com o que existe em
   `.github/` e reporta o que falta (skills/hooks/instructions relevantes para
   aquele stack que o projeto não tem).

## Prova

- Suite de testes `ai-infra-discovery.test.js`: discovery em fixtures
  determinísticos (Node puro, Astro+TS, Node+shell), geração com
  MANAGED-block preservando conteúdo do adotante, gap report correto, e
  o caminho de falha (projeto sem package.json / stack desconhecido).
- **Dogfooding nos 3 contextos:** lscad-test (Node puro), Astro (Astro+TS),
  e este toolkit (Node+shell) como referência — cada um deve gerar as
  instructions certas para o próprio stack e um gap report vazio para este
  repo (a referência já tem tudo).

## Não quebra

- Não toca `scaffold-ai-infra.js` (a M.3.1) nem as 12 camadas de defesa.
- Não escreve fora de `.github/instructions/code-quality.*` e do relatório.
- O MANAGED-block preserva conteúdo do adotante (a regra do
  generate-quality-instructions).
- Todos os 12 gates do pre-commit continuam verdes; `npm test` cobre a nova
  ferramenta.

## Riscos e mitigações

| Risco | Mitigação |
|---|---|
| Discovery erra o stack (falso positivo de tecnologia) | A detecção exige evidência (arquivo + config), nunca só extensão solta; stacks não reconhecidos são **reportados como gaps**, nunca adivinhados (a regra da skill) |
| Re-escrita apaga edição do adotante | MANAGED-block: o gerador só toca o bloco marcado; conteúdo fora dele é preservado e reportado |
| O gap report sugere instalar o que o projeto rejeitou | O report é **consultivo** (nunca aplica); cada sugestão cita por que é relevante para o stack detectado |
| Reconhece o stack mas gera instruction genérica demais | As instructions derivam da rubrica `code-quality-standards` + convenções lidas do próprio projeto (engines, scripts) — nunca um texto fixo |

## Fora de escopo (M.3.2)

- A camada agents/ (o grupo C) — avaliação separada.
- O marketplace do VS Code como canal de distribuição — item aberto no TODO.
- Consolidação do `observability.jsonl` (conceito do ai-memory) — item separado.
