"use client";

import type { Task } from "@task-tree/shared";

interface KanbanCardProps {
  task: Task;
}

export default function KanbanCard({ task }: KanbanCardProps) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
      <p className="text-sm font-medium text-gray-900">{task.title}</p>
      <div className="mt-2 flex items-center gap-3 text-xs text-gray-500">
        {task.progress != null && (
          <span className="inline-flex items-center gap-1">
            <span
              className="inline-block h-1.5 rounded-full bg-blue-500"
              style={{ width: `${Math.max(task.progress, 8)}px` }}
            />
            {task.progress}%
          </span>
        )}
        {task.due_date && (
          <span>{new Date(task.due_date).toLocaleDateString()}</span>
        )}
      </div>
    </div>
  );
}
