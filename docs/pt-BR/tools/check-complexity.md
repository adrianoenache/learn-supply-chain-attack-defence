# check-complexity

`check-complexity.js` é o gate de complexidade de código do próprio projeto (Fase Q, ADR 2026-11-22). Ele falha quando um módulo-fonte `tools/*.js` cresce além de um orçamento de linhas **sem uma justificativa explícita e documentada** — capturando o drift que produziu os módulos de ~970/939 linhas que o plugin de análise estática do mantenedor sinalizou, sem acoplamento a nenhum serviço externo.

## O que faz

- Mede o **tamanho do arquivo** (linhas não vazias) e o **tamanho das funções** de cada arquivo-fonte em `tools/` (testes excluídos — são documentação executável e podem ser longos).
- Um tamanho só é problema quando não é justificado. Documente um tamanho intencional com `// complexity-ok: <motivo>` na primeira linha do arquivo (orçamento de arquivo) ou na linha de declaração da função (orçamento de função) — a regra de valores hardcoded aplicada ao tamanho.
- Por padrão é **consultivo** (exit 0, imprime avisos) enquanto o orçamento é calibrado contra o codebase atual; torna-se bloqueante com `--fail` ou `complexityCheck.enforce: true`.
- Vem com testes que o fazem falhar de propósito (Lição 3 do Cowork).

Implementado em [tools/check-complexity.js](../../../tools/check-complexity.js).

## Uso

```bash
npm run defence:check-complexity              # relatório consultivo (padrão)
npm run defence:check-complexity:fail         # bloqueante (exit 1 quando acima do orçamento)
node ./tools/check-complexity.js --format json  # legível por máquina
node ./tools/check-complexity.js --quiet        # apenas código de saída
```

## Configuração

Lida de `package.json` `complexityCheck` (ou `.sca-defence.config.json` quando extraído):

| Chave | Padrão | Significado |
| --- | --- | --- |
| `maxFileLines` | `400` | Linhas não vazias por arquivo-fonte. |
| `maxFunctionLines` | `80` | Linhas por corpo de função. |
| `enforce` | `false` | Quando `true`, exit 1 acima do orçamento mesmo sem `--fail`. |

## Exemplo de saída (consultivo)

```text
  ⚠ WARN tools/update-packages.js — 437 lines (limit 400). Add '// complexity-ok: <reason>' or refactor.
  ⚠ WARN advisory mode — rerun with --fail (or set complexityCheck.enforce) to block

── Summary ───────────────────────────────────────────
  ✓ OK   0 passed
  ⚠ WARN 11 warned
  Next: justify with // complexity-ok or refactor the module
```

(A saída da ferramenta é em inglês.) A baseline atual é de 11 itens acima do orçamento (2026-12-01); o gate permanece consultivo até a refatoração Q.2/Q.3 zerar a baseline, quando `enforce` o torna um gate bloqueante de CI.

## Códigos de saída

- `0` — dentro do orçamento, ou modo consultivo.
- `1` — há itens acima do orçamento e o gate está impondo (`--fail` ou `enforce: true`).

## Baseline atual (consultivo)

Ver a tabela na [versão em inglês](../../en/tools/check-complexity.md#current-baseline-advisory) — os números são idênticos (saída medida da ferramenta).
