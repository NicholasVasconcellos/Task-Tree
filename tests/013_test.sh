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
echo "=== Task 013: Search & Filters Page ==="
echo ""

# --- Required files exist ---
echo "-- Required files --"
assert "apps/web/app/search/page.tsx exists"    "[ -f '$ROOT/apps/web/app/search/page.tsx' ]"
assert "apps/web/app/search/layout.tsx exists"  "[ -f '$ROOT/apps/web/app/search/layout.tsx' ]"
assert "GlobalSearch.tsx exists"                "[ -f '$ROOT/apps/web/components/search/GlobalSearch.tsx' ]"
assert "SearchResults.tsx exists"               "[ -f '$ROOT/apps/web/components/search/SearchResults.tsx' ]"
assert "QueryBuilder.tsx exists"                "[ -f '$ROOT/apps/web/components/search/QueryBuilder.tsx' ]"
assert "ConditionRow.tsx exists"                "[ -f '$ROOT/apps/web/components/search/ConditionRow.tsx' ]"
assert "SavedFilters.tsx exists"                "[ -f '$ROOT/apps/web/components/search/SavedFilters.tsx' ]"
assert "packages/shared/src/lib/search.ts exists" "[ -f '$ROOT/packages/shared/src/lib/search.ts' ]"

# --- Search page ---
echo ""
echo "-- Search page --"
assert "search page imports GlobalSearch"    "grep -q 'GlobalSearch' '$ROOT/apps/web/app/search/page.tsx'"
assert "search page imports SearchResults"   "grep -q 'SearchResults' '$ROOT/apps/web/app/search/page.tsx'"
assert "search page imports QueryBuilder"    "grep -q 'QueryBuilder' '$ROOT/apps/web/app/search/page.tsx'"
assert "search page imports SavedFilters"    "grep -q 'SavedFilters' '$ROOT/apps/web/app/search/page.tsx'"

# --- GlobalSearch component ---
echo ""
echo "-- GlobalSearch component --"
assert "GlobalSearch has use client directive"  "grep -q 'use client' '$ROOT/apps/web/components/search/GlobalSearch.tsx'"
assert "GlobalSearch has text input"            "grep -qi 'input' '$ROOT/apps/web/components/search/GlobalSearch.tsx'"
assert "GlobalSearch debounces search (setTimeout or debounce)" \
  "grep -q 'setTimeout\|debounce\|useDebounce' '$ROOT/apps/web/components/search/GlobalSearch.tsx'"
assert "GlobalSearch queries ideas"      "grep -q 'idea' '$ROOT/apps/web/components/search/GlobalSearch.tsx'"
assert "GlobalSearch queries projects"   "grep -q 'project' '$ROOT/apps/web/components/search/GlobalSearch.tsx'"
assert "GlobalSearch queries tasks"      "grep -q 'task' '$ROOT/apps/web/components/search/GlobalSearch.tsx'"

# --- SearchResults component ---
echo ""
echo "-- SearchResults component --"
assert "SearchResults has use client directive"  "grep -q 'use client' '$ROOT/apps/web/components/search/SearchResults.tsx'"
assert "SearchResults renders clickable links"   "grep -qi 'href\|Link\|router.push' '$ROOT/apps/web/components/search/SearchResults.tsx'"
assert "SearchResults groups or labels by type"  "grep -qi 'type\|badge\|objectType\|object_type' '$ROOT/apps/web/components/search/SearchResults.tsx'"
assert "SearchResults links to /ideas pages"     "grep -q '/ideas' '$ROOT/apps/web/components/search/SearchResults.tsx'"
assert "SearchResults links to /projects pages"  "grep -q '/projects' '$ROOT/apps/web/components/search/SearchResults.tsx'"
assert "SearchResults links to /tasks pages"     "grep -q '/tasks' '$ROOT/apps/web/components/search/SearchResults.tsx'"
assert "SearchResults handles pagination (page/offset/limit or load more)" \
  "grep -qi 'page\|offset\|limit\|loadMore\|load_more\|Load More' '$ROOT/apps/web/components/search/SearchResults.tsx'"

