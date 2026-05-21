'use client';

import type { Task, Project, Milestone } from '@task-tree/shared';

export interface TaskTreeViewProps {
  tasks: Task[];          // filtered (view builds its own hierarchy)
  projects: Project[];
  milestones: Milestone[];
  onOpenDetail: (id: string) => void;
  onToggleStatus: (task: Task) => void;
}

export default function TaskTreeView(_props: TaskTreeViewProps) {
  return (
    <div className="pm-empty">
      Tree view — implemented in a later task.
    </div>
  );
}
