"use client";

import { useState } from "react";
import type { Project, ProjectStatus, ProjectStage } from "@task-tree/shared";
import { updateProject } from "@task-tree/shared";
import TagManager from "@/components/shared/TagManager";
import LinkManager from "@/components/shared/LinkManager";

interface ProjectHeaderProps {
  project: Project;
  onUpdate: (updated: Project) => void;
}

const statusOptions: ProjectStatus[] = [
  "not_started",
  "active",
  "on_hold",
  "complete",
  "archived",
];

const stageLabels: Record<ProjectStage, string> = {
  idea: "Idea",
  refinement: "Refinement",
  planning: "Planning",
  execution: "Execution",
  complete: "Complete",
};

const stageColors: Record<ProjectStage, string> = {
  idea: "bg-purple-100 text-purple-800",
  refinement: "bg-yellow-100 text-yellow-800",
  planning: "bg-blue-100 text-blue-800",
  execution: "bg-green-100 text-green-800",
  complete: "bg-gray-100 text-gray-800",
};

export default function ProjectHeader({
  project,
  onUpdate,
}: ProjectHeaderProps) {
  const [editingName, setEditingName] = useState(false);
  const [name, setName] = useState(project.name);

  async function saveName() {
    if (!name.trim() || name === project.name) {
      setName(project.name);
      setEditingName(false);
      return;
    }
    try {
      const updated = await updateProject(project.id, { name: name.trim() });
      onUpdate(updated);
    } catch {
      setName(project.name);
    }
    setEditingName(false);
  }

  async function handleStatusChange(status: ProjectStatus) {
    try {
      const updated = await updateProject(project.id, { status });
      onUpdate(updated);
    } catch {
      // ignore
    }
  }

  const progress = project.progress ?? 0;

  return (
    <div className="space-y-4">
      {/* Title row */}
      <div className="flex items-start gap-3">
        {editingName ? (
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={saveName}
            onKeyDown={(e) => {
              if (e.key === "Enter") saveName();
              if (e.key === "Escape") {
                setName(project.name);
                setEditingName(false);
              }
            }}
            className="text-2xl font-bold text-gray-900 border-b-2 border-blue-500 outline-none bg-transparent flex-1"
            autoFocus
          />
        ) : (
          <h1
            className="text-2xl font-bold text-gray-900 cursor-pointer hover:text-blue-600 flex-1"
            onClick={() => setEditingName(true)}
            title="Click to edit"
          >
            {project.name}
          </h1>
        )}

        {/* Stage badge */}
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${stageColors[project.stage]}`}
        >
          {stageLabels[project.stage]}
        </span>
      </div>

      {/* Description / impact */}
      {project.description && (
        <p className="text-gray-600">{project.description}</p>
      )}

      {/* Status, progress, hours, deadline */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Status selector */}
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">
            Status
          </label>
          <select
            value={project.status}
            onChange={(e) =>
              handleStatusChange(e.target.value as ProjectStatus)
            }
            className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          >
            {statusOptions.map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>

        {/* Progress bar */}
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">
            Progress
          </label>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-sm text-gray-700">{progress}%</span>
          </div>
        </div>

        {/* Hours summary */}
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">
            Hours (expected / actual)
          </label>
          <p className="text-sm text-gray-900">
            {project.expected_hours ?? "—"} / {project.actual_hours ?? "—"}
          </p>
        </div>

        {/* Deadline */}
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">
            Target Date
          </label>
          <p className="text-sm text-gray-900">
            {project.target_date
              ? new Date(project.target_date).toLocaleDateString()
              : "—"}
          </p>
        </div>
      </div>

      {/* Tags and Links */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <TagManager objectId={project.id} objectType="project" />
        </div>
        <div className="flex-1">
          <LinkManager objectId={project.id} objectType="project" />
        </div>
      </div>
    </div>
  );
}
