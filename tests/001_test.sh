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
echo "=== Task 001: Monorepo Scaffolding ==="
echo ""

# --- Root workspace config ---
echo "-- Root workspace configuration --"
assert "root package.json exists" "test -f '$ROOT/package.json'"
assert "root package.json declares workspaces" "grep -q 'workspaces' '$ROOT/package.json'"
assert "root tsconfig.json exists" "test -f '$ROOT/tsconfig.json'"
assert "root .eslintrc.js or .eslintrc.json or eslint.config.* exists" \
  "ls '$ROOT'/.eslintrc* '$ROOT'/eslint.config.* 2>/dev/null | head -1 | grep -q '.'"
assert "root .prettierrc or prettier.config.* exists" \
  "ls '$ROOT'/.prettierrc* '$ROOT'/prettier.config.* 2>/dev/null | head -1 | grep -q '.'"

echo ""
echo "-- apps/web structure --"
assert "apps/web/package.json exists" "test -f '$ROOT/apps/web/package.json'"
assert "apps/web/tsconfig.json exists" "test -f '$ROOT/apps/web/tsconfig.json'"
assert "apps/web uses Next.js" "grep -q 'next' '$ROOT/apps/web/package.json'"
assert "apps/web App Router layout exists (app/layout.tsx)" "test -f '$ROOT/apps/web/app/layout.tsx'"
assert "apps/web App Router page exists (app/page.tsx)" "test -f '$ROOT/apps/web/app/page.tsx'"

echo ""
echo "-- apps/mobile structure --"
assert "apps/mobile/package.json exists" "test -f '$ROOT/apps/mobile/package.json'"
assert "apps/mobile uses Expo" "grep -q 'expo' '$ROOT/apps/mobile/package.json'"
assert "apps/mobile uses Expo Router" "grep -q 'expo-router' '$ROOT/apps/mobile/package.json'"
assert "apps/mobile Expo Router layout exists (app/_layout.tsx)" "test -f '$ROOT/apps/mobile/app/_layout.tsx'"
assert "apps/mobile Expo Router index exists (app/index.tsx)" "test -f '$ROOT/apps/mobile/app/index.tsx'"

echo ""
echo "-- packages/shared structure --"
assert "packages/shared/package.json exists" "test -f '$ROOT/packages/shared/package.json'"
assert "packages/shared/tsconfig.json exists" "test -f '$ROOT/packages/shared/tsconfig.json'"
assert "packages/shared/src/index.ts exists" "test -f '$ROOT/packages/shared/src/index.ts'"
assert "packages/shared/src/lib/supabase.ts exists" "test -f '$ROOT/packages/shared/src/lib/supabase.ts'"
assert "packages/shared has @supabase/supabase-js dependency" \
  "grep -q 'supabase-js' '$ROOT/packages/shared/package.json'"

echo ""
echo "-- Cross-package imports --"
assert "apps/web references packages/shared in package.json" \
  "grep -q 'shared' '$ROOT/apps/web/package.json'"
assert "apps/mobile references packages/shared in package.json" \
  "grep -q 'shared' '$ROOT/apps/mobile/package.json'"

echo ""
echo "-- TypeScript compilation --"
assert "packages/shared TypeScript compiles without errors" \
  "cd '$ROOT/packages/shared' && npx tsc --noEmit"
assert "apps/web TypeScript compiles without errors" \
  "cd '$ROOT/apps/web' && npx tsc --noEmit"

echo ""
echo "-- ESLint --"
assert "ESLint runs on packages/shared without errors" \
  "cd '$ROOT' && npx eslint packages/shared/src --ext .ts,.tsx --max-warnings 0"
assert "ESLint runs on apps/web without errors" \
  "cd '$ROOT' && npx eslint apps/web/app --ext .ts,.tsx --max-warnings 0"

echo ""
echo "-- Prettier --"
assert "Prettier check passes on packages/shared" \
  "cd '$ROOT' && npx prettier --check 'packages/shared/src/**/*.{ts,tsx}'"
assert "Prettier check passes on apps/web" \
  "cd '$ROOT' && npx prettier --check 'apps/web/app/**/*.{ts,tsx}'"
assert "Prettier check passes on apps/mobile" \
  "cd '$ROOT' && npx prettier --check 'apps/mobile/app/**/*.{ts,tsx}'"

echo ""
echo "-- Next.js build check --"
assert "apps/web builds successfully (next build)" \
  "cd '$ROOT/apps/web' && npx next build"

echo ""
echo "-- Expo build check --"
assert "apps/mobile Expo export compiles without errors" \
  "cd '$ROOT/apps/mobile' && npx expo export --platform web --output-dir /tmp/expo-001-test 2>&1 | grep -v '^$' | tail -5 | grep -iv 'error\|failed'"

echo ""
if [ $FAIL -gt 0 ]; then
  echo "FAILED: $PASS passed, $FAIL failed"
  echo -e "$ERRORS"
  exit 1
else
  echo "PASSED: $PASS passed"
fi
