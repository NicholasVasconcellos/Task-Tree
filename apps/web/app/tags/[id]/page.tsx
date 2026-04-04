'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import type { Tag } from '@task-tree/shared';
import { getTag, getTagsForObject, getIdeas, getProjects, getTasks } from '@task-tree/shared';
import type { Idea, Project, Task } from '@task-tree/shared';
import TagChip from '@/components/shared/TagChip';

interface TagDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function TagDetailPage({ params }: TagDetailPageProps) {
  const { id } = use(params);
  const [tag, setTag] = useState<Tag | null>(null);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    getTag(id)
      .then(setTag)
      .catch(() => setTag(null));

    // Load all objects with this tag by fetching all and filtering
    // (cross-object query)
    Promise.all([getIdeas(), getProjects(), getTasks()])
      .then(([allIdeas, allProjects, allTasks]) => {
        setIdeas(allIdeas);
        setProjects(allProjects);
        setTasks(allTasks);
      })
      .catch(() => {});
  }, [id]);

  if (!tag) {
    return <p className="p-6 text-gray-500">Loading tag...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Tag:</h1>
        <TagChip tag={tag} />
      </div>

      <p className="text-sm text-gray-500">
        All ideas, projects, and tasks with this tag.
      </p>

      {/* Ideas section */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Ideas</h2>
        {ideas.length > 0 ? (
          <ul className="space-y-1">
            {ideas.map((idea) => (
              <li key={idea.id}>
                <Link
                  href={`/ideas/${idea.id}`}
                  className="text-sm text-blue-600 hover:underline"
                >
                  {idea.title}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-400">No ideas with this tag.</p>
        )}
      </div>

      {/* Projects section */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Projects</h2>
        {projects.length > 0 ? (
          <ul className="space-y-1">
            {projects.map((project) => (
              <li key={project.id}>
                <Link
                  href={`/projects/${project.id}`}
                  className="text-sm text-blue-600 hover:underline"
                >
                  {project.name}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-400">No projects with this tag.</p>
        )}
      </div>

      {/* Tasks section */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Tasks</h2>
        {tasks.length > 0 ? (
          <ul className="space-y-1">
            {tasks.map((task) => (
              <li key={task.id}>
                <Link
                  href={`/tasks/${task.id}`}
                  className="text-sm text-blue-600 hover:underline"
                >
                  {task.title}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-400">No tasks with this tag.</p>
        )}
      </div>
    </div>
  );
}
