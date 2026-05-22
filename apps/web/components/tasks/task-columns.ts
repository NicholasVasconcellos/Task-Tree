// Column registry, defaults, and localStorage helpers for the List view.
// SSR-safe: all localStorage access is guarded by typeof window.

import type { Task, Project } from '@task-tree/shared';
import { formatDate, relativeTime } from '@/lib/format';

export const COLUMN_STORAGE_KEY = 'tt:tasks:columns:v1';
export const COLUMN_WIDTH_STORAGE_KEY = 'tt:tasks:columnWidths:v1';
export const COLUMN_MIN_WIDTH = 60;

// Context passed from TaskListView to static cell helpers
export interface ColCtx {
  projects: Project[];
  allTasks: Task[];
}

// Which shell component (or plain rendering) the list view uses for this column
export type RenderType =
  | 'title'
  | 'status'
  | 'urgency'
  | 'due_date'
  | 'progress'
  | 'project_id'
  | 'plain';

export interface ColDef {
  key: string;
  label: string;
  width: number | null;     // default pixel width; null → CSS auto
  locked?: boolean;         // locked columns can't be removed (title only)
  group: string;
  tdClass?: string;
  renderType: RenderType;
}

// Registry mirrors the prototype's COLUMN_REGISTRY, one entry per Task property.
export const COLUMN_REGISTRY: ColDef[] = [
  { key: 'title',       label: 'Task',        width: null, locked: true, group: 'Content',   tdClass: 'pm-cell-title', renderType: 'title'      },
  { key: 'status',      label: 'Status',      width: 130,               group: 'Workflow',                            renderType: 'status'     },
  { key: 'urgency',     label: 'Urgency',     width: 100,               group: 'Workflow',                            renderType: 'urgency'    },
  { key: 'due_date',    label: 'Due',         width: 130,               group: 'Dates',                               renderType: 'due_date'   },
  { key: 'progress',    label: 'Progress',    width: 140,               group: 'Workflow',                            renderType: 'progress'   },
  { key: 'project_id',  label: 'Project',     width: 150,               group: 'Relations',                           renderType: 'project_id' },
  { key: 'milestone_id',label: 'Milestone',   width: 150,               group: 'Relations',                           renderType: 'plain'      },
  { key: 'parent_id',   label: 'Parent',      width: 170,               group: 'Relations',                           renderType: 'plain'      },
  { key: 'expected_hours', label: 'Expected', width: 90,                group: 'Effort',                              renderType: 'plain'      },
  { key: 'actual_hours', label: 'Actual',     width: 90,                group: 'Effort',                              renderType: 'plain'      },
  { key: 'start_date',  label: 'Start',       width: 110,               group: 'Dates',                               renderType: 'plain'      },
  { key: 'completed_at',label: 'Completed',   width: 130,               group: 'Dates',                               renderType: 'plain'      },
  { key: 'created_at',  label: 'Created',     width: 120,               group: 'Dates',                               renderType: 'plain'      },
  { key: 'updated_at',  label: 'Updated',     width: 120,               group: 'Dates',                               renderType: 'plain'      },
  { key: 'position',    label: '#',           width: 60,                group: 'Meta',                                renderType: 'plain'      },
  { key: 'id',          label: 'ID',          width: 100,               group: 'Meta',                                renderType: 'plain'      },
  { key: 'description', label: 'Description', width: 320,               group: 'Content',                             renderType: 'plain'      },
];

export const DEFAULT_COLUMNS = ['title', 'status', 'urgency', 'due_date', 'progress', 'project_id'];

// Resolve column width: override > registry default > undefined (CSS auto)
export function widthFor(col: ColDef, widths: Record<string, number>): number | undefined {
  const override = widths[col.key];
  if (typeof override === 'number' && override > 0) return override;
  return col.width ?? undefined;
}

// Load saved column order; validates/heals the array. SSR-safe.
export function loadColumnPref(): string[] {
  if (typeof window === 'undefined') return DEFAULT_COLUMNS.slice();
  try {
    const raw = localStorage.getItem(COLUMN_STORAGE_KEY);
    if (!raw) return DEFAULT_COLUMNS.slice();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_COLUMNS.slice();
    const valid = (parsed as string[]).filter((k) => COLUMN_REGISTRY.some((c) => c.key === k));
    // Ensure locked columns are always present
    COLUMN_REGISTRY.forEach((c) => { if (c.locked && !valid.includes(c.key)) valid.unshift(c.key); });
    return valid.length ? valid : DEFAULT_COLUMNS.slice();
  } catch {
    return DEFAULT_COLUMNS.slice();
  }
}

export function saveColumnPref(columns: string[]): void {
  if (typeof window === 'undefined') return;
  try { localStorage.setItem(COLUMN_STORAGE_KEY, JSON.stringify(columns)); } catch { /* no-op */ }
}

export function loadColumnWidths(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(COLUMN_WIDTH_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Record<string, number>;
  } catch {
    return {};
  }
}

export function saveColumnWidths(widths: Record<string, number>): void {
  if (typeof window === 'undefined') return;
  try { localStorage.setItem(COLUMN_WIDTH_STORAGE_KEY, JSON.stringify(widths)); } catch { /* no-op */ }
}

// Plain-text cell renderer for non-component columns (used in TaskListView).
// Returns a formatted string, or null if missing.
export function plainCellValue(key: string, task: Task, ctx: ColCtx): string | null {
  switch (key) {
    case 'parent_id': {
      const p = ctx.allTasks.find((x) => x.id === task.parent_id);
      return p ? p.title : null;
    }
    case 'expected_hours': return task.expected_hours != null ? `${task.expected_hours}h` : '0h';
    case 'actual_hours':   return task.actual_hours != null ? `${task.actual_hours}h` : '0h';
    case 'start_date':     return formatDate(task.start_date);
    case 'completed_at':   return relativeTime(task.completed_at);
    case 'created_at':     return relativeTime(task.created_at);
    case 'updated_at':     return relativeTime(task.updated_at);
    case 'position':       return task.position != null ? String(task.position) : '—';
    case 'id':             return task.id;
    case 'description':    return task.description ?? null;
    case 'milestone_id':   return task.milestone_id ?? null;
    default:               return null;
  }
}
