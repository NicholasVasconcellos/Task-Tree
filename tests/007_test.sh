#!/bin/bash
set -e
PASS=0; FAIL=0; ERRORS=""

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WEB="$ROOT/apps/web"
SHARED="$ROOT/packages/shared"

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
echo "=== Task 007: Projects Module & List Page ==="
echo ""

# --- Required files exist ---
echo "-- Required files exist --"
assert "apps/web/app/projects/page.tsx exists" \
  "test -f '$WEB/app/projects/page.tsx'"
assert "apps/web/app/projects/[id]/page.tsx exists" \
  "test -f '$WEB/app/projects/[id]/page.tsx'"
assert "apps/web/app/projects/layout.tsx exists" \
  "test -f '$WEB/app/projects/layout.tsx'"
assert "apps/web/components/projects/ProjectList.tsx exists" \
  "test -f '$WEB/components/projects/ProjectList.tsx'"
assert "apps/web/components/projects/ProjectRow.tsx exists" \
  "test -f '$WEB/components/projects/ProjectRow.tsx'"
assert "apps/web/components/projects/CreateProjectModal.tsx exists" \
  "test -f '$WEB/components/projects/CreateProjectModal.tsx'"
assert "apps/web/components/projects/ProjectFilters.tsx exists" \
  "test -f '$WEB/components/projects/ProjectFilters.tsx'"

echo ""
echo "-- AC1: Projects list row has all required fields --"
assert "ProjectRow references project name/title" \
  "grep -qiE 'name|title' '$WEB/components/projects/ProjectRow.tsx'"
assert "ProjectRow references stage badge" \
  "grep -qi 'stage' '$WEB/components/projects/ProjectRow.tsx'"
assert "ProjectRow references status indicator" \
  "grep -qi 'status' '$WEB/components/projects/ProjectRow.tsx'"
assert "ProjectRow references progress bar" \
  "grep -qi 'progress' '$WEB/components/projects/ProjectRow.tsx'"
assert "ProjectRow references impact score" \
  "grep -qi 'impact' '$WEB/components/projects/ProjectRow.tsx'"
assert "ProjectRow references deadline/target_date" \
  "grep -qiE 'deadline|target_date' '$WEB/components/projects/ProjectRow.tsx'"
assert "ProjectRow references tags" \
  "grep -qi 'tag' '$WEB/components/projects/ProjectRow.tsx'"
assert "ProjectList renders ProjectRow components" \
  "grep -qE 'ProjectRow|ProjectItem' '$WEB/components/projects/ProjectList.tsx'"

echo ""
echo "-- AC2: Creating a new project --"
assert "projects page has '+ New Project' or create button" \
  "grep -qiE '\+.*[Nn]ew|[Nn]ew.*[Pp]roject|[Cc]reate.*[Pp]roject|[Aa]dd.*[Pp]roject' '$WEB/app/projects/page.tsx'"
assert "CreateProjectModal has a form element or submit handler" \
  "grep -qiE '<form|onSubmit|handleSubmit' '$WEB/components/projects/CreateProjectModal.tsx'"
assert "CreateProjectModal has name input (required)" \
  "grep -qE 'name|title' '$WEB/components/projects/CreateProjectModal.tsx'"
assert "CreateProjectModal imports from @task-tree/shared or shared package" \
  "grep -qE '@task-tree/shared|shared/src' '$WEB/components/projects/CreateProjectModal.tsx'"

echo ""
echo "-- AC3: Filter by status, stage, and tag --"
assert "ProjectFilters has status filter option" \
  "grep -qi 'status' '$WEB/components/projects/ProjectFilters.tsx'"
assert "ProjectFilters has stage filter option" \
  "grep -qi 'stage' '$WEB/components/projects/ProjectFilters.tsx'"
assert "ProjectFilters has tag filter option" \
  "grep -qi 'tag' '$WEB/components/projects/ProjectFilters.tsx'"
