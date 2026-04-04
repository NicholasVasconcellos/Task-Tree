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
echo "=== Task 011: Tags, Links & Updates System ==="
echo ""

# ── File existence ──────────────────────────────────────────────────────────
echo "--- Required files ---"

assert "TagChip component exists" \
  "test -f '$ROOT/apps/web/components/shared/TagChip.tsx'"

assert "TagPicker component exists" \
  "test -f '$ROOT/apps/web/components/shared/TagPicker.tsx'"

assert "TagManager component exists" \
  "test -f '$ROOT/apps/web/components/shared/TagManager.tsx'"

assert "LinkManager component exists" \
  "test -f '$ROOT/apps/web/components/shared/LinkManager.tsx'"

assert "MultiSelectToolbar component exists" \
  "test -f '$ROOT/apps/web/components/shared/MultiSelectToolbar.tsx'"

assert "links query file exists" \
  "test -f '$ROOT/packages/shared/src/queries/links.ts'"

assert "UpdatesList component exists" \
  "test -f '$ROOT/apps/web/components/shared/UpdatesList.tsx'"

# ── TagChip: renders name and color ──────────────────────────────────────────
echo ""
echo "--- TagChip ---"

assert "TagChip renders tag name" \
  "grep -q 'name' '$ROOT/apps/web/components/shared/TagChip.tsx'"

assert "TagChip applies color styling" \
  "grep -qE 'color|backgroundColor|background' '$ROOT/apps/web/components/shared/TagChip.tsx'"

# ── TagPicker: tag list and selection ────────────────────────────────────────
echo ""
echo "--- TagPicker ---"

assert "TagPicker renders a list of tags" \
  "grep -qE 'tags|\.map' '$ROOT/apps/web/components/shared/TagPicker.tsx'"

assert "TagPicker supports selection callback" \
  "grep -qE 'onSelect|onChange|onClick|onToggle|selected' '$ROOT/apps/web/components/shared/TagPicker.tsx'"

assert "TagPicker displays tag name or uses TagChip" \
  "grep -qE 'TagChip|\.name|tag\.name' '$ROOT/apps/web/components/shared/TagPicker.tsx'"

# ── TagManager: create and assign tags ───────────────────────────────────────
echo ""
echo "--- TagManager ---"

assert "TagManager has name input field" \
  "grep -qE 'name' '$ROOT/apps/web/components/shared/TagManager.tsx'"

assert "TagManager has color input or color picker" \
  "grep -qi 'color' '$ROOT/apps/web/components/shared/TagManager.tsx'"

assert "TagManager supports tag creation" \
  "grep -qE 'createTag|handleCreate|onCreate|handleSubmit|addTag' '$ROOT/apps/web/components/shared/TagManager.tsx'"

assert "TagManager supports assigning tags to objects (polymorphic)" \
  "grep -qE 'object_type|objectType|object_id|objectId|addTagToObject' '$ROOT/apps/web/components/shared/TagManager.tsx'"

# ── links.ts: polymorphic CRUD ───────────────────────────────────────────────
echo ""
echo "--- links.ts queries ---"

assert "links.ts exports a getLinks function" \
  "grep -qE 'export.*(async )?function.*(getLinks|getLinksFor)' '$ROOT/packages/shared/src/queries/links.ts'"

assert "links.ts exports createLink" \
  "grep -qE 'export.*(async )?function.*createLink' '$ROOT/packages/shared/src/queries/links.ts'"

assert "links.ts exports deleteLink" \
  "grep -qE 'export.*(async )?function.*deleteLink' '$ROOT/packages/shared/src/queries/links.ts'"

assert "links.ts uses object_type polymorphic pattern" \
  "grep -q 'object_type' '$ROOT/packages/shared/src/queries/links.ts'"

assert "links.ts queries the links table" \
  "grep -q '\"links\"' '$ROOT/packages/shared/src/queries/links.ts'"

# ── LinkManager: add and remove links on detail pages ────────────────────────
echo ""
echo "--- LinkManager ---"

assert "LinkManager has URL input" \
  "grep -qi 'url' '$ROOT/apps/web/components/shared/LinkManager.tsx'"

assert "LinkManager has label input" \
  "grep -qi 'label' '$ROOT/apps/web/components/shared/LinkManager.tsx'"

assert "LinkManager supports adding a link" \
  "grep -qiE 'createLink|addLink|handleAdd|handleSubmit|onAdd' '$ROOT/apps/web/components/shared/LinkManager.tsx'"

assert "LinkManager supports removing a link" \
  "grep -qiE 'deleteLink|removeLink|handleDelete|handleRemove|onRemove' '$ROOT/apps/web/components/shared/LinkManager.tsx'"

assert "LinkManager renders clickable URLs (anchor or Link)" \
  "grep -qE 'href|<a ' '$ROOT/apps/web/components/shared/LinkManager.tsx'"

# ── MultiSelectToolbar: bulk tag assignment and status change ─────────────────
echo ""
echo "--- MultiSelectToolbar ---"

