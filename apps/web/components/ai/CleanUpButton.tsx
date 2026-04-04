"use client";

import { useState } from "react";
import type { ArchiveSuggestion } from "@task-tree/shared/ai/archiver";

interface CleanUpButtonProps {
  onSuggestions?: (suggestions: ArchiveSuggestion[]) => void;
}

export default function CleanUpButton({ onSuggestions }: CleanUpButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCleanUp() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/archive", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to run archiver");
        return;
      }
      if (onSuggestions) {
        onSuggestions(data.suggestions || []);
      }
    } catch {
      setError("Failed to run archiver");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        onClick={handleCleanUp}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-md bg-amber-100 px-4 py-2 text-sm font-medium text-amber-700 hover:bg-amber-200 disabled:opacity-50"
      >
        {loading ? "Running..." : "Clean Up"}
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
