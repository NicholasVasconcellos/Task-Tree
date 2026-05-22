'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  getTasks,
  getProjects,
  getMilestones,
  createTask,
  updateTask,
} from '@task-tree/shared';
import type { Task, Project, Milestone, TaskStatus } from '@task-tree/shared';
import { daysFromNow } from '@/lib/format';
import { Modal } from '@/components/system/Modal';
import { Icons } from '@/components/shell/Icons';
import TasksToolbar, { SORT_OPTIONS } from '@/components/tasks/TasksToolbar';
import type { ViewMode } from '@/components/tasks/TasksToolbar';
import TaskListView from '@/components/tasks/TaskListView';
import TaskTreeView from '@/components/tasks/TaskTreeView';
import TaskKanbanView from '@/components/tasks/TaskKanbanView';
import TaskDetailOverlay from '@/components/tasks/TaskDetailOverlay';
import { InsightsStrip } from '@/components/insights/InsightsStrip';
import { INSIGHTS_ENABLED } from '@/lib/insights';
import { useFab } from '@/components/shell/FabContext';

// Urgency/status sort order — mirrors prototype
const URGENCY_ORDER: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3, none: 4 };
const STATUS_ORDER: Record<string, number> = { in_progress: 0, blocked: 1, not_started: 2, complete: 3, archived: 4 };

// Due-filter predicate ported from prototype
function dueFilterPasses(task: Task, mode: string): boolean {
  if (mode === 'all') return true;
  if (mode === 'no_date') return !task.due_date;
  if (!task.due_date) return false;
  const d = daysFromNow(task.due_date);
  if (d === null) return false;
  if (mode === 'overdue') return d < 0 && task.status !== 'complete';
  if (mode === 'today') return d === 0;
  if (mode === 'this_week') return d >= 0 && d <= 7;
  if (mode === 'this_month') return d >= 0 && d <= 30;
  return true;
}

function TasksPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTaskId = searchParams.get('task');

  // Data state
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // View state
  const [viewMode, setViewMode] = useState<ViewMode>('list');

  // Insights toggle (persisted via localStorage inside the component)
  const [insightsOn, setInsightsOn] = useState(false);

  // Filter state
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<Set<TaskStatus>>(new Set());
  const [projectFilter, setProjectFilter] = useState('all');
  const [dueFilter, setDueFilter] = useState('all');

  // Sort state
  const [sort, setSort] = useState('manual');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  // New task modal state
  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskError, setNewTaskError] = useState('');
  const [newTaskSaving, setNewTaskSaving] = useState(false);

  // Load data on mount
  useEffect(() => {
    async function load() {
      try {
        const [fetchedTasks, fetchedProjects] = await Promise.all([
          getTasks(),
          getProjects(),
        ]);
        setTasks(fetchedTasks);
        setProjects(fetchedProjects);

        // Load milestones for all projects (for tree view)
        const milestoneArrays = await Promise.all(
          fetchedProjects.map((p) => getMilestones(p.id))
        );
        setMilestones(milestoneArrays.flat());
      } catch (err) {
        console.error('Failed to load tasks data:', err);
        setError('Failed to load tasks. Please refresh the page.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Filtered tasks (memoized)
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (statusFilter.size && !statusFilter.has(t.status)) return false;
      if (projectFilter !== 'all' && t.project_id !== projectFilter) return false;
      if (!dueFilterPasses(t, dueFilter)) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        if (
          !t.title.toLowerCase().includes(q) &&
          !(t.description || '').toLowerCase().includes(q)
        ) return false;
      }
      return true;
    });
  }, [tasks, statusFilter, projectFilter, dueFilter, query]);

  // Sorted tasks (memoized)
  const sortedTasks = useMemo(() => {
    const opt = SORT_OPTIONS.find((o) => o.id === sort) || SORT_OPTIONS[0];
    const dir = sortDir === 'desc' ? -1 : 1;

    function accessor(t: Task): number | string {
      switch (opt.id) {
        case 'manual':     return t.position ?? 0;
        case 'due_date':   return t.due_date ? new Date(t.due_date).getTime() : Number.POSITIVE_INFINITY;
        case 'urgency':    return URGENCY_ORDER[t.urgency] ?? 9;
        case 'status':     return STATUS_ORDER[t.status] ?? 9;
        case 'progress':   return t.progress ?? 0;
        case 'title':      return (t.title || '').toLowerCase();
        case 'updated_at': return t.updated_at ? new Date(t.updated_at).getTime() : 0;
        case 'created_at': return t.created_at ? new Date(t.created_at).getTime() : 0;
        default:           return t.position ?? 0;
      }
    }

    const isStr = opt.id === 'title';

    return filteredTasks.slice().sort((a, b) => {
      const av = accessor(a);
      const bv = accessor(b);
      if (av === bv) return (a.position ?? 0) - (b.position ?? 0);
      if (isStr) return (av as string).localeCompare(bv as string) * dir;
      return ((av as number) - (bv as number)) * dir;
    });
  }, [filteredTasks, sort, sortDir]);

  // Overlay navigation
  function openDetail(id: string) {
    router.push('/tasks?task=' + id);
  }
  function closeDetail() {
    router.replace('/tasks');
  }

  // Optimistic toggle complete — rolls back only the affected task on failure
  function handleToggleStatus(task: Task) {
    const newStatus: TaskStatus = task.status === 'complete' ? 'not_started' : 'complete';
    const newCompletedAt = newStatus === 'complete' ? new Date().toISOString() : null;
    setTasks((cur) => cur.map((x) => x.id === task.id ? { ...x, status: newStatus, completed_at: newCompletedAt } : x));
    updateTask(task.id, { status: newStatus, completed_at: newCompletedAt }).catch((err) => {
      console.error('Failed to toggle task status:', err);
      setTasks((cur) => cur.map((x) => x.id === task.id ? { ...x, status: task.status, completed_at: task.completed_at } : x));
    });
  }

  // Optimistic status move (Kanban) — rolls back only the affected task on failure
  function handleMoveTask(taskId: string, nextStatus: TaskStatus) {
    const newCompletedAt = nextStatus === 'complete' ? new Date().toISOString() : null;
    // Capture prior values before the optimistic write
    let priorStatus: TaskStatus | undefined;
    let priorCompletedAt: string | null | undefined;
    setTasks((cur) => {
      const affected = cur.find((x) => x.id === taskId);
      priorStatus = affected?.status;
      priorCompletedAt = affected?.completed_at;
      return cur.map((x) => x.id === taskId ? { ...x, status: nextStatus, completed_at: newCompletedAt } : x);
    });
    updateTask(taskId, { status: nextStatus, completed_at: newCompletedAt }).catch((err) => {
      console.error('Failed to move task:', err);
      setTasks((cur) => cur.map((x) =>
        x.id === taskId && priorStatus !== undefined
          ? { ...x, status: priorStatus!, completed_at: priorCompletedAt ?? null }
          : x
      ));
    });
  }

  // Optimistic reorder (manual sort drag) — rolls back only reordered tasks on failure
  function handleReorder(orderedTaskIds: string[]) {
    const posMap = new Map(orderedTaskIds.map((id, i) => [id, i]));
    // Capture prior positions of affected tasks before optimistic write
    const priorPositions = new Map<string, number | undefined>();
    setTasks((cur) => {
      cur.forEach((x) => { if (posMap.has(x.id)) priorPositions.set(x.id, x.position ?? undefined); });
      return cur.map((x) => posMap.has(x.id) ? { ...x, position: posMap.get(x.id)! } : x);
    });
    const changed = tasks.filter((t) => posMap.has(t.id) && posMap.get(t.id) !== t.position);
    Promise.all(changed.map((t) => updateTask(t.id, { position: posMap.get(t.id)! }))).catch((err) => {
      console.error('Failed to reorder tasks:', err);
      setTasks((cur) => cur.map((x) =>
        priorPositions.has(x.id) ? { ...x, position: priorPositions.get(x.id) ?? 0 } : x
      ));
    });
  }

  // Sync a single updated task into state
  function handleTaskChanged(updated: Task) {
    setTasks((prev) => prev.map((t) => t.id === updated.id ? updated : t));
  }

  // Prepend a newly created task
  function handleTaskCreated(created: Task) {
    setTasks((prev) => [created, ...prev]);
  }

  // New task modal handlers
  async function handleCreateTask() {
    const title = newTaskTitle.trim();
    if (!title) {
      setNewTaskError('Title is required.');
      return;
    }
    setNewTaskSaving(true);
    setNewTaskError('');
    try {
      const created = await createTask({ title, status: 'not_started' });
      handleTaskCreated(created);
      setNewTaskOpen(false);
      setNewTaskTitle('');
      openDetail(created.id);
    } catch (err) {
      console.error('Failed to create task:', err);
      setNewTaskError('Failed to create task. Please try again.');
    } finally {
      setNewTaskSaving(false);
    }
  }

  // Summary counts — single pass over tasks
  const { totalCount, completeCount, blockedCount, overdueCount } = useMemo(() => {
    let complete = 0, blocked = 0, overdue = 0;
    for (const t of tasks) {
      if (t.status === 'complete') complete++;
      if (t.status === 'blocked') blocked++;
      if (t.due_date && (daysFromNow(t.due_date) ?? 0) < 0 && t.status !== 'complete') overdue++;
    }
    return { totalCount: tasks.length, completeCount: complete, blockedCount: blocked, overdueCount: overdue };
  }, [tasks]);

  // Global FAB → new-task modal.
  useFab('New task', () => setNewTaskOpen(true), []);

  if (loading) {
    return (
      <div className="pm-empty">
        Loading tasks…
      </div>
    );
  }

  if (error) {
    return (
      <div className="pm-empty" style={{ color: 'var(--warn)' }}>
        {error}
      </div>
    );
  }

  return (
    <>
      <div className="pm-page-head" data-screen-label="Tasks">
        <div>
          <h1>Tasks</h1>
          <p className="pm-page-lede">Everything on the table, threaded by what depends on what.</p>
        </div>
        <div className="pm-page-actions">
          {INSIGHTS_ENABLED && (
            <button
              className={'pm-toolbtn' + (insightsOn ? ' is-active' : '')}
              onClick={() => setInsightsOn((o) => !o)}
              title="Toggle AI insights"
            >
              <Icons.Spark size={13} />
              <span>Insights</span>
            </button>
          )}
          <button className="btn ghost" onClick={() => setNewTaskOpen(true)}>
            <Icons.Plus size={14} /> New task
          </button>
        </div>
      </div>

      <div className="pm-page-subhead">
        <span>{totalCount} total</span>
        <span className="sep">·</span>
        <span>{completeCount} complete</span>
        <span className="sep">·</span>
        <span>{blockedCount} blocked</span>
        {overdueCount > 0 && (
          <>
            <span className="sep">·</span>
            <span style={{ color: 'var(--warn)' }}>{overdueCount} overdue</span>
          </>
        )}
      </div>

      {/* Insights strip — always mounted when enabled+on; cache avoids re-fetching on toggle */}
      {INSIGHTS_ENABLED && insightsOn && (
        <InsightsStrip onClose={() => setInsightsOn(false)} />
      )}

      <TasksToolbar
        viewMode={viewMode}
        setViewMode={setViewMode}
        query={query}
        setQuery={setQuery}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        projectFilter={projectFilter}
        setProjectFilter={setProjectFilter}
        dueFilter={dueFilter}
        setDueFilter={setDueFilter}
        sort={sort}
        setSort={setSort}
        sortDir={sortDir}
        setSortDir={setSortDir}
        projects={projects}
      />

      {sortedTasks.length === 0 ? (
        <div className="pm-empty" style={{ background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: 'var(--rad-lg)' }}>
          <div className="pm-empty-glyph">·</div>
          No tasks match these filters.
        </div>
      ) : (
        <>
          {viewMode === 'list' && (
            <TaskListView
              tasks={sortedTasks}
              projects={projects}
              manualSort={sort === 'manual'}
              onOpenDetail={openDetail}
              onToggleStatus={handleToggleStatus}
              onReorder={handleReorder}
            />
          )}
          {viewMode === 'tree' && (
            <TaskTreeView
              tasks={filteredTasks}
              projects={projects}
              milestones={milestones}
              onOpenDetail={openDetail}
              onToggleStatus={handleToggleStatus}
            />
          )}
          {viewMode === 'kanban' && (
            <TaskKanbanView
              tasks={filteredTasks}
              projects={projects}
              onOpenDetail={openDetail}
              onMoveTask={handleMoveTask}
            />
          )}
        </>
      )}

      <TaskDetailOverlay
        taskId={activeTaskId}
        projects={projects}
        onClose={closeDetail}
        onOpenDetail={openDetail}
        onTaskChanged={handleTaskChanged}
        onTaskCreated={handleTaskCreated}
      />

      {newTaskOpen && (
        <Modal
          title="New task"
          intro="Give it a name. You can fill in the details after."
          value={newTaskTitle}
          onChange={(v) => { setNewTaskTitle(v); setNewTaskError(''); }}
          onClose={() => { setNewTaskOpen(false); setNewTaskTitle(''); setNewTaskError(''); }}
          onConfirm={handleCreateTask}
          confirmLabel={newTaskSaving ? 'Creating…' : 'Create'}
          error={newTaskError}
          placeholder="Task title…"
        />
      )}
    </>
  );
}

export default function TasksPage() {
  return (
    <Suspense fallback={<div className="pm-empty">Loading…</div>}>
      <TasksPageContent />
    </Suspense>
  );
}
