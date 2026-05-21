'use client';

import { useState, useRef } from 'react';
import type { Task, Project, TaskStatus } from '@task-tree/shared';
import { UrgencyPill } from '@/components/shell/UrgencyPill';
import { DueIndicator } from '@/components/shell/DueIndicator';
import { projectColor } from '@/components/shell/project-color';
import { LABELS } from '@/lib/labels';

export interface TaskKanbanViewProps {
  tasks: Task[];          // filtered
  projects: Project[];
  onOpenDetail: (id: string) => void;
  onMoveTask: (taskId: string, nextStatus: TaskStatus) => void;
}

// Columns shown in the Kanban board — archived excluded
const STATUS_COLUMNS: TaskStatus[] = ['not_started', 'in_progress', 'blocked', 'complete'];

// Token-driven dot colors matching pm-pill status variants
function statusDotColor(status: string): string {
  if (status === 'not_started') return 'var(--ready)';
  if (status === 'in_progress') return 'var(--accent)';
  if (status === 'blocked') return 'var(--warn)';
  if (status === 'complete') return 'var(--check)';
  return 'var(--ink-mute)';
}

export default function TaskKanbanView({ tasks, projects, onOpenDetail, onMoveTask }: TaskKanbanViewProps) {
  const [dragging, setDragging] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  // tracks whether a drag just occurred so card click doesn't fire onOpenDetail
  const didDragRef = useRef(false);

  return (
    <div className="pm-kanban">
      {STATUS_COLUMNS.map((status) => {
        const colTasks = tasks
          .filter((t) => t.status === status)
          .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));

        return (
          <div
            key={status}
            className={'pm-kcol ' + (dropTarget === status && dragging ? 'is-drop-target' : '')}
            onDragOver={(e) => { e.preventDefault(); setDropTarget(status); }}
            onDragLeave={() => setDropTarget(null)}
            onDrop={(e) => {
              e.preventDefault();
              const draggedTask = tasks.find((t) => t.id === dragging);
              // only fire on a real column change to avoid overwriting completed_at on no-op drops
              if (dragging && dragging !== 'ph' && draggedTask && draggedTask.status !== status) {
                onMoveTask(dragging, status);
              }
              setDragging(null);
              setDropTarget(null);
            }}
          >
            <div className="pm-kcol-head">
              <span className="pm-kcol-title">
                <span className="pm-pill-dot" style={{ width: 8, height: 8, borderRadius: '50%', background: statusDotColor(status) }} />
                {LABELS.status[status]}
              </span>
              <span className="pm-kcol-count">{colTasks.length}</span>
            </div>

            <div className="pm-kcol-body">
              {colTasks.map((t) => {
                const project = projects.find((p) => p.id === t.project_id);
                return (
                  <div
                    key={t.id}
                    className={'pm-kcard' + (dragging === t.id ? ' is-dragging' : '')}
                    draggable
                    onDragStart={(e) => { didDragRef.current = true; setDragging(t.id); e.dataTransfer.effectAllowed = 'move'; }}
                    onDragEnd={() => { setDragging(null); setDropTarget(null); setTimeout(() => { didDragRef.current = false; }, 0); }}
                    onClick={() => { if (didDragRef.current) return; onOpenDetail(t.id); }}
                  >
                    {project && (
                      <div className="pm-kcard-project">
                        <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: projectColor(project.id), marginRight: 6, transform: 'translateY(-1px)' }} />
                        {project.name}
                      </div>
                    )}
                    <div className="pm-kcard-title">{t.title}</div>
                    <div className="pm-kcard-meta">
                      <UrgencyPill value={t.urgency} />
                      <DueIndicator iso={t.due_date ?? null} />
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        );
      })}
    </div>
  );
}
