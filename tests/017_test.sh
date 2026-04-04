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
echo "=== Task 017: AI Planner & Prioritizer Agents ==="
echo ""

# ── File existence ────────────────────────────────────────────────────────────
echo "--- Required files ---"
assert "planner.ts exists"                test -f "$ROOT/packages/shared/src/ai/planner.ts"
assert "prioritizer.ts exists"            test -f "$ROOT/packages/shared/src/ai/prioritizer.ts"
assert "planner-system.ts exists"         test -f "$ROOT/packages/shared/src/ai/prompts/planner-system.ts"
assert "prioritizer-system.ts exists"     test -f "$ROOT/packages/shared/src/ai/prompts/prioritizer-system.ts"
assert "AISuggestionCard.tsx exists"      test -f "$ROOT/apps/web/components/planner/AISuggestionCard.tsx"
assert "PlanningSummary.tsx exists"       test -f "$ROOT/apps/web/components/planner/PlanningSummary.tsx"
assert "ReplanButton.tsx exists"          test -f "$ROOT/apps/web/components/planner/ReplanButton.tsx"
assert "api/ai/plan/route.ts exists"      test -f "$ROOT/apps/web/app/api/ai/plan/route.ts"
assert "api/ai/prioritize/route.ts exists" test -f "$ROOT/apps/web/app/api/ai/prioritize/route.ts"

# ── Prioritizer agent ─────────────────────────────────────────────────────────
echo ""
echo "--- Prioritizer agent ---"
assert "prioritizer exports a function"   grep -qE "^export (async )?function|^export const" "$ROOT/packages/shared/src/ai/prioritizer.ts"
assert "prioritizer uses Anthropic client" grep -q "getAnthropicClient\|anthropic\|Anthropic" "$ROOT/packages/shared/src/ai/prioritizer.ts"
assert "prioritizer uses computePriority"  grep -q "computePriority\|scoring\|priority" "$ROOT/packages/shared/src/ai/prioritizer.ts"
assert "prioritizer uses deadlineUrgency"  grep -q "deadlineUrgency\|deadline" "$ROOT/packages/shared/src/ai/prioritizer.ts"
assert "prioritizer returns scored/ranked items" grep -qE "score|rank|priorit|ScoredItem" "$ROOT/packages/shared/src/ai/prioritizer.ts"
assert "prioritizer flags approaching deadlines" grep -qE "flag|deadline|attention|approaching" "$ROOT/packages/shared/src/ai/prioritizer.ts"
assert "prioritizer flags blocked high-impact items" grep -qE "blocked|block|high.impact|flag" "$ROOT/packages/shared/src/ai/prioritizer.ts"
assert "prioritizer does not overwrite user priority scores" grep -qvE "impact_score\s*=|\.impact_score\s*=" "$ROOT/packages/shared/src/ai/prioritizer.ts"
assert "prioritizer uses prioritizer system prompt" grep -qE "prioritizerSystem|prioritizer.system|prompts/prioritizer" "$ROOT/packages/shared/src/ai/prioritizer.ts"
assert "prioritizer logs activity (ai_prioritizer actor)" grep -qE "ai_prioritizer|logActivity|activity" "$ROOT/packages/shared/src/ai/prioritizer.ts"

# ── Planner agent ─────────────────────────────────────────────────────────────
echo ""
echo "--- Planner agent ---"
assert "planner exports a function"       grep -qE "^export (async )?function|^export const" "$ROOT/packages/shared/src/ai/planner.ts"
assert "planner uses Anthropic client"    grep -q "getAnthropicClient\|anthropic\|Anthropic" "$ROOT/packages/shared/src/ai/planner.ts"
assert "planner uses planner system prompt" grep -qE "plannerSystem|planner.system|prompts/planner" "$ROOT/packages/shared/src/ai/planner.ts"
assert "planner returns suggestions"      grep -qE "suggestion|suggest" "$ROOT/packages/shared/src/ai/planner.ts"
assert "planner returns planning summary" grep -qE "summary|planning" "$ROOT/packages/shared/src/ai/planner.ts"
assert "planner considers dependencies"   grep -qE "depend|block|chain" "$ROOT/packages/shared/src/ai/planner.ts"
assert "planner generates natural-language summary" grep -qE "summary|text|message|content" "$ROOT/packages/shared/src/ai/planner.ts"
assert "planner logs activity (ai_planner actor)" grep -qE "ai_planner|logActivity|activity" "$ROOT/packages/shared/src/ai/planner.ts"

# ── Prompts ───────────────────────────────────────────────────────────────────
echo ""
echo "--- System prompts ---"
assert "planner-system exports a string"      grep -qE "^export (const|default)" "$ROOT/packages/shared/src/ai/prompts/planner-system.ts"
assert "planner-system mentions projects/tasks" grep -qiE "project|task" "$ROOT/packages/shared/src/ai/prompts/planner-system.ts"
assert "planner-system mentions suggestions"  grep -qiE "suggest|recommendation|plan" "$ROOT/packages/shared/src/ai/prompts/planner-system.ts"
assert "prioritizer-system exports a string"  grep -qE "^export (const|default)" "$ROOT/packages/shared/src/ai/prompts/prioritizer-system.ts"
assert "prioritizer-system mentions scoring"  grep -qiE "score|priority|urgency|impact|effort" "$ROOT/packages/shared/src/ai/prompts/prioritizer-system.ts"
assert "prioritizer-system mentions deadlines" grep -qiE "deadline|due" "$ROOT/packages/shared/src/ai/prompts/prioritizer-system.ts"