assert "ProjectList or page uses ProjectFilters component" \
  "grep -qE 'ProjectFilters|ProjectFilter' '$WEB/components/projects/ProjectList.tsx' '$WEB/app/projects/page.tsx'"

echo ""
echo "-- AC4: Sort controls for supported fields --"
assert "sort by title/name supported" \
  "grep -qiE 'sort.*name|sort.*title|name.*sort|title.*sort|orderBy.*name|orderBy.*title' '$WEB/components/projects/ProjectList.tsx' '$WEB/components/projects/ProjectFilters.tsx' '$WEB/app/projects/page.tsx'"
assert "sort by deadline/target_date supported" \
  "grep -qiE 'sort.*deadline|sort.*target|deadline.*sort|target.*sort|orderBy.*target|orderBy.*deadline' '$WEB/components/projects/ProjectList.tsx' '$WEB/components/projects/ProjectFilters.tsx' '$WEB/app/projects/page.tsx'"
assert "sort by impact supported" \
  "grep -qiE 'sort.*impact|impact.*sort|orderBy.*impact' '$WEB/components/projects/ProjectList.tsx' '$WEB/components/projects/ProjectFilters.tsx' '$WEB/app/projects/page.tsx'"
assert "sort by progress supported" \
  "grep -qiE 'sort.*progress|progress.*sort|orderBy.*progress' '$WEB/components/projects/ProjectList.tsx' '$WEB/components/projects/ProjectFilters.tsx' '$WEB/app/projects/page.tsx'"
assert "sort by created_at/date supported" \
  "grep -qiE 'sort.*created|created.*sort|orderBy.*created' '$WEB/components/projects/ProjectList.tsx' '$WEB/components/projects/ProjectFilters.tsx' '$WEB/app/projects/page.tsx'"

echo ""
echo "-- AC5: Sidebar navigation filters the list view --"
assert "projects layout has sidebar element" \
  "grep -qiE 'sidebar|aside|nav' '$WEB/app/projects/layout.tsx'"
assert "sidebar has All Projects link/option" \
  "grep -qiE '[Aa]ll.*[Pp]rojects|[Pp]rojects.*[Aa]ll' '$WEB/app/projects/layout.tsx'"
assert "sidebar has stage-based filtered views" \
  "grep -qi 'stage' '$WEB/app/projects/layout.tsx'"
assert "sidebar has By Tag option" \
  "grep -qi 'tag' '$WEB/app/projects/layout.tsx'"
assert "sidebar has Archived option" \
  "grep -qi '[Aa]rchiv' '$WEB/app/projects/layout.tsx'"

echo ""
echo "-- AC6: Clicking a project navigates to /projects/[id] --"
assert "ProjectRow or ProjectList has link to /projects/[id]" \
  "grep -qE '/projects/.*id|href.*projects|Link.*projects|router.*push.*projects' '$WEB/components/projects/ProjectRow.tsx' '$WEB/components/projects/ProjectList.tsx'"
assert "apps/web/app/projects/[id]/page.tsx is a stub with project id param" \
  "grep -qiE 'params|id' '$WEB/app/projects/[id]/page.tsx'"

echo ""
echo "-- AC7: Archive hides project from default view --"
assert "archive action exists in row or list" \
  "grep -qiE 'archiv' '$WEB/components/projects/ProjectRow.tsx' '$WEB/components/projects/ProjectList.tsx'"
assert "default view excludes archived projects (filters status or archived flag)" \
  "grep -qiE 'archiv' '$WEB/app/projects/page.tsx' '$WEB/components/projects/ProjectList.tsx'"

echo ""
echo "-- TypeScript compilation --"
assert "apps/web TypeScript compiles without errors" \
  "cd '$WEB' && npx tsc --noEmit"

echo ""
if [ $FAIL -gt 0 ]; then
  echo "FAILED: $PASS passed, $FAIL failed"
  echo -e "$ERRORS"
  exit 1
else
  echo "PASSED: $PASS passed"
fi
