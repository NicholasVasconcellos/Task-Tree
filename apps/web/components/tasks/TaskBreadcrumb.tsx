'use client';

import Link from 'next/link';
import type { Task, Project } from '@task-tree/shared';

interface TaskBreadcrumbProps {
  task: Task;
  project?: Project | null;
  parentTasks?: Task[];
}

export default function TaskBreadcrumb({ task, project, parentTasks = [] }: TaskBreadcrumbProps) {
  return (
    <nav className="flex items-center gap-1 text-sm text-gray-500">
      {project && (
        <>
          <Link href={`/projects/${project.id}`} className="hover:text-gray-900 hover:underline">
            {project.name}
          </Link>
          <span>/</span>
        </>
      )}
      {parentTasks.map((parent) => (
        <span key={parent.id} className="flex items-center gap-1">
          <Link
            href={
              project
                ? `/projects/${project.id}/tasks/${parent.id}`
                : `/tasks/${parent.id}`
            }
            className="hover:text-gray-900 hover:underline"
          >
            {parent.title}
          </Link>
          <span>/</span>
        </span>
      ))}
      <span className="text-gray-900 font-medium">{task.title}</span>
    </nav>
  );
}
