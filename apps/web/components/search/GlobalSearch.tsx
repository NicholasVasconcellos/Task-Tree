"use client";

import { useState, useEffect, useCallback } from "react";
import { searchAll } from "@task-tree/shared";
import type { SearchResponse } from "@task-tree/shared";

interface GlobalSearchProps {
  onResults: (results: SearchResponse | null) => void;
  onLoading: (loading: boolean) => void;
}

export default function GlobalSearch({
  onResults,
  onLoading,
}: GlobalSearchProps) {
  const [query, setQuery] = useState("");

  const executeSearch = useCallback(
    async (searchQuery: string) => {
      if (!searchQuery.trim()) {
        onResults(null);
        onLoading(false);
        return;
      }
      onLoading(true);
      try {
        // Search across ideas, projects, and tasks
        const results = await searchAll(searchQuery);
        onResults(results);
      } catch {
        onResults(null);
      } finally {
        onLoading(false);
      }
    },
    [onResults, onLoading],
  );

  // Debounce search using setTimeout
  useEffect(() => {
    const timer = setTimeout(() => {
      executeSearch(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, executeSearch]);

  return (
    <div className="w-full">
      <div className="relative">
        <input
          type="text"
          placeholder="Search ideas, projects, tasks..."
          className="w-full rounded-lg border border-rule bg-paper text-ink px-4 py-2.5 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-mute hover:text-ink"
          >
            &times;
          </button>
        )}
      </div>
    </div>
  );
}
