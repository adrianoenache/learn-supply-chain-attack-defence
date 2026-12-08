#!/usr/bin/env bash
# enforce-write-paths.sh — Blocks or challenges writes to sensitive paths.
#
# Generic template (scaffolded by scaffold-ai-infra.js). Denied paths are
# never legitimate agent write targets; challenged paths carry a warning so
# the change is deliberate.
#
# Input:  JSON on stdin (Copilot preToolUse: toolName, toolArgs/toolInput
#   containing a file path).
# Output: '{}' to allow, or a permissionDecision JSON to deny/warn.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
INPUT=$(cat)

TOOL_NAME=$(printf '%s' "$INPUT" | node "$SCRIPT_DIR/parse-hook-input.js" toolName)

case "$TOOL_NAME" in
  edit|create|write|replace_string_in_file|multi_replace_string_in_file|create_file|create_directory) ;;
  *)
    echo '{}'
    exit 0
    ;;
esac

FILE_PATH=$(printf '%s' "$INPUT" | node "$SCRIPT_DIR/parse-hook-input.js" filePath)
if [ -z "$FILE_PATH" ]; then
  FILE_PATH=$(printf '%s' "$INPUT" | node "$SCRIPT_DIR/parse-hook-input.js" file_path)
fi
if [ -z "$FILE_PATH" ]; then
  FILE_PATH=$(printf '%s' "$INPUT" | node "$SCRIPT_DIR/parse-hook-input.js" path)
fi
if [ -z "$FILE_PATH" ]; then
  echo '{}'
  exit 0
fi

deny() {
  node -e "console.log(JSON.stringify({ permissionDecision: 'deny', permissionDecisionReason: process.argv[1] }))" "$1"
  exit 0
}

warn() {
  node -e "console.log(JSON.stringify({ additionalContext: process.argv[1] }))" "$1"
  exit 0
}

# --- Denied: never legitimate agent write targets ---------------------------

# Secrets files (.env, .env.local, ...). An agent never writes credentials;
# placeholders belong in documentation.
if printf '%s' "$FILE_PATH" | grep -qE '(^|/)\.env($|\.)'; then
  deny "Writing to '$FILE_PATH' is blocked: .env files hold secrets and are never edited by the agent. Use documented placeholders in docs instead."
fi

# The .git directory is internal VCS state; use git commands instead.
if printf '%s' "$FILE_PATH" | grep -qE '(^|/)\.git(/|$)'; then
  deny "Writing to '$FILE_PATH' is blocked: .git internals must only change through git commands."
fi

# Paths outside the workspace are out of scope for project work.
if printf '%s' "$FILE_PATH" | grep -qE '\.\.(/|$)'; then
  deny "Writing to '$FILE_PATH' is blocked: paths escaping the workspace are out of scope. Keep edits inside the repository."
fi

# --- Challenged: allowed but deliberately frictioned ------------------------

# Husky hooks gate every commit; edits must be deliberate.
if printf '%s' "$FILE_PATH" | grep -qE '^\.husky/'; then
  warn "You are editing a Husky hook ('$FILE_PATH'). Keep the change deliberate: hooks gate every commit, and a broken hook blocks the team's work."
fi

# package.json drives scripts and dependencies; edits ripple everywhere.
if printf '%s' "$FILE_PATH" | grep -qE '^package\.json$'; then
  warn "You are editing package.json. Do not add dependencies by hand; keep script names stable; remember that engines and config changes ripple across the project."
fi

echo '{}'
