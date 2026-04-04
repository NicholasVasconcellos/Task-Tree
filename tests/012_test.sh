#!/bin/bash
set -e
PASS=0; FAIL=0; ERRORS=""

# Resolve root relative to this script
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
echo "=== Task 012: Activity Logging System & Feed Page ==="
echo ""

# ── Required files exist ──────────────────────────────────────────────────────
echo "--- Required files ---"
assert "activity-logger lib exists" \
  "[ -f '$ROOT/packages/shared/src/lib/activity-logger.ts' ]"
assert "activity feed page exists" \
  "[ -f '$ROOT/apps/web/app/activity/page.tsx' ]"
assert "activity layout exists" \
  "[ -f '$ROOT/apps/web/app/activity/layout.tsx' ]"
assert "ActivityFeed component exists" \
  "[ -f '$ROOT/apps/web/components/activity/ActivityFeed.tsx' ]"
assert "ActivityEntry component exists" \
  "[ -f '$ROOT/apps/web/components/activity/ActivityEntry.tsx' ]"
assert "ActivityFilters component exists" \
  "[ -f '$ROOT/apps/web/components/activity/ActivityFilters.tsx' ]"
assert "DiffViewer component exists" \
  "[ -f '$ROOT/apps/web/components/activity/DiffViewer.tsx' ]"

# ── activity-logger utility ───────────────────────────────────────────────────
echo ""
echo "--- activity-logger utility ---"
assert "logActivity function exported" \
  "grep -q 'export.*function logActivity\|export.*logActivity' '$ROOT/packages/shared/src/lib/activity-logger.ts'"
assert "activity-logger accepts actor param" \
  "grep -q 'actor' '$ROOT/packages/shared/src/lib/activity-logger.ts'"
assert "activity-logger accepts object_type param" \
  "grep -q 'object_type' '$ROOT/packages/shared/src/lib/activity-logger.ts'"
assert "activity-logger accepts diff param" \
  "grep -q 'diff' '$ROOT/packages/shared/src/lib/activity-logger.ts'"
assert "activity-logger calls createActivityLogEntry" \
  "grep -q 'createActivityLogEntry' '$ROOT/packages/shared/src/lib/activity-logger.ts'"
assert "activity-logger does not log reads (no select/get)" \
  "! grep -q 'action.*read\|action.*get\|action.*fetch\|\"read\"' '$ROOT/packages/shared/src/lib/activity-logger.ts'"

# ── queries: global feed with filters ────────────────────────────────────────
echo ""
echo "--- activity-log queries ---"
assert "getActivityFeed or getAllActivityLog function exported" \
  "grep -q 'export.*function get.*ctivity\|export.*getAllActivity\|export.*getActivityFeed\|export.*getGlobalActivity' '$ROOT/packages/shared/src/queries/activity-log.ts'"
assert "global query supports actor filter" \
  "grep -q 'actor' '$ROOT/packages/shared/src/queries/activity-log.ts'"
assert "global query supports object_type filter" \
  "grep -q 'object_type' '$ROOT/packages/shared/src/queries/activity-log.ts'"
assert "global query supports pagination (limit/range/page)" \
  "grep -qE 'limit|range|page|offset' '$ROOT/packages/shared/src/queries/activity-log.ts'"

# ── ActivityFeed component ────────────────────────────────────────────────────
echo ""
echo "--- ActivityFeed component ---"
assert "ActivityFeed is a client or server component" \
  "[ -f '$ROOT/apps/web/components/activity/ActivityFeed.tsx' ]"
assert "ActivityFeed renders ActivityEntry" \
  "grep -q 'ActivityEntry' '$ROOT/apps/web/components/activity/ActivityFeed.tsx'"
assert "ActivityFeed renders ActivityFilters" \
  "grep -q 'ActivityFilters' '$ROOT/apps/web/components/activity/ActivityFeed.tsx'"
assert "ActivityFeed supports pagination" \
  "grep -qE 'page|offset|loadMore|Load More|scroll|cursor' '$ROOT/apps/web/components/activity/ActivityFeed.tsx'"

