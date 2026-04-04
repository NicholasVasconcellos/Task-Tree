'use client';

import { useState } from 'react';
import type { TaskStatus } from '@task-tree/shared';
import TaskStatusSelect from './TaskStatusSelect';

interface TaskFormProps {
  project_id?: string | null;
  parent_id?: string | null;
  onSubmit: (data: {
    title: string;
    status: TaskStatus;
    project_id?: string | null;
    parent_id?: string | null;
    description?: string | null;
  }) => void;
  onCancel?: () => void;
}

export default function TaskForm({ project_id, parent_id, onSubmit, onCancel }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<TaskStatus>('not_started');
  const [description, setDescription] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(),
      status,
      project_id: project_id ?? null,
      parent_id: parent_id ?? null,
      description: description || null,
    });
    setTitle('');
    setDescription('');
    setStatus('not_started');
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="task-title" className="block text-sm font-medium text-gray-700 mb-1">
          Title
        </label>
        <input
          id="task-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Task title"
          required
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label htmlFor="task-description" className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          id="task-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional description"
          rows={3}
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
        <TaskStatusSelect value={status} onChange={setStatus} />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={!title.trim()}
          className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          Create Task
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
