'use client';

import { useState, useRef, useEffect } from 'react';
import type { TaskStatus, Project } from '@task-tree/shared';
import { Icons } from '@/components/shell/Icons';
import { CustomDropdown } from '@/components/shell/CustomDropdown';
import { LABELS } from '@/lib/labels';
import { projectColor } from '@/components/shell/project-color';

// Status values shown as chip filters (excludes archived)
const STATUS_COLUMNS: TaskStatus[] = ['not_started', 'in_progress', 'blocked', 'complete'];

// Status dot color — mirrors prototype's statusDotColor
function statusDotColor(status: TaskStatus): string {
  if (status === 'not_started') return 'var(--ready)';
  if (status === 'in_progress') return 'var(--accent)';
  if (status === 'blocked') return 'var(--warn)';
  if (status === 'complete') return 'var(--check)';
  return 'var(--ink-mute)';
}

export type ViewMode = 'list' | 'tree' | 'kanban';

export interface SortOption {
  id: string;
  label: string;
}

export const SORT_OPTIONS: SortOption[] = [
  { id: 'manual',     label: 'Manual order' },
  { id: 'due_date',   label: 'Due date' },
  { id: 'urgency',    label: 'Urgency' },
  { id: 'status',     label: 'Status' },
  { id: 'progress',   label: 'Progress' },
  { id: 'title',      label: 'Title (A–Z)' },
  { id: 'updated_at', label: 'Last updated' },
  { id: 'created_at', label: 'Created date' },
];

export interface DueFilterOption {
  id: string;
  label: string;
}

export const DUE_FILTERS: DueFilterOption[] = [
  { id: 'all',        label: 'Any due date' },
  { id: 'overdue',    label: 'Overdue' },
  { id: 'today',      label: 'Due today' },
  { id: 'this_week',  label: 'Due this week' },
  { id: 'this_month', label: 'Due this month' },
  { id: 'no_date',    label: 'No due date' },
];

export interface TasksToolbarProps {
  // View
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  // Search
  query: string;
  setQuery: (q: string) => void;
  // Filters
  statusFilter: Set<TaskStatus>;
  setStatusFilter: (s: Set<TaskStatus>) => void;
  projectFilter: string;
  setProjectFilter: (p: string) => void;
  dueFilter: string;
  setDueFilter: (d: string) => void;
  // Sort
  sort: string;
  setSort: (s: string) => void;
  sortDir: 'asc' | 'desc';
  setSortDir: (d: 'asc' | 'desc') => void;
  // Data
  projects: Project[];
}

