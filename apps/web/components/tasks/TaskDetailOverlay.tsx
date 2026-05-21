'use client';

import type { Task, Project } from '@task-tree/shared';

export interface TaskDetailOverlayProps {
  taskId: string | null;     // from ?task=; null = closed
  projects: Project[];
  onClose: () => void;
  onOpenDetail: (id: string) => void;
  onTaskChanged: (updated: Task) => void;
  onTaskCreated: (created: Task) => void;
}

export default function TaskDetailOverlay({ taskId }: TaskDetailOverlayProps) {
  if (!taskId) return null;
  return (
    <div className="pm-empty">
      Task detail overlay — implemented in a later task. (taskId: {taskId})
    </div>
  );
}
