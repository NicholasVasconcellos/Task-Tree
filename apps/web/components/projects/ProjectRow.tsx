"use client";

import Link from "next/link";
import type { Project } from "@task-tree/shared";
import type { ProjectStage, ProjectStatus } from "@task-tree/shared";
import TagChip from "@/components/shared/TagChip";
import RefineButton from "@/components/ai/RefineButton";

const stageBadgeColors: Record<ProjectStage, string> = {
  idea: "bg-purple-100 text-purple-700",
  refinement: "bg-blue-100 text-blue-700",
  planning: "bg-yellow-100 text-yellow-700",
  execution: "bg-green-100 text-green-700",
  complete: "bg-gray-100 text-gray-700",
};

const statusColors: Record<ProjectStatus, string> = {
  not_started: "bg-gray-400",
  active: "bg-green-500",
  on_hold: "bg-yellow-500",
  complete: "bg-blue-500",
  archived: "bg-gray-300",
};

interface ProjectRowProps {
  project: Project & {
    tags?: { id: string; name: string; color: string | null }[];
  };
  onArchive: (id: string) => void;
}

export default function ProjectRow({ project, onArchive }: ProjectRowProps) {
  const progress = project.progress ?? 0;
  const impact =
    (project as Project & { impact_score?: number | null }).impact_score ??
    null;
  const deadline = project.target_date;

  return (
    <Link
      href={`/projects/${project.id}`}
      className="flex items-center gap-4 rounded-lg border border-gray-200 bg-white px-4 py-3 hover:bg-gray-50 transition-colors"
    >
      {/* Name / Title */}
      <div className="min-w-0 flex-1">
        <span className="font-medium text-gray-900 truncate block">
          {project.name}
        </span>
      </div>

      {/* Stage badge */}
      <span
        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${stageBadgeColors[project.stage]}`}
      >
        {project.stage}
      </span>

      {/* Status indicator */}
      <span className="flex items-center gap-1.5 text-xs text-gray-600">
        <span
          className={`inline-block h-2 w-2 rounded-full ${statusColors[project.status]}`}
        />
        {project.status.replace("_", " ")}
      </span>

      {/* Progress bar */}
      <div className="w-24">
        <div className="flex items-center gap-2">
          <div className="h-2 flex-1 rounded-full bg-gray-200">
            <div
              className="h-2 rounded-full bg-blue-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-xs text-gray-500">{progress}%</span>
        </div>
      </div>

      {/* Impact score */}
      <span className="w-12 text-center text-sm text-gray-600">
        {impact !== null ? impact : "—"}
      </span>

      {/* Deadline / target_date */}
      <span className="w-24 text-xs text-gray-500">
        {deadline ? new Date(deadline).toLocaleDateString() : "No deadline"}
      </span>

      {/* Tag chips */}
      <div className="flex gap-1">
        {(project.tags ?? []).map((tag) => (
          <TagChip key={tag.id} tag={tag} />
        ))}
      </div>

      {/* Refine action */}
      <span
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        <RefineButton
          objectType="project"
          objectId={project.id}
          objectData={project as unknown as Record<string, unknown>}
        />
      </span>

      {/* Archive action */}
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onArchive(project.id);
        }}
        className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
        title="Archive project"
      >
        <svg
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
          />
        </svg>
      </button>
    </Link>
  );
}
