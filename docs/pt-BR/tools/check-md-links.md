# check-md-links

`check-md-links.js` valida se os links internos relativos na documentação Markdown apontam para arquivos reais. Ele garante que as referências cruzadas entre documentos apontem para arquivos existentes.

## O que faz

- Descobre todos os arquivos `.md` no repositório fora dos diretórios ignorados.
- Extrai links relativos e referências de imagem.
- Verifica se o arquivo ou âncora de destino existe.
- Usa cache por hash de conteúdo para que execuções repetidas só re-verifiquem arquivos alterados.

Implementado em [tools/check-md-links.js](../../../tools/check-md-links.js).

## Configuração

Configurações de cache em `.sca-defence.config.json` sob `checkMdLinks` (legado: `package.json`):

```json
{
  "checkMdLinks": {
    "ignoredDirs": ["node_modules", ".git"],
    "cacheTtlHours": 24,
    "cacheFile": ".md-links-cache.json"
  }
}
```

**`ignoredDirs` casa NOMES de diretório, não caminhos** — `src/pages` nunca
casa; use o nome puro (`pages`), que poda todo diretório com esse nome na
árvore.

**Geradores de site (Astro, Next, …):** markdown em `src/pages/` e
`src/content/` usa links de ROTA (`../blog`), não caminhos de filesystem — o
verificador não consegue resolvê-los. Convenção: adicione esses nomes de
diretório a `ignoredDirs` (o blueprint Astro ignora `pages` e `content`) e
mantenha a documentação escrita à mão (`docs/`, `README.md`) totalmente
verificada.

## Uso

```bash
# Execução normal
npm run defence:check-md-links

# Forçar re-verificação de todos os links
npm run defence:check-md-links -- --force

# Modo quiet (apenas código de saída; links quebrados continuam visíveis)
npm run defence:check-md-links -- --quiet
```

`--silent` permanece como alias de compatibilidade de `--quiet`.

## Exemplo de saída

```text
  ✓ OK   checked 197 markdown file(s); all local links are valid (197 from cache)

── Summary ───────────────────────────────────────────
  ✓ OK   197 passed
```

(A saída da ferramenta é em inglês; os contadores refletem o repositório vivo e mudam conforme páginas são adicionadas.)

## Camada de defesa relacionada

- Portão de qualidade da documentação.
- Executado pelo `.husky/pre-commit` após alterações em markdown.
