"use client";

import Link from "next/link";
import type { SearchResponse } from "@task-tree/shared/src/lib/search";
import { useState } from "react";

interface SearchResultsProps {
  results: SearchResponse | null;
  loading: boolean;
}

const PAGE_SIZE = 10;

export default function SearchResults({
  results,
  loading,
}: SearchResultsProps) {
  const [page, setPage] = useState(1);

  if (loading) {
    return <p className="py-4 text-sm text-gray-500">Searching...</p>;
  }

  if (!results) {
    return null;
  }

  const { ideas, projects, tasks } = results;
  const totalCount = ideas.length + projects.length + tasks.length;

  if (totalCount === 0) {
    return (
      <p className="py-4 text-sm text-gray-500">
        No results found. Try a different search term.
      </p>
    );
  }

  // Build unified list with type badges
  const allResults: {
    id: string;
    title: string;
    objectType: string;
    href: string;
    badge: string;
    badgeColor: string;
  }[] = [
    ...ideas.map((idea) => ({
      id: idea.id,
      title: idea.title,
      objectType: "idea" as const,
      href: `/ideas/${idea.id}`,
      badge: "Idea",
      badgeColor: "bg-purple-100 text-purple-800",
    })),
    ...projects.map((project) => ({
      id: project.id,
      title: project.name,
      objectType: "project" as const,
      href: `/projects/${project.id}`,
      badge: "Project",
      badgeColor: "bg-blue-100 text-blue-800",
    })),
    ...tasks.map((task) => ({
      id: task.id,
      title: task.title,
      objectType: "task" as const,
      href: `/tasks/${task.id}`,
      badge: "Task",
      badgeColor: "bg-green-100 text-green-800",
    })),
  ];

  const offset = 0;
  const limit = page * PAGE_SIZE;
  const visible = allResults.slice(offset, limit);
  const hasMore = allResults.length > limit;

  return (
    <div>
      <p className="mb-3 text-sm text-gray-500">
        {totalCount} result{totalCount !== 1 ? "s" : ""} found
      </p>
      <div className="divide-y divide-gray-100 rounded-lg border border-gray-200">
        {visible.map((item) => (
          <Link
            key={`${item.objectType}-${item.id}`}
            href={item.href}
            className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50"
          >
            <span
              className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${item.badgeColor}`}
            >
              {item.badge}
            </span>
            <span className="text-sm text-gray-900">{item.title}</span>
          </Link>
        ))}
      </div>
      {hasMore && (
        <button
          onClick={() => setPage((p) => p + 1)}
          className="mt-3 text-sm text-blue-600 hover:text-blue-800"
        >
          Load More
        </button>
      )}
    </div>
  );
}
