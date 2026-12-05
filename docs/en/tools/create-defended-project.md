# create-defended-project

`create-defended-project.js` scaffolds a NEW, zeroed Node.js project with the full defence stack wired in — the complement of [install-defences](install-defences.md), which adopts into EXISTING projects.

## What it creates

- `package.json` — name, `private: true`, **exact engine pins** (this repo's current engines with the `=` operator: a freshly scaffolded project is fully controlled by its author, per the engines ADR), all defence scripts, and husky/biome devDependency pins read from this repo at scaffold time (never hardcoded).
- The adopted toolset via the same `FILES_TO_COPY` the installer uses — the two paths can never drift apart — including the `tools/package.json` CommonJS scope marker.
- `.sca-defence.config.json` with the pre-commit hook hash recorded, and `.defence-manifest.json` whose hashes match the files on disk.
- `README.md` (setup instructions), `LICENSE` (MIT, year + author from git), `.nvmrc`, and a `.gitignore` with the defence-state entries.

## Usage

```bash
# Scaffold into a new or GitHub-template directory
node ./tools/create-defended-project.js ../my-new-project --name my-new-project

# The GitHub web UI creates repos with LICENSE/.gitignore/README.md — --force
# regenerates them (with backup)
node ./tools/create-defended-project.js ../my-new-project --name my-new-project --force

# Preview without writing
node ./tools/create-defended-project.js ../my-new-project --name my-new-project --dry-run
```

Then, in the new project:

```bash
npm run defence:bootstrap   # first install through the age/signature/audit gates
npm run prepare             # wire the git hooks
npm test                    # the adopted suite should pass from day one
```

## Safety rules

- Refuses non-empty directories (except GitHub-template files with `--force`); existing projects belong to `install-defences.js`.
- No network calls — everything derives from this repository or from flags.
- The package name is validated against the npm naming rules before anything is written.

Implemented in [tools/create-defended-project.js](../../../tools/create-defended-project.js). Proven by dogfooding in the [Fase M.2 report](../dogfooding-m2-report.md).
