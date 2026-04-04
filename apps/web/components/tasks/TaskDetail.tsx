'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Task, TaskDependency, Project, RichTextContent, Update } from '@task-tree/shared';
import {
  getTask,
  getSubtasks,
  getTaskDependencies,
  updateTask,
  createTask,
  getProject,
  getUpdates,
  createUpdate,
} from '@task-tree/shared';
import TaskStatusSelect from './TaskStatusSelect';
import TaskBreadcrumb from './TaskBreadcrumb';
import SubtaskList from './SubtaskList';
import BlockedByChain from './BlockedByChain';
import DependencyManager from './DependencyManager';
import RichTextEditor from '@/components/editor/RichTextEditor';

interface TaskDetailProps {
  taskId: string;
}

export default function TaskDetail({ taskId }: TaskDetailProps) {
  const [task, setTask] = useState<Task | null>(null);
  const [subtasks, setSubtasks] = useState<Task[]>([]);
  const [dependencies, setDependencies] = useState<TaskDependency[]>([]);
  const [blockingTasks, setBlockingTasks] = useState<Task[]>([]);
  const [project, setProject] = useState<Project | null>(null);
  const [parentTasks, setParentTasks] = useState<Task[]>([]);
  const [updates, setUpdates] = useState<Update[]>([]);
  const [newUpdateBody, setNewUpdateBody] = useState('');
  const [logContent, setLogContent] = useState<RichTextContent | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  const loadTask = useCallback(async () => {
    setLoading(true);
    try {
      const t = await getTask(taskId);
      setTask(t);

      const [subs, deps] = await Promise.all([
        getSubtasks(taskId),
        getTaskDependencies(taskId),
      ]);
      setSubtasks(subs);
      setDependencies(deps);

      // Load blocking tasks
      const blockers = await Promise.all(
        deps.map((d) => getTask(d.blocked_by_task_id)),
      );
      setBlockingTasks(blockers);

      // Load project if assigned
      if (t.project_id) {
        const p = await getProject(t.project_id);
        setProject(p);
      }

      // Build parent task chain
      const parents: Task[] = [];
      let currentParentId = t.parent_id;
      while (currentParentId) {
        const parent = await getTask(currentParentId);
        parents.unshift(parent);
        currentParentId = parent.parent_id;
      }
      setParentTasks(parents);

      // Load updates
      const upd = await getUpdates(taskId, 'task');
      setUpdates(upd);
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  async function handleStatusChange(status: Task['status']) {
    if (!task) return;
    const updated = await updateTask(task.id, { status });
    setTask(updated);
  }

  async function handleFieldUpdate(field: string, value: string | number | null) {
    if (!task) return;
    const updated = await updateTask(task.id, { [field]: value });
    setTask(updated);
  }

  async function handleCreateSubtask(title: string) {
    if (!task) return;
    const newTask = await createTask({
      title,
      parent_id: task.id,
      project_id: task.project_id,
    });
    setSubtasks((prev) => [...prev, newTask]);
  }

  async function handleAddUpdate() {
    if (!task || !newUpdateBody.trim()) return;
    const u = await createUpdate({
      body: newUpdateBody.trim(),
      parent_id: task.id,
      parent_type: 'task',
    });
    setUpdates((prev) => [u, ...prev]);
    setNewUpdateBody('');
  }

  if (loading || !task) {
    return <div className="p-6 text-gray-500">Loading task…</div>;
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      {/* Breadcrumb */}
      <TaskBreadcrumb task={task} project={project} parentTasks={parentTasks} />

      {/* Title */}
      <div className="space-y-2">
        <input
          type="text"
          value={task.title}
          onChange={(e) => setTask({ ...task, title: e.target.value })}
          onBlur={() => handleFieldUpdate('title', task.title)}
          className="text-2xl font-bold w-full border-0 border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none bg-transparent py-1"
        />
      </div>

      {/* Status + Urgency row */}
      <div className="flex flex-wrap gap-4 items-center">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Status</label>
          <TaskStatusSelect value={task.status} onChange={handleStatusChange} />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Urgency</label>
          <select
            value={task.urgency}
            onChange={(e) => handleFieldUpdate('urgency', e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-1.5 text-sm bg-white"
          >
            <option value="none">None</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Progress</label>
          <input
            type="number"
            min={0}
            max={100}
            value={task.progress ?? ''}
            onChange={(e) =>
              handleFieldUpdate('progress', e.target.value ? Number(e.target.value) : null)
            }
            placeholder="0-100"
            className="border border-gray-300 rounded-md px-3 py-1.5 text-sm w-24"
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          value={task.description ?? ''}
          onChange={(e) => setTask({ ...task, description: e.target.value || null })}
          onBlur={() => handleFieldUpdate('description', task.description)}
          rows={3}
          placeholder="Task description…"
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Detail fields grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Expected Hours</label>
          <input
            type="number"
            value={task.expected_hours ?? ''}
            onChange={(e) =>
              handleFieldUpdate('expected_hours', e.target.value ? Number(e.target.value) : null)
            }
            placeholder="—"
            className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Actual Hours</label>
          <input
            type="number"
            value={task.actual_hours ?? ''}
            onChange={(e) =>
              handleFieldUpdate('actual_hours', e.target.value ? Number(e.target.value) : null)
            }
            placeholder="—"
            className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Due Date</label>
          <input
            type="date"
            value={task.due_date ?? ''}
            onChange={(e) => handleFieldUpdate('due_date', e.target.value || null)}
            className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Start Date</label>
          <input
            type="date"
            value={task.start_date ?? ''}
            onChange={(e) => handleFieldUpdate('start_date', e.target.value || null)}
            className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm"
          />
        </div>
      </div>

      {/* Blocked-by chain */}
      <BlockedByChain task={task} dependencies={dependencies} blockingTasks={blockingTasks} />

      {/* Dependencies manager */}
      <DependencyManager
        taskId={task.id}
        dependencies={dependencies}
        blockingTasks={blockingTasks}
        availableTasks={subtasks}
        onAdd={(dep) => setDependencies((prev) => [...prev, dep])}
        onRemove={(id) =>
          setDependencies((prev) => prev.filter((d) => d.blocked_by_task_id !== id))
        }
      />

      {/* Subtasks */}
      <SubtaskList
        parentId={task.id}
        subtasks={subtasks}
        projectId={task.project_id}
        onCreateSubtask={handleCreateSubtask}
      />

      {/* Log section — rich text editor */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-gray-700">Log</h3>
        <RichTextEditor content={logContent} onChange={setLogContent} placeholder="Task log…" />
      </div>

      {/* Updates section */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-gray-700">Updates</h3>
        <div className="flex gap-2">
          <input
            type="text"
            value={newUpdateBody}
            onChange={(e) => setNewUpdateBody(e.target.value)}
            placeholder="Add an update…"
            className="flex-1 border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="button"
            onClick={handleAddUpdate}
            disabled={!newUpdateBody.trim()}
            className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            Add Update
          </button>
        </div>
        {updates.length > 0 ? (
          <ul className="space-y-2">
            {updates.map((u) => (
              <li key={u.id} className="p-3 bg-gray-50 rounded-md text-sm">
                <p className="text-gray-900">{u.body}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(u.created_at).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-400">No updates yet.</p>
        )}
      </div>

      {/* Activity section */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-gray-700">Activity</h3>
        <p className="text-sm text-gray-400">Activity log will appear here.</p>
      </div>
    </div>
  );
}
