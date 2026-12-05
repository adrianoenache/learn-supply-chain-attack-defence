---
name: record-lesson
description: Record a recurring AI mistake as a sharded lesson (.github/ai-lessons/<AAAA-MM>/<data>-<slug>.md + index line in ai-lessons-learned.md). Use at the moment of the fix — never deferred to end of day.
---

# Record Lesson

Use this skill **at the moment of the fix** for any recurring AI mistake,
rule violation, or skipped validation (the 2026-12-01 lesson: deferred
logging loses entries). End-of-session checkpoint: state explicitly
"lessons recorded: yes / none this session".

## Layout

```text
.github/
├── ai-lessons-learned.md                      # index: one line per lesson, newest first
└── ai-lessons/<AAAA-MM>/<AAAA-MM-DD>-<slug>.md   # one lesson per file
```

Lessons live under `.github/ai-lessons/` — they are learning, not planning.

## Procedure

1. **Recurrence?** If the mistake matches an existing lesson, edit THAT file:
   add a `- **Recurrence YYYY-MM-DD:** …` bullet. Do not create a new file.
   After the third recurrence, promote the habit to
   `.github/copilot-instructions.md` (respecting the always-on budget: ≤3 KB
   preferred, 4 KB hard ceiling) or the
   matching `.github/instructions/` file.
2. **New lesson:** create the file from the template below and add ONE index
   line at the top of the list in `.github/ai-lessons-learned.md`:

   ```markdown
   - **YYYY-MM-DD** — <título> → `ai-lessons/YYYY-MM/YYYY-MM-DD-slug.md`
   ```

## Template

```markdown
### YYYY-MM-DD — Short lesson title

- **Date:** YYYY-MM-DD
- **Rule violated:** Reference to the rule in `.github/copilot-instructions.md`
  or agent/instruction file.
- **Affected files:** Files where the mistake appeared.
- **What happened:** Short description of the incorrect output.
- **Correction applied:** How the output or code was fixed.
- **Instruction/agent updated:** File(s) changed to prevent recurrence.
```

## Completion criteria

- The lesson file exists under `.github/ai-lessons/<ym>/`.
- The index line is present and the link resolves.
- Recurrences updated the existing file instead of duplicating it.
