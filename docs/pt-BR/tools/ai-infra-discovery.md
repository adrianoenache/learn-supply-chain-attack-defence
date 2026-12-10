# ai-infra-discovery

`ai-infra-discovery.js` descobre as tecnologias de um projeto e gera (ou atualiza) as instructions de qualidade calibradas por tecnologia, além de um relatório consultivo das lacunas de infra de AI para aquele stack. É a entrega da Fase M.3.2: a camada de AI aprende com o projeto em vez de instalar um pacote estático.

## O que ele faz

1. **Discovery de tecnologias** — varre a raiz do projeto por arquivos de configuração, extensões de código e marcadores de diretório, e mapeia para tecnologias (JavaScript/Node, TypeScript, Shell, Astro). Toda detecção exige evidência; um stack não reconhecido é reportado, nunca adivinhado.
2. **Geração calibrada** — escreve `.github/instructions/code-quality.<tech>.instructions.md` por tecnologia detectada, no estilo controlado (STE100), dentro de marcadores MANAGED-block para que re-execuções atualizem só o bloco gerado e nunca toquem o conteúdo do adotante.
3. **Relatório consultivo de lacunas** — cruza o stack detectado com a infra de AI presente em `.github/` e reporta o que falta (skills/hooks/instructions relevantes para aquele stack), com a razão de cada peça. **Nunca instala nada** — fechar as lacunas é trabalho do `scaffold-ai-infra.js`.

## Uso

```bash
# Descobrir e calibrar o projeto atual
node ./tools/ai-infra-discovery.js

# Descobrir outro projeto
node ./tools/ai-infra-discovery.js /caminho/do/projeto

# Pré-visualizar sem escrever
node ./tools/ai-infra-discovery.js /caminho/do/projeto --dry-run
```

Re-execute quando o stack do projeto mudar: a atualização via MANAGED-block é idempotente e preserva as notas do adotante.

## Decisões de design

- A lógica de discovery é a mesma provada pela skill `generate-quality-instructions`, agora como ferramenta executável (uma skill exige uma sessão de AI; uma ferramenta roda em CI).
- O relatório de lacunas é consultivo por design — o projeto aprendeu que gates automáticos demais criam atrito; uma recomendação com razão deixa o mantenedor decidir.

Implementado em [tools/ai-infra-discovery.js](../../../tools/ai-infra-discovery.js). Spec de design: [`.github/ai-planning/ai-reviews/2026-12-08-m32-discovery-spec.md`](../../../.github/ai-planning/ai-reviews/2026-12-08-m32-discovery-spec.md).
