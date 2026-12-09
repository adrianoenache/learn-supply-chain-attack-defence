# Referências

Esta página reúne links úteis sobre as defesas implementadas neste projeto e sobre tópicos relacionados à segurança de supply chain. As seções extras abaixo são **apenas para referência** — não fazem parte do código do projeto, mas podem ajudar você a decidir o que implementar em seus próprios repositórios.

## Referências do Projeto

- [npm audit](https://docs.npmjs.com/cli/commands/npm-audit)
- [npm audit signatures](https://docs.npmjs.com/cli/commands/npm-audit#audit-signatures)
- [npm ci](https://docs.npmjs.com/cli/commands/npm-ci)
- [npm config](https://docs.npmjs.com/cli/commands/npm-config)
- [Husky](https://typicode.github.io/husky/)
- [Node.js test runner](https://nodejs.org/api/test.html)
- [OpenSSF Scorecard](https://github.com/ossf/scorecard)
- [A successful Git branching model (Vincent Driessen, 2010)](https://nvie.com/posts/a-successful-git-branching-model/) — o modelo Gitflow que este repositório segue com comandos git puros; ver [Fluxo de trabalho Git](git-workflow.md).
- [gitworkflows(7) — documentação oficial do git](https://git-scm.com/docs/gitworkflows) — a descrição do próprio upstream dos fluxos de branches de tópico/release/hotfix.

## Segurança de Agentes de AI

Referências acadêmicas e da indústria relevantes para a camada de customização de AI do projeto (hooks, skills e agents em `.github/`).

- [APPA: Recoverable Information-Flow Control for Real-World LLM Agents (arXiv:2607.24625)](https://arxiv.org/abs/2607.24625v2) — monitor de referência em duas fases (pré-dispatch + validação de output), branches descartáveis de confinamento de taint e recuperação em vez de aborto. Inspirou os itens AI-2.7.5 e AI-3.2 do plano.
- [How we built Copilot Cowork: migração Python→Rust (Microsoft Command Line, 2026-11-02)](https://commandline.microsoft.com/how-we-built-copilot-cowork-python-to-rust-migration/) — seis práticas de um time cujos agentes escreveram a maior parte do código: spec antes do código, agentes estreitos dentro de fronteiras claras (o host decide, o modelo nunca detém credenciais), checks que precisam provar que checaram algo, aprendizados do time commitados no repositório, codebase moldado para trabalho paralelo e loops automatizados com alvos e limites. Comparado com a infraestrutura de AI deste repositório em DECISIONS.md (ADR 2026-11-12).
- [Modern Web Guidance (Chrome, cross-browser com Firefox/Edge — v1.0, 2026-11-10)](https://developer.chrome.com/docs/modern-web-guidance) — um pacote de skills que embarca expertise de plataforma web (acessibilidade, UX, performance, segurança de HTML/CSP) em agentes de código, com dashboard público de avaliações. **Não instalado neste repositório** (ferramentas Node.js de CLI, zero front-end); a nota de instalação defendida vale para adotantes: nunca `npx modern-web-guidance@latest install` diretamente — fixe o pacote e adicione via `defence:add` para que os gates de idade, assinatura, vulnerabilidade e licença rodem antes. Será avaliada no dogfooding de adoção do projeto Astro 7.4 (ver TODO.md).

- [OpenSpec — framework de desenvolvimento orientado a spec (Fission AI)](https://openspec.dev/) — um framework leve de specs cujo ciclo de vida (explore → propose → apply → verify → archive) fecha o loop que nossa spec de 3 campos deixa aberto: a implementação é verificada contra a spec e specs concluídas são arquivadas. Abstraído como candidato a convenção (TODO), não instalado. [GitHub](https://github.com/Fission-AI/OpenSpec).
- [Technical Guidelines for AI Agent Containment (Canadian AI Safety Institute / U. Toronto / Vector Institute)](https://ised-isde.canada.ca/site/ised/en/technical-guidelines-ai-agent-containment) — 50 anos de lições de segurança computacional aplicadas à contenção de agentes de AI: políticas de segurança, mecanismos de enforcement, procedimentos de contenção. Sua premissa (alignment + sandboxing sozinhos não bastam) valida independentemente a fronteira APPA/hooks deste projeto. **Citada como a referência de autoridade** do nosso modelo de contenção (hooks como mecanismos de enforcement, deny-by-default para operações perigosas).
- [ASD-STE100 Simplified Technical English + AI (white paper)](https://www.asd-ste100.org/assets/files/WhitePaper-ASD-STE100_and_AI.pdf) — escrita técnica controlada (vocabulário restrito, regras sem ambiguidade) aplicada a instruções para AI: menos ambiguidade significa menos erros do agente. Conceito por trás de uma convenção de escrita controlada para nossas instructions. ([downloads STE](https://www.asd-ste100.org/STE_downloads.html#article02-52).)
- [TokenEconomizer (Microsoft)](https://github.com/microsoft/TokenEconomizer) — controle de custo black-box para coding agents ([paper](https://arxiv.org/html/2610.22732v1); [plugin VS Code/Copilot](https://github.com/microsoft/TokenEconomizer/blob/main/plugin/README.md#github-copilot-in-vs-code)). Complementa a prática de "eficiência de créditos" deste repositório com uma abordagem empírica e medida. Ferramenta de IDE, não dependência do projeto.
- [Copilot Fusion: #1 among coding agents, at one-third the cost (GitHub Blog, 2026-12-07)](https://blog.github.com/ai-and-ml/copilot-fusion-1-among-coding-agents-at-one-third-the-cost/) — orquestração multi-modelo GA em todos os planos Copilot: um router escolhe workflow (single, cascade ou critique), modelo e esforço de raciocínio por turno, com estabilidade de prompt cache como restrição de design e políticas de roteamento como dados versionados. Primeiro lugar no Artificial Analysis Coding Agent Index v2.1 (score 60 a US$ 4,13/tarefa) e no Terminal-Bench 4.1 (71,2%). Relevante para a prática de atribuição multi-modelo deste repositório (trailer `AI-Model:` nos commits) e para os recursos de model router que chegaram no VS Code 1.149/1.150.

## Referências Extras

### Gerenciamento de Segredos

Ferramentas para armazenar e recuperar valores sensíveis (chaves de API, tokens, credenciais de banco de dados) fora do código-fonte.

- [HashiCorp Vault OSS](https://www.vaultproject.io/) — Gerenciador de segredos open source. Auto-hospedado, gratuito.
- [AWS Secrets Manager](https://aws.amazon.com/secrets-manager/) — Armazenamento gerenciado de segredos. Pago; aproximadamente **US$ 0,40 por segredo/mês** mais **US$ 0,05 a cada 10.000 chamadas de API**. Preços variam por região.
- [Azure Key Vault](https://azure.microsoft.com/en-us/products/key-vault) — Armazenamento gerenciado de segredos e chaves. Pago; aproximadamente **US$ 0,03 a cada 10.000 operações** mais custos de armazenamento de chaves/certificados. Preços variam por região.
- [Google Secret Manager](https://cloud.google.com/secret-manager) — Armazenamento gerenciado de segredos. Pago; aproximadamente **US$ 0,06 por segredo/mês** mais **US$ 0,03 a cada 10.000 acessos**. Preços variam por região.

### Assinatura de Artefatos e Provenance

Ferramentas e frameworks para verificar se um artefato publicado foi construído a partir de uma fonte confiável.

- [Sigstore](https://www.sigstore.dev/) — Padrão gratuito e open source para assinar e verificar artefatos de software. Inclui o [Cosign](https://github.com/sigstore/cosign) para assinatura de containers.
- [SLSA — Supply-chain Levels for Software Artifacts](https://slsa.dev/) — Framework gratuito e aberto para melhorar a integridade de artefatos e a segurança da supply chain.

### Padrões de SBOM

Padrões para descrever os componentes de uma lista de materiais de software.

- [CycloneDX](https://cyclonedx.org/) — Padrão de SBOM gratuito e open source mantido pela OWASP.
- [SPDX](https://spdx.dev/) — Padrão de SBOM gratuito e open source mantido pela Linux Foundation e reconhecido como padrão ISO.

### Secret Scanning

Ferramentas para detectar segredos acidentalmente commitados no controle de versão.

- [TruffleHog](https://trufflesecurity.com/trufflehog) — Scanner de segredos open source. Também existe uma versão comercial com recursos extras.
- [git-secrets](https://github.com/awslabs/git-secrets) — Ferramenta gratuita e open source da AWS Labs que evita o commit de segredos no Git.
