"use client";

import { useState } from "react";

interface DiffViewerProps {
  diff: Record<string, { before: unknown; after: unknown }> | null;
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  return String(value);
}

export default function DiffViewer({ diff }: DiffViewerProps) {
  const [expanded, setExpanded] = useState(false);

  if (!diff || Object.keys(diff).length === 0) {
    return null;
  }

  const fields = Object.keys(diff);

  return (
    <div className="mt-2">
      <button
        onClick={() => setExpanded(!expanded)}
        className="text-xs text-blue-600 hover:text-blue-800"
      >
        {expanded ? "Hide changes" : `Show changes (${fields.length} field${fields.length !== 1 ? "s" : ""})`}
      </button>

      {expanded && (
        <div className="mt-2 border rounded overflow-hidden text-xs">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 text-gray-600">
                <th className="px-3 py-1.5 text-left font-medium">Field</th>
                <th className="px-3 py-1.5 text-left font-medium">Before</th>
                <th className="px-3 py-1.5 text-left font-medium">After</th>
              </tr>
            </thead>
            <tbody>
              {fields.map((field) => {
                const change = diff[field] as {
                  before: unknown;
                  after: unknown;
                };
                return (
                  <tr key={field} className="border-t">
                    <td className="px-3 py-1.5 font-mono text-gray-700">
                      {field}
                    </td>
                    <td className="px-3 py-1.5 text-red-700 bg-red-50">
                      <pre className="whitespace-pre-wrap">
                        {formatValue(change.before)}
                      </pre>
                    </td>
                    <td className="px-3 py-1.5 text-green-700 bg-green-50">
                      <pre className="whitespace-pre-wrap">
                        {formatValue(change.after)}
                      </pre>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
