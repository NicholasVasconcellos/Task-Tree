'use client';

import { useState, useEffect, useRef } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Task, Project } from '@task-tree/shared';
import { Icons } from '@/components/shell/Icons';
import { StatusPill } from '@/components/shell/StatusPill';
import { UrgencyPill } from '@/components/shell/UrgencyPill';
import { DueIndicator } from '@/components/shell/DueIndicator';
import { ProgressMini } from '@/components/shell/ProgressMini';
import { ProjectChip } from '@/components/shell/ProjectChip';
import ColumnsModal from './ColumnsModal';
import {
  COLUMN_REGISTRY,
  COLUMN_MIN_WIDTH,
  DEFAULT_COLUMNS,
  loadColumnPref,
  saveColumnPref,
  loadColumnWidths,
  saveColumnWidths,
  widthFor,
  plainCellValue,
  type ColDef,
} from './task-columns';

export interface TaskListViewProps {
  tasks: Task[];           // already filtered + sorted
  projects: Project[];
  manualSort: boolean;     // true when sort === "manual" (enables row drag-reorder)
  onOpenDetail: (id: string) => void;
  onToggleStatus: (task: Task) => void;
  onReorder: (orderedTaskIds: string[]) => void;
}

// ---------- sortable row ----------

interface SortableRowProps {
  task: Task;
  activeCols: ColDef[];
  projects: Project[];
  allTasks: Task[];
  manualSort: boolean;
  onOpenDetail: (id: string) => void;
  onToggleStatus: (task: Task) => void;
}

function SortableRow({ task, activeCols, projects, allTasks, manualSort, onOpenDetail, onToggleStatus }: SortableRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    disabled: !manualSort,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : undefined,
  };

  const isComplete = task.status === 'complete';

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={`pm-task-row${isComplete ? ' is-complete' : ''}`}
      onClick={() => onOpenDetail(task.id)}
    >
      {/* Drag handle cell — only shown when manual sort is active */}
      <td onClick={(e) => e.stopPropagation()} style={{ verticalAlign: 'middle', width: 36 }}>
        {manualSort && (
          <span
            className="pm-th-grip"
            style={{ display: 'inline-flex', cursor: 'grab', color: 'var(--ink-mute)', opacity: 0.5 }}
            {...attributes}
            {...listeners}
            aria-label="Drag to reorder"
          >
            <Icons.Drag size={14} />
          </span>
        )}
        <input
          type="checkbox"
          className="pm-check"
          checked={isComplete}
          onChange={() => onToggleStatus(task)}
          onClick={(e) => e.stopPropagation()}
        />
      </td>
      {activeCols.map((c) => (
        <td key={c.key} className={c.tdClass || ''}>
          {renderCell(c, task, { projects, allTasks })}
        </td>
      ))}
    </tr>
  );
}

// Dispatch to the right shell component or plain text per column type
function renderCell(col: ColDef, task: Task, ctx: { projects: Project[]; allTasks: Task[] }) {
  switch (col.renderType) {
    case 'title':
      return (
        <div>
          <div className="pm-task-title">{task.title}</div>
        </div>
      );
    case 'status':
      return <StatusPill value={task.status} />;
    case 'urgency':
      return <UrgencyPill value={task.urgency} />;
    case 'due_date':
      return <DueIndicator iso={task.due_date} />;
    case 'progress':
      return <ProgressMini value={(task.progress ?? 0) / 100} />;
    case 'project_id':
      return task.project_id
        ? <ProjectChip projectId={task.project_id} projects={ctx.projects} />
        : <span style={{ color: 'var(--ink-mute)' }}>—</span>;
    case 'plain': {
      const val = plainCellValue(col.key, task, ctx);
      if (!val) return <span style={{ color: 'var(--ink-mute)' }}>—</span>;
      // Mono style for numeric / date / id columns
      const isMono = ['expected_hours', 'actual_hours', 'start_date', 'completed_at', 'created_at', 'updated_at', 'position', 'id'].includes(col.key);
      if (isMono) return <span className="pm-cell-mono">{val}</span>;
      if (col.key === 'description') return <span className="pm-cell-text pm-cell-desc">{val}</span>;
      return <span className="pm-cell-text">{val}</span>;
    }
    default:
      return null;
  }
}

// ---------- main component ----------

