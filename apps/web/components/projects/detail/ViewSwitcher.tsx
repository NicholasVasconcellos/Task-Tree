"use client";

import { useState, useEffect, useMemo } from "react";
import type { Task, TaskDependency } from "@task-tree/shared";
import type { Milestone } from "@task-tree/shared";
import { getTasks, getTaskDependencies } from "@task-tree/shared";
import TreeView from "./TreeView";
import KanbanBoard from "./KanbanBoard";
import GanttTimeline from "./GanttTimeline";
import DependencyGraph from "./DependencyGraph";
import TaskListView from "./TaskListView";

interface ViewSwitcherProps {
  projectId: string;
  tasks?: Task[];
}

type ViewTab = "list" | "tree" | "kanban" | "gantt" | "dependency";

const TABS: { key: ViewTab; label: string }[] = [
  { key: "list", label: "List" },
  { key: "tree", label: "Tree / DAG" },
  { key: "kanban", label: "Kanban" },
  { key: "gantt", label: "Gantt Timeline" },
  { key: "dependency", label: "Dependencies" },
];

export default function ViewSwitcher({
  projectId,
  tasks: tasksProp,
}: ViewSwitcherProps) {
  const [activeTab, setActiveTab] = useState<ViewTab>("list");
  const [tasks, setTasks] = useState<Task[]>(tasksProp ?? []);
  const [dependencies, setDependencies] = useState<TaskDependency[]>([]);
  const [loading, setLoading] = useState(!tasksProp);

  useEffect(() => {
    if (!tasksProp) {
      getTasks(projectId)
        .then(setTasks)
        .catch(() => setTasks([]))
        .finally(() => setLoading(false));
    }
  }, [projectId, tasksProp]);

  useEffect(() => {
    async function loadDeps() {
      try {
        const allDeps: TaskDependency[] = [];
        for (const task of tasks) {
          const deps = await getTaskDependencies(task.id);
          allDeps.push(...deps);
        }
        setDependencies(allDeps);
      } catch {
        setDependencies([]);
      }
    }
    if (tasks.length > 0) {
      loadDeps();
    }
  }, [tasks]);

  if (loading) {
    return <p className="text-sm text-gray-500">Loading views...</p>;
  }

  return (
    <div className="space-y-4">
      {/* Tab bar */}
      <div className="flex gap-1 border-b border-gray-200">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.key
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* View content */}
      <div>
        {activeTab === "list" && <TaskListView projectId={projectId} />}
        {activeTab === "tree" && <TreeView tasks={tasks} />}
        {activeTab === "kanban" && <KanbanBoard tasks={tasks} />}
        {activeTab === "gantt" && (
          <GanttTimeline tasks={tasks} dependencies={dependencies} />
        )}
        {activeTab === "dependency" && (
          <DependencyGraph tasks={tasks} dependencies={dependencies} />
        )}
      </div>
    </div>
  );
}
