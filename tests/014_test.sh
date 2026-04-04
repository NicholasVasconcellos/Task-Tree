#!/bin/bash
set -e
PASS=0; FAIL=0; ERRORS=""

ROOT="$(cd "$(dirname "$0")/.." && pwd)"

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

echo ""
echo "=== Task 014: Planner Page & Scoring Framework ==="
echo ""

# ── File existence ───────────────────────────────────────────────────────────
echo "--- File existence ---"

assert "planner page exists" \
  "test -f '$ROOT/apps/web/app/planner/page.tsx'"

assert "planner layout exists" \
  "test -f '$ROOT/apps/web/app/planner/layout.tsx'"

assert "QuickView component exists" \
  "test -f '$ROOT/apps/web/components/planner/QuickView.tsx'"

assert "DetailView component exists" \
  "test -f '$ROOT/apps/web/components/planner/DetailView.tsx'"

assert "PriorityList component exists" \
  "test -f '$ROOT/apps/web/components/planner/PriorityList.tsx'"

assert "ScoringBreakdown component exists" \
  "test -f '$ROOT/apps/web/components/planner/ScoringBreakdown.tsx'"

assert "WeightSliders component exists" \
  "test -f '$ROOT/apps/web/components/planner/WeightSliders.tsx'"

assert "DeadlineTimeline component exists" \
  "test -f '$ROOT/apps/web/components/planner/DeadlineTimeline.tsx'"

assert "BlockedItems component exists" \
  "test -f '$ROOT/apps/web/components/planner/BlockedItems.tsx'"

assert "scoring lib exists" \
  "test -f '$ROOT/packages/shared/src/lib/scoring.ts'"

echo ""

# ── Scoring library ──────────────────────────────────────────────────────────
echo "--- Scoring library (packages/shared/src/lib/scoring.ts) ---"

SCORING="$ROOT/packages/shared/src/lib/scoring.ts"

assert "scoring exports computePriority function" \
  "grep -q 'export.*function computePriority\|export.*computePriority' '$SCORING'"

assert "scoring formula uses impact" \
  "grep -q 'impact' '$SCORING'"

assert "scoring formula uses urgency" \
  "grep -q 'urgency' '$SCORING'"

assert "scoring formula uses effort" \
  "grep -q 'effort' '$SCORING'"

assert "scoring handles missing impact_score (default 5)" \
  "grep -q '5' '$SCORING'"

assert "scoring handles missing expected_hours (default)" \
  "grep -q 'expected_hours\|effort' '$SCORING'"

assert "scoring exports urgency-to-factor helper or constants" \
  "grep -qE 'urgency.*factor|urgencyFactor|urgencyToFactor|URGENCY' '$SCORING'"

echo ""

# ── Planner page ─────────────────────────────────────────────────────────────
echo "--- Planner page (apps/web/app/planner/page.tsx) ---"

PAGE="$ROOT/apps/web/app/planner/page.tsx"

assert "planner page is client component or server component" \
  "grep -qE 'use client|async function|export default' '$PAGE'"

assert "planner page renders QuickView" \
  "grep -q 'QuickView' '$PAGE'"

assert "planner page renders DetailView" \
  "grep -q 'DetailView' '$PAGE'"

assert "planner page has view toggle logic" \
  "grep -qE 'toggle|view.*mode|quickView|detailView|Quick.*Detail|Detail.*Quick|activeView|viewMode' '$PAGE'"

echo ""

# ── QuickView ────────────────────────────────────────────────────────────────
echo "--- QuickView component ---"

QV="$ROOT/apps/web/components/planner/QuickView.tsx"

assert "QuickView is client component" \
  "grep -q 'use client' '$QV'"

assert "QuickView renders PriorityList" \
  "grep -q 'PriorityList' '$QV'"

assert "QuickView receives items or data prop" \
  "grep -qE 'items|tasks|projects|data' '$QV'"

echo ""

# ── DetailView ───────────────────────────────────────────────────────────────
echo "--- DetailView component ---"

DV="$ROOT/apps/web/components/planner/DetailView.tsx"

assert "DetailView is client component" \
  "grep -q 'use client' '$DV'"

assert "DetailView renders WeightSliders" \
  "grep -q 'WeightSliders' '$DV'"

assert "DetailView renders ScoringBreakdown" \
  "grep -q 'ScoringBreakdown' '$DV'"

assert "DetailView renders DeadlineTimeline" \
  "grep -q 'DeadlineTimeline' '$DV'"

assert "DetailView renders BlockedItems" \
  "grep -q 'BlockedItems' '$DV'"

echo ""

