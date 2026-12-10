### 2026-12-09 — Removing the old Node version from nvm kills live session hooks

- **Date:** 2026-12-09
- **Rule violated:** operational hygiene — environment changes that break the
  running tool chain mid-session (related: the hooks deny on error, by
  design).
- **Affected files:** none committed; every bash/write tool call was blocked
  (`warn-oversized-commit`, `enforce-write-paths` hook errored → deny).
- **What happened:** the maintainer removed Node 24.23.0 from nvm while the
  VS Code session was live. The VS Code main process was started when PATH
  pointed at `~/.nvm/versions/node/v24.23.0/bin`; after the removal, every
  hook script invoking `node` failed with "command not found", the hook
  errored, and deny-on-error blocked ALL tool calls (bash, create, edit) —
  the session became read-only until the editor restarted.
- **Correction applied:** full VS Code restart re-resolved the environment
  (nvm default alias already pointed at 24.24.0); no file changes needed.
- **Instruction/agent updated:** none (operational rule, recorded here):
  **remove old runtime versions only AFTER restarting the editor** — or
  remove and restart immediately, never with a live session. Applies to any
  version-manager removal (nvm, pyenv, rustup) whose binaries sit on the
  editor process PATH and are invoked by hooks.
