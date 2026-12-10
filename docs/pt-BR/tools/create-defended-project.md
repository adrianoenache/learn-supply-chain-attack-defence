# create-defended-project

`create-defended-project.js` cria um projeto Node.js NOVO, zerado, com a pilha de defesa completa já conectada — o complemento do [install-defences](install-defences.md), que adota em projetos EXISTENTES.

## O que ele cria

- `package.json` — nome, `private: true`, **pins exatos de engine** (as engines atuais deste repositório com o operador `=`: um projeto recém-criado é totalmente controlado pelo autor, conforme o ADR de engines), todos os scripts de defesa, e os pins de devDependencies husky/biome lidos deste repo no momento do scaffolding (nunca fixados no código).
- O conjunto adotado via a mesma `FILES_TO_COPY` que o instalador usa — os dois caminhos nunca divergem — incluindo o marcador de escopo CommonJS `tools/package.json`.
- `.sca-defence.config.json` com o hash do hook pre-commit registrado, e `.defence-manifest.json` cujos hashes correspondem aos arquivos em disco.
- `README.md` (instruções de setup), `LICENSE` (MIT, ano + autor do git), `.nvmrc`, e um `.gitignore` com as entradas de estado das defesas.

## Uso

```bash
# Criar num diretório novo ou de template do GitHub
node ./tools/create-defended-project.js ../meu-projeto --name meu-projeto

# Repositórios criados pela UI do GitHub vêm com LICENSE/.gitignore/README.md
# — --force os regenera (com backup)
node ./tools/create-defended-project.js ../meu-projeto --name meu-projeto --force

# Pré-visualizar sem escrever
node ./tools/create-defended-project.js ../meu-projeto --name meu-projeto --dry-run
```

Depois, no novo projeto:

```bash
npm run defence:bootstrap   # primeira instalação passando pelos gates
npm run prepare             # conecta os hooks do git
npm test                    # a suíte adotada deve passar desde o primeiro dia
```

## Regras de segurança

- Recusa diretórios não-vazios (exceto arquivos de template do GitHub com `--force`); projetos existentes usam `install-defences.js`.
- Nenhuma chamada de rede — tudo deriva deste repositório ou das flags.
- O nome do pacote é validado contra as regras de nomes do npm antes de qualquer escrita.

Implementado em [tools/create-defended-project.js](../../../tools/create-defended-project.js). Provado pelo dogfooding no [relatório da Fase M.2](../dogfooding-m2-report.md).
