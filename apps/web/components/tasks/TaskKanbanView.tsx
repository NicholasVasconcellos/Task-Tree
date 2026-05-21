'use client';

import type { Task, Project, TaskStatus } from '@task-tree/shared';

export interface TaskKanbanViewProps {
  tasks: Task[];          // filtered
  projects: Project[];
  onOpenDetail: (id: string) => void;
  onMoveTask: (taskId: string, nextStatus: TaskStatus) => void;
}

export default function TaskKanbanView(_props: TaskKanbanViewProps) {
  return (
    <div className="pm-empty">
      Kanban view — implemented in a later task.
    </div>
  );
}
