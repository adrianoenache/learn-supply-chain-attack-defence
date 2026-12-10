# Dogfooding Report — Fase M.2 (2026-12-04/05)

Adoption of this repository's defences into the maintainer's
[`ae-dev-astro-blueprint`](https://github.com/adrianoenache/ae-dev-astro-blueprint)
(Astro 7.4, TypeScript strict, Content Collections, GitHub Pages) — the first
adopter with `"type": "module"` and a real production pipeline.

This is a dated record of what the second real adoption surfaced — and what
was fixed as a result (PRs #91–#104). Where Fase M.1 proved the toolkit works
in a legacy CommonJS project, M.2 proved it inside a modern ESM-first stack
with its own CI/CD.

## What worked out of the box

- The installer aborted on the pre-existing `.npmrc` instead of overwriting
  it — and after the fix below, byte-identical files are skipped cleanly.
- The adopted pre-commit ran all 12 gates on the first try once the hook hash
  landed in the right config slot.
- The license gate did its real job: it caught `lightningcss` (MPL-2.0, a
  transitive of the Astro CSS pipeline) and `sharp/libvips` (LGPL-3.0
  variants) — forcing a documented, per-project policy decision (ADR 0001 in
  the adopter) instead of silent acceptance.
- The adopter's CI was rebuilt on the toolkit's own pattern: 9 independent
  gate jobs, SHA-pinned actions, and a Pages deploy that only runs after every
  gate passes. The split pipeline caught a real regression within a day (see
  finding 9).

## Gaps found (and fixed in this repository)

| # | Finding | Fix | PR |
| --- | --- | --- | --- |
| 1 | The 2026-12-02 config extraction left the hook-hash writers and every doc pointing at `package.json`, a slot the config file shadows | Installer/bootstrap record the hash in `.sca-defence.config.json`; adopter blocks migrate INTO the copied config; skill, instructions and 5 doc pairs updated | #91 |
| 2 | **Every adopted tool crashed in the ESM adopter** (`"type": "module"`) at the first `require()` | `tools/package.json` scope marker (`{"type": "commonjs"}`) copied with the toolset; regression test installs into a `type=module` target | #92 |
| 3 | Engine-range tests broke under exact pins (`=24.23.0` → invalid range `>==24.23.0`) | Tests strip any supported operator, not just `>=` | #93 |
| 4 | The external-URL gate failed adopters on our own test fixtures (`evil.example.com`, `example.invalid`) | `.github/known-dead-urls.md` is now part of the adopted surface | #94 |
| 5 | `update-badge` failed adopters whose README has no test badge; `failOnUnknown` was dead config (unknown licenses failed `--fail` regardless) | `updateBadge.required` (default false → skip); unknown licenses fail only when classified prohibited | #95 |
| 6 | The secret scanner failed adopters on the intentional token fixtures in its own test file | `.check-secrets-ignore` is now part of the adopted surface | #97 |
| 7 | Failure messages told adopters to edit `package.json` (shadowed) and to `npm uninstall` the just-added package when a PRE-EXISTING dependency was the offender | Messages are conditional and point at `.sca-defence.config.json` | #99 |
| 8 | The installer aborted on byte-identical files (a prepared adopter carrying our `.npmrc`) | Identical files are skipped with a note; divergent files keep the strict `--force` path | #100, #101 |
| 9 | A new policy test asserted against the HOST's license config — green here, red in the adopter that allows LGPL-3.0 by exception | Policy lists are injectable; the test pins them (host-coupled-test class, caught by the adopter's CI one day after shipping) | #102, #104 |

Also shipped: `.defence-profile.json` added to the propagated `.gitignore`
entries (#101), SPDX `-or-later`/`-only` normalization so variants match the
policy family (#102), and the md-links conventions for site generators
(name-based `ignoredDirs`, route links) documented EN + pt-BR (#103).

## Validation after the fixes

- Adopted suite in the Astro project: **636/636 tests passing**, pre-commit
  12/12 gates, and a **9-job CI + Pages deploy green** end to end.
- The adopter runs engines pinned exactly (`=24.23.0` / `=11.21.3`) — the
  first real exercise of the `=` operator path in `check-engines`.
- The adopter's license policy is explicit and documented: MPL-2.0 allowed
  (build-time tool, nothing distributed), LGPL-3.0 allowed for sharp/libvips
  with a written review trigger (distribution would reopen the decision).

## Lessons for the toolkit

- **The adopted surface is bigger than `tools/`**: config file, hook hash,
  ignore lists (`known-dead-urls.md`, `.check-secrets-ignore`), gitignore
  entries and the CommonJS scope marker all travel together — the completeness
  test that walks `tools/` needs companions for the non-tools surface.
- **Host-coupled tests fail in adopters, not here.** Any test that reads the
  real config/README/environment will pass forever in this repo and break in
  the first adopter that differs. Twice in 48h (update-badge, check-licenses)
  — policy inputs must be injected.
- **Adopters with `"type": "module"` are the norm, not the edge.** The
  toolset's deliberate CommonJS choice needs the scope marker to survive
  modern stacks.
- **A split CI pays for itself immediately**: the per-gate job layout turned
  "build failed" into "License Check failed" — the adopter's pipeline
  diagnosed finding 9 without any log digging.