# --- QueryBuilder component ---
echo ""
echo "-- QueryBuilder component --"
assert "QueryBuilder has use client directive"  "grep -q 'use client' '$ROOT/apps/web/components/search/QueryBuilder.tsx'"
assert "QueryBuilder has AND/OR logic"          "grep -qi 'AND\|OR\|logic' '$ROOT/apps/web/components/search/QueryBuilder.tsx'"
assert "QueryBuilder has add condition button"  "grep -qi 'add\|Add' '$ROOT/apps/web/components/search/QueryBuilder.tsx'"
assert "QueryBuilder uses ConditionRow"         "grep -q 'ConditionRow' '$ROOT/apps/web/components/search/QueryBuilder.tsx'"
assert "QueryBuilder has operators (equals/contains/greater/less)" \
  "grep -qi 'equals\|contains\|greater\|less_than\|lessThan\|greaterThan' '$ROOT/apps/web/components/search/QueryBuilder.tsx'"
assert "QueryBuilder has is_empty or is_not_empty operator" \
  "grep -qi 'empty\|is_empty\|isEmpty' '$ROOT/apps/web/components/search/QueryBuilder.tsx'"

# --- ConditionRow component ---
echo ""
echo "-- ConditionRow component --"
assert "ConditionRow has field selector"    "grep -qi 'field\|Field' '$ROOT/apps/web/components/search/ConditionRow.tsx'"
assert "ConditionRow has operator selector" "grep -qi 'operator\|Operator' '$ROOT/apps/web/components/search/ConditionRow.tsx'"
assert "ConditionRow has value input"       "grep -qi 'value\|Value' '$ROOT/apps/web/components/search/ConditionRow.tsx'"
assert "ConditionRow has remove/delete action" \
  "grep -qi 'remove\|Remove\|delete\|Delete\|onRemove\|onDelete' '$ROOT/apps/web/components/search/ConditionRow.tsx'"

# --- SavedFilters component ---
echo ""
echo "-- SavedFilters component --"
assert "SavedFilters has use client directive"  "grep -q 'use client' '$ROOT/apps/web/components/search/SavedFilters.tsx'"
assert "SavedFilters uses localStorage"         "grep -q 'localStorage' '$ROOT/apps/web/components/search/SavedFilters.tsx'"
assert "SavedFilters has save action"           "grep -qi 'save\|Save' '$ROOT/apps/web/components/search/SavedFilters.tsx'"
assert "SavedFilters has load/select action"    "grep -qi 'load\|Load\|select\|onSelect\|onLoad' '$ROOT/apps/web/components/search/SavedFilters.tsx'"
assert "SavedFilters has delete action"         "grep -qi 'delete\|Delete\|remove\|Remove' '$ROOT/apps/web/components/search/SavedFilters.tsx'"

# --- search.ts library ---
echo ""
echo "-- packages/shared/src/lib/search.ts --"
assert "search.ts exports a search function"   "grep -q 'export.*function\|export.*search\|export.*Search' '$ROOT/packages/shared/src/lib/search.ts'"
assert "search.ts queries multiple object types" \
  "grep -qi 'ideas\|projects\|tasks' '$ROOT/packages/shared/src/lib/search.ts'"
assert "search.ts builds filter/query (ilike, textSearch, or filter)" \
  "grep -qi 'ilike\|textSearch\|filter\|tsvector\|tsquery\|search' '$ROOT/packages/shared/src/lib/search.ts'"
assert "search.ts exports filter builder or condition type" \
  "grep -qi 'export.*Condition\|export.*Filter\|export.*buildFilter\|export.*applyFilter' '$ROOT/packages/shared/src/lib/search.ts'"

# --- TypeScript compilation ---
echo ""
echo "-- TypeScript compilation --"
assert "packages/shared compiles without errors" \
  "cd '$ROOT/packages/shared' && npx tsc --build --noEmit 2>&1 | grep -v TS2688 | grep -cE '^.+error TS' | xargs -I{} test {} -eq 0"
assert "apps/web compiles without errors" \
  "cd '$ROOT/apps/web' && npx tsc --noEmit 2>&1 | grep -v TS2688 | grep -cE '^.+error TS' | xargs -I{} test {} -eq 0"

echo ""
if [ $FAIL -gt 0 ]; then
  echo "FAILED: $PASS passed, $FAIL failed"
  echo -e "$ERRORS"
  exit 1
else
  echo "PASSED: $PASS passed"
fi