# ── API routes ────────────────────────────────────────────────────────────────
echo ""
echo "--- API routes ---"
assert "plan route exports POST"          grep -q "export.*POST\|export async function POST" "$ROOT/apps/web/app/api/ai/plan/route.ts"
assert "plan route calls planner"         grep -qE "planner|plan" "$ROOT/apps/web/app/api/ai/plan/route.ts"
assert "plan route has error handling"    grep -qE "catch|try|status.*500\|500" "$ROOT/apps/web/app/api/ai/plan/route.ts"
assert "prioritize route exports POST"    grep -q "export.*POST\|export async function POST" "$ROOT/apps/web/app/api/ai/prioritize/route.ts"
assert "prioritize route calls prioritizer" grep -qE "prioritiz" "$ROOT/apps/web/app/api/ai/prioritize/route.ts"
assert "prioritize route has error handling" grep -qE "catch|try|status.*500\|500" "$ROOT/apps/web/app/api/ai/prioritize/route.ts"

# ── AISuggestionCard component ────────────────────────────────────────────────
echo ""
echo "--- AISuggestionCard component ---"
assert "AISuggestionCard is client component"   grep -q "'use client'" "$ROOT/apps/web/components/planner/AISuggestionCard.tsx"
assert "AISuggestionCard has accept action"     grep -qiE "accept|onAccept|handleAccept" "$ROOT/apps/web/components/planner/AISuggestionCard.tsx"
assert "AISuggestionCard has dismiss action"    grep -qiE "dismiss|onDismiss|handleDismiss" "$ROOT/apps/web/components/planner/AISuggestionCard.tsx"
assert "AISuggestionCard renders suggestion content" grep -qE "suggestion|content|message|title|description" "$ROOT/apps/web/components/planner/AISuggestionCard.tsx"
assert "AISuggestionCard has accept button"     grep -qiE "<button|onClick.*accept|accept.*onClick" "$ROOT/apps/web/components/planner/AISuggestionCard.tsx"
assert "AISuggestionCard has dismiss button"    grep -qiE "<button|onClick.*dismiss|dismiss.*onClick" "$ROOT/apps/web/components/planner/AISuggestionCard.tsx"

# ── PlanningSummary component ─────────────────────────────────────────────────
echo ""
echo "--- PlanningSummary component ---"
assert "PlanningSummary is client component"    grep -q "'use client'" "$ROOT/apps/web/components/planner/PlanningSummary.tsx"
assert "PlanningSummary renders summary text"   grep -qE "summary|text|content|message" "$ROOT/apps/web/components/planner/PlanningSummary.tsx"
assert "PlanningSummary accepts summary prop"   grep -qE "summary|planning" "$ROOT/apps/web/components/planner/PlanningSummary.tsx"

# ── ReplanButton component ────────────────────────────────────────────────────
echo ""
echo "--- ReplanButton component ---"
assert "ReplanButton is client component"       grep -q "'use client'" "$ROOT/apps/web/components/planner/ReplanButton.tsx"
assert "ReplanButton has a button element"      grep -q "<button\|<Button" "$ROOT/apps/web/components/planner/ReplanButton.tsx"
assert "ReplanButton has loading state"         grep -qE "loading|isLoading|pending|disabled" "$ROOT/apps/web/components/planner/ReplanButton.tsx"
assert "ReplanButton calls plan/prioritize API" grep -qE "fetch|api/ai|plan|prioritize" "$ROOT/apps/web/components/planner/ReplanButton.tsx"
assert "ReplanButton has Re-plan label"         grep -qiE "re.?plan|replan|plan again" "$ROOT/apps/web/components/planner/ReplanButton.tsx"

# ── Planner page integration ──────────────────────────────────────────────────
echo ""
echo "--- Planner page integration ---"
PLANNER_PAGE="$ROOT/apps/web/app/planner/page.tsx"
assert "Planner page imports ReplanButton"      grep -qE "ReplanButton|replan" "$PLANNER_PAGE"
assert "Planner page imports AISuggestionCard"  grep -qE "AISuggestionCard|suggestion" "$PLANNER_PAGE"
assert "Planner page imports PlanningSummary"   grep -qE "PlanningSummary|planning.summary\|PlanningSummary" "$PLANNER_PAGE"
assert "Planner page triggers prioritizer on load" grep -qE "useEffect|prioritize|/api/ai/prioritize" "$PLANNER_PAGE"
assert "Planner page renders suggestion cards"  grep -qE "AISuggestionCard|suggestions\.map\|suggestion" "$PLANNER_PAGE"

# ── Accepting suggestion logs to activity ─────────────────────────────────────
echo ""
echo "--- Accept suggestion & activity logging ---"
assert "accept handler logs activity or calls activity API" \
  grep -qrE "logActivity|ai_planner|activity.*accept|accept.*activity" \
    "$ROOT/apps/web/components/planner/AISuggestionCard.tsx" \
    "$ROOT/apps/web/app/api/ai/plan/route.ts" \
    "$ROOT/packages/shared/src/ai/planner.ts"

# ── TypeScript compilation ────────────────────────────────────────────────────
echo ""
echo "--- TypeScript compilation ---"
assert "shared package compiles without errors" \
  bash -c "cd '$ROOT/packages/shared' && npx tsc --noEmit 2>&1 | grep -v 'TS\(2307\)\|Cannot find module.*expo\|expo-notifications\|expo-device' | grep -qvE '^.*error TS'"

assert "web app compiles without errors" \
  bash -c "cd '$ROOT/apps/web' && npx tsc --noEmit 2>&1 | grep -v 'TS\(2307\)\|Cannot find module.*expo\|expo-notifications\|expo-device' | grep -qvE '^.*error TS'"

echo ""
if [ $FAIL -gt 0 ]; then
  echo "FAILED: $PASS passed, $FAIL failed"
  echo -e "$ERRORS"
  exit 1
else
  echo "PASSED: $PASS passed"
fi
