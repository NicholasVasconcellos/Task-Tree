'use client';

import { useState } from 'react';
import type { Task, TaskDependency } from '@task-tree/shared';
import { addTaskDependency, removeTaskDependency } from '@task-tree/shared';

interface DependencyManagerProps {
  taskId: string;
  dependencies: TaskDependency[];
  blockingTasks: Task[];
  availableTasks: Task[];
  onAdd: (dep: TaskDependency) => void;
  onRemove: (blockedByTaskId: string) => void;
}

export default function DependencyManager({
  taskId,
  dependencies,
  blockingTasks,
  availableTasks,
  onAdd,
  onRemove,
}: DependencyManagerProps) {
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [loading, setLoading] = useState(false);

  const existingIds = new Set(dependencies.map((d) => d.blocked_by_task_id));
  const addableTasks = availableTasks.filter(
    (t) => t.id !== taskId && !existingIds.has(t.id),
  );

  async function handleAdd() {
    if (!selectedTaskId) return;
    setLoading(true);
    try {
      const dep = await addTaskDependency(taskId, selectedTaskId);
      onAdd(dep);
      setSelectedTaskId('');
    } finally {
      setLoading(false);
    }
  }

  async function handleRemove(blockedByTaskId: string) {
    setLoading(true);
    try {
      await removeTaskDependency(taskId, blockedByTaskId);
      onRemove(blockedByTaskId);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-gray-700">Dependencies</h3>

      {blockingTasks.length > 0 && (
        <ul className="space-y-1">
          {blockingTasks.map((t) => (
            <li key={t.id} className="flex items-center justify-between text-sm py-1 px-2 rounded bg-gray-50">
              <span>{t.title}</span>
              <button
                type="button"
                onClick={() => handleRemove(t.id)}
                disabled={loading}
                className="text-red-500 hover:text-red-700 text-xs"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex gap-2">
        <select
          value={selectedTaskId}
          onChange={(e) => setSelectedTaskId(e.target.value)}
          className="flex-1 border border-gray-300 rounded-md px-2 py-1.5 text-sm"
        >
          <option value="">Select a task…</option>
          {addableTasks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={handleAdd}
          disabled={!selectedTaskId || loading}
          className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          Add
        </button>
      </div>
    </div>
  );
}
