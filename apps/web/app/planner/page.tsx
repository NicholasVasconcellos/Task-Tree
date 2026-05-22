'use client';

import React, { useState, useEffect, useMemo, useRef, useCallback, Suspense } from 'react';
import { PlanInsights } from '@/components/insights/InsightsStrip';
import { INSIGHTS_ENABLED } from '@/lib/insights';
import {
  getProjects,
  getTasks,
  updateProject,
  getMilestones,
  computeProjectPriority,
  projectPriorityTier,
  DEFAULT_PROJECT_WEIGHTS,
} from '@task-tree/shared';
import type { Project, Task, Milestone, UpdateProjectInput } from '@task-tree/shared';
import type { ProjectScoringWeights } from '@task-tree/shared';
import { dueLabel, formatDate } from '@/lib/format';
import { Icons } from '@/components/shell/Icons';
import { StatusPill } from '@/components/shell/StatusPill';
import { UrgencyPill } from '@/components/shell/UrgencyPill';
import { DueIndicator } from '@/components/shell/DueIndicator';

// ------------------------------------------------------------------
// Types
// ------------------------------------------------------------------

// Project extended with computed priority field for rendering
type ScoredProject = Project & { _priority: number };

// Use shared constant instead of duplicating
const DEFAULT_WEIGHTS = DEFAULT_PROJECT_WEIGHTS;

const DEFAULT_COL_ORDER = ['name', 'impact', 'urgency', 'deadline', 'effort', 'priority'] as const;
type ColId = (typeof DEFAULT_COL_ORDER)[number];

const COL_WIDTHS: Record<ColId, string> = {
  name:     'minmax(220px, 1fr)',
  impact:   '96px',
  urgency:  '96px',
  deadline: '130px',
  effort:   '96px',
  priority: '110px',
};
const COL_LABELS: Record<ColId, { label: string; align: 'left' | 'center' | 'right' }> = {
  name:     { label: 'Project',  align: 'left' },
  impact:   { label: 'Impact',   align: 'center' },
  urgency:  { label: 'Urgency',  align: 'center' },
  deadline: { label: 'Planned',  align: 'center' },
  effort:   { label: 'Effort',   align: 'center' },
  priority: { label: 'Priority', align: 'right' },
};
// Left rail: collapse toggle + drag handle + expand chevron
const LEFT_RAIL = '22px 28px 26px';

const STATUS_OPTIONS = ['active', 'on_hold', 'complete', 'archived'] as const;
const STAGE_OPTIONS = ['idea', 'refinement', 'planning', 'execution', 'complete'] as const;
const DUE_WINDOWS = [
  { id: 'any',     label: 'Any date' },
  { id: 'overdue', label: 'Past planned' },
  { id: 'week',    label: '≤ 7 days out' },
  { id: 'month',   label: '≤ 30 days out' },
  { id: 'nodate',  label: 'No date set' },
] as const;
const PIN_OPTIONS = [
  { id: 'any', label: 'Any' },
  { id: 'yes', label: 'Pinned' },
  { id: 'no',  label: 'Not pinned' },
] as const;

type DueWindowId = (typeof DUE_WINDOWS)[number]['id'];
type PinFilterId = (typeof PIN_OPTIONS)[number]['id'];

interface Filters {
  status: Set<string>;
  stage: Set<string>;
  category: Set<string>;
  minImpact: number;
  minUrgency: number;
  maxEffort: number;
  dueWindow: DueWindowId;
  pinned: PinFilterId;
}
const DEFAULT_FILTERS: Filters = {
  status: new Set(),
  stage: new Set(),
  category: new Set(),
  minImpact: 1,
  minUrgency: 1,
  maxEffort: 10,
  dueWindow: 'any',
  pinned: 'any',
};

// ------------------------------------------------------------------
// Helpers
// ------------------------------------------------------------------

function daysFromNow(iso: string | null | undefined): number | null {
  if (!iso) return null;
  return Math.round((new Date(iso).getTime() - Date.now()) / 86400000);
}

function sortProjects(
  projects: ScoredProject[],
  sortBy: string,
  sortDir: 'asc' | 'desc',
): ScoredProject[] {
  const dir = sortDir === 'asc' ? 1 : -1;
  return [...projects].sort((a, b) => {
    // pinned rows always float to top
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (sortBy === 'manual') return (a.plan_position ?? 999) - (b.plan_position ?? 999);
    let av: number, bv: number;
    switch (sortBy) {
      case 'priority': av = a._priority; bv = b._priority; break;
      case 'impact':   av = a.impact   || 0; bv = b.impact   || 0; break;
      case 'urgency':  av = a.urgency_score || 0; bv = b.urgency_score || 0; break;
      case 'effort':   av = a.effort_score  || 0; bv = b.effort_score  || 0; break;
      case 'deadline':
        av = a.target_date ? new Date(a.target_date).getTime() : Infinity;
        bv = b.target_date ? new Date(b.target_date).getTime() : Infinity;
        return (av - bv) * dir;
      case 'name': return a.name.localeCompare(b.name) * dir;
      default: av = a._priority; bv = b._priority;
    }
    if (av === bv) return (a.plan_position ?? 999) - (b.plan_position ?? 999);
    return (bv - av) * dir; // default desc for numeric fields
  });
}

function applyFilters(projects: Project[], f: Filters): Project[] {
  return projects.filter((p) => {
    if (f.status.size > 0 && !f.status.has(p.status)) return false;
    if (f.stage.size > 0 && !f.stage.has(p.stage)) return false;
    if (f.category.size > 0 && !f.category.has(p.category || '')) return false;
    if ((p.impact || 0) < f.minImpact) return false;
    if ((p.urgency_score || 0) < f.minUrgency) return false;
    if ((p.effort_score || 0) > f.maxEffort && (p.effort_score || 0) !== 0) return false;
    if (f.pinned === 'yes' && !p.pinned) return false;
    if (f.pinned === 'no' && p.pinned) return false;
    if (f.dueWindow !== 'any') {
      const iso = p.target_date;
      const days = iso ? daysFromNow(iso) : null;
      if (f.dueWindow === 'nodate' && iso != null) return false;
      if (f.dueWindow === 'overdue' && (days == null || days >= 0)) return false;
      if (f.dueWindow === 'week' && (days == null || days < 0 || days > 7)) return false;
      if (f.dueWindow === 'month' && (days == null || days < 0 || days > 30)) return false;
    }
    return true;
  });
}

