"use client";

import type { ScoredItem } from "@task-tree/shared/src/lib/scoring";
import { getPriorityTier } from "@task-tree/shared/src/lib/scoring";

interface ScoringBreakdownProps {
  items: ScoredItem[];
}

const tierBadgeColors = {
  high: "bg-red-100 text-red-800",
  medium: "bg-yellow-100 text-yellow-800",
  low: "bg-green-100 text-green-800",
};

export default function ScoringBreakdown({ items }: ScoringBreakdownProps) {
  const sorted = [...items].sort((a, b) => b.priority - a.priority);

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-3">
        Scoring Breakdown
      </h3>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b text-left text-gray-600">
              <th className="py-2 pr-4">Item</th>
              <th className="py-2 pr-4">Impact</th>
              <th className="py-2 pr-4">Urgency</th>
              <th className="py-2 pr-4">Effort (h)</th>
              <th className="py-2 pr-4">Score</th>
              <th className="py-2">Tier</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((item) => {
              const tier = getPriorityTier(item.priority);
              return (
                <tr key={item.id} className="border-b">
                  <td className="py-2 pr-4 font-medium">{item.title}</td>
                  <td className="py-2 pr-4">{item.impact_score}</td>
                  <td className="py-2 pr-4 capitalize">{item.urgency}</td>
                  <td className="py-2 pr-4">{item.effort}</td>
                  <td className="py-2 pr-4 font-bold">{item.priority}</td>
                  <td className="py-2">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${tierBadgeColors[tier]}`}
                    >
                      {tier}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
