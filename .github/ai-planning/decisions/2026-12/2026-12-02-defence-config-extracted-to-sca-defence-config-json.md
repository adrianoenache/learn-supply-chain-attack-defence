### 2026-12-02 — Defence config extracted to .sca-defence.config.json

- **Decision:** The 10 custom configuration keys moved out of package.json
  into `.sca-defence.config.json` (project-prefixed so it never collides in
  an adopter project). Precedence in `tools/lib/config.js`: defaults <-
  package.json (legacy fallback) <- `.sca-defence.config.json` (primary) <-
  `.defence.config.json` (reserved final override). The installer reads the
  source's config file and copies it to the adopter (FILES_TO_COPY +
  manifest), with a package.json fallback for older layouts.
- **Context:** package.json had grown to 201 lines, ~113 of them custom
  defence config — and for adopters, defence config inside their package.json
  pollutes a file that is theirs. The maintainer asked for a project-prefixed
  external file. Discovered during implementation: `.defence.config.json`
  never existed as a file — it is a reserved override path in config.js.
- **Rejected alternative:** Renaming the reserved `.defence.config.json` path
  and moving everything into it — it is the per-project override layer, a
  different job from the primary config; merging them would remove the
  override capability.
- **Consequences:** package.json is back to npm essentials (91 lines); the
  config file is tracked in the adoption manifest; adopters get a clean,
  non-colliding config file from the installer.
- **Amendment 2026-12-04:** the extraction left stale references behind
  (lesson logged the same day). Follow-up corrections: `install-defences.js`
  and `setup-bootstrap.js` record `defences.huskyPreCommitHash` in the
  config file (package.json only when no config file exists); the installer
  migrates adopter-defined blocks from package.json INTO the copied config
  file (adopter wins, canonical location) instead of merging defaults into
  package.json; the manifest is written after that migration so its hashes
  match the final content.
