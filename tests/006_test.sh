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
echo "=== Task 006: Ideas Module & Inbox Page ==="
echo ""

# --- File existence ---
echo "-- Required files --"
assert "ideas list page exists"           "test -f '$ROOT/apps/web/app/ideas/page.tsx'"
assert "idea detail page exists"          "test -f '$ROOT/apps/web/app/ideas/[id]/page.tsx'"
assert "capture page exists"              "test -f '$ROOT/apps/web/app/ideas/capture/page.tsx'"
assert "ideas layout exists"              "test -f '$ROOT/apps/web/app/ideas/layout.tsx'"
assert "IdeaList component exists"        "test -f '$ROOT/apps/web/components/ideas/IdeaList.tsx'"
assert "IdeaRow component exists"         "test -f '$ROOT/apps/web/components/ideas/IdeaRow.tsx'"
assert "CaptureButton component exists"   "test -f '$ROOT/apps/web/components/ideas/CaptureButton.tsx'"
assert "CaptureEditor component exists"   "test -f '$ROOT/apps/web/components/ideas/CaptureEditor.tsx'"

# --- Ideas list page: correct row data ---
echo ""
echo "-- Ideas list: row data (AC1) --"
assert "IdeaList imports IdeaRow"         "grep -q 'IdeaRow' '$ROOT/apps/web/components/ideas/IdeaList.tsx'"
assert "IdeaRow shows title"              "grep -qiE 'title' '$ROOT/apps/web/components/ideas/IdeaRow.tsx'"
assert "IdeaRow shows status badge"       "grep -qiE 'status|badge|Status' '$ROOT/apps/web/components/ideas/IdeaRow.tsx'"
assert "IdeaRow shows created_at date"    "grep -qE 'created_at|createdAt|date' '$ROOT/apps/web/components/ideas/IdeaRow.tsx'"
assert "ideas page uses IdeaList"         "grep -q 'IdeaList' '$ROOT/apps/web/app/ideas/page.tsx'"
assert "ideas page sorted newest first"   "grep -qE 'created_at|createdAt|getIdeas' '$ROOT/apps/web/app/ideas/page.tsx'"

# --- Per-idea actions ---
echo ""
echo "-- Per-idea actions --"
assert "IdeaRow has archive action"       "grep -qiE 'archive|Archive' '$ROOT/apps/web/components/ideas/IdeaRow.tsx'"
assert "IdeaRow has edit action"          "grep -qiE 'edit|Edit' '$ROOT/apps/web/components/ideas/IdeaRow.tsx'"
assert "IdeaRow has delete action"        "grep -qiE 'delete|Delete' '$ROOT/apps/web/components/ideas/IdeaRow.tsx'"

# --- Archive hides from default list (AC5) ---
echo ""
echo "-- Archive hides idea from default list (AC5) --"
assert "default list excludes archived"   "grep -qiE 'archived|status|filter|where' '$ROOT/apps/web/app/ideas/page.tsx' || grep -qiE 'archived|status|filter' '$ROOT/apps/web/components/ideas/IdeaList.tsx'"
assert "archive action updates status"    "grep -qiE 'archived|updateIdea|status.*archived|archived.*status' '$ROOT/apps/web/components/ideas/IdeaRow.tsx'"

# --- Quick Capture: globally accessible (AC2) ---
echo ""
echo "-- Quick Capture: globally accessible (AC2) --"
assert "CaptureButton is 'use client'"    "grep -q \"'use client'\" '$ROOT/apps/web/components/ideas/CaptureButton.tsx'"
assert "root layout imports CaptureButton" "grep -qE 'CaptureButton' '$ROOT/apps/web/app/layout.tsx'"
assert "CaptureButton navigates to capture" "grep -qiE 'capture|href.*capture|router|link|Link' '$ROOT/apps/web/components/ideas/CaptureButton.tsx'"

# --- Save / Save & Close flow (AC3) ---
echo ""
echo "-- Save / Save & Close flow (AC3) --"
assert "CaptureEditor has Save button"          "grep -qiE \"['\">]Save['\"><]|'Save'|Save & Close|SaveAndClose\" '$ROOT/apps/web/components/ideas/CaptureEditor.tsx'"
assert "CaptureEditor has Save & Close button"  "grep -qiE 'Save.*Close|Close|saveAndClose|save-and-close' '$ROOT/apps/web/components/ideas/CaptureEditor.tsx'"
assert "CaptureEditor calls createIdea"         "grep -qE 'createIdea' '$ROOT/apps/web/components/ideas/CaptureEditor.tsx'"

# --- Rich text round-trip (AC4) ---
echo ""
echo "-- Rich text JSON round-trip (AC4) --"
assert "CaptureEditor uses RichTextEditor"      "grep -qE 'RichTextEditor' '$ROOT/apps/web/components/ideas/CaptureEditor.tsx'"
assert "CaptureEditor is 'use client'"          "grep -q \"'use client'\" '$ROOT/apps/web/components/ideas/CaptureEditor.tsx'"
assert "CaptureEditor stores body as JSON"      "grep -qiE 'body|JSON|stringify|RichTextContent' '$ROOT/apps/web/components/ideas/CaptureEditor.tsx'"
assert "detail page uses RichTextEditor"        "grep -qE 'RichTextEditor' '$ROOT/apps/web/app/ideas/[id]/page.tsx'"

# --- Auto-generated title ---
echo ""
echo "-- Auto-generated title from first line --"
assert "CaptureEditor derives title from content" "grep -qiE 'title|first.*line|content.*title|auto|slice|split' '$ROOT/apps/web/components/ideas/CaptureEditor.tsx'"

# --- Sidebar filters (AC6) ---
echo ""
echo "-- Sidebar filters (AC6) --"
assert "layout has All Ideas filter"         "grep -qiE 'All Ideas|all.*idea|all' '$ROOT/apps/web/app/ideas/layout.tsx'"
assert "layout has Unprocessed filter"       "grep -qiE 'Unprocessed|unprocessed|new' '$ROOT/apps/web/app/ideas/layout.tsx'"
assert "layout has Processed filter"         "grep -qiE 'Processed|processed' '$ROOT/apps/web/app/ideas/layout.tsx'"
assert "layout has Archived filter"          "grep -qiE 'Archived|archived' '$ROOT/apps/web/app/ideas/layout.tsx'"
assert "layout has sidebar nav links"        "grep -qiE 'href.*ideas|Link|link' '$ROOT/apps/web/app/ideas/layout.tsx'"

# --- AI placeholder buttons ---
echo ""
echo "-- AI placeholder buttons --"
assert "coming soon placeholder present"     "grep -riE 'coming soon|Coming Soon|comingSoon' '$ROOT/apps/web/app/ideas/' || grep -riE 'coming soon|Coming Soon' '$ROOT/apps/web/components/ideas/'"

# --- TypeScript compilation ---
echo ""
echo "-- TypeScript compilation --"
assert "apps/web compiles without errors"    "cd '$ROOT/apps/web' && npx tsc --noEmit"

echo ""
if [ $FAIL -gt 0 ]; then
  echo "FAILED: $PASS passed, $FAIL failed"
  echo -e "$ERRORS"
  exit 1
else
  echo "PASSED: $PASS passed"
fi
