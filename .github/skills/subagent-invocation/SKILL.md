---
name: subagent-invocation
description: |
  Guidelines for invoking specialized agents and verifying that they have the
  tools they need before delegation. Use this skill whenever you call a subagent
  via `runSubagent` to create, edit, audit, or review files.
  Keywords: subagent, agent invocation, tools, delegation, runSubagent, agent check.
user-invocable: false
---

# Subagent Invocation

This skill prevents failed delegations: check the agent's declared tool set
before you delegate, choose the agent by domain, and verify the result after.

## When to invoke a subagent

Invoke `runSubagent` only when the task meets all three conditions:
- The task maps to a domain agent in `.github/agents/` (docs, security,
  compliance, performance, etc.).
- The task touches many files or needs deep exploration (delegating keeps the
  main conversation focused).
- The task fits one self-contained instruction with one clear deliverable.

## Decision tree

```mermaid
flowchart TD
    A[Task involves files in docs/, README.md, SECURITY.md, CONTRIBUTING.md, CHANGELOG.md?] -->|Yes| B[docs]
    A -->|No| C[Task involves tools/*.js, tools/lib/*.js, tests, biome.json?]
    C -->|Yes| D[Quality? tests/lint/format] & E[Security? .npmrc, hooks, audit, package.json]
    C -->|No| F[Task involves shell scripts, hooks, CLI args, command contracts?]
    F -->|Yes| G[command-execution]
    F -->|No| H[Task involves dependencies, licenses, SBOM, manifest, release?]
    H -->|Yes| I[compliance]
    H -->|No| J[Task involves cache, retry, network, concurrency, benchmarks?]
    J -->|Yes| K[performance]
    J -->|No| L[Task involves moving/renaming files, applyTo, orphans, structure?]
    L -->|Yes| M[repository-organization]
    L -->|No| N[Task involves release readiness, status report, 10/10 score?]
    N -->|Yes| O[project-evaluation]
    N -->|No| P[Task is educational code review?]
    P -->|Yes| Q[code-review]
    P -->|No| R[Keep the work in the main conversation]
```

### Quick reference

| Task domain | Preferred agent |
| --- | --- |
| Documentation / markdown / bilingual sync | `docs` |
| Defense scripts, tests, lint/format/coverage | `quality` |
| Security gates, `.npmrc`, hooks, audit, signatures | `security` |
| Subprocesses, CLI args, command contracts, shell | `command-execution` |
| Licenses, SBOM, manifest, release readiness | `compliance` |
| Cache, retry, network, benchmarks | `performance` |
| File structure, applyTo, orphans, naming | `repository-organization` |
| Release readiness, status reports, scoring | `project-evaluation` |
| Educational clarity, headers, hardcoded values | `code-review` |

## Pre-delegation checklist

Before you call `runSubagent`, verify every item:

1. **Scope.** Write the task as one self-contained instruction with one deliverable.
2. **Agent.** Choose the agent by the decision tree above.
3. **Tools.** Read the agent's `.agent.md`; it must declare every tool the task
   needs. Cross-reference: `.github/agents/README.md`.
4. **Path.** Write the absolute workspace path in the prompt.
5. **Mandate.** State explicitly whether the agent may read, write, or run commands.

## Default tool checklist by task type

| Task | Required tools the agent must declare |
| --- | --- |
| Create new files/directories | `create_file`, `create_directory` |
| Edit existing files | `replace_string_in_file` or `multi_replace_string_in_file` |
| Search for files by pattern | `file_search` |
| List directory contents | `list_dir` |
| Read specific files | `read_file` |
| Search file contents | `grep_search` |
| Run validation commands | `run_in_terminal` |
| Fetch external references | `fetch_webpage` |

## Gap-of-tool protocol

When the selected agent does not declare a required tool, choose one of:

1. Do the work in the main conversation (no delegation).
2. Ask the user for authorization, add the missing tool to the agent's YAML
   frontmatter, then run
   `node .github/agents/scripts/generate-capability-matrix.js` to update
   `.github/agents/README.md`.
3. Delegate only the parts the agent can do; complete the rest yourself.

When you find a gap, record it with the `record-lesson` skill. When the same
agent/task pair fails twice, open an issue with the
[AI tool gap template](../../ISSUE_TEMPLATE/ai-tool-gap.yml).

