'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Task } from '@task-tree/shared';

interface SubtaskListProps {
  parentId: string;
  subtasks: Task[];
  projectId?: string | null;
  onCreateSubtask?: (title: string) => void;
}

export default function SubtaskList({ parentId, subtasks, projectId, onCreateSubtask }: SubtaskListProps) {
  const [newTitle, setNewTitle] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onCreateSubtask?.(newTitle.trim());
    setNewTitle('');
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-700">
          Subtasks ({subtasks.length})
        </h3>
      </div>

      {subtasks.length > 0 ? (
        <ul className="divide-y divide-gray-100">
          {subtasks.map((task) => (
            <li key={task.id} className="flex items-center justify-between py-2">
              <Link
                href={
                  projectId
                    ? `/projects/${projectId}/tasks/${task.id}`
                    : `/tasks/${task.id}`
                }
                className="text-sm text-gray-900 hover:text-blue-700 hover:underline"
              >
                {task.title}
              </Link>
              <span className="text-xs text-gray-500 capitalize">
                {task.status.replace('_', ' ')}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-400">No subtasks yet.</p>
      )}

      {onCreateSubtask && (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Add a subtask…"
            className="flex-1 border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={!newTitle.trim()}
            className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            Add
          </button>
        </form>
      )}
    </div>
  );
}