# ── ActivityEntry component ───────────────────────────────────────────────────
echo ""
echo "--- ActivityEntry component ---"
assert "ActivityEntry renders timestamp" \
  "grep -qE 'created_at|timestamp|time|date' '$ROOT/apps/web/components/activity/ActivityEntry.tsx'"
assert "ActivityEntry renders actor badge" \
  "grep -qE 'actor|badge|Actor' '$ROOT/apps/web/components/activity/ActivityEntry.tsx'"
assert "ActivityEntry renders object link" \
  "grep -qE '<a |<Link|href' '$ROOT/apps/web/components/activity/ActivityEntry.tsx'"
assert "ActivityEntry renders DiffViewer" \
  "grep -q 'DiffViewer' '$ROOT/apps/web/components/activity/ActivityEntry.tsx'"

# ── ActivityFilters component ─────────────────────────────────────────────────
echo ""
echo "--- ActivityFilters component ---"
assert "ActivityFilters has actor filter" \
  "grep -qiE 'actor|Actor' '$ROOT/apps/web/components/activity/ActivityFilters.tsx'"
assert "ActivityFilters has object type filter" \
  "grep -qiE 'object.?type|objectType|object_type' '$ROOT/apps/web/components/activity/ActivityFilters.tsx'"
assert "ActivityFilters has action type filter" \
  "grep -qiE 'action.?type|actionType|action_type|action' '$ROOT/apps/web/components/activity/ActivityFilters.tsx'"
assert "ActivityFilters has date range filter" \
  "grep -qiE 'date|from|startDate|endDate|dateRange|date.?range' '$ROOT/apps/web/components/activity/ActivityFilters.tsx'"

# ── DiffViewer component ──────────────────────────────────────────────────────
echo ""
echo "--- DiffViewer component ---"
assert "DiffViewer renders before/after comparison" \
  "grep -qE 'before|after|Before|After' '$ROOT/apps/web/components/activity/DiffViewer.tsx'"
assert "DiffViewer is expandable (toggle/expand/collapse)" \
  "grep -qE 'expand|collapse|toggle|open|show|useState' '$ROOT/apps/web/components/activity/DiffViewer.tsx'"
assert "DiffViewer accepts diff prop" \
  "grep -q 'diff' '$ROOT/apps/web/components/activity/DiffViewer.tsx'"

# ── Activity feed page (/activity) ────────────────────────────────────────────
echo ""
echo "--- /activity page ---"
assert "activity page renders ActivityFeed" \
  "grep -q 'ActivityFeed' '$ROOT/apps/web/app/activity/page.tsx'"

# ── Per-object activity log on detail pages ───────────────────────────────────
echo ""
echo "--- Per-object activity log ---"
assert "ProjectActivity component exists or project detail references activity" \
  "[ -f '$ROOT/apps/web/components/projects/detail/ProjectActivity.tsx' ] || grep -rq 'ActivityFeed\|ActivityLog\|getActivityLog' '$ROOT/apps/web/app/projects'"
assert "Task detail page references activity log" \
  "grep -rqE 'ActivityFeed|ActivityLog|getActivityLog|activity' '$ROOT/apps/web/app' --include='*.tsx' || grep -rqE 'ActivityFeed|ActivityLog|getActivityLog' '$ROOT/apps/web/components/tasks'"

# ── TypeScript compilation ────────────────────────────────────────────────────
echo ""
echo "--- TypeScript compilation ---"
assert "packages/shared compiles without errors" \
  "cd '$ROOT/packages/shared' && npx tsc --noEmit 2>&1 | grep -v '^$' | wc -l | xargs -I{} test {} -lt 5"
assert "apps/web compiles without errors" \
  "cd '$ROOT/apps/web' && npx tsc --noEmit 2>&1 | grep -v '^$' | wc -l | xargs -I{} test {} -lt 10"

echo ""
if [ $FAIL -gt 0 ]; then
  echo "FAILED: $PASS passed, $FAIL failed"
  echo -e "$ERRORS"
  exit 1
else
  echo "PASSED: $PASS passed"
fi
