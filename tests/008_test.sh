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
echo "=== Task 008: Project Detail Page ==="
echo ""

# ── File existence ────────────────────────────────────────────────────────────
echo "--- Required files ---"

assert "projects/[id]/page.tsx exists" \
  "test -f '$ROOT/apps/web/app/projects/[id]/page.tsx'"

assert "projects/[id]/layout.tsx exists" \
  "test -f '$ROOT/apps/web/app/projects/[id]/layout.tsx'"

assert "ProjectHeader.tsx exists" \
  "test -f '$ROOT/apps/web/components/projects/detail/ProjectHeader.tsx'"

assert "TaskListView.tsx exists" \
  "test -f '$ROOT/apps/web/components/projects/detail/TaskListView.tsx'"

assert "MilestoneManager.tsx exists" \
  "test -f '$ROOT/apps/web/components/projects/detail/MilestoneManager.tsx'"

assert "ProjectLog.tsx exists" \
  "test -f '$ROOT/apps/web/components/projects/detail/ProjectLog.tsx'"

assert "ProjectUpdates.tsx exists" \
  "test -f '$ROOT/apps/web/components/projects/detail/ProjectUpdates.tsx'"

assert "ProjectActivity.tsx exists" \
  "test -f '$ROOT/apps/web/components/projects/detail/ProjectActivity.tsx'"

assert "ProjectSettings.tsx exists" \
  "test -f '$ROOT/apps/web/components/projects/detail/ProjectSettings.tsx'"

assert "TaskHoverPreview.tsx exists" \
  "test -f '$ROOT/apps/web/components/shared/TaskHoverPreview.tsx'"

assert "UpdatesList.tsx exists" \
  "test -f '$ROOT/apps/web/components/shared/UpdatesList.tsx'"

# ── AC1: Project detail page renders all header fields with live data ─────────
echo ""
echo "--- AC1: ProjectHeader — header fields ---"

assert "ProjectHeader renders project name/title" \
  "grep -qE 'name|title' '$ROOT/apps/web/components/projects/detail/ProjectHeader.tsx'"

assert "ProjectHeader shows stage badge" \
  "grep -q 'stage' '$ROOT/apps/web/components/projects/detail/ProjectHeader.tsx'"

assert "ProjectHeader shows status selector" \
  "grep -q 'status' '$ROOT/apps/web/components/projects/detail/ProjectHeader.tsx'"

assert "ProjectHeader shows progress bar" \
  "grep -qE 'progress|Progress' '$ROOT/apps/web/components/projects/detail/ProjectHeader.tsx'"

assert "ProjectHeader shows hours summary (expected/actual)" \
  "grep -q 'hours' '$ROOT/apps/web/components/projects/detail/ProjectHeader.tsx'"

assert "ProjectHeader shows deadline/target_date" \
  "grep -qE 'target_date|deadline' '$ROOT/apps/web/components/projects/detail/ProjectHeader.tsx'"

assert "ProjectHeader shows description or impact" \
  "grep -qE 'description|impact' '$ROOT/apps/web/components/projects/detail/ProjectHeader.tsx'"

echo ""
echo "--- AC1: page.tsx — live data via getProject ---"

assert "page.tsx uses getProject query" \
  "grep -q 'getProject' '$ROOT/apps/web/app/projects/[id]/page.tsx'"

assert "page.tsx renders ProjectHeader component" \
  "grep -q 'ProjectHeader' '$ROOT/apps/web/app/projects/[id]/page.tsx'"

# ── AC2: Task list view with sortable/filterable columns ─────────────────────
echo ""
echo "--- AC2: TaskListView — columns and data ---"

assert "TaskListView fetches tasks with getTasks" \
  "grep -q 'getTasks' '$ROOT/apps/web/components/projects/detail/TaskListView.tsx'"

assert "TaskListView shows status column" \
  "grep -q 'status' '$ROOT/apps/web/components/projects/detail/TaskListView.tsx'"

assert "TaskListView shows progress column" \
  "grep -q 'progress' '$ROOT/apps/web/components/projects/detail/TaskListView.tsx'"

assert "TaskListView shows deadline/due_date column" \
  "grep -qE 'due_date|deadline' '$ROOT/apps/web/components/projects/detail/TaskListView.tsx'"

assert "TaskListView shows hours column" \
  "grep -qE 'hours|expected_hours' '$ROOT/apps/web/components/projects/detail/TaskListView.tsx'"

assert "TaskListView supports sorting" \
  "grep -qiE 'sort|Sort' '$ROOT/apps/web/components/projects/detail/TaskListView.tsx'"

assert "TaskListView supports filtering" \
  "grep -qiE 'filter|Filter|search|Search' '$ROOT/apps/web/components/projects/detail/TaskListView.tsx'"

assert "page.tsx renders TaskListView" \
  "grep -q 'TaskListView' '$ROOT/apps/web/app/projects/[id]/page.tsx'"

# ── AC8: Click task navigates to /projects/[id]/tasks/[taskId] ───────────────
echo ""
echo "--- AC8: Task navigation to task detail ---"

assert "TaskListView links into /tasks/ path" \
  "grep -qE 'tasks.*taskId|tasks.*id|\[taskId\]|\[id\]' '$ROOT/apps/web/components/projects/detail/TaskListView.tsx'"

assert "TaskListView uses router or Link for navigation" \
  "grep -qE 'router|Link|href' '$ROOT/apps/web/components/projects/detail/TaskListView.tsx'"

# ── AC7: Task hover preview tooltip ──────────────────────────────────────────
echo ""
echo "--- AC7: TaskHoverPreview — tooltip ---"