# ── PriorityList ─────────────────────────────────────────────────────────────
echo "--- PriorityList component ---"

PL="$ROOT/apps/web/components/planner/PriorityList.tsx"

assert "PriorityList has high priority color" \
  "grep -qE 'high|red|orange|rose|amber' '$PL'"

assert "PriorityList has medium priority color" \
  "grep -qE 'medium|yellow|lime|orange' '$PL'"

assert "PriorityList has low priority color" \
  "grep -qE 'low|green|blue|gray|grey' '$PL'"

assert "PriorityList renders items as links (clickable navigation)" \
  "grep -qE 'href|Link|router.push|useRouter' '$PL'"

assert "PriorityList shows task/project title" \
  "grep -qE 'title|name' '$PL'"

assert "PriorityList shows urgency" \
  "grep -q 'urgency' '$PL'"

assert "PriorityList shows effort or expected_hours" \
  "grep -qE 'effort|expected_hours' '$PL'"

assert "PriorityList sorted by priority score (items ordered)" \
  "grep -qE 'sort|score|priority' '$PL'"

echo ""

# ── ScoringBreakdown ─────────────────────────────────────────────────────────
echo "--- ScoringBreakdown component ---"

SB="$ROOT/apps/web/components/planner/ScoringBreakdown.tsx"

assert "ScoringBreakdown shows impact factor" \
  "grep -q 'impact' '$SB'"

assert "ScoringBreakdown shows urgency factor" \
  "grep -q 'urgency' '$SB'"

assert "ScoringBreakdown shows effort factor" \
  "grep -q 'effort' '$SB'"

assert "ScoringBreakdown shows computed score" \
  "grep -qE 'score|priority|computed' '$SB'"

echo ""

# ── WeightSliders ────────────────────────────────────────────────────────────
echo "--- WeightSliders component ---"

WS="$ROOT/apps/web/components/planner/WeightSliders.tsx"

assert "WeightSliders is client component" \
  "grep -q 'use client' '$WS'"

assert "WeightSliders has impact weight slider" \
  "grep -q 'impact' '$WS'"

assert "WeightSliders has urgency weight slider" \
  "grep -q 'urgency' '$WS'"

assert "WeightSliders has effort weight slider" \
  "grep -q 'effort' '$WS'"

assert "WeightSliders uses input range sliders" \
  "grep -qE 'type.*range|range.*type|Slider|slider' '$WS'"

assert "WeightSliders persists to localStorage" \
  "grep -q 'localStorage' '$WS'"

assert "WeightSliders reads from localStorage on init" \
  "grep -qE 'localStorage.getItem|useEffect.*localStorage|useState.*localStorage' '$WS'"

assert "WeightSliders has onChange or onWeightsChange callback" \
  "grep -qE 'onChange|onWeightsChange|onWeightChange' '$WS'"

echo ""

# ── DeadlineTimeline ─────────────────────────────────────────────────────────
echo "--- DeadlineTimeline component ---"

DT="$ROOT/apps/web/components/planner/DeadlineTimeline.tsx"

assert "DeadlineTimeline shows deadlines/due dates" \
  "grep -qE 'due_date|target_date|deadline' '$DT'"

assert "DeadlineTimeline sorts chronologically" \
  "grep -qE 'sort|asc|chron|date' '$DT'"

assert "DeadlineTimeline renders items with titles" \
  "grep -qE 'title|name' '$DT'"

echo ""

# ── BlockedItems ─────────────────────────────────────────────────────────────
echo "--- BlockedItems component ---"

BI="$ROOT/apps/web/components/planner/BlockedItems.tsx"

assert "BlockedItems shows blocked tasks" \
  "grep -qE 'blocked|block' '$BI'"

assert "BlockedItems shows blocking task link or info" \
  "grep -qE 'blockedBy\|blocked_by\|blocking\|dependency\|dependenc' '$BI'"

assert "BlockedItems renders links to blocking tasks" \
  "grep -qE 'href|Link|router' '$BI'"

echo ""

# ── TypeScript compilation ───────────────────────────────────────────────────
echo "--- TypeScript compilation ---"

assert "shared package compiles without errors" \
  "cd '$ROOT/packages/shared' && npx tsc --noEmit 2>&1 | grep -v '^$' | wc -l | xargs test 0 -eq"

assert "scoring lib imported in shared index or accessible" \
  "grep -qrE 'scoring|computePriority' '$ROOT/packages/shared/src/' --include='*.ts'"

echo ""

if [ $FAIL -gt 0 ]; then
  echo "FAILED: $PASS passed, $FAIL failed"
  echo -e "$ERRORS"
  exit 1
else
  echo "PASSED: $PASS passed"
fi
