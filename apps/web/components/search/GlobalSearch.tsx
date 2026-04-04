"use client";

import { useState, useEffect, useCallback } from "react";
import { searchAll } from "@task-tree/shared/src/lib/search";
import type { SearchResponse } from "@task-tree/shared/src/lib/search";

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
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            &times;
          </button>
        )}
      </div>
    </div>
  );
}
