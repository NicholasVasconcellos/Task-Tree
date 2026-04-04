"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import type { Project, ProjectStatus, ProjectStage } from "@task-tree/shared";
import { createProject, getProjects, updateProject } from "@task-tree/shared";
import type { CreateProjectInput } from "@task-tree/shared";
import ProjectList from "@/components/projects/ProjectList";
import CreateProjectModal from "@/components/projects/CreateProjectModal";
import type {
  SortField,
  SortDirection,
} from "@/components/projects/ProjectFilters";

interface ProjectWithTags extends Project {
  tags?: { id: string; name: string; color: string | null }[];
}

function ProjectsPageContent() {
  const searchParams = useSearchParams();
  const [projects, setProjects] = useState<ProjectWithTags[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | "all">(
    "all",
  );
  const [stageFilter, setStageFilter] = useState<ProjectStage | "all">("all");
  const [tagFilter, setTagFilter] = useState<string | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortField>("created_at");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  // Sync sidebar stage/view params into filters
  useEffect(() => {
    const stage = searchParams.get("stage");
    const view = searchParams.get("view");

    if (stage) {
      setStageFilter(stage as ProjectStage);
      setStatusFilter("all");
    } else if (view === "archived") {
      setStatusFilter("archived");
      setStageFilter("all");
    } else if (!view) {
      // Reset when navigating back to All Projects
      if (!searchParams.get("stage")) setStageFilter("all");
    }
  }, [searchParams]);

  // Fetch projects
  useEffect(() => {
    getProjects()
      .then(setProjects)
      .catch(() => {
        // Supabase may not be configured yet — use empty list
        setProjects([]);
      });
  }, []);

  const handleCreateProject = useCallback(async (input: CreateProjectInput) => {
    try {
      const newProject = await createProject(input);
      setProjects((prev) => [newProject, ...prev]);
    } catch {
      // Supabase may not be configured — add optimistic entry
      const optimistic: ProjectWithTags = {
        id: crypto.randomUUID(),
        name: input.name,
        description: input.description ?? null,
        status: input.status ?? "not_started",
        stage: input.stage ?? "idea",
        progress: null,
        expected_hours: null,
        actual_hours: null,
        start_date: null,
        target_date: input.target_date ?? null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        tags: [],
      };
      setProjects((prev) => [optimistic, ...prev]);
    }
  }, []);

  const handleArchive = useCallback(async (id: string) => {
    try {
      await updateProject(id, { status: "archived" });
    } catch {
      // Optimistic update
    }
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, status: "archived" as const } : p,
      ),
    );
  }, []);

  const handleSortChange = useCallback(
    (field: SortField) => {
      if (field === sortBy) {
        setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
      } else {
        setSortBy(field);
        setSortDirection("asc");
      }
    },
    [sortBy],
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + New Project
        </button>
      </div>

      <ProjectList
        projects={projects}
        statusFilter={statusFilter}
        stageFilter={stageFilter}
        tagFilter={tagFilter}
        searchQuery={searchQuery}
        sortBy={sortBy}
        sortDirection={sortDirection}
        availableTags={[]}
        onStatusChange={setStatusFilter}
        onStageChange={setStageFilter}
        onTagChange={setTagFilter}
        onSearchChange={setSearchQuery}
        onSortChange={handleSortChange}
        onArchive={handleArchive}
      />

      <CreateProjectModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={handleCreateProject}
      />
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <Suspense>
      <ProjectsPageContent />
    </Suspense>
  );
}
