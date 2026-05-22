'use client';

import { useState, useEffect, use, Suspense, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  getProject,
  updateProject,
  getTasks,
  getMilestones,
  getUpdates,
  createUpdate,
  createTask,
  getActivityLog,
} from '@task-tree/shared';
import type { Project, Task, Milestone, Update, ActivityLogEntry } from '@task-tree/shared';
import { dueLabel, formatDate, formatDateTime, relativeTime } from '@/lib/format';
import { LABELS } from '@/lib/labels';
import { Icons } from '@/components/shell/Icons';
import { StatusPill } from '@/components/shell/StatusPill';
import { DueIndicator } from '@/components/shell/DueIndicator';
import { Modal } from '@/components/system/Modal';
import { useFab } from '@/components/shell/FabContext';

// ----- Tabs definition -----
type Tab = 'tasks' | 'milestones' | 'updates' | 'activity' | 'settings';

const TABS: { key: Tab; label: string }[] = [
  { key: 'tasks', label: 'Tasks' },
  { key: 'milestones', label: 'Milestones' },
  { key: 'updates', label: 'Updates' },
  { key: 'activity', label: 'Activity' },
  { key: 'settings', label: 'Settings' },
];

// ----- Cover header (variant B from prototype) -----
// blockedCount intentionally omitted — prototype's v-cover header has no blocked stat
function HeaderCover({
  project, tasks, computedProgress,
}: {
  project: Project;
  tasks: Task[];
  computedProgress: number;
}) {
  const dl = dueLabel(project.target_date);
  const completeCount = tasks.filter((t) => t.status === 'complete').length;

  const words = project.name.split(' ');
  return (
    <div className="pm-pheader v-cover">
      <div className="pm-pheader-eyebrow">
        Project · {project.id.slice(0, 8)} · {LABELS.stage[project.stage]}
      </div>
      <h1>
        {words.map((w, i, arr) =>
          i === arr.length - 1
            ? <em key={i}>{w}</em>
            : <span key={i}>{w} </span>
        )}
      </h1>
      {project.description && <p className="pm-pheader-lede">{project.description}</p>}
      <div className="pm-pheader-stats">
        <div className="pm-pheader-stat">
          <span className="l">Progress</span>
          <span className="v">{computedProgress}<small>%</small></span>
        </div>
        <div className="pm-pheader-stat">
          <span className="l">Tasks done</span>
          <span className="v">{completeCount}<small>/ {tasks.length}</small></span>
        </div>
        <div className="pm-pheader-stat">
          <span className="l">Hours logged</span>
          <span className="v">
            {project.actual_hours ?? 0}<small>/ {project.expected_hours ?? '?'}h</small>
          </span>
        </div>
        <div className="pm-pheader-stat">
          <span className="l">Status</span>
          <span className="v" style={{ fontSize: 17, paddingTop: 6 }}>
            <StatusPill value={project.status} />
          </span>
        </div>
        <div className="pm-pheader-stat">
          <span className="l">Target</span>
          <span className="v" style={{ fontSize: 17, paddingTop: 6 }}>
            {dl ? (
              <span className={'pm-due ' + dl.tone}>
                <Icons.Calendar size={12} /> {dl.label}
              </span>
            ) : formatDate(project.target_date)}
          </span>
        </div>
      </div>
    </div>
  );
}

