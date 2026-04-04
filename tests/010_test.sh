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
DETAIL="$ROOT/apps/web/components/projects/detail"

echo ""
echo "=== Task 010: Task Visualization Views ==="
echo ""

echo "--- File existence ---"
assert "TreeView.tsx exists"       "[ -f '$DETAIL/TreeView.tsx' ]"
assert "KanbanBoard.tsx exists"    "[ -f '$DETAIL/KanbanBoard.tsx' ]"
assert "KanbanCard.tsx exists"     "[ -f '$DETAIL/KanbanCard.tsx' ]"
assert "GanttTimeline.tsx exists"  "[ -f '$DETAIL/GanttTimeline.tsx' ]"
assert "DependencyGraph.tsx exists" "[ -f '$DETAIL/DependencyGraph.tsx' ]"
assert "ViewSwitcher.tsx exists"   "[ -f '$DETAIL/ViewSwitcher.tsx' ]"

echo ""
echo "--- ViewSwitcher: tab switcher ---"
assert "ViewSwitcher is client component"  "grep -q 'use client' '$DETAIL/ViewSwitcher.tsx'"
assert "ViewSwitcher has Tree view tab"    "grep -qiE 'tree|dag' '$DETAIL/ViewSwitcher.tsx'"
assert "ViewSwitcher has Kanban view tab"  "grep -qi 'kanban' '$DETAIL/ViewSwitcher.tsx'"
assert "ViewSwitcher has Gantt view tab"   "grep -qiE 'gantt|timeline' '$DETAIL/ViewSwitcher.tsx'"
assert "ViewSwitcher has Dependency view tab" "grep -qi 'depend' '$DETAIL/ViewSwitcher.tsx'"
assert "ViewSwitcher has List view tab"    "grep -qi 'list' '$DETAIL/ViewSwitcher.tsx'"
assert "ViewSwitcher imports TreeView"     "grep -q 'TreeView' '$DETAIL/ViewSwitcher.tsx'"
assert "ViewSwitcher imports KanbanBoard"  "grep -q 'KanbanBoard' '$DETAIL/ViewSwitcher.tsx'"
assert "ViewSwitcher imports GanttTimeline" "grep -q 'GanttTimeline' '$DETAIL/ViewSwitcher.tsx'"
assert "ViewSwitcher imports DependencyGraph" "grep -q 'DependencyGraph' '$DETAIL/ViewSwitcher.tsx'"

echo ""
echo "--- Project Detail page uses ViewSwitcher ---"
PAGE="$ROOT/apps/web/app/projects/[id]/page.tsx"
assert "page.tsx imports ViewSwitcher"     "grep -q 'ViewSwitcher' '$PAGE'"
assert "page.tsx renders ViewSwitcher"     "grep -q 'ViewSwitcher' '$PAGE'"

echo ""
echo "--- Switching views preserves task data (no re-fetch per switch) ---"
assert "ViewSwitcher accepts tasks prop"   "grep -qE 'tasks.*Task|Task.*tasks' '$DETAIL/ViewSwitcher.tsx'"
assert "ViewSwitcher fetches tasks once (getTasks or tasks prop from parent)" \
  "grep -qE 'getTasks|tasks.*prop|props.*tasks' '$DETAIL/ViewSwitcher.tsx'"

echo ""
echo "--- TreeView: parent-child hierarchy ---"
assert "TreeView is client component"     "grep -q 'use client' '$DETAIL/TreeView.tsx'"
assert "TreeView uses parent_id for hierarchy" "grep -q 'parent_id' '$DETAIL/TreeView.tsx'"
assert "TreeView accepts tasks prop"      "grep -qE 'tasks.*:.*Task|Task\[\]' '$DETAIL/TreeView.tsx'"
assert "TreeView has node click/navigation" "grep -qE 'onClick|useRouter|router\.push|Link' '$DETAIL/TreeView.tsx'"
assert "TreeView renders subtree on node click" \
  "grep -qE 'selected|subtree|currentRoot|rootId|focusId|selectedNode' '$DETAIL/TreeView.tsx'"

