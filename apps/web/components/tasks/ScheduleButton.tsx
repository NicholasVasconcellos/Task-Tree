"use client";

import { useState } from "react";

interface ScheduleButtonProps {
  taskId: string;
  scheduledAt?: string | null;
  calendarId?: string;
}

export default function ScheduleButton({
  taskId,
  scheduledAt,
  calendarId,
}: ScheduleButtonProps) {
  const [loading, setLoading] = useState(false);
  const [scheduled, setScheduled] = useState<string | null>(
    scheduledAt || null,
  );
  const [error, setError] = useState<string | null>(null);

  async function handleSchedule() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/ai/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId, calendarId }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to schedule");
      }

      const result = await response.json();
      setScheduled(result.scheduledStart);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Scheduling failed");
    } finally {
      setLoading(false);
    }
  }

  if (scheduled) {
    const date = new Date(scheduled);
    const formattedDate = date.toLocaleDateString();
    const formattedTime = date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    return (
      <div className="flex items-center gap-2">
        <span className="text-sm text-green-600" title="Scheduled on calendar">
          📅 {formattedDate} at {formattedTime}
        </span>
        <button
          onClick={handleSchedule}
          disabled={loading}
          className="text-xs text-gray-500 hover:text-gray-700"
        >
          Reschedule
        </button>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={handleSchedule}
        disabled={loading}
        className="inline-flex items-center gap-1 rounded bg-blue-500 px-3 py-1 text-sm text-white hover:bg-blue-600 disabled:opacity-50"
      >
        {loading ? "Scheduling..." : "Schedule on Calendar"}
      </button>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
