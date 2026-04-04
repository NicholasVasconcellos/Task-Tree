"use client";

import type { ProjectStatus, ProjectStage } from "@task-tree/shared";

export type SortField = "name" | "target_date" | "impact" | "progress" | "created_at";
export type SortDirection = "asc" | "desc";

interface ProjectFiltersProps {
  statusFilter: ProjectStatus | "all";
  stageFilter: ProjectStage | "all";
  tagFilter: string | "all";
  searchQuery: string;
  sortBy: SortField;
  sortDirection: SortDirection;
  availableTags: { id: string; name: string }[];
  onStatusChange: (status: ProjectStatus | "all") => void;
  onStageChange: (stage: ProjectStage | "all") => void;
  onTagChange: (tagId: string | "all") => void;
  onSearchChange: (query: string) => void;
  onSortChange: (field: SortField) => void;
}

const statuses: (ProjectStatus | "all")[] = [
  "all",
  "not_started",
  "active",
  "on_hold",
  "complete",
  "archived",
];

const stages: (ProjectStage | "all")[] = [
  "all",
  "idea",
  "refinement",
  "planning",
  "execution",
  "complete",
];

const sortOptions: { value: SortField; label: string }[] = [
  { value: "name", label: "Name" },
  { value: "target_date", label: "Deadline" },
  { value: "impact", label: "Impact" },
  { value: "progress", label: "Progress" },
  { value: "created_at", label: "Created" },
];

export default function ProjectFilters({
  statusFilter,
  stageFilter,
  tagFilter,
  searchQuery,
  sortBy,
  sortDirection,
  availableTags,
  onStatusChange,
  onStageChange,
  onTagChange,
  onSearchChange,
  onSortChange,
}: ProjectFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Search bar */}
      <input
        type="text"
        placeholder="Search projects..."
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        className="rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      />

      {/* Status filter */}
      <select
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value as ProjectStatus | "all")}
        className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
      >
        {statuses.map((s) => (
          <option key={s} value={s}>
            {s === "all" ? "All Status" : s.replace("_", " ")}
          </option>
        ))}
      </select>

      {/* Stage filter */}
      <select
        value={stageFilter}
        onChange={(e) => onStageChange(e.target.value as ProjectStage | "all")}
        className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
      >
        {stages.map((s) => (
          <option key={s} value={s}>
            {s === "all" ? "All Stages" : s}
          </option>
        ))}
      </select>

      {/* Tag filter */}
      <select
        value={tagFilter}
        onChange={(e) => onTagChange(e.target.value)}
        className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
      >
        <option value="all">All Tags</option>
        {availableTags.map((tag) => (
          <option key={tag.id} value={tag.id}>
            {tag.name}
          </option>
        ))}
      </select>

      {/* Sort controls */}
      <div className="ml-auto flex items-center gap-2">
        <span className="text-xs text-gray-500">Sort by:</span>
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as SortField)}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
        >
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <button
          onClick={() => onSortChange(sortBy)}
          className="rounded p-1 text-gray-500 hover:bg-gray-100"
          title={`Sort ${sortDirection === "asc" ? "descending" : "ascending"}`}
        >
          {sortDirection === "asc" ? "↑" : "↓"}
        </button>
      </div>
    </div>
  );
}
