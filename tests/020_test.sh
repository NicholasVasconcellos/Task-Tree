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
echo "=== Task 020: AI Archiver Agent ==="
echo ""

# --- Required files exist ---
echo "-- Required files --"
assert "archiver.ts exists" "test -f '$ROOT/packages/shared/src/ai/archiver.ts'"
assert "archiver-system.ts exists" "test -f '$ROOT/packages/shared/src/ai/prompts/archiver-system.ts'"
assert "ArchiveSuggestions.tsx exists" "test -f '$ROOT/apps/web/components/ai/ArchiveSuggestions.tsx'"
assert "CleanUpButton.tsx exists" "test -f '$ROOT/apps/web/components/ai/CleanUpButton.tsx'"
assert "ArchiverSettings.tsx exists" "test -f '$ROOT/apps/web/components/settings/ArchiverSettings.tsx'"
assert "API route exists" "test -f '$ROOT/apps/web/app/api/ai/archive/route.ts'"

# --- CleanUpButton component ---
echo ""
echo "-- CleanUpButton component --"
assert "CleanUpButton is a client component" "grep -q 'use client' '$ROOT/apps/web/components/ai/CleanUpButton.tsx'"
assert "CleanUpButton renders a button element" "grep -qiE '<[Bb]utton|Button' '$ROOT/apps/web/components/ai/CleanUpButton.tsx'"
assert "CleanUpButton has Clean Up label" "grep -qiE 'clean.?up|cleanup' '$ROOT/apps/web/components/ai/CleanUpButton.tsx'"
assert "CleanUpButton has loading state" "grep -qiE 'loading|isLoading|pending|Running' '$ROOT/apps/web/components/ai/CleanUpButton.tsx'"
assert "CleanUpButton calls archive API endpoint" "grep -qE '/api/ai/archive|runArchiver|handleCleanUp|handleArchive' '$ROOT/apps/web/components/ai/CleanUpButton.tsx'"

# --- ArchiveSuggestions component ---
echo ""
echo "-- ArchiveSuggestions component --"
assert "ArchiveSuggestions is a client component" "grep -q 'use client' '$ROOT/apps/web/components/ai/ArchiveSuggestions.tsx'"
assert "ArchiveSuggestions renders suggestions list" "grep -qiE 'suggestion|candidate|Suggestion|map\b' '$ROOT/apps/web/components/ai/ArchiveSuggestions.tsx'"
assert "ArchiveSuggestions shows reason for each suggestion" "grep -qiE 'reason|Reason' '$ROOT/apps/web/components/ai/ArchiveSuggestions.tsx'"
assert "ArchiveSuggestions has Accept action" "grep -qiE 'accept|Accept|archive|Archive' '$ROOT/apps/web/components/ai/ArchiveSuggestions.tsx'"
assert "ArchiveSuggestions has Dismiss action" "grep -qiE 'dismiss|Dismiss|remove|ignore' '$ROOT/apps/web/components/ai/ArchiveSuggestions.tsx'"
assert "ArchiveSuggestions has bulk accept action" "grep -qiE 'accept.?all|bulk|selectAll|all.*accept' '$ROOT/apps/web/components/ai/ArchiveSuggestions.tsx'"
assert "ArchiveSuggestions removes dismissed suggestion from UI" "grep -qiE 'filter|splice|setS|remove' '$ROOT/apps/web/components/ai/ArchiveSuggestions.tsx'"
assert "ArchiveSuggestions calls archive on accept" "grep -qiE 'archive|updateProject|updateTask|updateIdea|status.*archiv' '$ROOT/apps/web/components/ai/ArchiveSuggestions.tsx'"

# --- ArchiverSettings component ---
echo ""
echo "-- ArchiverSettings component --"
assert "ArchiverSettings is a client component" "grep -q 'use client' '$ROOT/apps/web/components/settings/ArchiverSettings.tsx'"
assert "ArchiverSettings has completed threshold config" "grep -qiE 'complet.*threshold|threshold.*complet|completedDays|completed_days|days.*complet' '$ROOT/apps/web/components/settings/ArchiverSettings.tsx'"
assert "ArchiverSettings has stale threshold config" "grep -qiE 'stale.*threshold|threshold.*stale|staleDays|stale_days|days.*stale' '$ROOT/apps/web/components/settings/ArchiverSettings.tsx'"
assert "ArchiverSettings has weekly schedule option" "grep -qiE 'weekly|schedule|periodic|interval|cron' '$ROOT/apps/web/components/settings/ArchiverSettings.tsx'"