function countActiveFilters(f: Filters): number {
  let n = 0;
  if (f.status.size) n++;
  if (f.stage.size) n++;
  if (f.category.size) n++;
  if (f.minImpact > 1) n++;
  if (f.minUrgency > 1) n++;
  if (f.maxEffort < 10) n++;
  if (f.dueWindow !== 'any') n++;
  if (f.pinned !== 'any') n++;
  return n;
}

// ------------------------------------------------------------------
// Drag-reorder hook — HTML5 native, works on rows (y) and columns (x)
// ------------------------------------------------------------------
type DragAxis = 'x' | 'y';
interface DragState {
  dragId: string | null;
  overId: string | null;
  overEdge: 'top' | 'bottom' | 'left' | 'right';
  onDragStart: (e: React.DragEvent, id: string) => void;
  onDragOver: (e: React.DragEvent, id: string) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent, targetId: string) => void;
  onDragEnd: () => void;
}

function useRowReorder<T extends { id: string }>(
  items: T[],
  setOrder: (next: T[]) => void,
  axis: DragAxis = 'y',
): DragState {
  const beforeEdge = axis === 'x' ? 'left' : 'top';
  const afterEdge  = axis === 'x' ? 'right' : 'bottom';

  const [dragId, setDragId]     = useState<string | null>(null);
  const [overId, setOverId]     = useState<string | null>(null);
  const [overEdge, setOverEdge] = useState<'top' | 'bottom' | 'left' | 'right'>(beforeEdge as 'top');

  const reset = useCallback(() => { setDragId(null); setOverId(null); setOverEdge(beforeEdge as 'top'); }, [beforeEdge]);

  const onDragStart = useCallback((e: React.DragEvent, id: string) => {
    setDragId(id);
    try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', id); } catch { void 0; }
  }, []);

  const onDragOver = useCallback((e: React.DragEvent, id: string) => {
    if (!dragId) return;
    e.preventDefault();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    if (axis === 'x') {
      const mid = rect.left + rect.width / 2;
      setOverId(id);
      setOverEdge(e.clientX < mid ? 'left' : 'right');
    } else {
      const mid = rect.top + rect.height / 2;
      setOverId(id);
      setOverEdge(e.clientY < mid ? 'top' : 'bottom');
    }
  }, [dragId, axis]);

  const onDragLeave = useCallback(() => { void 0; }, []);

  const onDrop = useCallback((e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!dragId || dragId === targetId) { reset(); return; }
    const next = [...items];
    const fromIdx = next.findIndex((x) => x.id === dragId);
    let toIdx = next.findIndex((x) => x.id === targetId);
    if (fromIdx < 0 || toIdx < 0) { reset(); return; }
    const [moved] = next.splice(fromIdx, 1);
    if (fromIdx < toIdx) toIdx -= 1;
    if (overEdge === afterEdge) toIdx += 1;
    next.splice(toIdx, 0, moved);
    setOrder(next);
    reset();
  }, [dragId, items, overEdge, afterEdge, setOrder, reset]);

  const onDragEnd = useCallback(() => reset(), [reset]);

  return { dragId, overId, overEdge, onDragStart, onDragOver, onDragLeave, onDrop, onDragEnd };
}

// ------------------------------------------------------------------
// EditableCell — display + inline edit on click
// ------------------------------------------------------------------
interface EditableCellProps {
  value: string | number | null | undefined;
  onCommit: (v: string | number | null) => void;
  type?: 'text' | 'number' | 'date' | 'textarea';
  min?: number; max?: number; step?: number;
  placeholder?: string;
  className?: string;
  children?: React.ReactNode;
  ariaLabel?: string;
}

function EditableCell({
  value, onCommit,
  type = 'text', min, max, step,
  placeholder = '—',
  className = '',
  children,
  ariaLabel,
}: EditableCellProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft]     = useState<string | number | null | undefined>(value);
  const ref = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  useEffect(() => { if (!editing) setDraft(value); }, [value, editing]);
  useEffect(() => {
    if (editing && ref.current) {
      ref.current.focus();
      if ((ref.current as HTMLInputElement).select) (ref.current as HTMLInputElement).select();
    }
  }, [editing]);

  function commit() {
    setEditing(false);
    let v: string | number | null = draft as string | number | null;
    if (type === 'number') {
      v = v === '' || v == null ? null : Number(v);
      if (Number.isNaN(v as number)) v = (value as number | null);
      if (min != null && v != null && (v as number) < min) v = min;
      if (max != null && v != null && (v as number) > max) v = max;
    }
    if (v !== value) onCommit(v);
  }
  function cancel() { setDraft(value); setEditing(false); }

  if (!editing) {
    return (
      <button
        type="button"
        className={'pm-cell ' + className}
        aria-label={ariaLabel}
        onClick={(e) => { e.stopPropagation(); setDraft(value); setEditing(true); }}
      >
        {children != null ? children :
          value == null || value === '' ?
          <span className="pm-cell-empty">{placeholder}</span> :
          <span className="pm-cell-val">
            {type === 'date' ? formatDate(value as string, { short: true }) : String(value)}
          </span>
        }
      </button>
    );
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && type !== 'textarea') { e.preventDefault(); commit(); }
    else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); commit(); }
    else if (e.key === 'Escape') { e.preventDefault(); cancel(); }
  };

  if (type === 'textarea') {
    const autosize = (el: HTMLTextAreaElement | null) => {
      if (!el) return;
      el.style.height = 'auto';
      el.style.height = el.scrollHeight + 'px';
    };
    return (
      <textarea
        ref={(el) => { ref.current = el; autosize(el); }}
        className={'pm-cell-input pm-cell-textarea ' + className}
        value={(draft as string) || ''}
        onChange={(e) => { setDraft(e.target.value); autosize(e.target); }}
        onBlur={commit}
        onKeyDown={onKey}
        placeholder={placeholder}
        rows={2}
      />
    );
  }

  return (
    <input
      ref={ref as React.RefObject<HTMLInputElement>}
      type={type}
      min={min} max={max} step={step}
      className={'pm-cell-input ' + className}
      value={draft == null ? '' : String(draft)}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={onKey}
      placeholder={placeholder}
    />
  );
}

