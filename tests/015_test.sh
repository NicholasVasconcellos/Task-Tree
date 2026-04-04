#!/bin/bash
set -e
PASS=0; FAIL=0; ERRORS=""

assert() {
  local desc="$1"; shift
  if eval "$@" >/dev/null 2>&1; then
    PASS=$((PASS + 1)); echo "  ✓ $desc"
  else
    FAIL=$((FAIL + 1))
    ERRORS="$ERRORS\n  ✗ $desc\n    cmd: $*"
    echo "  ✗ $desc"
  fi
}

ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo ""
echo "=== Task 015: AI Processor Agent ==="
echo ""

# --- Required files exist ---
echo "-- Required files --"
assert "processor.ts exists" "test -f '$ROOT/packages/shared/src/ai/processor.ts'"
assert "processor-system.ts exists" "test -f '$ROOT/packages/shared/src/ai/prompts/processor-system.ts'"
assert "ai tools index.ts exists" "test -f '$ROOT/packages/shared/src/ai/tools/index.ts'"
assert "ai client.ts exists" "test -f '$ROOT/packages/shared/src/ai/client.ts'"
assert "ProcessButton.tsx exists" "test -f '$ROOT/apps/web/components/ideas/ProcessButton.tsx'"
assert "API route exists" "test -f '$ROOT/apps/web/app/api/ai/process/route.ts'"

# --- Anthropic SDK used (not direct HTTP) ---
echo ""
echo "-- Anthropic SDK integration --"
assert "client.ts imports @anthropic-ai/sdk" "grep -q '@anthropic-ai/sdk' '$ROOT/packages/shared/src/ai/client.ts'"
assert "client.ts does NOT use fetch/http directly" "! grep -qE 'fetch\(.*api\.anthropic|axios.*anthropic|http\.' '$ROOT/packages/shared/src/ai/client.ts'"
assert "processor.ts uses Anthropic client" "grep -qE 'Anthropic|anthropic|getAnthropicClient|createClient' '$ROOT/packages/shared/src/ai/processor.ts'"
assert "@anthropic-ai/sdk in shared package.json" "grep -q '@anthropic-ai/sdk' '$ROOT/packages/shared/package.json'"

# --- Processor: tool use / function calling ---
echo ""
echo "-- Tool use / function calling --"
assert "tools/index.ts exports tools array or tool definitions" "grep -qE 'export (const|function|type)' '$ROOT/packages/shared/src/ai/tools/index.ts'"
assert "tools includes create project tool" "grep -qi 'create.*project\|project.*create' '$ROOT/packages/shared/src/ai/tools/index.ts'"
assert "tools includes create task tool" "grep -qi 'create.*task\|task.*create' '$ROOT/packages/shared/src/ai/tools/index.ts'"
assert "processor uses tool_choice or tools param" "grep -qE 'tools|tool_choice' '$ROOT/packages/shared/src/ai/processor.ts'"

# --- System prompt ---
echo ""
echo "-- System prompt --"
assert "processor-system.ts exports a string/const" "grep -qE 'export (const|default)' '$ROOT/packages/shared/src/ai/prompts/processor-system.ts'"
assert "system prompt under 2000 tokens (approx 8000 chars)" "test \$(wc -c < '$ROOT/packages/shared/src/ai/prompts/processor-system.ts') -lt 8000"
assert "system prompt mentions project" "grep -qi 'project' '$ROOT/packages/shared/src/ai/prompts/processor-system.ts'"
assert "system prompt mentions task" "grep -qi 'task' '$ROOT/packages/shared/src/ai/prompts/processor-system.ts'"
assert "system prompt mentions uncertainty/options" "grep -qiE 'uncertain|options|unclear|ambiguous' '$ROOT/packages/shared/src/ai/prompts/processor-system.ts'"

# --- ProcessButton component ---
echo ""
echo "-- ProcessButton component --"
assert "ProcessButton is a client component" "grep -q 'use client' '$ROOT/apps/web/components/ideas/ProcessButton.tsx'"
assert "ProcessButton renders a button" "grep -qi 'button\|Button' '$ROOT/apps/web/components/ideas/ProcessButton.tsx'"
assert "ProcessButton shows Process label" "grep -qi 'process\|Process' '$ROOT/apps/web/components/ideas/ProcessButton.tsx'"
assert "ProcessButton has loading state" "grep -qiE 'loading\|isLoading\|pending\|Processing' '$ROOT/apps/web/components/ideas/ProcessButton.tsx'"
assert "ProcessButton calls process API endpoint" "grep -qE '/api/ai/process|processIdea|handleProcess' '$ROOT/apps/web/components/ideas/ProcessButton.tsx'"
assert "ProcessButton warns on already-processed idea" "grep -qiE 'processed|already|warning|warn' '$ROOT/apps/web/components/ideas/ProcessButton.tsx'"

# --- API route ---
echo ""
echo "-- API route --"
assert "route exports POST handler" "grep -qE 'export (async )?function POST|export const POST' '$ROOT/apps/web/app/api/ai/process/route.ts'"
assert "route calls processor" "grep -qiE 'processor|processIdea|runProcessor' '$ROOT/apps/web/app/api/ai/process/route.ts'"
assert "route returns summary to client" "grep -qiE 'summary|result|message' '$ROOT/apps/web/app/api/ai/process/route.ts'"
assert "route handles errors with non-2xx response" "grep -qiE 'catch|error|500|status.*5' '$ROOT/apps/web/app/api/ai/process/route.ts'"

# --- Processor logic ---
echo ""
echo "-- Processor logic --"
assert "processor.ts exports processIdea or similar" "grep -qE 'export (async )?function|export const' '$ROOT/packages/shared/src/ai/processor.ts'"
assert "processor returns summary string or object" "grep -qiE 'summary|result|message' '$ROOT/packages/shared/src/ai/processor.ts'"
assert "processor updates idea status to processed" "grep -qiE 'processed|updateIdea|status.*processed' '$ROOT/packages/shared/src/ai/processor.ts'"
assert "processor logs activity with ai_processor actor" "grep -qiE 'ai_processor|logActivity|actor.*ai' '$ROOT/packages/shared/src/ai/processor.ts'"

# --- Activity log actor ---
echo ""
echo "-- Activity logging --"
assert "ai_processor actor string appears in codebase" "grep -rqE 'ai_processor' '$ROOT/packages/shared/src/ai/'"

# --- IdeaRow or ideas page includes ProcessButton ---
echo ""
echo "-- Process button wired to UI --"
assert "ProcessButton imported somewhere in ideas UI" "grep -rqiE 'ProcessButton|process.*button' '$ROOT/apps/web/components/ideas/' '$ROOT/apps/web/app/(app)/ideas/'"

# --- TypeScript compilation ---
echo ""
echo "-- TypeScript compilation --"
assert "shared package compiles" "cd '$ROOT/packages/shared' && npx tsc --noEmit 2>&1 | grep -v 'TS2307.*notifications\|push-notifications' | grep -v '^$' | wc -l | xargs test 0 -eq"
assert "web app compiles (excluding known pre-existing errors)" "cd '$ROOT/apps/web' && npx tsc --noEmit 2>&1 | grep -vE 'push-notifications|expo-(notifications|device)|TS2307.*notifications' | grep -cE '^.+error TS' | xargs -I{} test {} -eq 0"

echo ""
if [ $FAIL -gt 0 ]; then
  echo "FAILED: $PASS passed, $FAIL failed"
  echo -e "$ERRORS"
  exit 1
else
  echo "PASSED: $PASS passed"
fi
