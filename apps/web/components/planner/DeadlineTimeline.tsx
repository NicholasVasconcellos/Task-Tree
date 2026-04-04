"use client";

import type { ScoredItem } from "@task-tree/shared/src/lib/scoring";

interface DeadlineTimelineProps {
  items: ScoredItem[];
}

export default function DeadlineTimeline({ items }: DeadlineTimelineProps) {
  const withDeadlines = items
    .filter((item) => item.due_date || item.due_date === null)
    .filter((item) => item.due_date)
    .sort((a, b) => {
      const dateA = new Date(a.due_date!).getTime();
      const dateB = new Date(b.due_date!).getTime();
      return dateA - dateB;
    });

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-3">
        Upcoming Deadlines
      </h3>
      {withDeadlines.length === 0 ? (
        <p className="text-sm text-gray-500">No upcoming deadlines.</p>
      ) : (
        <div className="space-y-2">
          {withDeadlines.map((item) => {
            const due = new Date(item.due_date!);
            const now = new Date();
            const daysUntil = Math.ceil(
              (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
            );
            const isOverdue = daysUntil < 0;
            const isUrgent = daysUntil <= 3 && daysUntil >= 0;

            return (
              <div
                key={item.id}
                className={`flex items-center justify-between p-2 rounded text-sm ${
                  isOverdue
                    ? "bg-red-50 text-red-800"
                    : isUrgent
                      ? "bg-amber-50 text-amber-800"
                      : "bg-gray-50 text-gray-700"
                }`}
              >
                <div>
                  <span className="font-medium">{item.title}</span>
                  <span className="text-xs ml-2 opacity-75">{item.type}</span>
                </div>
                <div className="text-right">
                  <span>{due.toLocaleDateString()}</span>
                  <span className="ml-2 text-xs">
                    {isOverdue
                      ? `${Math.abs(daysUntil)}d overdue`
                      : `${daysUntil}d left`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