// ------------------------------------------------------------------
// ScoreCell — number 1-10 + horizontal bar
// ------------------------------------------------------------------
function ScoreCell({
  value, onCommit,
  hue = 'accent', label, max = 10,
}: {
  value: number | null | undefined;
  onCommit: (v: number | null) => void;
  hue?: 'accent' | 'warn' | 'check';
  label?: string;
  max?: number;
}) {
  const pct = Math.max(0, Math.min(1, (value || 0) / max));
  const color = hue === 'warn' ? 'var(--warn)' : hue === 'check' ? 'var(--check)' : 'var(--accent)';
  return (
    <EditableCell
      type="number" min={1} max={max} step={1}
      value={value} onCommit={onCommit as (v: string | number | null) => void}
      ariaLabel={label}
      className="pm-score-cell"
    >
      <span className="pm-score">
        <span className="pm-score-num">{value ?? '—'}</span>
        <span className="pm-score-bar">
          <span className="pm-score-fill" style={{ width: pct * 100 + '%', background: color }} />
        </span>
      </span>
    </EditableCell>
  );
}

// ------------------------------------------------------------------
// PriorityCell — computed, read-only
// ------------------------------------------------------------------
function PriorityCell({ value, tier }: { value: number; tier: 'high' | 'medium' | 'low' }) {
  const color = tier === 'high' ? 'var(--warn)' : tier === 'medium' ? 'var(--accent)' : 'var(--ink-mute)';
  return (
    <div className="pm-priority-cell" title={`Priority ${value.toFixed(1)} (${tier})`}>
      <span className="pm-priority-num" style={{ color }}>{value.toFixed(1)}</span>
      <span className={'pm-priority-tier tier-' + tier}>{tier}</span>
    </div>
  );
}

// ------------------------------------------------------------------
// MilestoneTree — tasks grouped under a milestone in the expanded row
// ------------------------------------------------------------------
const STATUS_CYCLE = ['not_started', 'in_progress', 'blocked', 'complete'] as const;

