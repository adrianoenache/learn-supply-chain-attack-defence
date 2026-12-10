# Educational Code Quality Instructions

These instructions apply when writing or modifying code intended to teach or
explain supply-chain defense concepts.

Applies to: `tools/**/*.js`, `tools/**/*.test.js`

## Headers

- Start every tool and shared library with a header comment that explains:
  - What the file does.
  - Why it exists in the project.
  - Its primary CLI usage or entry point.
  - Any security caveats a learner should know.

## Error Messages

- Make every error message actionable: state what failed, which resource is
  involved, and what the user should do next.
- Do not write generic messages like "Error occurred." Write "Package age check
  FAILED for foo@1.0.0 — run `npm run defence:pkg-age-check -- --pkg foo@1.0.0`
  for details."

## Hardcoded Values

- When a hardcoded value is intentional, add an inline comment that explains
  why it is not configurable (project-wide rule: `.github/copilot-instructions.md`).
- Acceptable hardcodes: parser edge-case fixtures, physical constants and
  conversion factors (e.g., `1024 * 1024`), and protocol defaults with stable
  semantics.
- When a value could reasonably vary between projects, move it to
  `.sca-defence.config.json` (via `tools/lib/config.js`).

## Naming and Comments

- Give variables, functions, and test cases descriptive names.
- Add comments for non-obvious or security-sensitive steps. Do not write
  comments that merely repeat the code.
- When a check maps to a documented defense layer, reference the layer in the
  comment.

## Tests as Documentation

- Write tests as executable documentation: descriptive test names and a clear
  arrange/act/assert structure.
- Document intentionally hardcoded fixture values with inline comments.
