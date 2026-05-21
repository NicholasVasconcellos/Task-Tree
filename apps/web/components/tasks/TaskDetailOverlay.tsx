'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  getTask,
  getSubtasks,
  getTaskDependencies,
  getTasks,
  updateTask,
  createTask,
  addTaskDependency,
  removeTaskDependency,
} from '@task-tree/shared';
import type { Task, TaskDependency, Project, TaskStatus, UrgencyLevel } from '@task-tree/shared';
import { Icons } from '@/components/shell/Icons';
import { StatusPill } from '@/components/shell/StatusPill';
import { UrgencyPill } from '@/components/shell/UrgencyPill';
import { DueIndicator } from '@/components/shell/DueIndicator';
import { ProjectChip } from '@/components/shell/ProjectChip';
import { CustomDropdown } from '@/components/shell/CustomDropdown';
import UpdatesList from '@/components/shared/UpdatesList';
import { LABELS } from '@/lib/labels';
import { relativeTime } from '@/lib/format';

export interface TaskDetailOverlayProps {
  taskId: string | null;     // from ?task=; null = closed
  projects: Project[];
  onClose: () => void;
  onOpenDetail: (id: string) => void;
  onTaskChanged: (updated: Task) => void;
  onTaskCreated: (created: Task) => void;
}

// Dot colors matching the prototype's statusDotColor helper
const STATUS_DOT: Record<string, string> = {
  not_started: 'var(--ink-mute)',
  in_progress:  'var(--accent)',
  blocked:      'var(--warn)',
  complete:     'var(--ok)',
  archived:     'var(--ink-mute)',
};

const STATUS_OPTIONS = (['not_started', 'in_progress', 'blocked', 'complete', 'archived'] as TaskStatus[])
  .map((k) => ({ value: k, label: LABELS.status[k] ?? k, dot: STATUS_DOT[k] }));

const URGENCY_OPTIONS = (['none', 'low', 'medium', 'high', 'critical'] as UrgencyLevel[])
  .map((k) => ({ value: k, label: LABELS.urgency[k] === '—' ? 'None' : (LABELS.urgency[k] ?? k) }));