function MilestoneTree({
  milestone, tasks, setTasks,
}: {
  milestone: Pick<Milestone, 'id' | 'title' | 'description'>;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}) {
  const [open, setOpen] = useState(true);

  function cycleStatus(t: Task) {
    const i = STATUS_CYCLE.indexOf(t.status as typeof STATUS_CYCLE[number]);
    const next = STATUS_CYCLE[(i + 1) % STATUS_CYCLE.length];
    setTasks((prev) => prev.map((x) => x.id === t.id ? { ...x, status: next } : x));
  }

  return (
    <div className="pm-mtree">
      <button className="pm-mtree-head" type="button" onClick={() => setOpen((o) => !o)}>
        <span className={'pm-mtree-chev' + (open ? ' is-open' : '')}>
          <Icons.Chevron size={12} />
        </span>
        <span className="pm-mtree-name">{milestone.title}</span>
        <span className="pm-mtree-meta">
          {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
        </span>
        {milestone.description && (
          <span className="pm-mtree-desc">{milestone.description}</span>
        )}
      </button>
      {open && (
        <div className="pm-mtree-body">
          {tasks.map((t) => (
            <div key={t.id} className={'pm-mtree-task' + (t.parent_id ? ' is-sub' : '')}>
              <button
                type="button"
                className="pm-mtree-status"
                onClick={(e) => { e.stopPropagation(); cycleStatus(t); }}
                title="Click to cycle status"
              >
                <StatusPill value={t.status} />
              </button>
              <span className="pm-mtree-title">
                {t.parent_id && <span className="pm-sub-arrow">↳</span>}
                {t.title}
              </span>
              <span className="pm-mtree-tail">
                <UrgencyPill value={t.urgency} />
                <DueIndicator iso={t.due_date} />
                {t.expected_hours != null && (
                  <span className="pm-mtree-eff">{t.expected_hours}h</span>
                )}
              </span>
            </div>
          ))}
          {tasks.length === 0 && (
            <div className="pm-mtree-empty">No tasks in this milestone yet.</div>
          )}
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------
// ProjectExpansion — milestones + loose tasks in expanded row
// ------------------------------------------------------------------
function ProjectExpansion({
  project, tasks, milestones, setTasks,
}: {
  project: Project;
  tasks: Task[];
  milestones: Milestone[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}) {
  const ms = milestones.filter((m) => m.project_id === project.id)
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
  const projectTasks = tasks.filter((t) => t.project_id === project.id);
  const looseTasks   = projectTasks.filter((t) => !t.milestone_id);

  return (
    <div className="pm-plan-expand">
      {ms.map((m) => (
        <MilestoneTree
          key={m.id}
          milestone={m}
          tasks={projectTasks.filter((t) => t.milestone_id === m.id)}
          setTasks={setTasks}
        />
      ))}
      {looseTasks.length > 0 && (
        <MilestoneTree
          milestone={{ id: '_loose', title: 'Unassigned', description: 'Tasks without a milestone.' }}
          tasks={looseTasks}
          setTasks={setTasks}
        />
      )}
      {ms.length === 0 && looseTasks.length === 0 && (
        <div className="pm-plan-empty">No milestones or tasks yet.</div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------
// FilterModal
// ------------------------------------------------------------------
function FilterModal({
  filters, setFilters, onClose, projects,
}: {
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  onClose: () => void;
  projects: Project[];
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const usedCategories = [...new Set(projects.map((p) => p.category).filter(Boolean))] as string[];

  function toggleSet(field: 'status' | 'stage' | 'category', value: string) {
    setFilters((prev) => {
      const next = new Set(prev[field]);
      if (next.has(value)) next.delete(value); else next.add(value);
      return { ...prev, [field]: next };
    });
  }
  function setKey<K extends keyof Filters>(field: K, value: Filters[K]) {
    setFilters((prev) => ({ ...prev, [field]: value }));
  }

  const ql = q.trim().toLowerCase();
  const match = (s: string) => !ql || s.toLowerCase().includes(ql);

  const showStatus   = STATUS_OPTIONS.some((s) => match(s) || match('status'));
  const showStage    = STAGE_OPTIONS.some((s) => match(s) || match('stage'));
  const showCategory = usedCategories.some((c) => match(c) || match('category'));
  const showScores   = match('impact') || match('urgency') || match('effort') || match('score') || !ql;
  const showDate     = match('date') || match('planned') || match('due') || !ql;
  const showPin      = match('pin') || !ql;
  const nothing      = !showStatus && !showStage && !showCategory && !showScores && !showDate && !showPin;

  return (
    <div className="pm-modal-scrim" onMouseDown={onClose}>
      <div
        className="pm-modal pm-filter-modal"
        role="dialog"
        aria-label="Filter projects"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="pm-modal-head">
          <div className="pm-modal-title-row">
            <Icons.Filter size={14} />
            <h3>Filter</h3>
            <span className="pm-modal-sub">Narrow the project list.</span>
            <div className="spacer" />
            <button className="pm-modal-close" onClick={onClose} aria-label="Close">
              <Icons.Close size={14} />
            </button>
          </div>
          <div className="pm-modal-search">
            <Icons.Search size={13} />
            <input
              ref={inputRef} type="text" placeholder="Search filters…"
              value={q} onChange={(e) => setQ(e.target.value)}
            />
            {q && (
              <button className="pm-modal-search-x" onClick={() => setQ('')} aria-label="Clear">✕</button>
            )}
          </div>
        </div>

        <div className="pm-modal-body">
          {nothing && <div className="pm-modal-empty">No filters match "{q}".</div>}

          {showStatus && (
            <div className="pm-cols-group">
              <div className="pm-cols-group-head">Status</div>
              {STATUS_OPTIONS.map((s) => (
                <label key={s} className={'pm-cols-row' + (filters.status.has(s) ? ' is-on' : '')}>
                  <input type="checkbox" className="pm-check" checked={filters.status.has(s)} onChange={() => toggleSet('status', s)} />
                  <span className="pm-cols-label">{s.replace('_', ' ')}</span>
                  <span className="pm-cols-key">{s}</span>
                </label>
              ))}
            </div>
          )}

          {showStage && (
            <div className="pm-cols-group">
              <div className="pm-cols-group-head">Stage</div>
              {STAGE_OPTIONS.map((s) => (
                <label key={s} className={'pm-cols-row' + (filters.stage.has(s) ? ' is-on' : '')}>
                  <input type="checkbox" className="pm-check" checked={filters.stage.has(s)} onChange={() => toggleSet('stage', s)} />
                  <span className="pm-cols-label">{s}</span>
                  <span className="pm-cols-key">{s}</span>
                </label>
              ))}
            </div>
          )}

          {showCategory && usedCategories.length > 0 && (
            <div className="pm-cols-group">
              <div className="pm-cols-group-head">Category</div>
              {usedCategories.map((c) => (
                <label key={c} className={'pm-cols-row' + (filters.category.has(c) ? ' is-on' : '')}>
                  <input type="checkbox" className="pm-check" checked={filters.category.has(c)} onChange={() => toggleSet('category', c)} />
                  <span className="pm-cols-label">{c}</span>
                  <span className="pm-cols-key">{c.toLowerCase()}</span>
                </label>
              ))}
            </div>
          )}

          {showScores && (
            <div className="pm-cols-group">
              <div className="pm-cols-group-head">Scores</div>
              <FilterRange
                label="Min impact" value={filters.minImpact} min={1} max={10} step={1}
                resetValue={1} hue="check" onChange={(v) => setKey('minImpact', v)}
              />
              <FilterRange
                label="Min urgency" value={filters.minUrgency} min={1} max={10} step={1}
                resetValue={1} hue="warn" onChange={(v) => setKey('minUrgency', v)}
              />
              <FilterRange
                label="Max effort" value={filters.maxEffort} min={1} max={10} step={1}
                resetValue={10} hue="accent" onChange={(v) => setKey('maxEffort', v)}
              />
            </div>
          )}

          {showDate && (
            <div className="pm-cols-group">
              <div className="pm-cols-group-head">Planned completion</div>
              <div className="pm-filter-radio">
                {DUE_WINDOWS.map((o) => (
                  <button
                    key={o.id} type="button"
                    className={'pm-filter-radio-opt' + (filters.dueWindow === o.id ? ' is-on' : '')}
                    aria-pressed={filters.dueWindow === o.id}
                    onClick={() => setKey('dueWindow', o.id)}
                  >{o.label}</button>
                ))}
              </div>
            </div>
          )}

          {showPin && (
            <div className="pm-cols-group">
              <div className="pm-cols-group-head">Pinned</div>
              <div className="pm-filter-radio">
                {PIN_OPTIONS.map((o) => (
                  <button
                    key={o.id} type="button"
                    className={'pm-filter-radio-opt' + (filters.pinned === o.id ? ' is-on' : '')}
                    aria-pressed={filters.pinned === o.id}
                    onClick={() => setKey('pinned', o.id)}
                  >{o.label}</button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="pm-modal-foot">
          <span className="pm-modal-count">{countActiveFilters(filters)} active</span>
          <div className="spacer" />
          <button className="pm-modal-btn ghost" onClick={() => setFilters(DEFAULT_FILTERS)}>Reset</button>
          <button className="pm-modal-btn primary" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}

function FilterRange({
  label, value, min, max, step, resetValue, hue, onChange,
}: {
  label: string; value: number; min: number; max: number; step: number;
  resetValue: number; hue: 'warn' | 'check' | 'accent'; onChange: (v: number) => void;
}) {
  const active = value !== resetValue;
  const color  = hue === 'warn' ? 'var(--warn)' : hue === 'check' ? 'var(--check)' : 'var(--accent)';
  const pct    = (value - min) / (max - min) * 100;
  return (
    <div className={'pm-filter-range' + (active ? ' is-active' : '')}>
      <div className="pm-filter-range-head">
        <span className="pm-filter-range-l">{label}</span>
        <span className="pm-filter-range-v" style={{ color: active ? color : 'var(--ink-mute)' }}>
          {value} <span className="sub">/ {max}</span>
        </span>
        {active && (
          <button className="pm-filter-range-reset" onClick={() => onChange(resetValue)} title="Reset">↺</button>
        )}
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ '--pct': pct + '%', '--c': color } as React.CSSProperties}
      />
    </div>
  );
}

// ------------------------------------------------------------------
// AIRail — collapsible weight sliders
// ------------------------------------------------------------------
function AIRail({
  projects, weights, setWeights, onClose,
}: {
  projects: ScoredProject[];
  weights: ProjectScoringWeights;
  setWeights: (w: ProjectScoringWeights) => void;
  onClose: () => void;
}) {
  const overdue = projects.filter((p) => p.target_date && daysFromNow(p.target_date)! < 0).length;
  const top     = projects.slice(0, 3);

  return (
    <aside className="pm-plan-rail">
      <div className="pm-plan-rail-head">
        <div className="pm-plan-rail-title">
          <Icons.Spark size={14} /> <span>Side rail</span>
        </div>
        <button className="pm-plan-rail-close" onClick={onClose} aria-label="Close">
          <Icons.Close size={14} />
        </button>
      </div>

      <div className="pm-plan-rail-section">
        <h4>Weights</h4>
        <p className="lede">Tune the formula. Re-ranks instantly.</p>
        {([
          { k: 'impact' as const,   l: 'Impact' },
          { k: 'urgency' as const,  l: 'Urgency' },
          { k: 'deadline' as const, l: 'Deadline' },
          { k: 'effort' as const,   l: 'Effort divisor' },
        ] as Array<{ k: keyof ProjectScoringWeights; l: string }>).map(({ k, l }) => (
          <div className="pm-weight-row" key={k}>
            <div className="label-row">
              <span className="l">{l}</span>
              <span className="v">×{weights[k].toFixed(2)}</span>
            </div>
            <input
              type="range" min="0.25" max="3" step="0.25" value={weights[k]}
              onChange={(e) => setWeights({ ...weights, [k]: Number(e.target.value) })}
            />
          </div>
        ))}
        <div className="pm-formula">priority = (impact × urgency × deadline) / effort</div>
        <button
          className="btn ghost pm-weights-reset-btn"
          onClick={() => setWeights({ impact: 1, urgency: 1, effort: 1, deadline: 1 })}
        >
          <Icons.Refresh size={13} /> Reset to 1.00
        </button>
      </div>

      <div className="pm-plan-rail-section">
        <h4>Overview</h4>
        {top[0] && (
          <p className="pm-plan-rail-prose">
            Top-ranked: <em>{top[0].name}</em>.
          </p>
        )}
        <p className="pm-plan-rail-prose">
          {overdue > 0
            ? `${overdue} project${overdue > 1 ? 's have' : ' has'} slipped past planned date.`
            : 'Nothing has slipped its planned date yet.'}
        </p>
      </div>

      {/* Claude's read — wired to /api/ai/plan when INSIGHTS_ENABLED */}
      {INSIGHTS_ENABLED && (
        <div className="pm-plan-rail-section">
          <h4>Claude&apos;s read</h4>
          <PlanInsights />
        </div>
      )}
    </aside>
  );
}

// ------------------------------------------------------------------
// SortHead — column header with drag-reorder + sort; module-level to
// avoid remounting on every Spreadsheet render.
// ------------------------------------------------------------------
function SortHead({
  id, colReorder, sortBy, sortDir, toggleSort,
}: {
  id: ColId;
  colReorder: DragState;
  sortBy: string;
  sortDir: 'asc' | 'desc';
  toggleSort: (field: string) => void;
}) {
  const def = COL_LABELS[id];
  if (!def) return null;
  const active    = sortBy === id;
  const isColDrag = colReorder.dragId === id;
  const dropLeft  = colReorder.overId === id && colReorder.overEdge === 'left';
  const dropRight = colReorder.overId === id && colReorder.overEdge === 'right';
  return (
    <div
      className={
        'pm-plan-th col-drag' +
        (active ? ' is-active' : '') +
        (isColDrag ? ' is-dragging' : '') +
        (dropLeft ? ' drop-left' : '') +
        (dropRight ? ' drop-right' : '')
      }
      style={{ textAlign: def.align }}
      draggable
      onDragStart={(e) => colReorder.onDragStart(e, id)}
      onDragOver={(e) => colReorder.onDragOver(e, id)}
      onDragLeave={colReorder.onDragLeave}
      onDrop={(e) => colReorder.onDrop(e, id)}
      onDragEnd={colReorder.onDragEnd}
      title="Drag to re-order · click to sort"
    >
      <button type="button" className="pm-plan-th-btn" onClick={() => toggleSort(id)}>
        <span className="pm-plan-th-grip" aria-hidden><Icons.GripV size={10} /></span>
        <span>{def.label}</span>
        {active && <span className="pm-plan-th-arrow">{sortDir === 'asc' ? '↑' : '↓'}</span>}
      </button>
    </div>
  );
}

// ------------------------------------------------------------------
// Spreadsheet — main table
// ------------------------------------------------------------------
function Spreadsheet({
  projects, tasks, milestones, setTasks, setProjects,
  expanded, toggleExpanded,
  collapsedRows, toggleCollapsed, toggleCollapseAll,
  colOrder, colReorder,
  reorder,
  sortBy, sortDir, toggleSort,
}: {
  projects: ScoredProject[];
  tasks: Task[];
  milestones: Milestone[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  expanded: Set<string>;
  toggleExpanded: (id: string) => void;
  collapsedRows: Set<string>;
  toggleCollapsed: (id: string) => void;
  toggleCollapseAll: (ids: string[]) => void;
  colOrder: ColId[];
  colReorder: DragState;
  reorder: DragState;
  sortBy: string;
  sortDir: 'asc' | 'desc';
  toggleSort: (field: string) => void;
}) {
  const gridTemplate = useMemo(
    () => LEFT_RAIL + ' ' + colOrder.map((id) => COL_WIDTHS[id]).join(' '),
    [colOrder],
  );

  // Persist a single field update with optimistic rollback.
  // prev captured inside updater to avoid stale-closure on rapid edits.
  async function persistUpdate(id: string, patch: UpdateProjectInput) {
    let prev: Project | undefined;
    setProjects((ps) => { prev = ps.find((p) => p.id === id); return ps.map((p) => p.id === id ? { ...p, ...patch } : p); });
    try {
      await updateProject(id, patch);
    } catch (err) {
      console.error('Failed to update project:', err);
      setProjects((ps) => ps.map((p) => (p.id === id && prev) ? prev : p));
    }
  }

  function renderCell(p: ScoredProject, colId: ColId, tier: 'high' | 'medium' | 'low', taskCt: number, msCt: number) {
    const dl = dueLabel(p.target_date);
    switch (colId) {
      case 'name':
        return (
          <div className="pm-plan-cell main">
            <div className="pm-plan-main-top">
              <EditableCell
                className="pm-plan-name"
                value={p.name}
                onCommit={(v) => persistUpdate(p.id, { name: v as string })}
                ariaLabel="Project name"
              />
              <button
                type="button"
                className={'pm-plan-pin-btn' + (p.pinned ? ' is-pinned' : '')}
                title={p.pinned ? 'Unpin project' : 'Pin to top'}
                onClick={() => persistUpdate(p.id, { pinned: !p.pinned })}
              >📌</button>
              <span className="pm-plan-tags">
                <StatusPill value={p.status} />
                {p.category && <span className="pm-plan-cat-chip">{p.category}</span>}
                <span className="pm-plan-tag-count">
                  <span className="pm-plan-tag-mile" title={`${msCt} milestone${msCt === 1 ? '' : 's'}`}>
                    <Icons.Flag size={10} /><span>{msCt}</span>
                  </span>
                  <span className="pm-plan-tag-task" title={`${taskCt} task${taskCt === 1 ? '' : 's'}`}>
                    <Icons.Tasks size={10} /><span>{taskCt}</span>
                  </span>
                </span>
              </span>
            </div>
            <div className="pm-plan-main-desc">
              <span className="pm-plan-label">Description</span>
              <EditableCell
                type="textarea" className="pm-plan-desc"
                value={p.description}
                onCommit={(v) => persistUpdate(p.id, { description: v as string })}
                placeholder="Add a short description…"
              />
            </div>
            <div className="pm-plan-main-desc">
              <span className="pm-plan-label">Goal</span>
              <EditableCell
                type="textarea" className="pm-plan-goal"
                value={p.goal}
                onCommit={(v) => persistUpdate(p.id, { goal: v as string })}
                placeholder="What does success look like?"
              />
            </div>
          </div>
        );

      case 'impact':
        return (
          <div className="pm-plan-cell num">
            <ScoreCell
              value={p.impact} hue="check" label="Impact 1-10"
              onCommit={(v) => persistUpdate(p.id, { impact: v as number | null })}
            />
          </div>
        );

      case 'urgency':
        return (
          <div className="pm-plan-cell num">
            <ScoreCell
              value={p.urgency_score} hue="warn" label="Urgency 1-10"
              onCommit={(v) => persistUpdate(p.id, { urgency_score: v as number | null })}
            />
          </div>
        );

      case 'deadline':
        return (
          <div className="pm-plan-cell num">
            <EditableCell
              type="date" value={p.target_date}
              onCommit={(v) => persistUpdate(p.id, { target_date: v as string | null })}
              ariaLabel="Planned completion date"
              className="pm-plan-date"
            >
              {p.target_date ? (
                <span className={'pm-plan-date-val' + (dl?.tone === 'warn' ? ' warn' : '')}>
                  <span>{formatDate(p.target_date, { short: true })}</span>
                  {dl && <span className="pm-plan-date-rel">{dl.label}</span>}
                </span>
              ) : (
                <span className="pm-cell-empty">set date</span>
              )}
            </EditableCell>
          </div>
        );

      case 'effort':
        return (
          <div className="pm-plan-cell num">
            <ScoreCell
              value={p.effort_score} hue="accent" label="Effort 1-10"
              onCommit={(v) => persistUpdate(p.id, { effort_score: v as number | null })}
            />
          </div>
        );

      case 'priority':
        return (
          <div className="pm-plan-cell num right">
            <PriorityCell value={p._priority} tier={tier} />
          </div>
        );

      default: return null;
    }
  }

  const allCollapsed = projects.length > 0 && projects.every((p) => collapsedRows.has(p.id));

  return (
    <div className="pm-plan-sheet">
      <div className="pm-plan-sheet-scroll">
        {/* Header */}
        <div className="pm-plan-sheet-head" style={{ gridTemplateColumns: gridTemplate }}>
          <button
            type="button"
            className="pm-plan-th coll pm-plan-th-collapse-all"
            onClick={() => toggleCollapseAll(projects.map((p) => p.id))}
            title={allCollapsed ? 'Expand all rows' : 'Collapse all rows'}
          >
            {allCollapsed ? <Icons.Plus size={12} /> : <Icons.Minus size={12} />}
          </button>
          <div className="pm-plan-th drag" aria-hidden />
          <div className="pm-plan-th chev" aria-hidden />
          {colOrder.map((id) => (
            <SortHead key={id} id={id} colReorder={colReorder} sortBy={sortBy} sortDir={sortDir} toggleSort={toggleSort} />
          ))}
        </div>

        {/* Body */}
        <div className="pm-plan-sheet-body">
          {projects.map((p) => {
            const open      = expanded.has(p.id);
            const collapsed = collapsedRows.has(p.id);
            const tier      = projectPriorityTier(p._priority);
            const taskCt    = tasks.filter((t) => t.project_id === p.id).length;
            const msCt      = milestones.filter((m) => m.project_id === p.id).length;

            const dropTop = reorder.overId === p.id && reorder.overEdge === 'top';
            const dropBot = reorder.overId === p.id && reorder.overEdge === 'bottom';
            const isDrag  = reorder.dragId === p.id;

            const rowClass =
              'pm-plan-row' +
              (open && !collapsed ? ' is-open' : '') +
              (collapsed ? ' is-collapsed' : '') +
              (isDrag ? ' is-dragging' : '') +
              (dropTop ? ' drop-top' : '') +
              (dropBot ? ' drop-bottom' : '') +
              (p.pinned ? ' is-pinned' : '');

            /* --- Collapsed one-liner --- */
            if (collapsed) {
              return (
                <div
                  key={p.id}
                  className={rowClass}
                  draggable
                  onDragStart={(e) => reorder.onDragStart(e, p.id)}
                  onDragOver={(e) => reorder.onDragOver(e, p.id)}
                  onDragLeave={reorder.onDragLeave}
                  onDrop={(e) => reorder.onDrop(e, p.id)}
                  onDragEnd={reorder.onDragEnd}
                >
                  <div className="pm-plan-collapsed-row">
                    <button
                      type="button"
                      className="pm-plan-collapse-btn"
                      onClick={() => toggleCollapsed(p.id)}
                      title="Expand row"
                    >
                      <Icons.Plus size={12} />
                    </button>
                    <span className="pm-plan-collapsed-name">{p.name}</span>
                    <button
                      type="button"
                      className={'pm-plan-pin-btn' + (p.pinned ? ' is-pinned' : '')}
                      title={p.pinned ? 'Unpin project' : 'Pin to top'}
                      onClick={() => persistUpdate(p.id, { pinned: !p.pinned })}
                    >📌</button>
                    <StatusPill value={p.status} />
                    <span className="pm-plan-collapsed-meta">
                      <span className="pm-plan-tag-mile">
                        <Icons.Flag size={10} /><span>{msCt}</span>
                      </span>
                      <span className="pm-plan-tag-task">
                        <Icons.Tasks size={10} /><span>{taskCt}</span>
                      </span>
                    </span>
                    <div className="pm-plan-collapsed-spacer" />
                    <PriorityCell value={p._priority} tier={tier} />
                  </div>
                </div>
              );
            }

            /* --- Full row --- */
            return (
              <div
                key={p.id}
                className={rowClass}
                draggable
                onDragStart={(e) => reorder.onDragStart(e, p.id)}
                onDragOver={(e) => reorder.onDragOver(e, p.id)}
                onDragLeave={reorder.onDragLeave}
                onDrop={(e) => reorder.onDrop(e, p.id)}
                onDragEnd={reorder.onDragEnd}
              >
                <div className="pm-plan-cells" style={{ gridTemplateColumns: gridTemplate }}>
                  <button
                    type="button"
                    className="pm-plan-cell coll"
                    onClick={() => toggleCollapsed(p.id)}
                    title="Collapse row"
                  >
                    <Icons.Minus size={12} />
                  </button>
                  <div className="pm-plan-cell drag" title="Drag to reorder">
                    <Icons.GripV size={14} />
                  </div>
                  <button
                    className={'pm-plan-cell chev ' + (open ? 'is-open' : '')}
                    onClick={() => toggleExpanded(p.id)}
                    aria-expanded={open}
                    aria-label={open ? 'Collapse milestones' : 'Expand milestones'}
                  >
                    <Icons.Chevron size={12} />
                  </button>
                  {colOrder.map((id) => (
                    <React.Fragment key={id}>{renderCell(p, id, tier, taskCt, msCt)}</React.Fragment>
                  ))}
                </div>

                {open && (
                  <div className="pm-plan-row-expand">
                    <div className="pm-plan-notes">
                      <span className="pm-plan-label">Impact notes</span>
                      <EditableCell
                        type="textarea"
                        value={p.impact_notes}
                        onCommit={(v) => persistUpdate(p.id, { impact_notes: v as string | null })}
                        placeholder="Why this scores where it does…"
                        className="pm-plan-impact-notes"
                      />
                    </div>
                    <ProjectExpansion
                      project={p}
                      tasks={tasks}
                      milestones={milestones}
                      setTasks={setTasks}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------
// PlannerContent — page shell + data loading
// ------------------------------------------------------------------
function PlannerContent() {
  const [projects, setProjects]   = useState<Project[]>([]);
  const [tasks, setTasks]         = useState<Task[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState<string | null>(null);

  const [weights, setWeights]     = useState<ProjectScoringWeights>(DEFAULT_WEIGHTS);
  const [sortBy, setSortBy]       = useState('priority');
  const [sortDir, setSortDir]     = useState<'asc' | 'desc'>('desc');
  const [expanded, setExpanded]   = useState<Set<string>>(new Set());
  const [collapsedRows, setCollapsedRows] = useState<Set<string>>(new Set());
  const [colOrder, setColOrder]   = useState<ColId[]>([...DEFAULT_COL_ORDER]);
  const [filters, setFilters]     = useState<Filters>(DEFAULT_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [aiRailOpen, setAiRailOpen] = useState(false);

  // Load all data on mount — active flag prevents stale response from setting state after unmount
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [ps, ts] = await Promise.all([getProjects(), getTasks()]);
        if (!active) return;
        setProjects(ps);
        setTasks(ts);
        // Load all milestones in parallel per project
        const allMs = await Promise.all(ps.map((p) => getMilestones(p.id)));
        if (!active) return;
        setMilestones(allMs.flat());
      } catch (err) {
        if (!active) return;
        console.error('Failed to load planner data:', err);
        setError('Failed to load. Please refresh.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, []);

  // Attach priority score to each project
  const scoredProjects = useMemo<ScoredProject[]>(
    () => projects.map((p) => ({ ...p, _priority: computeProjectPriority(p, weights) })),
    [projects, weights],
  );

  const filtered = useMemo(() => applyFilters(scoredProjects, filters) as ScoredProject[], [scoredProjects, filters]);
  const sorted   = useMemo(() => sortProjects(filtered, sortBy, sortDir), [filtered, sortBy, sortDir]);

  const activeFilterCount = countActiveFilters(filters);

  // Row drag-reorder: persist plan_position for each project
  const reorder = useRowReorder<ScoredProject>(sorted, async (next) => {
    const updated = next.map((p, i) => ({ ...p, plan_position: i }));
    setProjects((prev) =>
      prev.map((p) => {
        const found = updated.find((u) => u.id === p.id);
        return found ? { ...p, plan_position: found.plan_position } : p;
      }),
    );
    setSortBy('manual');
    // Persist positions — individual failures swallowed; divergence is cosmetic and self-corrects on reload
    await Promise.all(
      updated.map((p) => updateProject(p.id, { plan_position: p.plan_position }).catch(console.error)),
    );
  });

  // Column drag-reorder: local only
  const colItems  = useMemo(() => colOrder.map((id) => ({ id })), [colOrder]);
  const colReorder = useRowReorder(colItems, (next) => setColOrder(next.map((x) => x.id as ColId)), 'x');

  function toggleExpanded(id: string) {
    setExpanded((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  }
  function toggleCollapsed(id: string) {
    setCollapsedRows((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  }
  function toggleCollapseAll(ids: string[]) {
    setCollapsedRows((prev) => {
      const anyOpen = ids.some((id) => !prev.has(id));
      if (anyOpen) return new Set(ids);
      const n = new Set(prev);
      ids.forEach((id) => n.delete(id));
      return n;
    });
  }
  function toggleSort(field: string) {
    if (sortBy === field) setSortDir((d) => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(field); setSortDir(field === 'deadline' || field === 'effort' || field === 'name' ? 'asc' : 'desc'); }
  }

  if (loading) return <div className="pm-empty">Loading planner…</div>;
  if (error)   return <div className="pm-empty" style={{ color: 'var(--warn)' }}>{error}</div>;

  return (
    <div className={'pm-plan-v2' + (aiRailOpen ? ' has-rail' : '')}>
      {/* Page header */}
      <div className="pm-page-head" data-screen-label="Planning">
        <div>
          <h1>Planning</h1>
          <p className="pm-page-lede">
            Score each project, set a planned completion, and let priority sort itself. Drag to override.
          </p>
        </div>
        <div className="pm-page-actions">
          <button
            className={'pm-toolbtn' + (activeFilterCount > 0 ? ' is-active' : '')}
            onClick={() => setFilterOpen(true)}
            title="Filter projects"
          >
            <Icons.Filter size={13} />
            <span>Filter</span>
            {activeFilterCount > 0 && <span className="pm-toolbtn-value">{activeFilterCount}</span>}
          </button>
          <button
            className={'pm-toolbtn' + (aiRailOpen ? ' is-active' : '')}
            onClick={() => setAiRailOpen((o) => !o)}
            title="Toggle weight sliders"
          >
            <Icons.Spark size={13} />
            <span>Weights</span>
          </button>
        </div>
      </div>

      {/* Subhead stats */}
      <div className="pm-page-subhead">
        <span>
          {sorted.length}
          {filtered.length !== projects.length ? ` of ${projects.length}` : ''}
          {' project'}{sorted.length === 1 ? '' : 's'}
        </span>
        <span className="sep">·</span>
        <span>{filtered.filter((p) => p.status === 'active').length} active</span>
        <span className="sep">·</span>
        <span className="pm-subhead-sort">
          sort: {sortBy}{sortBy !== 'manual' && ' ' + (sortDir === 'asc' ? '↑' : '↓')}
        </span>
        {sortBy === 'manual' && (
          <>
            <span className="sep">·</span>
            <button className="pm-link-btn" onClick={() => { setSortBy('priority'); setSortDir('desc'); }}>
              ↺ recompute from priority
            </button>
          </>
        )}
        {activeFilterCount > 0 && (
          <>
            <span className="sep">·</span>
            <button className="pm-link-btn" onClick={() => setFilters(DEFAULT_FILTERS)}>
              clear filters
            </button>
          </>
        )}
      </div>

      {/* Main content + optional rail */}
      <div className="pm-plan-shell">
        <div className="pm-plan-main">
          {sorted.length === 0 ? (
            <div className="pm-plan-no-results">
              <div className="pm-plan-no-results-glyph">∅</div>
              <p>No projects match the current filters.</p>
              <button className="pm-modal-btn ghost" onClick={() => setFilters(DEFAULT_FILTERS)}>
                Reset filters
              </button>
            </div>
          ) : (
            <Spreadsheet
              projects={sorted}
              tasks={tasks}
              milestones={milestones}
              setTasks={setTasks}
              setProjects={setProjects}
              expanded={expanded}
              toggleExpanded={toggleExpanded}
              collapsedRows={collapsedRows}
              toggleCollapsed={toggleCollapsed}
              toggleCollapseAll={toggleCollapseAll}
              colOrder={colOrder}
              colReorder={colReorder}
              reorder={reorder}
              sortBy={sortBy}
              sortDir={sortDir}
              toggleSort={toggleSort}
            />
          )}
        </div>

        {aiRailOpen && (
          <AIRail
            projects={sorted}
            weights={weights}
            setWeights={setWeights}
            onClose={() => setAiRailOpen(false)}
          />
        )}
      </div>

      {filterOpen && (
        <FilterModal
          filters={filters}
          setFilters={setFilters}
          onClose={() => setFilterOpen(false)}
          projects={projects}
        />
      )}
    </div>
  );
}

// ------------------------------------------------------------------
// Page export
// ------------------------------------------------------------------
export default function PlannerPage() {
  return (
    <Suspense fallback={<div className="pm-empty">Loading…</div>}>
      <PlannerContent />
    </Suspense>
  );
}
