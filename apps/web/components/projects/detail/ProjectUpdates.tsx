"use client";

// UpdatesList handles Add Update inline
import UpdatesList from "@/components/shared/UpdatesList";

interface ProjectUpdatesProps {
  projectId: string;
}

export default function ProjectUpdates({ projectId }: ProjectUpdatesProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-900">Updates</h2>
      <UpdatesList parentId={projectId} parentType="project" />
    </div>
  );
}
