# ai-infra-discovery

`ai-infra-discovery.js` discovers a project's technologies and generates (or refreshes) the calibrated per-technology code-quality instructions, plus a consultive report of the AI-infra gaps for that stack. This is the Fase M.3.2 deliverable: the AI layer learns from the project instead of shipping a static bundle.

## What it does

1. **Technology discovery** — scans the project root for config files, source extensions, and directory markers, and maps them to technologies (JavaScript/Node, TypeScript, Shell, Astro). Every detection requires evidence; an unrecognized stack is reported, never guessed.
2. **Calibrated generation** — writes `.github/instructions/code-quality.<tech>.instructions.md` per detected technology, in the controlled style (STE100), wrapped in MANAGED-block markers so re-runs refresh only the generated block and never touch adopter-written content.
3. **Consultive gap report** — cross-references the detected stack with the AI infra present in `.github/` and reports what is missing (skills/hooks/instructions relevant to that stack), with the reason each piece fits. **It never installs anything** — closing the gaps is the `scaffold-ai-infra.js` job.

## Usage

```bash
# Discover and calibrate the current project
node ./tools/ai-infra-discovery.js

# Discover another project
node ./tools/ai-infra-discovery.js /path/to/project

# Preview without writing
node ./tools/ai-infra-discovery.js /path/to/project --dry-run
```

Re-run it any time the project's stack changes: the MANAGED-block refresh is idempotent and preserves adopter notes.

## Design notes

- The discovery logic is the one proven by the `generate-quality-instructions` skill, now a runnable tool (a skill requires an AI session; a tool runs in CI).
- The gap report is consultive by design — the project learned that too many automatic gates create friction; a recommendation with a reason lets the maintainer decide.

Implemented in [tools/ai-infra-discovery.js](../../../tools/ai-infra-discovery.js). Design spec: [`.github/ai-planning/ai-reviews/2026-12-08-m32-discovery-spec.md`](../../../.github/ai-planning/ai-reviews/2026-12-08-m32-discovery-spec.md).