assert "TaskHoverPreview shows task title" \
  "grep -q 'title' '$ROOT/apps/web/components/shared/TaskHoverPreview.tsx'"

assert "TaskHoverPreview shows task status" \
  "grep -q 'status' '$ROOT/apps/web/components/shared/TaskHoverPreview.tsx'"

assert "TaskHoverPreview shows task progress" \
  "grep -q 'progress' '$ROOT/apps/web/components/shared/TaskHoverPreview.tsx'"

assert "TaskHoverPreview shows deadline/due_date" \
  "grep -qE 'due_date|deadline' '$ROOT/apps/web/components/shared/TaskHoverPreview.tsx'"

assert "TaskHoverPreview is a hover/tooltip element" \
  "grep -qE 'hover|tooltip|onMouseEnter|onMouseLeave|Tooltip|group' '$ROOT/apps/web/components/shared/TaskHoverPreview.tsx'"

# ── AC3: Milestones — create, edit, assign tasks ─────────────────────────────
echo ""
echo "--- AC3: MilestoneManager ---"

assert "MilestoneManager fetches milestones with getMilestones" \
  "grep -q 'getMilestones' '$ROOT/apps/web/components/projects/detail/MilestoneManager.tsx'"

assert "MilestoneManager supports create milestone" \
  "grep -qE 'createMilestone|Create|Add Milestone' '$ROOT/apps/web/components/projects/detail/MilestoneManager.tsx'"

assert "MilestoneManager supports edit/update milestone" \
  "grep -qE 'updateMilestone|edit|Edit|Update' '$ROOT/apps/web/components/projects/detail/MilestoneManager.tsx'"

assert "MilestoneManager shows sequential/parallel execution mode toggle" \
  "grep -qE 'sequential|parallel|execution_mode' '$ROOT/apps/web/components/projects/detail/MilestoneManager.tsx'"

assert "MilestoneManager supports assigning tasks to milestones" \
  "grep -qE 'milestone_id|updateTask|assign|Assign' '$ROOT/apps/web/components/projects/detail/MilestoneManager.tsx'"

assert "page.tsx renders MilestoneManager" \
  "grep -q 'MilestoneManager' '$ROOT/apps/web/app/projects/[id]/page.tsx'"

# ── AC4: Log section — rich text editor ──────────────────────────────────────
echo ""
echo "--- AC4: ProjectLog — rich text ---"

assert "ProjectLog uses RichTextEditor component" \
  "grep -q 'RichTextEditor' '$ROOT/apps/web/components/projects/detail/ProjectLog.tsx'"

assert "ProjectLog passes content prop to editor" \
  "grep -q 'content' '$ROOT/apps/web/components/projects/detail/ProjectLog.tsx'"

assert "ProjectLog saves content on change" \
  "grep -qE 'onChange|update|save|Save|updateProject' '$ROOT/apps/web/components/projects/detail/ProjectLog.tsx'"

assert "page.tsx renders ProjectLog" \
  "grep -q 'ProjectLog' '$ROOT/apps/web/app/projects/[id]/page.tsx'"

# ── AC5: Updates section — timestamped notes ─────────────────────────────────
echo ""
echo "--- AC5: ProjectUpdates — timestamped notes ---"

assert "ProjectUpdates renders UpdatesList or update items" \
  "grep -qE 'UpdatesList|updates|Updates' '$ROOT/apps/web/components/projects/detail/ProjectUpdates.tsx'"

assert "ProjectUpdates has Add Update action" \
  "grep -qE 'Add Update|addUpdate|createUpdate|handleAdd|onAdd' '$ROOT/apps/web/components/projects/detail/ProjectUpdates.tsx'"

assert "UpdatesList shows timestamps (created_at)" \
  "grep -qE 'created_at|timestamp|date|Date' '$ROOT/apps/web/components/shared/UpdatesList.tsx'"

assert "UpdatesList uses getUpdates or similar query" \
  "grep -qE 'getUpdates|updates|Updates' '$ROOT/apps/web/components/shared/UpdatesList.tsx'"

assert "page.tsx renders ProjectUpdates" \
  "grep -qE 'ProjectUpdates|UpdatesList' '$ROOT/apps/web/app/projects/[id]/page.tsx'"

# ── AC6: Activity section — project-specific entries ─────────────────────────
echo ""
echo "--- AC6: ProjectActivity — activity feed ---"

assert "ProjectActivity renders activity entries" \
  "grep -qE 'ActivityFeed|ActivityEntry|getActivityFeed|activity_log|activity' '$ROOT/apps/web/components/projects/detail/ProjectActivity.tsx'"

assert "ProjectActivity filters entries to this project" \
  "grep -qE 'projectId|project_id|object_id|objectId|objectType|object_type' '$ROOT/apps/web/components/projects/detail/ProjectActivity.tsx'"

assert "page.tsx renders ProjectActivity" \
  "grep -q 'ProjectActivity' '$ROOT/apps/web/app/projects/[id]/page.tsx'"

# ── ProjectSettings ───────────────────────────────────────────────────────────
echo ""
echo "--- ProjectSettings ---"

assert "ProjectSettings has settings content (statuses/customization)" \
  "grep -qiE 'status|Status|custom|setting|Setting' '$ROOT/apps/web/components/projects/detail/ProjectSettings.tsx'"

assert "page.tsx renders ProjectSettings" \
  "grep -q 'ProjectSettings' '$ROOT/apps/web/app/projects/[id]/page.tsx'"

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
