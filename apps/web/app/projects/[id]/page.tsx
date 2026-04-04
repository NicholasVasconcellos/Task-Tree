'use client';

import { useState, useEffect, use } from 'react';
import type { Project } from '@task-tree/shared';
import { getProject, updateProject } from '@task-tree/shared';
import UpdatesList from '@/components/shared/UpdatesList';
import TagManager from '@/components/shared/TagManager';
import LinkManager from '@/components/shared/LinkManager';

interface ProjectDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { id } = use(params);
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProject(id)
      .then(setProject)
      .catch(() => setProject(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <p className="p-6 text-gray-500">Loading...</p>;
  }

  if (!project) {
    return <p className="p-6 text-gray-500">Project not found.</p>;
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
      {project.description && (
        <p className="text-gray-600">{project.description}</p>
      )}

      <TagManager objectId={id} objectType="project" />
      <LinkManager objectId={id} objectType="project" />
      <UpdatesList parentId={id} parentType="project" />
    </div>
  );
}
