"use client";

import { useState, useEffect } from "react";
import type { Milestone, Task, ExecutionMode } from "@task-tree/shared";
import {
  getMilestones,
  createMilestone,
  updateMilestone,
  deleteMilestone,
  getTasks,
  updateTask,
} from "@task-tree/shared";

interface MilestoneManagerProps {
  projectId: string;
}

export default function MilestoneManager({ projectId }: MilestoneManagerProps) {
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");

  useEffect(() => {
    getMilestones(projectId)
      .then(setMilestones)
      .catch(() => setMilestones([]));
    getTasks(projectId)
      .then(setTasks)
      .catch(() => setTasks([]));
  }, [projectId]);

  async function handleCreate() {
    if (!newTitle.trim()) return;
    try {
      const m = await createMilestone({
        title: newTitle.trim(),
        project_id: projectId,
      });
      setMilestones((prev) => [...prev, m]);
      setNewTitle("");
      setShowCreate(false);
    } catch {
      // ignore
    }
  }

  async function handleUpdate(id: string) {
    if (!editTitle.trim()) return;
    try {
      const updated = await updateMilestone(id, { title: editTitle.trim() });
      setMilestones((prev) => prev.map((m) => (m.id === id ? updated : m)));
      setEditingId(null);
    } catch {
      // ignore
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteMilestone(id);
      setMilestones((prev) => prev.filter((m) => m.id !== id));
    } catch {
      // ignore
    }
  }

  async function handleToggleMode(milestone: Milestone) {
    const newMode: ExecutionMode =
      milestone.execution_mode === "sequential" ? "parallel" : "sequential";
    try {
      const updated = await updateMilestone(milestone.id, {
        execution_mode: newMode,
      });
      setMilestones((prev) =>
        prev.map((m) => (m.id === milestone.id ? updated : m)),
      );
    } catch {
      // ignore
    }
  }

  async function handleAssignTask(taskId: string, milestone_id: string | null) {
    try {
      await updateTask(taskId, { milestone_id });
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, milestone_id } : t)),
      );
    } catch {
      // ignore
    }
  }

  function tasksForMilestone(milestoneId: string) {
    return tasks.filter((t) => t.milestone_id === milestoneId);
  }

  const unassignedTasks = tasks.filter((t) => !t.milestone_id);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Milestones</h2>
        <button
          type="button"
          onClick={() => setShowCreate(!showCreate)}
          className="rounded-md bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
        >
          Add Milestone
        </button>
      </div>

      {/* Create form */}
      {showCreate && (
        <div className="flex gap-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Milestone title..."
            className="flex-1 rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            onKeyDown={(e) => {
              if (e.key === "Enter") handleCreate();
            }}
          />
          <button
            type="button"
            onClick={handleCreate}
            disabled={!newTitle.trim()}
            className="rounded-md bg-green-600 px-3 py-1.5 text-sm text-white hover:bg-green-700 disabled:opacity-50"
          >
            Create
          </button>
        </div>
      )}

      {/* Milestones list */}
      {milestones.length === 0 ? (
        <p className="text-sm text-gray-400">No milestones yet.</p>
      ) : (
        <div className="space-y-4">
          {milestones.map((milestone) => (
            <div
              key={milestone.id}
              className="rounded-lg border border-gray-200 p-4"
            >
              <div className="flex items-center justify-between mb-2">
                {editingId === milestone.id ? (
                  <div className="flex gap-2 flex-1 mr-2">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="flex-1 rounded-md border border-gray-300 px-2 py-1 text-sm"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleUpdate(milestone.id);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => handleUpdate(milestone.id)}
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <h3
                    className="font-medium text-gray-900 cursor-pointer hover:text-blue-600"
                    onClick={() => {
                      setEditingId(milestone.id);
                      setEditTitle(milestone.title);
                    }}
                  >
                    {milestone.title}
                  </h3>
                )}

                <div className="flex items-center gap-2">
                  {/* Execution mode toggle */}
                  <button
                    type="button"
                    onClick={() => handleToggleMode(milestone)}
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      milestone.execution_mode === "sequential"
                        ? "bg-orange-100 text-orange-800"
                        : "bg-teal-100 text-teal-800"
                    }`}
                    title={`Mode: ${milestone.execution_mode}. Click to toggle.`}
                  >
                    {milestone.execution_mode}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(milestone.id)}
                    className="text-xs text-red-500 hover:text-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {/* Tasks in this milestone */}
              <div className="space-y-1">
                {tasksForMilestone(milestone.id).map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between rounded bg-gray-50 px-3 py-1.5 text-sm"
                  >
                    <span>{task.title}</span>
                    <button
                      type="button"
                      onClick={() => handleAssignTask(task.id, null)}
                      className="text-xs text-gray-400 hover:text-red-500"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              {/* Assign unassigned tasks */}
              {unassignedTasks.length > 0 && (
                <div className="mt-2">
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value)
                        handleAssignTask(e.target.value, milestone.id);
                    }}
                    className="rounded-md border border-gray-300 px-2 py-1 text-sm w-full"
                  >
                    <option value="">Assign a task...</option>
                    {unassignedTasks.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
