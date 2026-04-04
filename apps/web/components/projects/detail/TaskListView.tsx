"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import type { Task, TaskStatus } from "@task-tree/shared";
import { getTasks } from "@task-tree/shared";
import TaskHoverPreview from "@/components/shared/TaskHoverPreview";

interface TaskListViewProps {
  projectId: string;
}

type SortField =
  | "title"
  | "status"
  | "progress"
  | "due_date"
  | "expected_hours";
type SortDir = "asc" | "desc";

const statusOrder: Record<TaskStatus, number> = {
  not_started: 0,
  in_progress: 1,
  blocked: 2,
  complete: 3,
  archived: 4,
};

export default function TaskListView({ projectId }: TaskListViewProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<TaskStatus | "">("");
  const [sortField, setSortField] = useState<SortField>("title");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  useEffect(() => {
    getTasks(projectId)
      .then(setTasks)
      .catch(() => setTasks([]))
      .finally(() => setLoading(false));
  }, [projectId]);

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  }

  const sortIndicator = (field: SortField) =>
    sortField === field ? (sortDir === "asc" ? " ▲" : " ▼") : "";

  const filtered = useMemo(() => {
    let list = tasks;
    if (filterStatus) {
      list = list.filter((t) => t.status === filterStatus);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((t) => t.title.toLowerCase().includes(q));
    }
    return [...list].sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      switch (sortField) {
        case "title":
          return dir * a.title.localeCompare(b.title);
        case "status":
          return dir * (statusOrder[a.status] - statusOrder[b.status]);
        case "progress":
          return dir * ((a.progress ?? 0) - (b.progress ?? 0));
        case "due_date": {
          const da = a.due_date ?? "";
          const db = b.due_date ?? "";
          return dir * da.localeCompare(db);
        }
        case "expected_hours":
          return (
            dir * ((a.expected_hours ?? 0) - (b.expected_hours ?? 0))
          );
        default:
          return 0;
      }
    });
  }, [tasks, filterStatus, search, sortField, sortDir]);

  if (loading) {
    return <p className="text-sm text-gray-500">Loading tasks...</p>;
  }

  return (
    <div className="space-y-3">
      {/* Filter / Search bar */}
      <div className="flex flex-wrap gap-2 items-center">
        <input
          type="text"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as TaskStatus | "")}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="not_started">Not Started</option>
          <option value="in_progress">In Progress</option>
          <option value="blocked">Blocked</option>
          <option value="complete">Complete</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <th
                className="pb-2 pr-4 cursor-pointer select-none"
                onClick={() => toggleSort("title")}
              >
                Title{sortIndicator("title")}
              </th>
              <th
                className="pb-2 pr-4 cursor-pointer select-none"
                onClick={() => toggleSort("status")}
              >
                Status{sortIndicator("status")}
              </th>
              <th
                className="pb-2 pr-4 cursor-pointer select-none"
                onClick={() => toggleSort("progress")}
              >
                Progress{sortIndicator("progress")}
              </th>
              <th
                className="pb-2 pr-4 cursor-pointer select-none"
                onClick={() => toggleSort("due_date")}
              >
                Due Date{sortIndicator("due_date")}
              </th>
              <th
                className="pb-2 pr-4 cursor-pointer select-none"
                onClick={() => toggleSort("expected_hours")}
              >
                Hours{sortIndicator("expected_hours")}
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-4 text-center text-gray-400">
                  No tasks found.
                </td>
              </tr>
            ) : (
              filtered.map((task) => (
                <tr
                  key={task.id}
                  className="border-b border-gray-100 hover:bg-gray-50"
                >
                  <td className="py-2 pr-4">
                    <TaskHoverPreview task={task}>
                      <Link
                        href={`/projects/${projectId}/tasks/${task.id}`}
                        className="text-blue-600 hover:underline"
                      >
                        {task.title}
                      </Link>
                    </TaskHoverPreview>
                  </td>
                  <td className="py-2 pr-4">
                    <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
                      {task.status.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="py-2 pr-4">
                    {task.progress != null ? `${task.progress}%` : "—"}
                  </td>
                  <td className="py-2 pr-4">
                    {task.due_date
                      ? new Date(task.due_date).toLocaleDateString()
                      : "—"}
                  </td>
                  <td className="py-2 pr-4">
                    {task.expected_hours != null
                      ? `${task.expected_hours}h`
                      : "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