// ----- Tasks table — hoisted to module level to avoid recreation each render -----
function TaskTable({ list, onOpenTask }: { list: Task[]; onOpenTask: (id: string) => void }) {
  return (
    <table className="pm-table">
      <thead>
        <tr>
          <th>Task</th>
          <th style={{ width: 130 }}>Status</th>
          <th style={{ width: 130 }}>Due</th>
          <th style={{ width: 80 }} className="right">Hours</th>
        </tr>
      </thead>
      <tbody>
        {list.map((t) => (
          <tr key={t.id} className="pm-task-row" onClick={() => onOpenTask(t.id)}>
            <td>
              <div className="pm-task-title">
                {t.parent_id && <span className="pm-sub-arrow">↳</span>}
                {t.title}
              </div>
            </td>
            <td><StatusPill value={t.status} /></td>
            <td><DueIndicator iso={t.due_date} /></td>
            <td className="right mono">
              {t.actual_hours ?? 0}/{t.expected_hours ?? '?'}h
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ----- Tasks tab -----
function ProjectTasksTab({ tasks, milestones, onOpenTask }: {
  tasks: Task[];
  milestones: Milestone[];
  onOpenTask: (id: string) => void;
}) {
  // Group by milestone
  const byMilestone: Record<string, Task[]> = {};
  tasks.forEach((t) => {
    const k = t.milestone_id || '_loose';
    (byMilestone[k] = byMilestone[k] || []).push(t);
  });

  return (
    <>
      {milestones.map((m) => {
        const mTasks = byMilestone[m.id] || [];
        if (mTasks.length === 0) return null;
        return (
          <div key={m.id} className="pm-milestone">
            <div className="pm-milestone-head">
              <div className="pm-milestone-title">
                <Icons.Flag size={14} style={{ color: 'var(--ink-mute)' }} />
                <span className="pm-milestone-name">{m.title}</span>
                <span className="pm-pill" style={{ fontSize: 9.5 }}>
                  <span className="pm-pill-dot" />
                  {m.execution_mode}
                </span>
              </div>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--ink-mute)' }}>
                {mTasks.length} tasks
              </span>
            </div>
            <div className="pm-milestone-body">
              <TaskTable list={mTasks} onOpenTask={onOpenTask} />
            </div>
          </div>
        );
      })}
      {(byMilestone._loose || []).length > 0 && (
        <div className="pm-milestone" style={{ marginTop: 14 }}>
          <div className="pm-milestone-head">
            <div className="pm-milestone-title">
              <span className="pm-milestone-name" style={{ color: 'var(--ink-dim)', fontStyle: 'italic' }}>
                Loose tasks
              </span>
            </div>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--ink-mute)' }}>
              {byMilestone._loose.length}
            </span>
          </div>
          <div className="pm-milestone-body">
            <TaskTable list={byMilestone._loose} onOpenTask={onOpenTask} />
          </div>
        </div>
      )}
      {tasks.length === 0 && (
        <div className="pm-empty" style={{ background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: 'var(--rad-lg)' }}>
          <div className="pm-empty-glyph">·</div>
          No tasks yet. Add one from the button below.
        </div>
      )}
    </>
  );
}

// ----- Milestones tab -----
// onNewMilestone omitted — no create-milestone action exists yet; buttons removed
function ProjectMilestonesTab({ milestones, tasks }: {
  milestones: Milestone[];
  tasks: Task[];
}) {
  if (milestones.length === 0) {
    return (
      <div className="pm-empty" style={{ background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: 'var(--rad-lg)' }}>
        <div className="pm-empty-glyph">⚑</div>
        No milestones yet. Group related tasks into a milestone to track them as one unit.
      </div>
    );
  }
  return (
    <div>
      {milestones.map((m) => {
        const mTasks = tasks.filter((t) => t.milestone_id === m.id);
        const complete = mTasks.filter((t) => t.status === 'complete').length;
        const pct = mTasks.length ? Math.round((complete / mTasks.length) * 100) : 0;
        return (
          <div key={m.id} className="pm-milestone">
            <div className="pm-milestone-head" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div className="pm-milestone-title">
                  <Icons.Flag size={16} style={{ color: 'var(--ink-mute)' }} />
                  <span className="pm-milestone-name" style={{ fontSize: 17 }}>{m.title}</span>
                  <span className="pm-pill" style={{ fontSize: 9.5 }}>
                    <span className="pm-pill-dot" />
                    {m.execution_mode}
                  </span>
                </div>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--ink-mute)' }}>
                  {complete}/{mTasks.length} · {pct}%
                </span>
              </div>
              {m.description && (
                <p style={{ margin: 0, fontFamily: 'var(--serif)', fontSize: 14, color: 'var(--ink-dim)', fontStyle: 'italic' }}>
                  {m.description}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ----- Updates tab -----
function ProjectUpdatesTab({ projectId, composerRef }: { projectId: string; composerRef?: React.RefObject<HTMLTextAreaElement | null> }) {
  const [updates, setUpdates] = useState<Update[]>([]);
  const [body, setBody] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getUpdates(projectId, 'project')
      .then((data) => { if (!cancelled) setUpdates(data); })
      .catch(() => { if (!cancelled) setUpdates([]); });
    return () => { cancelled = true; };
  }, [projectId]);

  async function handleAdd() {
    const text = body.trim();
    if (!text) return;
    setSaving(true);
    setError(null);
    try {
      const u = await createUpdate({ body: text, parent_id: projectId, parent_type: 'project' });
      setUpdates((prev) => [u, ...prev]);
      setBody('');
    } catch {
      setError('Failed to post update. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      {/* Composer — .pm-update-composer gives a clear active/focused state */}
      <div className="pm-update-composer">
        <textarea
          ref={composerRef}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write a project update…"
          rows={3}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleAdd();
          }}
        />
        <div className="pm-update-composer-foot">
          <span><span className="kbd">⌘</span> + <span className="kbd">↵</span> to post</span>
          <span className="spacer" />
          <button onClick={handleAdd} disabled={!body.trim() || saving}>
            {saving ? 'Posting…' : 'Post update'}
          </button>
        </div>
        {error && (
          <p style={{ color: 'var(--warn)', fontFamily: 'var(--sans)', fontSize: 13, marginTop: 8 }}>
            {error}
          </p>
        )}
      </div>

      {updates.length === 0 ? (
        <div className="pm-empty" style={{ background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: 'var(--rad-lg)' }}>
          No updates yet.
        </div>
      ) : (
        <div className="pm-updates">
          {updates.map((u) => (
            <div key={u.id} className="pm-update">
              <div className="pm-update-head">
                <span>Update · {formatDate(u.created_at)}</span>
                <span style={{ fontFamily: 'var(--mono)' }}>{relativeTime(u.created_at)}</span>
              </div>
              <div className="pm-update-body">{u.body}</div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

// ----- Activity tab -----
function ProjectActivityTab({ projectId }: { projectId: string }) {
  const [entries, setEntries] = useState<ActivityLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getActivityLog(projectId, 'project')
      .then((data) => { if (!cancelled) setEntries(data); })
      .catch(() => { if (!cancelled) setEntries([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [projectId]);

  if (loading) {
    return <div className="pm-empty">Loading activity…</div>;
  }

  if (entries.length === 0) {
    return (
      <div className="pm-empty" style={{ background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: 'var(--rad-lg)' }}>
        No activity recorded for this project yet.
      </div>
    );
  }

  return (
    <div className="pm-updates">
      {entries.map((e) => (
        <div key={e.id} className="pm-update">
          <div className="pm-update-head">
            <span>
              <span className="author">{e.actor}</span> · {LABELS.action[e.action] || e.action}{' '}
              {LABELS.object_type[e.object_type] || e.object_type}
            </span>
            <span style={{ fontFamily: 'var(--mono)' }}>{relativeTime(e.created_at)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ----- Settings tab -----
function ProjectSettingsTab({ project, onUpdate }: {
  project: Project;
  onUpdate: (updated: Project) => void;
}) {
  const [status, setStatus] = useState(project.status);
  const [stage, setStage] = useState(project.stage);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const updated = await updateProject(project.id, { status, stage });
      onUpdate(updated);
    } catch (err) {
      console.error('Failed to update project:', err);
      setError('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="pm-panel">
      <div className="pm-panel-body">
        <dl className="pm-kv">
          <dt>Name</dt><dd>{project.name}</dd>
          <dt>Description</dt><dd>{project.description || <em style={{ color: 'var(--ink-mute)' }}>—</em>}</dd>
          <dt>Status</dt>
          <dd>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as typeof status)}
              style={{ fontFamily: 'var(--sans)', fontSize: 13, background: 'var(--paper)', color: 'var(--ink)', border: '1px solid var(--rule)', borderRadius: 'var(--rad-sm)', padding: '2px 6px' }}
            >
              {(['not_started', 'active', 'on_hold', 'complete', 'archived'] as const).map((s) => (
                <option key={s} value={s}>{LABELS.status[s]}</option>
              ))}
            </select>
          </dd>
          <dt>Stage</dt>
          <dd>
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value as typeof stage)}
              style={{ fontFamily: 'var(--sans)', fontSize: 13, background: 'var(--paper)', color: 'var(--ink)', border: '1px solid var(--rule)', borderRadius: 'var(--rad-sm)', padding: '2px 6px' }}
            >
              {(['idea', 'refinement', 'planning', 'execution', 'complete'] as const).map((s) => (
                <option key={s} value={s}>{LABELS.stage[s]}</option>
              ))}
            </select>
          </dd>
          <dt>Start date</dt><dd className="mono">{formatDate(project.start_date)}</dd>
          <dt>Target date</dt><dd className="mono">{formatDate(project.target_date)}</dd>
          <dt>Expected hours</dt><dd className="mono">{project.expected_hours ?? '—'}h</dd>
          <dt>Actual hours</dt><dd className="mono">{project.actual_hours ?? '—'}h</dd>
          <dt>Created</dt><dd className="mono">{formatDateTime(project.created_at)}</dd>
          <dt>Updated</dt><dd className="mono">{formatDateTime(project.updated_at)}</dd>
          <dt>UUID</dt><dd className="mono">{project.id}</dd>
        </dl>
        {error && (
          <p style={{ color: 'var(--warn)', fontFamily: 'var(--sans)', fontSize: 13, marginTop: 12 }}>
            {error}
          </p>
        )}
        <div style={{ marginTop: 24, paddingTop: 18, borderTop: '1px solid var(--rule)', display: 'flex', gap: 10 }}>
          <button className="btn" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ----- Main detail content -----
function ProjectDetailContent({ id }: { id: string }) {
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('tasks');
  // ref forwarded to the updates composer so FAB can focus it
  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  // Inline new-task creation — adds the task to THIS project.
  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskError, setNewTaskError] = useState('');
  const [newTaskSaving, setNewTaskSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [p, allTasks, ms] = await Promise.all([
          getProject(id),
          getTasks(),
          getMilestones(id),
        ]);
        if (cancelled) return;
        setProject(p);
        setTasks(allTasks.filter((t) => t.project_id === id));
        setMilestones(ms);
      } catch (err) {
        console.error('Failed to load project:', err);
        if (!cancelled) setProject(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [id]);

  const handleProjectUpdate = useCallback((updated: Project) => {
    setProject(updated);
  }, []);

  // Creates a task scoped to this project, inline — no navigation away.
  async function handleCreateTask() {
    const title = newTaskTitle.trim();
    if (!title) { setNewTaskError('Title is required.'); return; }
    setNewTaskSaving(true);
    setNewTaskError('');
    try {
      const created = await createTask({ title, status: 'not_started', project_id: id });
      setTasks((prev) => [created, ...prev]);
      setNewTaskOpen(false);
      setNewTaskTitle('');
    } catch (err) {
      console.error('Failed to create task:', err);
      setNewTaskError('Failed to create task. Please try again.');
    } finally {
      setNewTaskSaving(false);
    }
  }

  // Global FAB follows the active tab — new task, or jump to the update composer.
  useFab(
    tab === 'updates' ? 'New update' : 'New task',
    tab === 'updates'
      ? () => { setTab('updates'); setTimeout(() => composerRef.current?.focus(), 0); }
      : () => setNewTaskOpen(true),
    [tab],
  );

  if (loading) {
    return <div className="pm-empty">Loading project…</div>;
  }
  if (!project) {
    return <div className="pm-empty" style={{ color: 'var(--warn)' }}>Project not found.</div>;
  }

  const completeCount = tasks.filter((t) => t.status === 'complete').length;
  const computedProgress = tasks.length
    ? Math.round((completeCount / tasks.length) * 100)
    : (project.progress ?? 0);

  const tabCounts: Partial<Record<Tab, number>> = {
    tasks: tasks.length,
    milestones: milestones.length,
  };

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <button className="btn ghost" onClick={() => router.push('/projects')}>
          <span style={{ fontFamily: 'var(--mono)' }}>←</span> All projects
        </button>
      </div>

      <HeaderCover
        project={project}
        tasks={tasks}
        computedProgress={computedProgress}
      />

      <div className="pm-ptabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
          >
            {t.label}
            {tabCounts[t.key] != null && (
              <span className="pm-ptab-count">{tabCounts[t.key]}</span>
            )}
          </button>
        ))}
      </div>

      {tab === 'tasks' && (
        <ProjectTasksTab
          tasks={tasks}
          milestones={milestones}
          onOpenTask={(taskId) => router.push(`/tasks?task=${taskId}`)}
        />
      )}
      {tab === 'milestones' && (
        <ProjectMilestonesTab
          milestones={milestones}
          tasks={tasks}
        />
      )}
      {tab === 'updates' && <ProjectUpdatesTab projectId={id} composerRef={composerRef} />}
      {tab === 'activity' && <ProjectActivityTab projectId={id} />}
      {tab === 'settings' && (
        <ProjectSettingsTab project={project} onUpdate={handleProjectUpdate} />
      )}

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

interface ProjectDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { id } = use(params);
  return (
    <Suspense fallback={<div className="pm-empty">Loading…</div>}>
      <ProjectDetailContent id={id} />
    </Suspense>
  );
}