export default function TaskListView({ tasks, projects, manualSort, onOpenDetail, onToggleStatus, onReorder }: TaskListViewProps) {
  // Column order — initialised from localStorage after mount to avoid hydration mismatch
  const [columns, setColumns] = useState<string[]>(() => DEFAULT_COLUMNS.slice());
  const [columnsReady, setColumnsReady] = useState(false);

  // Column widths — also deferred to client
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({});

  const [columnsOpen, setColumnsOpen] = useState(false);

  // Header column drag-reorder state
  const [dragKey, setDragKey] = useState<string | null>(null);
  const [dropKey, setDropKey] = useState<string | null>(null);

  // Column resize state
  const resizeRef = useRef<{ key: string; startX: number; startWidth: number } | null>(null);
  const [resizingKey, setResizingKey] = useState<string | null>(null);

  // Load from localStorage after mount
  useEffect(() => {
    setColumns(loadColumnPref());
    setColumnWidths(loadColumnWidths());
    setColumnsReady(true);
  }, []);

  // Persist column order whenever it changes (after initial load)
  useEffect(() => {
    if (columnsReady) saveColumnPref(columns);
  }, [columns, columnsReady]);

  // ---------- column resize ----------

  function onResizeStart(key: string, e: React.MouseEvent, thEl: HTMLElement | null) {
    e.preventDefault();
    e.stopPropagation();
    const startWidth = thEl
      ? thEl.getBoundingClientRect().width
      : COLUMN_REGISTRY.find((c) => c.key === key)?.width ?? 120;
    resizeRef.current = { key, startX: e.clientX, startWidth };
    setResizingKey(key);

    function onMove(ev: MouseEvent) {
      const r = resizeRef.current;
      if (!r) return;
      const next = Math.max(COLUMN_MIN_WIDTH, Math.round(r.startWidth + (ev.clientX - r.startX)));
      setColumnWidths((prev) => ({ ...prev, [r.key]: next }));
    }
    function onUp() {
      resizeRef.current = null;
      setResizingKey(null);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      // Persist once when drag ends — avoids hundreds of writes per drag
      setColumnWidths((prev) => { saveColumnWidths(prev); return prev; });
    }
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }

  // Cleanup body overrides if component unmounts during an active resize drag
  useEffect(() => () => {
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  }, []);

  function onResizeDoubleClick(key: string, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setColumnWidths((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  // ---------- column header drag-reorder ----------

  function onHeaderDragStart(key: string, e: React.DragEvent) {
    setDragKey(key);
    e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setData('text/plain', key); } catch { /* no-op */ }
  }
  function onHeaderDragOver(key: string, e: React.DragEvent) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dropKey !== key) setDropKey(key);
  }
  function onHeaderDrop(targetKey: string, e: React.DragEvent) {
    e.preventDefault();
    const src = dragKey;
    setDragKey(null);
    setDropKey(null);
    if (!src || src === targetKey) return;
    setColumns((prev) => {
      const next = prev.slice();
      const from = next.indexOf(src);
      const to = next.indexOf(targetKey);
      if (from === -1 || to === -1) return prev;
      next.splice(from, 1);
      next.splice(to, 0, src);
      return next;
    });
  }
  function onHeaderDragEnd() { setDragKey(null); setDropKey(null); }

  // ---------- row drag-reorder (dnd-kit) ----------

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = tasks.findIndex((t) => t.id === active.id);
    const newIndex = tasks.findIndex((t) => t.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const reordered = arrayMove(tasks, oldIndex, newIndex);
    onReorder(reordered.map((t) => t.id));
  }

  // Active columns in current order
  const activeCols = columns
    .map((k) => COLUMN_REGISTRY.find((c) => c.key === k))
    .filter((c): c is ColDef => !!c);

  if (tasks.length === 0) {
    return <div className="pm-empty">No tasks.</div>;
  }

  const tableContent = (
    <table className={`pm-table pm-table-custom${resizingKey ? ' is-resizing' : ''}`}>
      <thead>
        <tr>
          {/* checkbox / drag-handle header cell */}
          <th style={{ width: 36 }} />
          {activeCols.map((c) => {
            const w = widthFor(c, columnWidths);
            return (
              <th
                key={c.key}
                className={
                  'pm-th-drag' +
                  (dragKey === c.key ? ' is-dragging' : '') +
                  (dropKey === c.key && dragKey && dragKey !== c.key ? ' is-drop-target' : '') +
                  (resizingKey === c.key ? ' is-resizing' : '')
                }
                style={w ? { width: w } : undefined}
                draggable
                onDragStart={(e) => onHeaderDragStart(c.key, e)}
                onDragOver={(e) => onHeaderDragOver(c.key, e)}
                onDrop={(e) => onHeaderDrop(c.key, e)}
                onDragEnd={onHeaderDragEnd}
                title="Drag to reorder"
              >
                <span className="pm-th-grip" aria-hidden="true">
                  <Icons.GripV size={11} />
                </span>
                <span className="pm-th-label">{c.label}</span>
                <span
                  className="pm-th-resize"
                  role="separator"
                  aria-orientation="vertical"
                  aria-label={`Resize ${c.label} column`}
                  title="Drag to resize · double-click to reset"
                  draggable={false}
                  onMouseDown={(e) => onResizeStart(c.key, e, e.currentTarget.parentElement)}
                  onDoubleClick={(e) => onResizeDoubleClick(c.key, e)}
                  onDragStart={(e) => { e.preventDefault(); e.stopPropagation(); }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="pm-th-resize-bar" aria-hidden="true" />
                </span>
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {tasks.map((task) => (
          <SortableRow
            key={task.id}
            task={task}
            activeCols={activeCols}
            projects={projects}
            allTasks={tasks}
            manualSort={manualSort}
            onOpenDetail={onOpenDetail}
            onToggleStatus={onToggleStatus}
          />
        ))}
      </tbody>
    </table>
  );

  return (
    <>
      {/* Columns button strip above the table */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8, gap: 8 }}>
        <button
          className={`pm-toolbtn pm-cols-btn${
            columns.length !== DEFAULT_COLUMNS.length || columns.some((k, i) => k !== DEFAULT_COLUMNS[i])
              ? ' is-active' : ''
          }`}
          onClick={() => setColumnsOpen(true)}
          aria-label="Customize columns"
        >
          <Icons.Columns size={13} />
          Columns
          <span className="pm-toolbtn-value">{columns.length}</span>
        </button>
      </div>

      <div className="pm-panel">
        {manualSort ? (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
              {tableContent}
            </SortableContext>
          </DndContext>
        ) : (
          tableContent
        )}
      </div>

      {columnsOpen && (
        <ColumnsModal
          columns={columns}
          setColumns={setColumns}
          onClose={() => setColumnsOpen(false)}
        />
      )}
    </>
  );
}
