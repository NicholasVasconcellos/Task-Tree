#!/bin/bash
set -e
PASS=0; FAIL=0; ERRORS=""

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WEB="$ROOT/apps/web"
MOBILE="$ROOT/apps/mobile"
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
echo "=== Task 005: Rich Text Editor Component ==="
echo ""

# --- Required files exist ---
echo "-- Required files exist --"
assert "packages/shared/src/types/editor.ts exists" \
  "test -f '$SHARED/src/types/editor.ts'"
assert "apps/web/components/editor/RichTextEditor.tsx exists" \
  "test -f '$WEB/components/editor/RichTextEditor.tsx'"
assert "apps/web/components/editor/RichTextViewer.tsx exists" \
  "test -f '$WEB/components/editor/RichTextViewer.tsx'"
assert "apps/mobile/components/editor/RichTextEditor.tsx exists" \
  "test -f '$MOBILE/components/editor/RichTextEditor.tsx'"
assert "apps/mobile/components/editor/RichTextViewer.tsx exists" \
  "test -f '$MOBILE/components/editor/RichTextViewer.tsx'"

echo ""
echo "-- AC5: Shared content type is importable from packages/shared --"
assert "editor.ts exports a RichTextContent type" \
  "grep -qE 'export.*RichTextContent' '$SHARED/src/types/editor.ts'"
assert "packages/shared/src/types/index.ts re-exports editor types" \
  "grep -q 'editor' '$SHARED/src/types/index.ts'"

echo ""
echo "-- AC1: Web editor is a Next.js client component --"
assert "web RichTextEditor has 'use client' directive" \
  "grep -q \"'use client'\" '$WEB/components/editor/RichTextEditor.tsx'"

echo ""
echo "-- AC1: Web editor has formatting toolbar --"
assert "web RichTextEditor references bold formatting" \
  "grep -qi 'bold' '$WEB/components/editor/RichTextEditor.tsx'"
assert "web RichTextEditor references italic formatting" \
  "grep -qi 'italic' '$WEB/components/editor/RichTextEditor.tsx'"
assert "web RichTextEditor references heading formatting" \
  "grep -qiE 'head|[Hh][1-3]' '$WEB/components/editor/RichTextEditor.tsx'"
assert "web RichTextEditor references list formatting" \
  "grep -qi 'list\|bullet' '$WEB/components/editor/RichTextEditor.tsx'"

echo ""
echo "-- AC2: JSON round-trip (serialize/deserialize) --"
assert "web RichTextEditor uses JSON content (getJSON or json)" \
  "grep -qiE 'getJSON|\.json\b|contentJSON|jsonContent|RichTextContent' '$WEB/components/editor/RichTextEditor.tsx'"
assert "web RichTextViewer accepts content prop" \
  "grep -qE 'content.*:.*RichTextContent|content.*:.*object|RichTextContent.*content' '$WEB/components/editor/RichTextViewer.tsx'"
assert "web RichTextEditor accepts content prop for deserialization" \
  "grep -qE 'content|initialContent|defaultContent|value' '$WEB/components/editor/RichTextEditor.tsx'"
assert "editor type stores content as object/JSON (not raw HTML string)" \
  "grep -qE 'Record<|object|JSONContent|\{[^}]*type.*string' '$SHARED/src/types/editor.ts'"

echo ""
echo "-- AC3: Read-only mode (web viewer) --"
assert "web RichTextViewer is a client component or renders static output" \
  "grep -qE \"'use client'|EditorContent|renderToString\" '$WEB/components/editor/RichTextViewer.tsx'"
assert "web RichTextViewer is read-only (no editing controls)" \
  "grep -qiE 'editable.*false|readOnly|read.?only|viewer' '$WEB/components/editor/RichTextViewer.tsx'"

echo ""
echo "-- AC4: Mobile editor accepts formatted text input --"
assert "mobile RichTextEditor has a text input element" \
  "grep -qE 'TextInput|RichText|MarkdownEditor|multiline' '$MOBILE/components/editor/RichTextEditor.tsx'"
assert "mobile RichTextViewer renders content" \
  "grep -qE 'Text|content|RichTextContent' '$MOBILE/components/editor/RichTextViewer.tsx'"

echo ""
echo "-- TypeScript compilation --"
assert "packages/shared TypeScript compiles without errors" \
  "cd '$SHARED' && npx tsc --noEmit"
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
