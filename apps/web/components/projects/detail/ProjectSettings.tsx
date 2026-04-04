"use client";

import { useState } from "react";
import type { ProjectStatus, ProjectStage } from "@task-tree/shared";
import { updateProject } from "@task-tree/shared";

interface ProjectSettingsProps {
  projectId: string;
  currentStatus: ProjectStatus;
  currentStage: ProjectStage;
  onUpdate: () => void;
}

const statusOptions: ProjectStatus[] = [
  "not_started",
  "active",
  "on_hold",
  "complete",
  "archived",
];

const stageOptions: ProjectStage[] = [
  "idea",
  "refinement",
  "planning",
  "execution",
  "complete",
];

export default function ProjectSettings({
  projectId,
  currentStatus,
  currentStage,
  onUpdate,
}: ProjectSettingsProps) {
  const [status, setStatus] = useState<ProjectStatus>(currentStatus);
  const [stage, setStage] = useState<ProjectStage>(currentStage);

  async function handleStatusChange(newStatus: ProjectStatus) {
    setStatus(newStatus);
    try {
      await updateProject(projectId, { status: newStatus });
      onUpdate();
    } catch {
      setStatus(currentStatus);
    }
  }

  async function handleStageChange(newStage: ProjectStage) {
    setStage(newStage);
    try {
      await updateProject(projectId, { stage: newStage });
      onUpdate();
    } catch {
      setStage(currentStage);
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold text-gray-900">Settings</h2>

      {/* Status setting */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Project Status
        </label>
        <select
          value={status}
          onChange={(e) =>
            handleStatusChange(e.target.value as ProjectStatus)
          }
          className="w-full max-w-xs rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          {statusOptions.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, " ")}
            </option>
          ))}
        </select>
      </div>

      {/* Stage setting */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Project Stage
        </label>
        <select
          value={stage}
          onChange={(e) =>
            handleStageChange(e.target.value as ProjectStage)
          }
          className="w-full max-w-xs rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          {stageOptions.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, " ")}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
