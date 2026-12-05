---
name: record-decision
description: Record an architecture or process decision as a sharded ADR (decisions/<AAAA-MM>/<data>-<slug>.md + index line in DECISIONS.md). Use whenever a "we chose X over Y because Z" moment happens.
---

# Record Decision (ADR)

Use this skill at the moment a decision is made — "we chose X over Y because
Z" — not at end of day (the 2026-12-01 lesson: deferred logging loses
entries).

## Layout

```text
.github/ai-planning/
├── DECISIONS.md                              # index: one line per ADR, newest first
└── decisions/<AAAA-MM>/<AAAA-MM-DD>-<slug>.md  # one ADR per file
```

## Procedure

1. Create the ADR file from the template below. The slug is a short
   kebab-case version of the title (max ~60 chars).
2. Add ONE index line at the top of the list in `DECISIONS.md`:

   ```markdown
   - **YYYY-MM-DD** — <título> → `decisions/YYYY-MM/YYYY-MM-DD-slug.md`
   ```

3. If the decision amends a previous ADR, edit that ADR's file and add an
   `**Amendment YYYY-MM-DD:**` bullet instead of creating a new one.

## Template

```markdown
### YYYY-MM-DD — Short decision title

- **Decision:** What was decided.
- **Context:** What forced the decision.
- **Rejected alternative:** What was not chosen, and why.
- **Consequences:** What follows — including what future sessions must do
  differently.
```

## Completion criteria

- The ADR file exists under `decisions/<ym>/`.
- The index line is present and the relative link resolves
  (`npm run defence:check-md-links`).
- The decision is recorded on the day it was made.
