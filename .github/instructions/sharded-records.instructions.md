---
applyTo: ".github/ai-planning/**,.github/ai-lessons-learned.md,.github/ai-lessons/**"
---

# Sharded Records Instructions

These instructions apply when creating or updating long-lived log/record
files that grow over time (plan history, ADRs, lessons, and any future
append-mostly record such as audit logs or review archives).

## The convention

When a file only grows and is read mostly for its latest entries, split it into:

1. **An index** at the original path — one line per entry (date · title ·
   link), newest first, plus a header explaining the layout. The index is
   what sessions read during context recovery; it must stay small forever.
2. **Shard files** in a sibling directory, organized
   `<group>/<AAAA-MM>/<AAAA-MM-DD>[-<slug>].md`. One entry per file (or one
   file per day per group when entries are short and same-day).

Current instances:

| Index | Shards | Group dimension | Skill |
| --- | --- | --- | --- |
| `.github/ai-planning/plan-history.md` | `.github/ai-planning/plan-history/` | phase folder (`fase-m/`, `transversal/`) | `record-plan-history` |
| `.github/ai-planning/DECISIONS.md` | `.github/ai-planning/decisions/` | year-month only | `record-decision` |
| `.github/ai-lessons-learned.md` | `.github/ai-lessons/` | year-month only | `record-lesson` |

## Rules

- **Never append an entry body to an index file.** Index lines are one line;
  bodies live in shard files.
- **Newest first, always** — in every index.
- **Recurrences edit; they do not append**: a repeated lesson updates its
  shard file; an amended ADR edits its shard file with an Amendment bullet.
- **Relative links must resolve** — after you add entries, run
  `npm run defence:check-md-links`.
- Each record type has a skill with the template and procedure. Follow the
  skill; do not improvise the format.

## Why

Monolithic append-files grow without bound and tax every context read (the
ai-memory/Karpathy principle: compile the context you need, don't retrieve
everything). The index keeps recovery cheap; shards keep searches pointed.
`CHANGELOG.md` is deliberately excluded — it is an ecosystem format that
external tooling consumes.