echo ""
echo "--- KanbanBoard: status columns + drag-and-drop ---"
assert "KanbanBoard is client component"   "grep -q 'use client' '$DETAIL/KanbanBoard.tsx'"
assert "KanbanBoard has not_started column" "grep -qE 'not_started|Not Started|ready|Ready' '$DETAIL/KanbanBoard.tsx'"
assert "KanbanBoard has in_progress column" "grep -qE 'in_progress|In Progress' '$DETAIL/KanbanBoard.tsx'"
assert "KanbanBoard has blocked column"    "grep -qiE 'blocked' '$DETAIL/KanbanBoard.tsx'"
assert "KanbanBoard has complete column"   "grep -qiE 'complete|done' '$DETAIL/KanbanBoard.tsx'"
assert "KanbanBoard uses dnd-kit or react-beautiful-dnd" \
  "grep -qE '@dnd-kit|react-beautiful-dnd|DndContext|Droppable|useDraggable|useSortable|DragDropContext' '$DETAIL/KanbanBoard.tsx'"
assert "KanbanBoard calls updateTask to persist status" "grep -q 'updateTask' '$DETAIL/KanbanBoard.tsx'"
assert "KanbanBoard imports updateTask"    "grep -qE 'import.*updateTask|updateTask.*from' '$DETAIL/KanbanBoard.tsx'"

echo ""
echo "--- KanbanCard: task fields display ---"
assert "KanbanCard renders task title"    "grep -qE 'task\.title|title' '$DETAIL/KanbanCard.tsx'"
assert "KanbanCard renders progress"      "grep -qE 'progress' '$DETAIL/KanbanCard.tsx'"
assert "KanbanCard renders due_date/deadline" "grep -qE 'due_date|deadline' '$DETAIL/KanbanCard.tsx'"
assert "KanbanCard accepts task prop"     "grep -qE 'task.*:.*Task|Task.*task' '$DETAIL/KanbanCard.tsx'"

echo ""
echo "--- GanttTimeline: time axis + dependency lines + milestones ---"
assert "GanttTimeline is client component" "grep -q 'use client' '$DETAIL/GanttTimeline.tsx'"
assert "GanttTimeline shows task bars on time axis (start_date/due_date)" \
  "grep -qE 'start_date|due_date' '$DETAIL/GanttTimeline.tsx'"
assert "GanttTimeline shows dependency lines" \
  "grep -qE 'depend|blocked_by|task_depend' '$DETAIL/GanttTimeline.tsx'"
assert "GanttTimeline shows milestone markers" \
  "grep -qiE 'milestone|diamond' '$DETAIL/GanttTimeline.tsx'"
assert "GanttTimeline accepts tasks prop" "grep -qE 'tasks.*:.*Task|Task\[\]' '$DETAIL/GanttTimeline.tsx'"

echo ""
echo "--- DependencyGraph: nodes + edges ---"
assert "DependencyGraph is client component" "grep -q 'use client' '$DETAIL/DependencyGraph.tsx'"
assert "DependencyGraph references blocked_by or task_dependencies" \
  "grep -qE 'blocked_by|task_depend|dependency|dependencies' '$DETAIL/DependencyGraph.tsx'"
assert "DependencyGraph renders nodes (tasks)" \
  "grep -qiE 'node|vertex' '$DETAIL/DependencyGraph.tsx'"
assert "DependencyGraph renders edges (dependency lines)" \
  "grep -qiE 'edge|arrow|line|link' '$DETAIL/DependencyGraph.tsx'"
assert "DependencyGraph accepts tasks prop" "grep -qE 'tasks.*:.*Task|Task\[\]' '$DETAIL/DependencyGraph.tsx'"

echo ""
echo "--- TypeScript compilation ---"
assert "shared package compiles" \
  "cd '$ROOT/packages/shared' && npx tsc --noEmit 2>&1 | grep -v '^$' | wc -l | xargs | grep -q '^0$'"
assert "web app compiles" \
  "cd '$ROOT/apps/web' && npx tsc --noEmit 2>&1 | grep -v '^$' | wc -l | xargs | grep -q '^0$'"

echo ""
if [ $FAIL -gt 0 ]; then
  echo "FAILED: $PASS passed, $FAIL failed"
  echo -e "$ERRORS"
  exit 1
else
  echo "PASSED: $PASS passed"
fi
