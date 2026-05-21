'use client';

import type { Task, Project } from '@task-tree/shared';

export interface TaskListViewProps {
  tasks: Task[];           // already filtered + sorted
  projects: Project[];
  manualSort: boolean;     // true when sort === "manual" (enables row drag-reorder)
  onOpenDetail: (id: string) => void;
  onToggleStatus: (task: Task) => void;
  onReorder: (orderedTaskIds: string[]) => void;
}

export default function TaskListView(_props: TaskListViewProps) {
  return (
    <div className="pm-empty">
      List view — implemented in a later task.
    </div>
  );
}
