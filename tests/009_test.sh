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
echo "=== Task 009: Tasks Module & Task Detail Page ==="
echo ""

# ── File existence ──────────────────────────────────────────────────────────
echo "--- Required files ---"

assert "standalone task route exists" \
  "test -f '$ROOT/apps/web/app/tasks/[id]/page.tsx'"

assert "project task route exists" \
  "test -f '$ROOT/apps/web/app/projects/[id]/tasks/[taskId]/page.tsx'"

assert "TaskDetail component exists" \
  "test -f '$ROOT/apps/web/components/tasks/TaskDetail.tsx'"

assert "TaskForm component exists" \
  "test -f '$ROOT/apps/web/components/tasks/TaskForm.tsx'"

assert "SubtaskList component exists" \
  "test -f '$ROOT/apps/web/components/tasks/SubtaskList.tsx'"

assert "BlockedByChain component exists" \
  "test -f '$ROOT/apps/web/components/tasks/BlockedByChain.tsx'"

assert "DependencyManager component exists" \
  "test -f '$ROOT/apps/web/components/tasks/DependencyManager.tsx'"

assert "TaskBreadcrumb component exists" \
  "test -f '$ROOT/apps/web/components/tasks/TaskBreadcrumb.tsx'"

assert "TaskStatusSelect component exists" \
  "test -f '$ROOT/apps/web/components/tasks/TaskStatusSelect.tsx'"

# ── Route pages export default component ────────────────────────────────────
echo ""
echo "--- Route pages ---"

assert "standalone task page has default export" \
  "grep -q 'export default' '$ROOT/apps/web/app/tasks/[id]/page.tsx'"

assert "project task page has default export" \
  "grep -q 'export default' '$ROOT/apps/web/app/projects/[id]/tasks/[taskId]/page.tsx'"

assert "standalone task page uses task id param" \
  "grep -qE 'params|id' '$ROOT/apps/web/app/tasks/[id]/page.tsx'"

assert "project task page uses taskId param" \
  "grep -qE 'taskId|params' '$ROOT/apps/web/app/projects/[id]/tasks/[taskId]/page.tsx'"

# ── TaskForm: task creation (standalone + within project) ────────────────────
echo ""
echo "--- TaskForm: task creation ---"

assert "TaskForm has title field" \
  "grep -q 'title' '$ROOT/apps/web/components/tasks/TaskForm.tsx'"

assert "TaskForm supports project_id (create within project)" \
  "grep -q 'project_id' '$ROOT/apps/web/components/tasks/TaskForm.tsx'"

assert "TaskForm supports parent_id (subtask creation)" \
  "grep -q 'parent_id' '$ROOT/apps/web/components/tasks/TaskForm.tsx'"

assert "TaskForm has status field" \
  "grep -q 'status' '$ROOT/apps/web/components/tasks/TaskForm.tsx'"

# ── TaskDetail: all fields displayed / editable ──────────────────────────────
echo ""
echo "--- TaskDetail: all fields ---"

assert "TaskDetail renders title" \
  "grep -q 'title' '$ROOT/apps/web/components/tasks/TaskDetail.tsx'"

assert "TaskDetail renders status" \
  "grep -q 'status' '$ROOT/apps/web/components/tasks/TaskDetail.tsx'"

assert "TaskDetail renders progress" \
  "grep -q 'progress' '$ROOT/apps/web/components/tasks/TaskDetail.tsx'"

assert "TaskDetail renders description" \
  "grep -q 'description' '$ROOT/apps/web/components/tasks/TaskDetail.tsx'"

assert "TaskDetail renders expected_hours" \
  "grep -q 'expected_hours' '$ROOT/apps/web/components/tasks/TaskDetail.tsx'"

assert "TaskDetail renders actual_hours" \
  "grep -q 'actual_hours' '$ROOT/apps/web/components/tasks/TaskDetail.tsx'"

assert "TaskDetail renders due_date or deadline" \
  "grep -qE 'due_date|deadline' '$ROOT/apps/web/components/tasks/TaskDetail.tsx'"

assert "TaskDetail renders urgency" \
  "grep -q 'urgency' '$ROOT/apps/web/components/tasks/TaskDetail.tsx'"

# ── TaskDetail: sections ─────────────────────────────────────────────────────
echo ""
echo "--- TaskDetail: sections ---"

