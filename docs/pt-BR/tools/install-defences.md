# install-defences

`install-defences.js` copia as defesas de cadeia de suprimentos deste projeto para outro projeto Node.js sem publicar um pacote. Ele apenas lê e copia arquivos; nunca executa código do diretório alvo.

## O que faz

- Copia `.npmrc`, `.sca-defence.config.json`, hooks Husky, configuração do Biome, ferramentas, bibliotecas, testes e benchmarks — além de um marcador de escopo CommonJS (`tools/package.json`), para que as ferramentas adotadas continuem funcionando quando o `package.json` raiz do adotante usa `"type": "module"` (padrão Astro/Next/Vite).
- Adiciona scripts npm prefixados com `defence:` ao `package.json` do projeto alvo (aborta diante de nomes de script conflitantes — renomeie o script do alvo para `<nome>:legacy` e rode novamente).
- Adiciona `husky` e `@biomejs/biome` em `devDependencies`, acompanhando os pins **atuais** deste projeto no momento da instalação.
- Migra os blocos de configuração de defesa (`pkgAgeCheck`, `updateCheck`, `licensesCheck`, …) já definidos pelo adotante no `package.json` para o `.sca-defence.config.json` copiado — os blocos do adotante sempre prevalecem.
- Registra `defences.huskyPreCommitHash` no `.sca-defence.config.json` adotado para o hook presente após a cópia, para que o gate `check-hooks` adotado passe desde o primeiro dia.
- Mescla as entradas de estado/cache de defesa no `.gitignore` do alvo (criado quando ausente), para que o estado das ferramentas nunca seja commitado.
- Grava `.defence-manifest.json` com hashes SHA-256 de cada arquivo copiado.
- Pula arquivos já byte-idênticos à fonte (sem `--force`, sem backup).
- Recusa sobrescrever arquivos existentes que divergem, a menos que `--force` seja passado.
- Cria backups antes de sobrescrever.

Implementado em [tools/install-defences.js](../../../tools/install-defences.js). Os relatórios de adoção em projetos reais estão em [Relatório de dogfooding (Fase M.1)](../dogfooding-m1-report.md) e [Relatório de dogfooding (Fase M.2)](../dogfooding-m2-report.md).

## Uso

```bash
# Copiar defesas para outro projeto
node ./tools/install-defences.js /caminho/para/projeto-alvo

# Execução simulada
node ./tools/install-defences.js /caminho/para/projeto-alvo --dry-run

# Forçar sobrescrita (backup é criado)
node ./tools/install-defences.js /caminho/para/projeto-alvo --force

# Atualizar o manifesto local no projeto atual
npm run defence:verify-defences:fix
```

## Exemplo de saída

```text
Installing supply-chain defences into /caminho/para/projeto-alvo
  Copied .npmrc -> /caminho/para/projeto-alvo/.npmrc
  Copied tools/check-package-age.js -> /caminho/para/projeto-alvo/tools/check-package-age.js
  Wrote .defence-manifest.json with <N> file hash(es).
  Updated package.json with defence scripts and husky devDependency.

  ✓ OK   defence files installed into /caminho/para/projeto-alvo
Next steps in the target project:
  1. Run `npm install` to install husky and generate the lock file, then `npm run prepare` — the adopted .npmrc sets ignore-scripts=true, which also blocks the automatic prepare run that wires the git hooks.
  2. Run bash .husky/pre-commit to verify the hook.
  3. Commit .npmrc, .husky/, tools/, and package.json changes.

── Summary ───────────────────────────────────────────
  ✓ OK   <N> passed
```

(A saída da ferramenta é em inglês. Sendo um workflow instalador, intencionalmente não há modo `--quiet`.)

## Camada de defesa relacionada

- [Adotando em outros projetos](../adopting-in-other-projects.md)
- [Camada de Defesa 5 — Hook de pre-commit](../security/defense-layer-5-precommit-hook.md)
