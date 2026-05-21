"use client";

import Link from "next/link";
import type { SearchResponse } from "@task-tree/shared";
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
    return <p className="py-4 text-sm text-ink-dim">Searching...</p>;
  }

  if (!results) {
    return null;
  }

  const { ideas, projects, tasks } = results;
  const totalCount = ideas.length + projects.length + tasks.length;

  if (totalCount === 0) {
    return (
      <p className="py-4 text-sm text-ink-dim">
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
      badgeColor: "bg-tag-bg text-tag-ink",
    })),
    ...projects.map((project) => ({
      id: project.id,
      title: project.name,
      objectType: "project" as const,
      href: `/projects/${project.id}`,
      badge: "Project",
      badgeColor: "bg-accent/10 text-accent",
    })),
    ...tasks.map((task) => ({
      id: task.id,
      title: task.title,
      objectType: "task" as const,
      href: `/tasks/${task.id}`,
      badge: "Task",
      badgeColor: "bg-check/10 text-check",
    })),
  ];

  const offset = 0;
  const limit = page * PAGE_SIZE;
  const visible = allResults.slice(offset, limit);
  const hasMore = allResults.length > limit;

  return (
    <div>
      <p className="mb-3 text-sm text-ink-dim">
        {totalCount} result{totalCount !== 1 ? "s" : ""} found
      </p>
      <div className="divide-y divide-rule rounded-lg border border-rule bg-paper">
        {visible.map((item) => (
          <Link
            key={`${item.objectType}-${item.id}`}
            href={item.href}
            className="flex items-center gap-3 px-4 py-3 hover:bg-panel"
          >
            <span
              className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${item.badgeColor}`}
            >
              {item.badge}
            </span>
            <span className="text-sm text-ink">{item.title}</span>
          </Link>
        ))}
      </div>
      {hasMore && (
        <button
          onClick={() => setPage((p) => p + 1)}
          className="mt-3 text-sm text-accent hover:opacity-80"
        >
          Load More
        </button>
      )}
    </div>
  );
}
