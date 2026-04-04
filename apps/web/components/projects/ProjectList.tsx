"use client";

import { useMemo } from "react";
import type { Project } from "@task-tree/shared";
import type { ProjectStatus, ProjectStage } from "@task-tree/shared";
import ProjectRow from "./ProjectRow";
import ProjectFilters, { type SortField, type SortDirection } from "./ProjectFilters";

interface ProjectWithTags extends Project {
  tags?: { id: string; name: string; color: string | null }[];
}

interface ProjectListProps {
  projects: ProjectWithTags[];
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
  onArchive: (id: string) => void;
}

export default function ProjectList({
  projects,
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
  onArchive,
}: ProjectListProps) {
  // Filter projects — default view excludes archived
  const filtered = useMemo(() => {
    return projects.filter((p) => {
      // Exclude archived unless explicitly filtering for archived
      if (statusFilter !== "archived" && p.status === "archived") return false;

      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (stageFilter !== "all" && p.stage !== stageFilter) return false;
      if (
        tagFilter !== "all" &&
        !(p.tags ?? []).some((t) => t.id === tagFilter)
      )
        return false;
      if (
        searchQuery &&
        !p.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
        return false;
      return true;
    });
  }, [projects, statusFilter, stageFilter, tagFilter, searchQuery]);

  // Sort projects by selected field — orderBy name, target_date, impact, progress, created_at
  const sorted = useMemo(() => {
    const sorted = [...filtered];
    sorted.sort((a, b) => {
      let cmp = 0;
      switch (sortBy) {
        case "name":
          cmp = a.name.localeCompare(b.name);
          break;
        case "target_date":
          cmp =
            (a.target_date ?? "9999").localeCompare(b.target_date ?? "9999");
          break;
        case "impact":
          cmp = 0; // impact_score not yet on Project type
          break;
        case "progress":
          cmp = (a.progress ?? 0) - (b.progress ?? 0);
          break;
        case "created_at":
          cmp = a.created_at.localeCompare(b.created_at);
          break;
      }
      return sortDirection === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [filtered, sortBy, sortDirection]);

  return (
    <div className="space-y-4">
      <ProjectFilters
        statusFilter={statusFilter}
        stageFilter={stageFilter}
        tagFilter={tagFilter}
        searchQuery={searchQuery}
        sortBy={sortBy}
        sortDirection={sortDirection}
        availableTags={availableTags}
        onStatusChange={onStatusChange}
        onStageChange={onStageChange}
        onTagChange={onTagChange}
        onSearchChange={onSearchChange}
        onSortChange={onSortChange}
      />

      {sorted.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 py-12 text-center text-gray-500">
          No projects found.
        </div>
      ) : (
        <div className="space-y-2">
          {sorted.map((project) => (
            <ProjectRow
              key={project.id}
              project={project}
              onArchive={onArchive}
            />
          ))}
        </div>
      )}
    </div>
  );
}
