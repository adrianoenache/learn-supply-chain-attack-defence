---
name: self-review
description: Review a previous AI output against the project's rules and decide whether instructions, agents, or the lessons-learned log need updating. Use after an AI mistake, rule violation, or skipped validation.
argument-hint: "[AI output to review]"
---

# AI Self-Review Skill

Use this skill to review a previous AI output against the project's rules and to decide whether instructions or agents need updating.

## Goal

Prevent repeated mistakes and improve the AI customization files continuously.

## Procedure

0. **Scope the review completely.** When the request is "review X", list every
   file in X's scope first, read each one line by line, and report a per-file
   verdict (reviewed-clean, or changed with the reason). A pattern-based pass
   (grep) may precede the review but is never a substitute for it, and is
   never reported as a completed review (lesson 2026-12-06).

1. **Identify the violated rule.** Use the AI output provided with the
   invocation; when none was provided, review the most recent AI output in the
   current conversation. Compare the output against:
   - `.github/copilot-instructions.md`
   - The relevant `.github/instructions/*.md` file for the domain
     (security, testing, docs, shell scripts, educational code quality,
     file organization, project evaluation)
   - `.github/ai-lessons-learned.md` (the index) and matching shard files under
     `.github/ai-lessons/` for previously logged mistakes

2. **Determine the severity.**
   - **Critical:** the output weakened or removed a security gate, introduced a secret, or proposed adding a dependency without the secure pipeline.
   - **High:** the output skipped validation commands, left docs unsynchronized, or introduced unjustified hardcodes.
   - **Medium:** formatting, style, or a minor inconsistency.
   - **Low:** a suggestion that could be more concise.

3. **Apply the immediate fix.** Correct the output or the affected code/docs, and run the required validation commands.

4. **When the mistake is likely to recur, update the instruction or agent.**
   - When the rule is domain-agnostic, add a clarifying rule to `.github/copilot-instructions.md`.
   - When the rule is domain-specific, add it to the relevant `.github/instructions/*.md`.
   - When the mistake concerns an agent's scope, update the matching `.github/agents/*.agent.md`.

5. **Log the lesson.** Follow the `record-lesson` skill: a shard file under
   `.github/ai-lessons/<AAAA-MM>/` plus one index line in
   `.github/ai-lessons-learned.md`:
   - Date.
   - Rule violated.
   - Affected file(s).
   - Correction applied.
   - Instruction/agent updated (if any).

   **Log it at the moment the mistake is fixed, not at end of day.** The
   2026-12-01 incident proved that deferring to session end loses entries —
   the day had two recurrences that were only logged after the maintainer
   asked.

   **Recurrence rule (mandatory):** before writing a NEW entry, check whether
   the same rule was already broken. If yes, this is a recurrence — UPDATE the
   existing entry (add the date and the recurrence count) instead of a
   duplicate, and mark it as a graduation candidate to
   `.github/copilot-instructions.md`. A recurrence is stronger evidence than a
   first-time mistake.

6. **Review the log periodically.** At the end of each phase or before a release, scan
   `.github/ai-lessons/` shard files for clusters of similar mistakes and update the top-level
   instructions accordingly.

## Completion Criteria

- The immediate issue is fixed and validated.
- The root cause is documented as a shard file, indexed in `.github/ai-lessons-learned.md`.
- Recurring issues have a corresponding update in instructions or agents.

## Output

Produce a self-review summary:

1. Rule violated.
2. Severity.
3. Fix applied.
4. Instruction/agent update (if any).
5. Result: "Self-review logged and fixed" or "No issue found".