export default function TasksToolbar({
  viewMode, setViewMode,
  query, setQuery,
  statusFilter, setStatusFilter,
  projectFilter, setProjectFilter,
  dueFilter, setDueFilter,
  sort, setSort,
  sortDir, setSortDir,
  projects,
}: TasksToolbarProps) {
  const sortAnchorRef = useRef<HTMLDivElement>(null);
  // Sort popover is internal to the toolbar
  const [sortOpen, setSortOpen] = useState(false);

  // Active filter count for the "Clear" chip
  const activeFilterCount =
    statusFilter.size +
    (projectFilter !== 'all' ? 1 : 0) +
    (dueFilter !== 'all' ? 1 : 0) +
    (query.trim() ? 1 : 0);

  const currentSort = SORT_OPTIONS.find((o) => o.id === sort) || SORT_OPTIONS[0];

  // Close sort popover on outside-click / Escape
  useEffect(() => {
    if (!sortOpen) return;
    function onClick(e: MouseEvent) {
      if (sortAnchorRef.current?.contains(e.target as Node)) return;
      setSortOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setSortOpen(false);
    }
    window.addEventListener('mousedown', onClick);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [sortOpen]);

  function toggleStatusFilter(s: TaskStatus) {
    const next = new Set(statusFilter);
    if (next.has(s)) next.delete(s);
    else next.add(s);
    setStatusFilter(next);
  }

  function clearAllFilters() {
    setStatusFilter(new Set());
    setProjectFilter('all');
    setDueFilter('all');
    setQuery('');
  }

  const projectOptions = [
    { value: 'all', label: 'All projects' },
    ...projects.map((p) => ({ value: p.id, label: p.name, dot: projectColor(p.id) })),
  ];

  return (
    <div className="pm-toolbar is-stacked">
      {/* Row 1 — display mode + clear filters */}
      <div className="pm-toolbar-row">
        <span className="pm-row-label">Display</span>
        <div className="pm-seg" role="group" aria-label="View mode">
          <button aria-pressed={viewMode === 'list'} onClick={() => setViewMode('list')}>
            <Icons.List size={13} /> List
          </button>
          <button aria-pressed={viewMode === 'tree'} onClick={() => setViewMode('tree')}>
            <Icons.Tree size={13} /> Tree
          </button>
          <button aria-pressed={viewMode === 'kanban'} onClick={() => setViewMode('kanban')}>
            <Icons.Kanban size={13} /> Kanban
          </button>
        </div>
        <div className="spacer" />
        {activeFilterCount > 0 && (
          <button
            className="pm-chip"
            onClick={clearAllFilters}
            style={{ color: 'var(--warn)' }}
          >
            Clear filters ({activeFilterCount})
            <span className="pm-chip-x">✕</span>
          </button>
        )}
      </div>

      {/* Row 2 — search, project, due-date, sort */}
      <div className="pm-toolbar-row">
        <span className="pm-row-label">Find</span>
        <input
          type="text"
          className="pm-input"
          placeholder="Search tasks…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ minWidth: 200, flex: '1 1 220px', maxWidth: 320 }}
        />

        <CustomDropdown
          ariaLabel="Filter by project"
          value={projectFilter}
          onChange={setProjectFilter}
          options={projectOptions}
        />

        <CustomDropdown
          ariaLabel="Filter by due date"
          value={dueFilter}
          onChange={setDueFilter}
          options={DUE_FILTERS.map((d) => ({ value: d.id, label: d.label }))}
        />

        <div className="spacer" />

        <div className="pm-sort-anchor" ref={sortAnchorRef}>
          <button
            className={'pm-toolbtn ' + (sort !== 'manual' ? 'is-active' : '')}
            aria-pressed={sortOpen}
            aria-haspopup="true"
            onClick={() => setSortOpen((o) => !o)}
          >
            <Icons.Sort size={13} />
            Sort
            <span className="pm-toolbtn-value">
              {currentSort.label}
              {sort !== 'manual' ? (sortDir === 'desc' ? ' ↓' : ' ↑') : ''}
            </span>
          </button>
          {sortOpen && (
            <div className="pm-sort-popover" role="dialog" aria-label="Sort tasks">
              <div className="pm-sort-head">
                <span className="label">Sort tasks by</span>
                <div className="dir" role="group" aria-label="Sort direction">
                  <button aria-pressed={sortDir === 'asc'} onClick={() => setSortDir('asc')}>Asc</button>
                  <button aria-pressed={sortDir === 'desc'} onClick={() => setSortDir('desc')}>Desc</button>
                </div>
              </div>
              {SORT_OPTIONS.map((o) => (
                <button
                  key={o.id}
                  className="pm-sort-option"
                  aria-pressed={sort === o.id}
                  onClick={() => { setSort(o.id); setSortOpen(false); }}
                >
                  <span>{o.label}</span>
                  <span className="check">✓</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Row 3 — status chip filters (hidden in Kanban) */}
      {viewMode !== 'kanban' && (
        <div className="pm-toolbar-row">
          <span className="pm-row-label">Status</span>
          {STATUS_COLUMNS.map((s) => (
            <button
              key={s}
              className="pm-chip"
              aria-pressed={statusFilter.has(s)}
              onClick={() => toggleStatusFilter(s)}
            >
              <span className="pm-chip-dot" style={{ background: statusDotColor(s) }} />
              {LABELS.status[s]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
