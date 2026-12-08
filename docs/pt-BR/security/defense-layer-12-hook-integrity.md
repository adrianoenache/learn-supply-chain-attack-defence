# Camada de Defesa 12 — Integridade do Hook Pre-Commit

O hook `.husky/pre-commit` é um ponto de controle crítico. Se for modificado por malware ou por um contribuidor malicioso, as verificações que deveriam detectar ataques à cadeia de suprimento podem ser silenciosamente desabilitadas.

## O Que Esta Camada Verifica

Esta camada verifica se o arquivo do hook pre-commit no disco corresponde ao hash SHA-256 registrado. Qualquer divergência faz a verificação falhar.

## Configuração

Armazene o hash esperado em `.sca-defence.config.json` (a casa canônica da configuração de defesa desde 2026-12-02):

```json
{
  "defences": {
    "huskyPreCommitHash": "<sha256-do-arquivo-.husky/pre-commit>"
  }
}
```

(O hash muda a cada edição legítima do hook — use `node ./tools/check-hooks.js` para ver o valor atual; a skill `pre-commit-hash-sync` descreve a atualização.)

Para compatibilidade retroativa, a configuração em camadas também aceita `defences.huskyPreCommitHash` (e o campo legado `huskyPreCommitHash` no nível superior) no `package.json`, mas uma cópia lá é ofuscada pelo arquivo de configuração — atualize o arquivo de configuração.

## Implementação

Implementado em:

- [tools/check-hooks.js](../../../tools/check-hooks.js)
- [tools/setup-bootstrap.js](../../../tools/setup-bootstrap.js)
- [.sca-defence.config.json](../../../.sca-defence.config.json)

O `setup-bootstrap.js` instala o hook do husky e registra o hash automaticamente no primeiro bootstrap. O `check-hooks.js` recalcula o hash e o compara com o valor configurado.

## Uso

Execute a verificação manualmente:

```bash
npm run defence:check-hooks
```

Ela também é executada automaticamente pelo hook pre-commit e no CI.

## Atualizando o Hook

Quando o hook for legitimamente alterado:

1. Edite `.husky/pre-commit`.
2. Execute `node tools/setup-bootstrap.js` ou calcule o novo SHA-256 e atualize `defences.huskyPreCommitHash` em `.sca-defence.config.json`.
3. Faça commit dos dois arquivos juntos.
