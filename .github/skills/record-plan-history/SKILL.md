---
name: record-plan-history
description: Archive a completed phase or release into the sharded plan history (plan-history/<fase>/<AAAA-MM>/<data>.md + index line). Use whenever a phase closes — not only at release time.
---

# Record Plan History

Use this skill when a phase, release, or milestone closes. **Archiving happens
when the work closes, not only at release time** — the pre-2026-12-05 rule
(archive at release) left Fases Q/AI-5 unarchived for days because they ended
without a release.

## Layout

```text
.github/ai-planning/
├── plan-history.md                      # index: one line per entry, newest first
└── plan-history/<fase>/<AAAA-MM>/<AAAA-MM-DD>.md
```

`<fase>` is a short kebab-case folder (`fase-m`, `fase-q`, `fase-k-release`);
transversal entries (reviews, process) go to `transversal/`. Two entries on
the same day and phase share the day's file, separated by `---`.

## Procedure

1. Create `.github/ai-planning/plan-history/<fase>/<ym>/<date>.md` with the
   entry (see the fixed record format below). If the day's file exists in that
   phase folder, append with a `---` separator.
2. Add ONE index line at the top of the list in `plan-history.md`:

   ```markdown
   - **YYYY-MM-DD** — <título> → `plan-history/fase-x/YYYY-MM/YYYY-MM-DD.md`
   ```

3. Remove the completed items from `TODO.md` (a dated section dies when its
   last item closes — hygiene rule, ADR 2026-11-12).
4. Update `PLAN.md` TL;DR if the cycle state changed.

## Fixed record format

```markdown
## <Fase ou versão> — <AAAA-MM-DD>

**Tipo:** feature | patch | process | docs · **PR(s):** #N · **Release:** vX.Y.Z (se houver)

<2–4 linhas: o que foi entregue e por quê — não o "como" operacional.>
```

## Rationale (why sharded)

Long-lived log files grow without bound and tax every context-recovery read.
The index stays small forever (~30 lines for 200 entries); the AI opens the
day file only when that date matters. Same pattern as DECISIONS.md and
ai-lessons-learned.md (convention: `sharded-records.instructions.md`).
