#!/usr/bin/env bash
# enforce-security.sh — Blocks dangerous commands requested via the bash tool.
#
# Generic template (scaffolded by scaffold-ai-infra.js). The rules below are
# parameterized at scaffold time:
#   @@ADD_COMMAND@@ — the project's defended install command (or empty when
#     the project has none; the rule is then omitted).
#
# Input:  JSON on stdin (Copilot preToolUse: toolName, toolArgs/toolInput).
# Output: '{}' to allow, or a permissionDecision JSON to deny.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
INPUT=$(cat)

TOOL_NAME=$(printf '%s' "$INPUT" | node "$SCRIPT_DIR/parse-hook-input.js" toolName)
TOOL_INPUT=$(printf '%s' "$INPUT" | node "$SCRIPT_DIR/parse-hook-input.js" toolArgs)
RAW_INPUT=$(printf '%s' "$INPUT" | node "$SCRIPT_DIR/parse-hook-input.js" toolInput)
COMBINED="${TOOL_INPUT}${RAW_INPUT}"

if [ "$TOOL_NAME" != "bash" ] && [ "$TOOL_NAME" != "powershell" ]; then
  echo '{}'
  exit 0
fi

# Decode basic JSON escaping so grep sees the real command.
DECODED=$(printf '%s' "$COMBINED" | sed 's/\\"/"/g; s/\\\\/\\/g')

deny() {
  node -e "console.log(JSON.stringify({ permissionDecision: 'deny', permissionDecisionReason: process.argv[1] }))" "$1"
  exit 0
}

# Secrets must never leave the machine in a command.
if printf '%s' "$DECODED" | grep -qiE '(curl|wget)[^|]*(Authorization|api[_-]?key|token)'; then
  deny "Blocked: the command appears to send credentials over the network. Keep tokens out of shell commands; use the tool's own auth mechanism."
fi

# Force-push and history rewrites to shared branches destroy review evidence.
if printf '%s' "$DECODED" | grep -qiE 'git push[^|]*(--force\b|-f\b)[^|]*(main|master|dev)'; then
  deny "Blocked: force-push to a shared branch. Force-push only your own feature branches, with --force-with-lease."
fi

# Direct dependency installs bypass the project's add path.
if printf '%s' "$DECODED" | grep -qiE 'npm install[[:space:]]+(--save|-S|--save-dev|-D)?[[:space:]]*[^[:space:]]+'; then
  deny "Blocked: direct 'npm install <pkg>'. Use the project's defended add path (npm run defence:add) or document why the direct install is required."
fi

echo '{}'
