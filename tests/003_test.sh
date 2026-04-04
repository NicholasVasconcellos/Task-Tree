#!/bin/bash
set -e
PASS=0; FAIL=0; ERRORS=""

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WEB="$ROOT/apps/web"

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
echo "=== Task 003: Web App Shell & Navigation ==="
echo ""

# --- Required files exist ---
echo "-- Required files exist --"
assert "apps/web/app/layout.tsx exists" "test -f '$WEB/app/layout.tsx'"
assert "apps/web/app/page.tsx exists" "test -f '$WEB/app/page.tsx'"
assert "apps/web/app/projects/page.tsx exists" "test -f '$WEB/app/projects/page.tsx'"
assert "apps/web/app/projects/layout.tsx exists" "test -f '$WEB/app/projects/layout.tsx'"
assert "apps/web/app/ideas/page.tsx exists" "test -f '$WEB/app/ideas/page.tsx'"
assert "apps/web/app/planner/page.tsx exists" "test -f '$WEB/app/planner/page.tsx'"
assert "apps/web/app/activity/page.tsx exists" "test -f '$WEB/app/activity/page.tsx'"
assert "apps/web/app/search/page.tsx exists" "test -f '$WEB/app/search/page.tsx'"
assert "apps/web/app/settings/page.tsx exists" "test -f '$WEB/app/settings/page.tsx'"
assert "apps/web/components/layout/TopNav.tsx exists" "test -f '$WEB/components/layout/TopNav.tsx'"
assert "apps/web/components/layout/Sidebar.tsx exists" "test -f '$WEB/components/layout/Sidebar.tsx'"
assert "apps/web/components/layout/GridModal.tsx exists" "test -f '$WEB/components/layout/GridModal.tsx'"
assert "apps/web/app/globals.css exists" "test -f '$WEB/app/globals.css'"

echo ""
echo "-- Root layout includes shared nav and layout structure --"
assert "root layout.tsx imports TopNav" \
  "grep -q 'TopNav' '$WEB/app/layout.tsx'"
assert "root layout.tsx imports Sidebar" \
  "grep -q 'Sidebar' '$WEB/app/layout.tsx'"
assert "root layout.tsx renders children" \
  "grep -q 'children' '$WEB/app/layout.tsx'"

echo ""
echo "-- Default route redirects to /projects --"
assert "root page.tsx redirects to /projects" \
  "grep -qE \"redirect.*['\\\"/]projects['\\\"/]|href.*['\\\"/]projects['\\\"/]\" '$WEB/app/page.tsx'"

echo ""
echo "-- Top nav bar has all required links --"
assert "TopNav has link to /projects" \
  "grep -qE \"href.*['\\\"/]projects\" '$WEB/components/layout/TopNav.tsx'"
assert "TopNav has link to /ideas" \
  "grep -qE \"href.*['\\\"/]ideas\" '$WEB/components/layout/TopNav.tsx'"
assert "TopNav has link to /planner" \
  "grep -qE \"href.*['\\\"/]planner\" '$WEB/components/layout/TopNav.tsx'"
assert "TopNav has link to /activity" \
  "grep -qE \"href.*['\\\"/]activity\" '$WEB/components/layout/TopNav.tsx'"
assert "TopNav has link to /search" \
  "grep -qE \"href.*['\\\"/]search\" '$WEB/components/layout/TopNav.tsx'"

echo ""
echo "-- Top nav has settings and grid icons --"
assert "TopNav includes settings icon or link" \
  "grep -qi 'settings' '$WEB/components/layout/TopNav.tsx'"
assert "TopNav includes grid icon or button" \
  "grep -qi 'grid' '$WEB/components/layout/TopNav.tsx'"

echo ""
echo "-- Grid modal has navigation to all main pages --"
assert "GridModal has link to /projects" \
  "grep -qE \"href.*['\\\"/]projects\" '$WEB/components/layout/GridModal.tsx'"
assert "GridModal has link to /ideas" \
  "grep -qE \"href.*['\\\"/]ideas\" '$WEB/components/layout/GridModal.tsx'"
assert "GridModal has link to /planner" \
  "grep -qE \"href.*['\\\"/]planner\" '$WEB/components/layout/GridModal.tsx'"
assert "GridModal has link to /activity" \
  "grep -qE \"href.*['\\\"/]activity\" '$WEB/components/layout/GridModal.tsx'"
assert "GridModal has link to /search" \
  "grep -qE \"href.*['\\\"/]search\" '$WEB/components/layout/GridModal.tsx'"

echo ""
echo "-- Sidebar is responsive (hidden on mobile) --"
assert "Sidebar uses responsive visibility classes or media query" \
  "grep -qE 'hidden|sm:|md:|lg:' '$WEB/components/layout/Sidebar.tsx'"

echo ""
echo "-- TypeScript compilation --"
assert "apps/web TypeScript compiles without errors" \
  "cd '$WEB' && npx tsc --noEmit"

echo ""
echo "-- Next.js build --"
assert "apps/web builds successfully (next build)" \
  "cd '$WEB' && npx next build"

echo ""
if [ $FAIL -gt 0 ]; then
  echo "FAILED: $PASS passed, $FAIL failed"
  echo -e "$ERRORS"
  exit 1
else
  echo "PASSED: $PASS passed"
fi
