# Relatório de Dogfooding — Fase M.2 (2026-12-04/05)

Adoção das defesas deste repositório no
[`ae-dev-astro-blueprint`](https://github.com/adrianoenache/ae-dev-astro-blueprint)
do mantenedor (Astro 7.4, TypeScript strict, Content Collections, GitHub
Pages) — o primeiro adotante com `"type": "module"` e um pipeline de produção
real.

Este é um registro datado do que a segunda adoção real revelou — e do que foi
corrigido como resultado (PRs #91–#104). Onde a Fase M.1 provou que o toolkit
funciona num projeto CommonJS legado, a M.2 provou dentro de uma stack moderna
ESM-first com CI/CD próprio.

## O que funcionou de imediato

- O instalador abortou diante do `.npmrc` pré-existente em vez de
  sobrescrevê-lo — e, após a correção abaixo, arquivos byte-idênticos são
  pulados sem atrito.
- O pre-commit adotado rodou os 12 gates na primeira tentativa, uma vez que o
  hash do hook foi parar no slot correto de configuração.
- O gate de licenças fez seu trabalho de verdade: pegou `lightningcss`
  (MPL-2.0, transitivo do pipeline de CSS do Astro) e `sharp/libvips`
  (variantes LGPL-3.0) — forçando uma decisão de política documentada e por
  projeto (ADR 0001 no adotante) em vez de aceitação silenciosa.
- O CI do adotante foi reconstruído no padrão do próprio toolkit: 9 jobs de
  gate independentes, actions pinadas por SHA, e deploy no Pages que só roda
  depois de todos os gates verdes. O pipeline dividido pegou uma regressão
  real em um dia (ver achado 9).

## Gaps encontrados (e corrigidos neste repositório)

| # | Achado | Correção | PR |
| --- | --- | --- | --- |
| 1 | A extração de config de 2026-12-02 deixou os escritores do hash do hook e toda a documentação apontando para o `package.json`, um slot que o arquivo de config ofusca | Instalador/bootstrap gravam o hash no `.sca-defence.config.json`; blocos do adotante migram PARA DENTRO do config copiado; skill, instructions e 5 pares de docs atualizados | #91 |
| 2 | **Todas as ferramentas adotadas quebraram no adotante ESM** (`"type": "module"`) no primeiro `require()` | Marcador de escopo `tools/package.json` (`{"type": "commonjs"}`) copiado com o conjunto; teste de regressão instala num alvo `type=module` | #92 |
| 3 | Testes de engine-range quebraram com pins exatos (`=24.23.0` → range inválido `>==24.23.0`) | Os testes removem qualquer operador suportado, não apenas `>=` | #93 |
| 4 | O gate de URLs externas falhava nos adotantes por causa dos nossos próprios fixtures de teste (`evil.example.com`, `example.invalid`) | `.github/known-dead-urls.md` agora faz parte da superfície adotada | #94 |
| 5 | `update-badge` falhava em adotantes cujo README não tem badge de testes; `failOnUnknown` era config morta (licenças desconhecidas falhavam o `--fail` independentemente) | `updateBadge.required` (padrão false → pula); licenças desconhecidas só falham quando classificadas como proibidas | #95 |
| 6 | O scanner de segredos falhava nos adotantes por causa dos tokens intencionais do próprio arquivo de teste | `.check-secrets-ignore` agora faz parte da superfície adotada | #97 |
| 7 | Mensagens de falha mandavam o adotante editar o `package.json` (ofuscado) e rodar `npm uninstall` no pacote recém-adicionado quando o ofensor era uma dependência PRÉ-EXISTENTE | Mensagens são condicionais e apontam para o `.sca-defence.config.json` | #99 |
| 8 | O instalador abortava diante de arquivos byte-idênticos (um adotante preparado carregando nosso `.npmrc`) | Arquivos idênticos são pulados com aviso; arquivos divergentes mantêm o caminho estrito com `--force` | #100, #101 |
| 9 | Um teste novo de política assertava contra a config de licenças do HOST — verde aqui, vermelho no adotante que permite LGPL-3.0 por exceção | Listas de política são injetáveis; o teste as fixa (classe teste-acoplado-ao-host, pega pelo CI do adotante um dia após o envio) | #102, #104 |

Também entregues: `.defence-profile.json` adicionado às entradas de
`.gitignore` propagadas (#101), normalização SPDX `-or-later`/`-only` para que
variantes casem com a família da política (#102), e as convenções do md-links
para geradores de site (`ignoredDirs` por nome, links de rota) documentadas em
EN + pt-BR (#103).

## Validação após as correções

- Suíte adotada no projeto Astro: **636/636 testes passando**, pre-commit
  12/12 gates, e um **CI de 9 jobs + deploy no Pages verde** de ponta a ponta.
- O adotante roda com engines pinadas exatamente (`=24.23.0` / `=11.21.3`) —
  o primeiro exercício real do operador `=` no `check-engines`.
- A política de licenças do adotante é explícita e documentada: MPL-2.0
  permitida (ferramenta de build, nada distribuído), LGPL-3.0 permitida para
  sharp/libvips com gatilho de revisão escrito (distribuição reabriria a
  decisão).

## Lições para o toolkit

- **A superfície adotada é maior que `tools/`**: arquivo de configuração, hash
  do hook, listas de ignore (`known-dead-urls.md`, `.check-secrets-ignore`),
  entradas de gitignore e o marcador de escopo CommonJS viajam juntos — o
  teste de completude que percorre `tools/` precisa de companheiros para a
  superfície fora de tools.
- **Testes acoplados ao host falham nos adotantes, não aqui.** Qualquer teste
  que leia a config/README/ambiente real vai passar para sempre neste repo e
  quebrar no primeiro adotante que diferir. Duas vezes em 48h (update-badge,
  check-licenses) — entradas de política devem ser injetadas.
- **Adotantes com `"type": "module"` são a norma, não a exceção.** A escolha
  deliberada de CommonJS do conjunto de ferramentas precisa do marcador de
  escopo para sobreviver a stacks modernas.
- **Um CI dividido se paga imediatamente**: o layout com um job por gate
  transformou "build falhou" em "License Check falhou" — o pipeline do
  adotante diagnosticou o achado 9 sem cavar logs.
