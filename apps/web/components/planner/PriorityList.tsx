"use client";

import Link from "next/link";
import type { ScoredItem } from "@task-tree/shared/src/lib/scoring";
import { getPriorityTier } from "@task-tree/shared/src/lib/scoring";

interface PriorityListProps {
  items: ScoredItem[];
}

const tierColors = {
  high: "border-l-red-500 bg-red-50",
  medium: "border-l-yellow-500 bg-yellow-50",
  low: "border-l-green-500 bg-green-50",
};

const tierBadgeColors = {
  high: "bg-red-100 text-red-800",
  medium: "bg-yellow-100 text-yellow-800",
  low: "bg-green-100 text-green-800",
};

export default function PriorityList({ items }: PriorityListProps) {
  const sorted = [...items].sort((a, b) => b.priority - a.priority);

  return (
    <div className="space-y-2">
      {sorted.length === 0 && (
        <p className="text-gray-500 text-sm py-4">
          No active items to prioritize.
        </p>
      )}
      {sorted.map((item) => {
        const tier = getPriorityTier(item.priority);
        const href =
          item.type === "task" ? `/tasks/${item.id}` : `/projects/${item.id}`;

        return (
          <Link
            key={item.id}
            href={href}
            className={`block border-l-4 rounded-md p-3 hover:shadow-md transition-shadow ${tierColors[tier]}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500 uppercase">
                    {item.type}
                  </span>
                  <h3 className="font-medium text-gray-900 truncate">
                    {item.title}
                  </h3>
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-gray-600">
                  <span>Impact: {item.impact_score}</span>
                  <span>Urgency: {item.urgency}</span>
                  <span>
                    Effort: {item.expected_hours ?? "—"}h
                  </span>
                  {item.due_date && (
                    <span>Due: {new Date(item.due_date).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 ml-3">
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${tierBadgeColors[tier]}`}
                >
                  {tier}
                </span>
                <span className="text-sm font-bold text-gray-700">
                  {item.priority}
                </span>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
