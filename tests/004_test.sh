#!/bin/bash
set -e
PASS=0; FAIL=0; ERRORS=""

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MOBILE="$ROOT/apps/mobile"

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
echo "=== Task 004: Mobile App Shell & Navigation ==="
echo ""

# --- AC1: Bottom tabs render and navigate between screen stubs ---
echo "-- Bottom tab navigation structure --"
assert "tabs layout file exists: app/(tabs)/_layout.tsx" \
  "test -f '$MOBILE/app/(tabs)/_layout.tsx'"
assert "tabs layout uses Tabs component from expo-router" \
  "grep -q 'Tabs' '$MOBILE/app/(tabs)/_layout.tsx'"
assert "Projects screen stub exists: app/(tabs)/projects.tsx" \
  "test -f '$MOBILE/app/(tabs)/projects.tsx'"
assert "Ideas screen stub exists: app/(tabs)/ideas.tsx" \
  "test -f '$MOBILE/app/(tabs)/ideas.tsx'"
assert "Planner screen stub exists: app/(tabs)/planner.tsx" \
  "test -f '$MOBILE/app/(tabs)/planner.tsx'"
assert "Activity screen stub exists: app/(tabs)/activity.tsx" \
  "test -f '$MOBILE/app/(tabs)/activity.tsx'"
assert "Search screen stub exists: app/(tabs)/search.tsx" \
  "test -f '$MOBILE/app/(tabs)/search.tsx'"
assert "tabs layout defines projects tab" \
  "grep -qi 'projects' '$MOBILE/app/(tabs)/_layout.tsx'"
assert "tabs layout defines ideas tab" \
  "grep -qi 'ideas' '$MOBILE/app/(tabs)/_layout.tsx'"
assert "tabs layout defines planner tab" \
  "grep -qi 'planner' '$MOBILE/app/(tabs)/_layout.tsx'"
assert "tabs layout defines activity tab" \
  "grep -qi 'activity' '$MOBILE/app/(tabs)/_layout.tsx'"
assert "tabs layout defines search tab" \
  "grep -qi 'search' '$MOBILE/app/(tabs)/_layout.tsx'"

echo ""
echo "-- Screen stubs export default components --"
assert "projects.tsx exports a default component" \
  "grep -q 'export default' '$MOBILE/app/(tabs)/projects.tsx'"
assert "ideas.tsx exports a default component" \
  "grep -q 'export default' '$MOBILE/app/(tabs)/ideas.tsx'"
assert "planner.tsx exports a default component" \
  "grep -q 'export default' '$MOBILE/app/(tabs)/planner.tsx'"
assert "activity.tsx exports a default component" \
  "grep -q 'export default' '$MOBILE/app/(tabs)/activity.tsx'"
assert "search.tsx exports a default component" \
  "grep -q 'export default' '$MOBILE/app/(tabs)/search.tsx'"

# --- AC2: Grid modal opens and shows all page icons ---
echo ""
echo "-- Grid modal component --"
assert "GridModal component exists: components/layout/GridModal.tsx" \
  "test -f '$MOBILE/components/layout/GridModal.tsx'"
assert "GridModal exports a default component" \
  "grep -q 'export default' '$MOBILE/components/layout/GridModal.tsx'"
assert "GridModal references projects" \
  "grep -qi 'projects' '$MOBILE/components/layout/GridModal.tsx'"
assert "GridModal references ideas" \
  "grep -qi 'ideas' '$MOBILE/components/layout/GridModal.tsx'"
assert "GridModal references planner" \
  "grep -qi 'planner' '$MOBILE/components/layout/GridModal.tsx'"
assert "GridModal references activity" \
  "grep -qi 'activity' '$MOBILE/components/layout/GridModal.tsx'"
assert "GridModal references search" \
  "grep -qi 'search' '$MOBILE/components/layout/GridModal.tsx'"
assert "GridModal is referenced in tabs layout or root layout" \
  "grep -qr 'GridModal' '$MOBILE/app/'"

# --- AC3: Swipe gesture support ---
echo ""
echo "-- Swipe gesture support --"
assert "react-native-gesture-handler installed (supports swipe)" \
  "grep -q 'react-native-gesture-handler' '$MOBILE/package.json'"

# --- AC4: Default tab is Projects ---
echo ""
echo "-- Default tab is Projects --"
assert "tabs layout sets projects as initial/default route" \
  "grep -i 'projects' '$MOBILE/app/(tabs)/_layout.tsx' | grep -iq 'initial\|href\|index\|default\|first'"

# --- AC5: Three-dot menu component ---
echo ""
echo "-- Three-dot menu component --"
assert "ThreeDotMenu component exists: components/layout/ThreeDotMenu.tsx" \
  "test -f '$MOBILE/components/layout/ThreeDotMenu.tsx'"
assert "ThreeDotMenu exports a default component" \
  "grep -q 'export default' '$MOBILE/components/layout/ThreeDotMenu.tsx'"
assert "ThreeDotMenu references ActionSheet or Alert (action sheet pattern)" \
  "grep -qi 'ActionSheet\|Alert\|showActionSheet\|actionSheet' '$MOBILE/components/layout/ThreeDotMenu.tsx'"

# --- Settings screen ---
echo ""
echo "-- Settings screen --"
assert "settings screen exists: app/settings.tsx" \
  "test -f '$MOBILE/app/settings.tsx'"
assert "settings.tsx exports a default component" \
  "grep -q 'export default' '$MOBILE/app/settings.tsx'"

# --- Root layout uses tab routing ---
echo ""
echo "-- Root layout & routing --"
assert "root _layout.tsx routes to (tabs)" \
  "grep -q 'tabs\|(tabs)' '$MOBILE/app/_layout.tsx'"

# --- AC6: App runs without errors (TypeScript compilation) ---
echo ""
echo "-- TypeScript compilation --"
assert "apps/mobile TypeScript compiles without errors" \
  "cd '$MOBILE' && npx tsc --noEmit"

echo ""
echo "-- Expo export check --"
assert "apps/mobile Expo export compiles without errors" \
  "cd '$MOBILE' && npx expo export --platform web --output-dir /tmp/expo-004-test 2>&1 | grep -v '^$' | tail -5 | grep -iv 'error\|failed'"

echo ""
if [ $FAIL -gt 0 ]; then
  echo "FAILED: $PASS passed, $FAIL failed"
  echo -e "$ERRORS"
  exit 1
else
  echo "PASSED: $PASS passed"
fi
