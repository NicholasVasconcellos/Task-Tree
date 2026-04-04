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
echo "=== Task 016: AI Refiner Agent ==="
echo ""

# ── File existence ─────────────────────────────────────────────────────────────
echo "--- Required files ---"
assert "refiner.ts exists"                  "test -f '$ROOT/packages/shared/src/ai/refiner.ts'"
assert "refiner-system.ts exists"           "test -f '$ROOT/packages/shared/src/ai/prompts/refiner-system.ts'"
assert "RefineButton.tsx exists"            "test -f '$ROOT/apps/web/components/ai/RefineButton.tsx'"
assert "InterviewPanel.tsx exists"          "test -f '$ROOT/apps/web/components/ai/InterviewPanel.tsx'"
assert "SuggestedChanges.tsx exists"        "test -f '$ROOT/apps/web/components/ai/SuggestedChanges.tsx'"
assert "API route exists"                   "test -f '$ROOT/apps/web/app/api/ai/refine/route.ts'"

# ── refiner-system.ts ──────────────────────────────────────────────────────────
echo ""
echo "--- Refiner system prompt ---"
assert "exports a string constant"          "grep -qE 'export (const|default)' '$ROOT/packages/shared/src/ai/prompts/refiner-system.ts'"
assert "mentions idea context"              "grep -qi 'idea' '$ROOT/packages/shared/src/ai/prompts/refiner-system.ts'"
assert "mentions project context"           "grep -qi 'project' '$ROOT/packages/shared/src/ai/prompts/refiner-system.ts'"
assert "mentions task context"              "grep -qi 'task' '$ROOT/packages/shared/src/ai/prompts/refiner-system.ts'"
assert "mentions goals or clarity"          "grep -qiE 'goal|clarity|scope' '$ROOT/packages/shared/src/ai/prompts/refiner-system.ts'"

# ── refiner.ts ─────────────────────────────────────────────────────────────────
echo ""
echo "--- Refiner logic ---"
assert "exports a refine function"          "grep -qE 'export (async )?function refine|export const refine' '$ROOT/packages/shared/src/ai/refiner.ts'"
assert "uses getAnthropicClient"            "grep -q 'getAnthropicClient' '$ROOT/packages/shared/src/ai/refiner.ts'"
assert "uses DEFAULT_MODEL"                 "grep -q 'DEFAULT_MODEL' '$ROOT/packages/shared/src/ai/refiner.ts'"
assert "imports refiner system prompt"      "grep -q 'refiner-system' '$ROOT/packages/shared/src/ai/refiner.ts'"
assert "accepts object type param"          "grep -qE 'object_type|objectType' '$ROOT/packages/shared/src/ai/refiner.ts'"
assert "accepts conversation history"       "grep -qE 'messages|history|conversation' '$ROOT/packages/shared/src/ai/refiner.ts'"
assert "enforces 10-exchange limit"         "grep -qE '10|maxExchanges|MAX_EXCHANGES|max_exchanges' '$ROOT/packages/shared/src/ai/refiner.ts'"
assert "returns suggested changes"          "grep -qE 'suggestedChanges|suggested_changes|changes' '$ROOT/packages/shared/src/ai/refiner.ts'"

# ── API route ──────────────────────────────────────────────────────────────────
echo ""
echo "--- API route (POST /api/ai/refine) ---"
assert "exports POST handler"               "grep -q 'export.*POST' '$ROOT/apps/web/app/api/ai/refine/route.ts'"
assert "calls refine function"              "grep -q 'refine' '$ROOT/apps/web/app/api/ai/refine/route.ts'"
assert "reads object type from request"     "grep -qE 'object_type|objectType' '$ROOT/apps/web/app/api/ai/refine/route.ts'"
assert "returns 500 on error"               "grep -q '500' '$ROOT/apps/web/app/api/ai/refine/route.ts'"
assert "returns JSON response"              "grep -q 'NextResponse.json\|Response.json\|json(' '$ROOT/apps/web/app/api/ai/refine/route.ts'"

# ── RefineButton.tsx ───────────────────────────────────────────────────────────
echo ""
echo "--- RefineButton component ---"
assert "use client directive"               "grep -q \"'use client'\" '$ROOT/apps/web/components/ai/RefineButton.tsx'"
assert "has Refine label"                   "grep -q 'Refine' '$ROOT/apps/web/components/ai/RefineButton.tsx'"
assert "has loading state"                  "grep -qE 'loading|isLoading|Loading' '$ROOT/apps/web/components/ai/RefineButton.tsx'"
assert "calls /api/ai/refine endpoint"      "grep -q '/api/ai/refine' '$ROOT/apps/web/components/ai/RefineButton.tsx'"
assert "accepts object type prop"           "grep -qE 'object_type|objectType|objectId|object_id' '$ROOT/apps/web/components/ai/RefineButton.tsx'"
assert "opens or shows interview panel"     "grep -qE 'InterviewPanel|interview|open|show' '$ROOT/apps/web/components/ai/RefineButton.tsx'"

