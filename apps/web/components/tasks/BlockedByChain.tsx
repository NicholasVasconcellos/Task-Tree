'use client';

import Link from 'next/link';
import type { Task, TaskDependency } from '@task-tree/shared';

interface BlockedByChainProps {
  task: Task;
  dependencies: TaskDependency[];
  blockingTasks: Task[];
}

export default function BlockedByChain({ task, dependencies, blockingTasks }: BlockedByChainProps) {
  if (dependencies.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-gray-700">Blocked By</h3>
      <div className="flex flex-wrap gap-2">
        {blockingTasks.map((blocker) => (
          <Link
            key={blocker.id}
            href={
              task.project_id
                ? `/projects/${task.project_id}/tasks/${blocker.id}`
                : `/tasks/${blocker.id}`
            }
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
          >
            <span className="w-2 h-2 rounded-full bg-red-400" />
            {blocker.title}
          </Link>
        ))}
      </div>
    </div>
  );
}