## Prompt templates

Start from the templates below. Replace `{{task}}`, `{{files}}`, and
`{{repoPath}}` with concrete values before you send the prompt.

### docs

```text
You are the docs agent for {{repoPath}}.
Task: {{task}}
Files: {{files}}
Rules:
- Keep docs/en/ and docs/pt-BR/ synchronized.
- Validate links with npm run defence:check-md-links.
- Report absolute paths of created/modified files.
Deliverable: {{deliverable}}
```

### security

```text
You are the security agent for {{repoPath}}.
Task: {{task}}
Files: {{files}}
Rules:
- Never weaken age, signature, audit, license, or hook gates.
- Prefer npm ci over npm install.
- Report absolute paths of created/modified files.
Deliverable: {{deliverable}}
```

### quality

```text
You are the quality agent for {{repoPath}}.
Task: {{task}}
Files: {{files}}
Rules:
- Run npm run lint and npm test after changes.
- Justify every hardcoded value with an inline comment.
- Report absolute paths of created/modified files.
Deliverable: {{deliverable}}
```

### command-execution

```text
You are the command-execution agent for {{repoPath}}.
Task: {{task}}
Files: {{files}}
Rules:
- Prefer spawnSync with shell: false.
- Validate CLI args and command contracts explicitly.
- Report absolute paths of created/modified files.
Deliverable: {{deliverable}}
```

### compliance

```text
You are the compliance agent for {{repoPath}}.
Task: {{task}}
Files: {{files}}
Rules:
- Verify SPDX identifiers and allowed licenses.
- Keep adoption manifest and release checklist in sync.
- Report absolute paths of created/modified files.
Deliverable: {{deliverable}}
```

### performance

```text
You are the performance agent for {{repoPath}}.
Task: {{task}}
Files: {{files}}
Rules:
- Use shared registry-cache.js and retry-fetch.js helpers.
- Keep network calls bounded and cacheable.
- Report absolute paths of created/modified files.
Deliverable: {{deliverable}}
```

### repository-organization

```text
You are the repository-organization agent for {{repoPath}}.
Task: {{task}}
Files: {{files}}
Rules:
- Follow file-organization.instructions.md for placement.
- Check applyTo patterns and orphaned files.
- Report absolute paths of created/modified files.
Deliverable: {{deliverable}}
```

### project-evaluation

```text
You are the project-evaluation agent for {{repoPath}}.
Task: {{task}}
Files: {{files}}
Rules:
- Assess release readiness against the 10/10 quality score criteria.
- Update .github/ai-planning/PROJECT_STATUS_REPORT.md and .github/ai-planning/TODO.md when needed.
- Report absolute paths of created/modified files.
Deliverable: {{deliverable}}
```

### code-review

```text
You are the code-review agent for {{repoPath}}.
Task: {{task}}
Files: {{files}}
Rules:
- Focus on educational clarity: headers, error messages, hardcoded values.
- Suggest concrete improvements; do not apply changes unless asked.
- Report absolute paths of reviewed files.
Deliverable: {{deliverable}}
```

## Post-delegation checklist

After the subagent returns:

1. **Files reported.** The response lists absolute paths of created/modified files.
2. **Validations ran.** The agent executed `npm run lint`, `npm test`, and link
   checks when applicable.
3. **Security preserved.** No gates were weakened.
4. **Bilingual docs kept.** If user-facing behavior changed, both `docs/en/` and
   `docs/pt-BR/` were updated.

## Anti-patterns — do not

- Do not ask an agent without `create_file` and `create_directory` to create
  files. (2026-09-08: the `docs` agent failed this way — see
  `.github/ai-lessons-learned.md`.)
- Do not ask an agent without `run_in_terminal` to run validation commands.
- Do not ask an agent without `fetch_webpage` to verify external references.
- Do not declare the task complete before you verify the subagent's output.

## Recovery

When a subagent reports missing tools:
1. Note the task and the agent that failed.
2. Add the tool to the agent's `tools:` list in `.github/agents/<domain>.agent.md`.
3. Run `.github/agents/scripts/generate-capability-matrix.js` to update
   `.github/agents/README.md`.
4. Record the incident with the `record-lesson` skill.
5. Re-run the delegation, or complete the task in the main conversation.