# ── InterviewPanel.tsx ─────────────────────────────────────────────────────────
echo ""
echo "--- InterviewPanel component ---"
assert "use client directive"               "grep -q \"'use client'\" '$ROOT/apps/web/components/ai/InterviewPanel.tsx'"
assert "renders conversation messages"      "grep -qE 'messages|conversation|history' '$ROOT/apps/web/components/ai/InterviewPanel.tsx'"
assert "has freeform text input"            "grep -qE '<input|<textarea|TextInput' '$ROOT/apps/web/components/ai/InterviewPanel.tsx'"
assert "has suggested answer options"       "grep -qE 'suggested|options|choices|suggestions' '$ROOT/apps/web/components/ai/InterviewPanel.tsx'"
assert "tracks exchange count"              "grep -qE 'exchange|count|turn|10|maxExchanges' '$ROOT/apps/web/components/ai/InterviewPanel.tsx'"
assert "shows SuggestedChanges"             "grep -q 'SuggestedChanges' '$ROOT/apps/web/components/ai/InterviewPanel.tsx'"
assert "sends messages to API"              "grep -q '/api/ai/refine' '$ROOT/apps/web/components/ai/InterviewPanel.tsx'"

# ── SuggestedChanges.tsx ───────────────────────────────────────────────────────
echo ""
echo "--- SuggestedChanges component ---"
assert "use client directive"               "grep -q \"'use client'\" '$ROOT/apps/web/components/ai/SuggestedChanges.tsx'"
assert "has Apply Changes button"           "grep -qE 'Apply Changes|Apply|applyChanges' '$ROOT/apps/web/components/ai/SuggestedChanges.tsx'"
assert "shows field diff (before/after)"    "grep -qE 'before|after|diff|change|from|to' '$ROOT/apps/web/components/ai/SuggestedChanges.tsx'"
assert "accepts changes/suggestions prop"   "grep -qE 'changes|suggestions|fields' '$ROOT/apps/web/components/ai/SuggestedChanges.tsx'"
assert "has onApply or confirm callback"    "grep -qE 'onApply|onConfirm|onAccept|onClick' '$ROOT/apps/web/components/ai/SuggestedChanges.tsx'"

# ── Object integration — Refine button appears on Ideas, Projects, Tasks ────────
echo ""
echo "--- Refine button integration ---"
assert "RefineButton referenced in ideas UI"    "grep -rqE 'RefineButton' '$ROOT/apps/web/components/ideas/' '$ROOT/apps/web/app/(app)/ideas/' 2>/dev/null || grep -rqE 'RefineButton|/api/ai/refine' '$ROOT/apps/web'"
assert "RefineButton referenced in projects UI" "grep -rqE 'RefineButton' '$ROOT/apps/web/components/projects/' '$ROOT/apps/web/app/(app)/projects/' 2>/dev/null || grep -rqE 'RefineButton' '$ROOT/apps/web'"
assert "RefineButton referenced in tasks UI"    "grep -rqE 'RefineButton' '$ROOT/apps/web/components/tasks/' '$ROOT/apps/web/app/(app)/tasks/' 2>/dev/null || grep -rqE 'RefineButton' '$ROOT/apps/web'"

# ── Activity logging on apply ──────────────────────────────────────────────────
echo ""
echo "--- Activity logging ---"
assert "logs activity on apply (ai_refiner actor)" "grep -rqE 'ai_refiner|logActivity|activity' '$ROOT/packages/shared/src/ai/refiner.ts' '$ROOT/apps/web/app/api/ai/refine/route.ts'"

# ── TypeScript compilation ─────────────────────────────────────────────────────
echo ""
echo "--- TypeScript compilation ---"
assert "shared package compiles" \
  "cd '$ROOT/packages/shared' && npx tsc --noEmit 2>&1 | grep -v 'error TS' | head -1; cd '$ROOT/packages/shared' && npx tsc --noEmit 2>&1 | grep -c 'error TS' | xargs -I{} test {} -eq 0"
assert "web app compiles" \
  "cd '$ROOT/apps/web' && npx tsc --noEmit 2>&1 | grep -c 'error TS' | xargs -I{} test {} -eq 0"

echo ""
if [ $FAIL -gt 0 ]; then
  echo "FAILED: $PASS passed, $FAIL failed"
  echo -e "$ERRORS"
  exit 1
else
  echo "PASSED: $PASS passed"
fi
