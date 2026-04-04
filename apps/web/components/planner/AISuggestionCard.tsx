"use client";

import { useState } from "react";
import { logActivity } from "@task-tree/shared";

interface Suggestion {
  type: string;
  title: string;
  description: string;
  targetId?: string;
  impact: "high" | "medium" | "low";
}

interface AISuggestionCardProps {
  suggestion: Suggestion;
  onAccept: (suggestion: Suggestion) => void;
  onDismiss: (suggestion: Suggestion) => void;
}

const impactColors = {
  high: "border-red-200 bg-red-50",
  medium: "border-yellow-200 bg-yellow-50",
  low: "border-blue-200 bg-blue-50",
};

const impactBadgeColors = {
  high: "bg-red-100 text-red-700",
  medium: "bg-yellow-100 text-yellow-700",
  low: "bg-blue-100 text-blue-700",
};

export default function AISuggestionCard({
  suggestion,
  onAccept,
  onDismiss,
}: AISuggestionCardProps) {
  const [dismissed, setDismissed] = useState(false);
  const [accepted, setAccepted] = useState(false);

  if (dismissed) return null;

  async function handleAccept() {
    setAccepted(true);
    try {
      await logActivity({
        actor: "ai",
        actor_name: "ai_planner",
        action: "update",
        object_id: suggestion.targetId || "planner",
        object_type: "project",
        next: {
          action: "accept_suggestion",
          suggestionType: suggestion.type,
          suggestionTitle: suggestion.title,
        },
      });
    } catch {
      // Activity logging is best-effort
    }
    onAccept(suggestion);
  }

  function handleDismiss() {
    setDismissed(true);
    onDismiss(suggestion);
  }

  return (
    <div
      className={`border rounded-lg p-4 ${impactColors[suggestion.impact]} transition-opacity ${accepted ? "opacity-60" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-medium uppercase text-gray-500">
              {suggestion.type}
            </span>
            <span
              className={`text-xs px-1.5 py-0.5 rounded ${impactBadgeColors[suggestion.impact]}`}
            >
              {suggestion.impact}
            </span>
          </div>
          <h4 className="font-medium text-gray-900">{suggestion.title}</h4>
          <p className="text-sm text-gray-600 mt-1">
            {suggestion.description}
          </p>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <button
            onClick={handleAccept}
            disabled={accepted}
            className="px-3 py-1.5 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
          >
            {accepted ? "Accepted" : "Accept"}
          </button>
          <button
            onClick={handleDismiss}
            className="px-3 py-1.5 text-sm bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