assert "MultiSelectToolbar tracks selected item IDs" \
  "grep -qE 'selected|selectedIds|selectedItems' '$ROOT/apps/web/components/shared/MultiSelectToolbar.tsx'"

assert "MultiSelectToolbar supports bulk tag assignment" \
  "grep -qiE 'tag|TagPicker|addTag|assignTag|bulkTag' '$ROOT/apps/web/components/shared/MultiSelectToolbar.tsx'"

assert "MultiSelectToolbar supports bulk status change" \
  "grep -qiE 'status|changeStatus|updateStatus|bulkStatus' '$ROOT/apps/web/components/shared/MultiSelectToolbar.tsx'"

assert "MultiSelectToolbar shows selected item count or conditionally renders" \
  "grep -qE 'length|count|selected\.length|selectedIds\.length' '$ROOT/apps/web/components/shared/MultiSelectToolbar.tsx'"

# ── UpdatesList: timestamped notes ───────────────────────────────────────────
echo ""
echo "--- UpdatesList ---"

assert "UpdatesList renders a list of updates" \
  "grep -qE '\.map|updates' '$ROOT/apps/web/components/shared/UpdatesList.tsx'"

assert "UpdatesList displays timestamps" \
  "grep -qiE 'created_at|timestamp|date|format|toLocal' '$ROOT/apps/web/components/shared/UpdatesList.tsx'"

assert "UpdatesList supports adding a new update" \
  "grep -qiE 'createUpdate|addUpdate|handleAdd|onAdd|handleSubmit' '$ROOT/apps/web/components/shared/UpdatesList.tsx'"

assert "UpdatesList accepts parent_type and parent_id props" \
  "grep -qE 'parent_type|parentType|parent_id|parentId' '$ROOT/apps/web/components/shared/UpdatesList.tsx'"

# ── Tag chips on list rows and detail pages ───────────────────────────────────
echo ""
echo "--- Tag chip integration ---"

assert "IdeaRow or IdeaList renders TagChip" \
  "grep -rq 'TagChip' '$ROOT/apps/web/components/ideas/'"

assert "ProjectRow or ProjectList renders TagChip" \
  "grep -rq 'TagChip' '$ROOT/apps/web/components/projects/'"

assert "TaskDetail or TaskRow renders TagChip" \
  "grep -rq 'TagChip' '$ROOT/apps/web/components/tasks/'"

# ── Tag filtering on list views ───────────────────────────────────────────────
echo ""
echo "--- Tag filtering on list views ---"

assert "Ideas list has tag filter" \
  "grep -rqiE 'tag.*filter|filter.*tag|TagPicker|tagId|tag_id' '$ROOT/apps/web/app/ideas/' '$ROOT/apps/web/components/ideas/'"

assert "Projects list has tag filter" \
  "grep -rqiE 'tag.*filter|filter.*tag|TagPicker|tagId|tag_id' '$ROOT/apps/web/app/projects/' '$ROOT/apps/web/components/projects/'"

assert "Tasks list has tag filter" \
  "grep -rqiE 'tag.*filter|filter.*tag|TagPicker|tagId|tag_id' '$ROOT/apps/web/app/tasks/' '$ROOT/apps/web/components/tasks/'"

# ── Cross-object tag view ─────────────────────────────────────────────────────
echo ""
echo "--- Cross-object tag view ---"

assert "Cross-object tag view page exists under /tags or as shared component" \
  "test -d '$ROOT/apps/web/app/tags' || test -f '$ROOT/apps/web/components/shared/CrossObjectTagView.tsx'"

assert "Cross-object tag view references multiple object types (ideas + projects + tasks)" \
  "grep -rqiE 'idea|project|task' '$ROOT/apps/web/app/tags/' 2>/dev/null || grep -qiE 'idea|project|task' '$ROOT/apps/web/components/shared/CrossObjectTagView.tsx' 2>/dev/null"

# ── UpdatesList integration in project and task detail pages ──────────────────
echo ""
echo "--- UpdatesList integration ---"

assert "TaskDetail uses UpdatesList" \
  "grep -q 'UpdatesList' '$ROOT/apps/web/components/tasks/TaskDetail.tsx'"

assert "ProjectDetail or project page uses UpdatesList" \
  "grep -rq 'UpdatesList' '$ROOT/apps/web/components/projects/' '$ROOT/apps/web/app/projects/'"

# ── TypeScript compilation ────────────────────────────────────────────────────
echo ""
echo "--- TypeScript compilation ---"

assert "packages/shared compiles without errors" \
  "cd '$ROOT/packages/shared' && npx tsc --noEmit 2>&1 | grep -v '^$' | wc -l | xargs | grep -q '^0$'"

assert "apps/web compiles without errors" \
  "cd '$ROOT/apps/web' && npx tsc --noEmit 2>&1 | grep -v '^$' | wc -l | xargs | grep -q '^0$'"

echo ""
if [ $FAIL -gt 0 ]; then
  echo "FAILED: $PASS passed, $FAIL failed"
  echo -e "$ERRORS"
  exit 1
else
  echo "PASSED: $PASS passed"
fi
