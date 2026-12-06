# File Organization Instructions

These instructions apply when creating, moving, or renaming files in the repository.

Applies to: `tools/**`, `tools/lib/**`, `docs/**`, `.github/**`

## Tools

- Place new defense scripts in `tools/` with the naming pattern `<action>.js`.
- Add the test file next to the tool: `<action>.test.js`.
- Register new scripts in `package.json` under the `defence:*` prefix.

## Shared Libraries

- Place reusable helpers in `tools/lib/`.
- Use domain-specific filenames: `concurrency.js`, `formatters.js`, `cli.js`, etc.
- Keep each shared module focused on a single responsibility.

## Documentation

- Keep the structure of `docs/en/` and `docs/pt-BR/` identical.
- Add new pages to both `index.md` files; when the page describes a commonly
  used command or concept, add it to the quick-reference too.
- Do not create a separate `docs/ai/` directory. Put AI guidance for humans in
  `docs/en/ai-guidelines.md` and `docs/pt-BR/ai-guidelines.md`.

## AI Customizations

- Agents: `.github/agents/<domain>.agent.md`
- Skills: `.github/skills/<name>/SKILL.md` (plus optional bundled resources —
  templates, examples, scripts — referenced via relative links from `SKILL.md`;
  the Agent Skills spec only loads referenced files)
- Instructions: `.github/instructions/<domain>.instructions.md`
- Hooks: `.github/hooks/<enforcement-type>.json`

> VS Code 1.140 removed support for `.github/prompts/*.prompt.md`. One-shot
> task templates now live in `.github/skills/<name>/SKILL.md` with
> `disable-model-invocation: true`.

## Manifest and Indexes

- Make every new file discoverable from an index, a manifest, or a
  documentation page.
- When copied defense files change, regenerate `.defence-manifest.json` with
  `npm run defence:verify-defences:fix`.