# --- archiver-system.ts prompt ---
echo ""
echo "-- Archiver system prompt --"
assert "archiver-system.ts exports a string/const" "grep -qE 'export (const|default)' '$ROOT/packages/shared/src/ai/prompts/archiver-system.ts'"
assert "system prompt mentions archive" "grep -qi 'archiv' '$ROOT/packages/shared/src/ai/prompts/archiver-system.ts'"
assert "system prompt mentions stale" "grep -qi 'stale\|threshold\|days\|complet' '$ROOT/packages/shared/src/ai/prompts/archiver-system.ts'"
assert "system prompt mentions reason or justification" "grep -qi 'reason\|why\|because\|justif' '$ROOT/packages/shared/src/ai/prompts/archiver-system.ts'"

# --- archiver.ts logic ---
echo ""
echo "-- Archiver agent logic --"
assert "archiver.ts exports a function" "grep -qE 'export (async )?function|export const' '$ROOT/packages/shared/src/ai/archiver.ts'"
assert "archiver identifies completed items past threshold" "grep -qiE 'complet|status.*complet|complete' '$ROOT/packages/shared/src/ai/archiver.ts'"
assert "archiver identifies stale ideas" "grep -qiE 'idea|stale|unprocessed' '$ROOT/packages/shared/src/ai/archiver.ts'"
assert "archiver identifies stale tasks" "grep -qiE 'task|stale' '$ROOT/packages/shared/src/ai/archiver.ts'"
assert "archiver excludes items with active dependencies" "grep -qiE 'dependenc|blocked_by|blocked|active.*dep' '$ROOT/packages/shared/src/ai/archiver.ts'"
assert "archiver excludes items with upcoming deadlines" "grep -qiE 'deadline|due_date|target_date' '$ROOT/packages/shared/src/ai/archiver.ts'"
assert "archiver returns suggestions with reasons" "grep -qiE 'reason|Reason|suggestion|candidate' '$ROOT/packages/shared/src/ai/archiver.ts'"
assert "archiver uses threshold configuration" "grep -qiE 'threshold|days|config|setting' '$ROOT/packages/shared/src/ai/archiver.ts'"

# --- API route ---
echo ""
echo "-- API route --"
assert "route exports POST handler" "grep -qE 'export (async )?function POST|export const POST' '$ROOT/apps/web/app/api/ai/archive/route.ts'"
assert "route calls archiver function" "grep -qiE 'archiver|runArchiver|analyzeArchive' '$ROOT/apps/web/app/api/ai/archive/route.ts'"
assert "route returns suggestions to client" "grep -qiE 'suggestion|result|candidates' '$ROOT/apps/web/app/api/ai/archive/route.ts'"
assert "route handles errors" "grep -qiE 'catch|error|500|status.*5' '$ROOT/apps/web/app/api/ai/archive/route.ts'"

# --- Activity logging ---
echo ""
echo "-- Activity logging --"
assert "ai_archiver actor appears in archiver code" "grep -qE 'ai_archiver' '$ROOT/packages/shared/src/ai/archiver.ts'"
assert "archive action logged when suggestion accepted" "grep -qiE 'logActivity|createActivityLog|actor.*archiv|archive.*log' '$ROOT/packages/shared/src/ai/archiver.ts' '$ROOT/apps/web/components/ai/ArchiveSuggestions.tsx'"

# --- Un-archive (reversibility) ---
echo ""
echo "-- Reversibility: un-archive --"
assert "un-archive action exists in codebase" "grep -rqiE 'unarchive|un.archive|restore.*archiv|archiv.*restore|status.*active|archived.*active' '$ROOT/apps/web/components/ai/' '$ROOT/packages/shared/src/ai/'"

# --- CleanUpButton wired into Settings or Activity page ---
echo ""
echo "-- CleanUpButton wired to UI --"
assert "CleanUpButton used in settings or activity page" "grep -rqiE 'CleanUpButton|clean.?up.*button' '$ROOT/apps/web/app/(app)/settings/' '$ROOT/apps/web/app/(app)/activity/' '$ROOT/apps/web/components/settings/'"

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
