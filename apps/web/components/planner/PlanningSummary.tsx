"use client";

interface PlanningSummaryProps {
  summary: string;
}

export default function PlanningSummary({ summary }: PlanningSummaryProps) {
  if (!summary) return null;

  return (
    <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
      <h3 className="text-sm font-semibold text-indigo-900 mb-2">
        Planning Summary
      </h3>
      <div className="text-sm text-indigo-800 whitespace-pre-wrap">
        {summary}
      </div>
    </div>
  );
}
