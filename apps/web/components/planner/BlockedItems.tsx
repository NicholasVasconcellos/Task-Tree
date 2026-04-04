"use client";

import Link from "next/link";
import type { Task, TaskDependency } from "@task-tree/shared";

interface BlockedItemProps {
  blockedTasks: Task[];
  dependencies: Record<string, TaskDependency[]>;
  allTasks: Task[];
}

export default function BlockedItems({
  blockedTasks,
  dependencies,
  allTasks,
}: BlockedItemProps) {
  const taskMap = new Map(allTasks.map((t) => [t.id, t]));

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-3">
        Blocked Items
      </h3>
      {blockedTasks.length === 0 ? (
        <p className="text-sm text-gray-500">No blocked tasks.</p>
      ) : (
        <div className="space-y-3">
          {blockedTasks.map((task) => {
            const deps = dependencies[task.id] || [];
            return (
              <div
                key={task.id}
                className="p-3 bg-red-50 rounded-md border border-red-200"
              >
                <Link
                  href={`/tasks/${task.id}`}
                  className="font-medium text-gray-900 hover:underline"
                >
                  {task.title}
                </Link>
                {deps.length > 0 && (
                  <div className="mt-1 text-xs text-gray-600">
                    <span>Blocked by: </span>
                    {deps.map((dep, i) => {
                      const blocking = taskMap.get(dep.blocked_by_task_id);
                      return (
                        <span key={dep.id}>
                          {i > 0 && ", "}
                          <Link
                            href={`/tasks/${dep.blocked_by_task_id}`}
                            className="text-blue-600 hover:underline"
                          >
                            {blocking?.title || dep.blocked_by_task_id}
                          </Link>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
