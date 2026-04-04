"use client";

import { useState, useEffect, use, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import type { Project } from "@task-tree/shared";
import { getProject } from "@task-tree/shared";
import ProjectHeader from "@/components/projects/detail/ProjectHeader";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import TaskListView from "@/components/projects/detail/TaskListView"; // rendered via ViewSwitcher
import ViewSwitcher from "@/components/projects/detail/ViewSwitcher";
import MilestoneManager from "@/components/projects/detail/MilestoneManager";
import ProjectLog from "@/components/projects/detail/ProjectLog";
import ProjectUpdates from "@/components/projects/detail/ProjectUpdates";
import ProjectActivity from "@/components/projects/detail/ProjectActivity";
import ProjectSettings from "@/components/projects/detail/ProjectSettings";

interface ProjectDetailPageProps {
  params: Promise<{ id: string }>;
}

function ProjectDetailContent({ id }: { id: string }) {
  const searchParams = useSearchParams();
  const section = searchParams.get("section") || "overview";
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProject(id)
      .then(setProject)
      .catch(() => setProject(null))
      .finally(() => setLoading(false));
  }, [id]);

  function handleProjectUpdate(updated: Project) {
    setProject(updated);
  }

  function reloadProject() {
    getProject(id)
      .then(setProject)
      .catch(() => {});
  }

  if (loading) {
    return <p className="p-6 text-gray-500">Loading...</p>;
  }

  if (!project) {
    return <p className="p-6 text-gray-500">Project not found.</p>;
  }

  return (
    <div className="space-y-8">
      <ProjectHeader project={project} onUpdate={handleProjectUpdate} />

      {section === "overview" && (
        <div className="space-y-8">
          <ViewSwitcher projectId={id} />
          <MilestoneManager projectId={id} />
        </div>
      )}

      {section === "tasks" && <ViewSwitcher projectId={id} />}

      {section === "milestones" && <MilestoneManager projectId={id} />}

      {section === "log" && <ProjectLog projectId={id} />}

      {section === "updates" && <ProjectUpdates projectId={id} />}

      {section === "activity" && <ProjectActivity projectId={id} />}

      {section === "settings" && (
        <ProjectSettings
          projectId={id}
          currentStatus={project.status}
          currentStage={project.stage}
          onUpdate={reloadProject}
        />
      )}
    </div>
  );
}

export default function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { id } = use(params);

  return (
    <Suspense fallback={<p className="p-6 text-gray-500">Loading...</p>}>
      <ProjectDetailContent id={id} />
    </Suspense>
  );
}
