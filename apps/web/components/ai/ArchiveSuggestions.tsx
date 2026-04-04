"use client";

import { useState } from "react";
import type { ArchiveSuggestion } from "@task-tree/shared/ai/archiver";

interface ArchiveSuggestionsProps {
  suggestions: ArchiveSuggestion[];
  onAccept?: (suggestion: ArchiveSuggestion) => void;
  onDismiss?: (suggestion: ArchiveSuggestion) => void;
}

export default function ArchiveSuggestions({
  suggestions: initialSuggestions,
  onAccept,
  onDismiss,
}: ArchiveSuggestionsProps) {
  const [suggestions, setSuggestions] =
    useState<ArchiveSuggestion[]>(initialSuggestions);
  const [archiving, setArchiving] = useState<Set<string>>(new Set());

  async function handleAccept(suggestion: ArchiveSuggestion) {
    setArchiving((prev) => new Set(prev).add(suggestion.id));
    try {
      await fetch("/api/ai/archive", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: suggestion.id,
          type: suggestion.type,
          action: "archive",
        }),
      });
      setSuggestions((prev) => prev.filter((s) => s.id !== suggestion.id));
      onAccept?.(suggestion);
    } catch {
      // keep in list on failure
    } finally {
      setArchiving((prev) => {
        const next = new Set(prev);
        next.delete(suggestion.id);
        return next;
      });
    }
  }

  function handleDismiss(suggestion: ArchiveSuggestion) {
    setSuggestions((prev) => prev.filter((s) => s.id !== suggestion.id));
    onDismiss?.(suggestion);
  }

  async function handleAcceptAll() {
    for (const suggestion of suggestions) {
      await handleAccept(suggestion);
    }
  }

  if (suggestions.length === 0) {
    return (
      <p className="text-sm text-gray-500">No archive suggestions found.</p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">
          Archive Suggestions
        </h3>
        <button
          onClick={handleAcceptAll}
          className="text-sm text-amber-600 hover:text-amber-800 font-medium"
        >
          Accept All
        </button>
      </div>

      <ul className="divide-y divide-gray-200">
        {suggestions.map((suggestion) => (
          <li key={suggestion.id} className="py-3">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="inline-block rounded px-1.5 py-0.5 text-xs font-medium bg-gray-100 text-gray-600">
                    {suggestion.type}
                  </span>
                  <span className="font-medium text-gray-900 truncate">
                    {suggestion.title}
                  </span>
                </div>
                <p className="mt-1 text-sm text-gray-500">
                  Reason: {suggestion.reason}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleAccept(suggestion)}
                  disabled={archiving.has(suggestion.id)}
                  className="rounded px-3 py-1 text-sm font-medium bg-green-100 text-green-700 hover:bg-green-200 disabled:opacity-50"
                >
                  Accept
                </button>
                <button
                  onClick={() => handleDismiss(suggestion)}
                  className="rounded px-3 py-1 text-sm font-medium bg-gray-100 text-gray-600 hover:bg-gray-200"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