assert "TaskDetail includes SubtaskList" \
  "grep -q 'SubtaskList' '$ROOT/apps/web/components/tasks/TaskDetail.tsx'"

assert "TaskDetail includes TaskBreadcrumb" \
  "grep -q 'TaskBreadcrumb' '$ROOT/apps/web/components/tasks/TaskDetail.tsx'"

assert "TaskDetail includes BlockedByChain" \
  "grep -q 'BlockedByChain' '$ROOT/apps/web/components/tasks/TaskDetail.tsx'"

assert "TaskDetail has Log section with rich text editor" \
  "grep -qiE 'RichTextEditor|log' '$ROOT/apps/web/components/tasks/TaskDetail.tsx'"

assert "TaskDetail has Updates section" \
  "grep -qiE 'Update|UpdatesList' '$ROOT/apps/web/components/tasks/TaskDetail.tsx'"

assert "TaskDetail has Activity section" \
  "grep -qi 'activity' '$ROOT/apps/web/components/tasks/TaskDetail.tsx'"

# ── Breadcrumb: hierarchy navigation ────────────────────────────────────────
echo ""
echo "--- TaskBreadcrumb ---"

assert "TaskBreadcrumb renders navigation links" \
  "grep -qE '<a|Link|href' '$ROOT/apps/web/components/tasks/TaskBreadcrumb.tsx'"

assert "TaskBreadcrumb handles parent task hierarchy" \
  "grep -qE 'parent|parent_id|parentId' '$ROOT/apps/web/components/tasks/TaskBreadcrumb.tsx'"

# ── BlockedByChain: clickable links to blocking tasks ────────────────────────
echo ""
echo "--- BlockedByChain ---"

assert "BlockedByChain renders links to blocking tasks" \
  "grep -qE '<a|Link|href' '$ROOT/apps/web/components/tasks/BlockedByChain.tsx'"

assert "BlockedByChain references blocked_by or dependency data" \
  "grep -qE 'blocked_by|dependency|dependencies|BlockedBy' '$ROOT/apps/web/components/tasks/BlockedByChain.tsx'"

# ── DependencyManager: add and remove dependencies ───────────────────────────
echo ""
echo "--- DependencyManager ---"

assert "DependencyManager supports adding dependencies" \
  "grep -qiE 'add|addDep|addTaskDependency|onAdd' '$ROOT/apps/web/components/tasks/DependencyManager.tsx'"

assert "DependencyManager supports removing dependencies" \
  "grep -qiE 'remove|removeDep|removeTaskDependency|onRemove|delete' '$ROOT/apps/web/components/tasks/DependencyManager.tsx'"

# ── SubtaskList: parent_id nesting ───────────────────────────────────────────
echo ""
echo "--- SubtaskList ---"

assert "SubtaskList receives parent task id" \
  "grep -qE 'parent_id|parentId|parentTask' '$ROOT/apps/web/components/tasks/SubtaskList.tsx'"

assert "SubtaskList renders task rows/items" \
  "grep -qE 'map|tasks|subtasks' '$ROOT/apps/web/components/tasks/SubtaskList.tsx'"

# ── TaskStatusSelect: status values ──────────────────────────────────────────
echo ""
echo "--- TaskStatusSelect ---"

assert "TaskStatusSelect has not_started option" \
  "grep -q 'not_started' '$ROOT/apps/web/components/tasks/TaskStatusSelect.tsx'"

assert "TaskStatusSelect has in_progress option" \
  "grep -q 'in_progress' '$ROOT/apps/web/components/tasks/TaskStatusSelect.tsx'"

assert "TaskStatusSelect has blocked option" \
  "grep -q 'blocked' '$ROOT/apps/web/components/tasks/TaskStatusSelect.tsx'"

assert "TaskStatusSelect has complete option" \
  "grep -q 'complete' '$ROOT/apps/web/components/tasks/TaskStatusSelect.tsx'"

assert "TaskStatusSelect has archived option" \
  "grep -q 'archived' '$ROOT/apps/web/components/tasks/TaskStatusSelect.tsx'"

# ── TaskDetail uses TaskStatusSelect ─────────────────────────────────────────
echo ""
echo "--- Status integration ---"

assert "TaskDetail uses TaskStatusSelect" \
  "grep -q 'TaskStatusSelect' '$ROOT/apps/web/components/tasks/TaskDetail.tsx'"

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