export default function TaskDetailOverlay({
  taskId,
  projects,
  onClose,
  onOpenDetail,
  onTaskChanged,
  onTaskCreated,
}: TaskDetailOverlayProps) {
  const [task, setTask] = useState<Task | null>(null);
  const [subtasks, setSubtasks] = useState<Task[]>([]);
  const [deps, setDeps] = useState<TaskDependency[]>([]);
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);

  // Description edit state
  const [descDraft, setDescDraft] = useState('');
  const [descEditing, setDescEditing] = useState(false);

  // New subtask state
  const [subtaskTitle, setSubtaskTitle] = useState('');
  const [subtaskSaving, setSubtaskSaving] = useState(false);

  // Add-blocker picker state
  const [blockerPickValue, setBlockerPickValue] = useState('');

  // Load all data when taskId changes; ignore flag prevents stale-response races
  useEffect(() => {
    if (!taskId) {
      setTask(null);
      setSubtasks([]);
      setDeps([]);
      setAllTasks([]);
      setDescEditing(false);
      setSubtaskTitle('');
      setBlockerPickValue('');
      return;
    }
    let ignore = false;
    setLoading(true);
    setSubtaskTitle('');
    setBlockerPickValue('');
    Promise.all([
      getTask(taskId),
      getSubtasks(taskId),
      getTaskDependencies(taskId),
      getTasks(),
    ]).then(([t, subs, d, all]) => {
      if (ignore) return;
      setTask(t);
      setDescDraft(t.description ?? '');
      setSubtasks(subs);
      setDeps(d);
      setAllTasks(all);
    }).catch((err) => {
      if (ignore) return;
      console.error('TaskDetailOverlay: failed to load', err);
    }).finally(() => {
      if (!ignore) setLoading(false);
    });
    return () => { ignore = true; };
  }, [taskId]);

  // Esc closes — no-op when focus is inside an input/textarea/contentEditable or overlay is closed
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== 'Escape') return;
      if (!taskId) return;
      const el = document.activeElement as HTMLElement | null;
      if (!el) { onClose(); return; }
      const tag = el.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || el.isContentEditable) return;
      onClose();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose, taskId]);

  // Optimistic field update — rolls back on error using functional updater to capture live state
  const patchTask = useCallback(async (patch: Partial<Task>) => {
    if (!task) return;
    const id = task.id;
    let prior: Task | undefined;
    setTask((cur) => {
      if (!cur || cur.id !== id) return cur;
      prior = cur;
      return { ...cur, ...patch };
    });
    try {
      const updated = await updateTask(id, patch as Parameters<typeof updateTask>[1]);
      setTask((cur) => (cur?.id === id ? updated : cur));
      onTaskChanged(updated);
    } catch (err) {
      console.error('TaskDetailOverlay: updateTask failed, rolling back', err);
      setTask((cur) => (cur?.id === id && prior ? prior : cur));
      if (prior) onTaskChanged(prior);
    }
  }, [task, onTaskChanged]);

  // Refresh deps list after add/remove
  const refreshDeps = useCallback(async () => {
    if (!taskId) return;
    try {
      const d = await getTaskDependencies(taskId);
      setDeps(d);
    } catch (err) {
      console.error('TaskDetailOverlay: refreshDeps failed', err);
    }
  }, [taskId]);

  // Description blur-save
  function handleDescBlur() {
    setDescEditing(false);
    const current = descDraft.trim() || null;
    const existing = task?.description ?? null;
    if (current === existing) return;
    patchTask({ description: current });
  }

  // Add subtask
  async function handleAddSubtask() {
    const title = subtaskTitle.trim();
    if (!title || !task) return;
    setSubtaskSaving(true);
    try {
      const created = await createTask({
        title,
        parent_id: task.id,
        project_id: task.project_id ?? undefined,
        status: 'not_started',
      });
      onTaskCreated(created);
      setSubtasks((prev) => [...prev, created]);
      setSubtaskTitle('');
    } catch (err) {
      console.error('TaskDetailOverlay: createTask failed', err);
    } finally {
      setSubtaskSaving(false);
    }
  }

  // Remove a blocker dependency
  async function handleRemoveDep(blockedByTaskId: string) {
    if (!task) return;
    try {
      await removeTaskDependency(task.id, blockedByTaskId);
      await refreshDeps();
    } catch (err) {
      console.error('TaskDetailOverlay: removeTaskDependency failed', err);
    }
  }

  // Add blocker
  async function handleAddBlocker(blockedByTaskId: string) {
    if (!task || !blockedByTaskId) return;
    setBlockerPickValue('');
    try {
      await addTaskDependency(task.id, blockedByTaskId);
      await refreshDeps();
    } catch (err) {
      console.error('TaskDetailOverlay: addTaskDependency failed', err);
    }
  }

  const isOpen = !!taskId;
  const project = task ? projects.find((p) => p.id === task.project_id) : null;

  // Candidate tasks for "add blocker" — exclude self and existing blockers
  const existingBlockerIds = new Set(deps.map((d) => d.blocked_by_task_id));
  const blockerCandidates = allTasks
    .filter((t) => t.id !== taskId && !existingBlockerIds.has(t.id))
    .map((t) => ({ value: t.id, label: t.title }));

  return (
    <>
      {/* Backdrop */}
      <div
        className={'pm-overlay' + (isOpen ? ' is-open' : '')}
        data-backdrop="darken"
        onClick={onClose}
      />

      {/* Slide-in panel */}
      <aside
        className={'pm-detail' + (isOpen ? ' is-open' : '')}
        data-backdrop="darken"
        data-screen-label="Task Detail"
      >
        {loading && (
          <div className="pm-detail-body">
            <div className="pm-empty" style={{ padding: '48px 0' }}>Loading…</div>
          </div>
        )}

        {!loading && task && (
          <>
            <div className="pm-detail-head">
              <div className="pm-detail-eyebrow">
                <span>
                  {task.id.slice(0, 8)}
                  {project ? ' · ' + project.name : ''}
                </span>
                <button className="pm-detail-close" onClick={onClose} aria-label="Close">
                  <Icons.Close size={14} />
                </button>
              </div>
              <h2>{task.title}</h2>
              <div className="pm-detail-row">
                <StatusPill value={task.status} />
                <UrgencyPill value={task.urgency} />
                <DueIndicator iso={task.due_date} />
                {project && <ProjectChip projectId={project.id} projects={projects} />}
              </div>
            </div>

            <div className="pm-detail-body">

              {/* Description */}
              <div className="pm-detail-section">
                <h4>Description</h4>
                {descEditing ? (
                  <textarea
                    className="pm-richtext"
                    style={{ width: '100%', minHeight: 80, resize: 'vertical', fontFamily: 'var(--serif)', fontSize: 15, lineHeight: 1.55 }}
                    value={descDraft}
                    autoFocus
                    onChange={(e) => setDescDraft(e.target.value)}
                    onBlur={handleDescBlur}
                  />
                ) : task.description ? (
                  <div
                    className="pm-richtext"
                    onClick={() => { setDescEditing(true); setDescDraft(task.description ?? ''); }}
                    style={{ cursor: 'text' }}
                  >
                    <p>{task.description}</p>
                  </div>
                ) : (
                  <p
                    className="empty"
                    onClick={() => { setDescEditing(true); setDescDraft(''); }}
                    style={{ cursor: 'text' }}
                  >
                    No description yet — click to add one.
                  </p>
                )}
              </div>

              {/* Properties */}
              <div className="pm-detail-section">
                <h4>Properties</h4>
                <dl className="pm-kv">
                  <dt>Status</dt>
                  <dd>
                    <CustomDropdown
                      ariaLabel="Status"
                      value={task.status}
                      onChange={(v) => patchTask({
                        status: v as TaskStatus,
                        completed_at: v === 'complete' ? new Date().toISOString() : null,
                      })}
                      options={STATUS_OPTIONS}
                    />
                  </dd>
                  <dt>Urgency</dt>
                  <dd>
                    <CustomDropdown
                      ariaLabel="Urgency"
                      value={task.urgency}
                      onChange={(v) => patchTask({ urgency: v as UrgencyLevel })}
                      options={URGENCY_OPTIONS}
                    />
                  </dd>
                  <dt>Due date</dt>
                  <dd>
                    <input
                      type="date"
                      value={task.due_date ? task.due_date.slice(0, 10) : ''}
                      onChange={(e) => patchTask({ due_date: e.target.value || null })}
                      style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--ink-dim)', background: 'transparent', border: 'none', outline: 'none', cursor: 'pointer' }}
                    />
                  </dd>
                  <dt>Expected</dt>
                  <dd>
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={task.expected_hours ?? ''}
                      placeholder="—"
                      onChange={(e) => {
                        const n = parseFloat(e.target.value);
                        patchTask({ expected_hours: Number.isFinite(n) ? n : null });
                      }}
                      style={{ width: 60, fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--ink-dim)', background: 'transparent', border: 'none', outline: 'none' }}
                    />
                    {task.expected_hours != null && <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--ink-dim)' }}>h</span>}
                  </dd>
                  <dt>Progress</dt>
                  <dd>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={5}
                      value={task.progress ?? ''}
                      placeholder="—"
                      onChange={(e) => {
                        const n = parseFloat(e.target.value);
                        patchTask({ progress: Number.isFinite(n) ? n : null });
                      }}
                      style={{ width: 50, fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--ink-dim)', background: 'transparent', border: 'none', outline: 'none' }}
                    />
                    {task.progress != null && <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--ink-dim)' }}>%</span>}
                  </dd>
                </dl>
              </div>

              {/* Blocked by */}
              <div className="pm-detail-section">
                <h4>Blocked by</h4>
                {deps.length > 0 && (
                  <div className="pm-deps">
                    {deps.map((d) => {
                      const blocker = allTasks.find((t) => t.id === d.blocked_by_task_id);
                      if (!blocker) return null;
                      return (
                        <div key={d.id} className="pm-dep-row">
                          <span
                            style={{ display: 'flex', cursor: 'pointer', flex: 1 }}
                            onClick={() => onOpenDetail(blocker.id)}
                          >
                            <Icons.Block size={14} style={{ color: 'var(--warn)', flexShrink: 0 }} />
                            <span className="pm-dep-title">{blocker.title}</span>
                            <StatusPill value={blocker.status} />
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveDep(blocker.id)}
                            style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-mute)', padding: '0 2px', lineHeight: 1 }}
                            aria-label="Remove blocker"
                          >
                            <Icons.Close size={11} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
                {/* Add blocker picker */}
                {blockerCandidates.length > 0 && (
                  <div style={{ marginTop: 8 }}>
                    <CustomDropdown
                      ariaLabel="Add blocker"
                      value={blockerPickValue}
                      onChange={(v) => { setBlockerPickValue(v); handleAddBlocker(v); }}
                      options={blockerCandidates}
                      placeholder="+ Add blocker…"
                    />
                  </div>
                )}
              </div>

              {/* Subtasks */}
              <div className="pm-detail-section">
                <h4>Subtasks</h4>
                {subtasks.length > 0 && (
                  <div className="pm-deps">
                    {subtasks.map((s) => (
                      <div key={s.id} className="pm-dep-row" onClick={() => onOpenDetail(s.id)} style={{ cursor: 'pointer' }}>
                        <Icons.Arrow size={14} style={{ color: 'var(--ink-mute)', flexShrink: 0 }} />
                        <span className="pm-dep-title">{s.title}</span>
                        <StatusPill value={s.status} />
                      </div>
                    ))}
                  </div>
                )}
                {/* Add subtask */}
                <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                  <input
                    type="text"
                    placeholder="New subtask…"
                    value={subtaskTitle}
                    onChange={(e) => setSubtaskTitle(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !subtaskSaving) handleAddSubtask(); }}
                    style={{ flex: 1, fontFamily: 'var(--sans)', fontSize: 13, background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: 'var(--rad-sm)', padding: '4px 8px', color: 'var(--ink)', outline: 'none' }}
                  />
                  <button
                    type="button"
                    className="btn ghost"
                    onClick={handleAddSubtask}
                    disabled={!subtaskTitle.trim() || subtaskSaving}
                    style={{ fontSize: 12, padding: '4px 10px' }}
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Updates */}
              <div className="pm-detail-section">
                <h4>Updates</h4>
                <UpdatesList parentId={task.id} parentType="task" />
              </div>

              {/* Activity */}
              <div className="pm-detail-section">
                <h4>Activity</h4>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 11.5, color: 'var(--ink-mute)', lineHeight: 1.7 }}>
                  <div>· Updated {relativeTime(task.updated_at)}</div>
                  <div>· Created {relativeTime(task.created_at)}</div>
                  {task.completed_at && <div>· Completed {relativeTime(task.completed_at)}</div>}
                </div>
              </div>

            </div>
          </>
        )}
      </aside>
    </>
  );
}
