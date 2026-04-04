"use client";

import { useMemo } from "react";
import type { Task } from "@task-tree/shared";
import type { Milestone } from "@task-tree/shared";
import type { TaskDependency } from "@task-tree/shared";

interface GanttTimelineProps {
  tasks: Task[];
  milestones?: Milestone[];
  dependencies?: TaskDependency[];
}

const DAY_WIDTH = 32;

function daysBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

function formatDate(d: Date): string {
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function GanttTimeline({
  tasks,
  milestones = [],
  dependencies = [],
}: GanttTimelineProps) {
  const { datedTasks, timelineStart, totalDays, dayHeaders } = useMemo(() => {
    const dated = tasks.filter((t) => t.start_date || t.due_date);
    if (dated.length === 0) {
      return {
        datedTasks: [],
        timelineStart: new Date(),
        totalDays: 0,
        dayHeaders: [],
      };
    }

    const allDates = dated.flatMap((t) => {
      const dates: Date[] = [];
      if (t.start_date) dates.push(new Date(t.start_date));
      if (t.due_date) dates.push(new Date(t.due_date));
      return dates;
    });
    const min = new Date(Math.min(...allDates.map((d) => d.getTime())));
    const max = new Date(Math.max(...allDates.map((d) => d.getTime())));
    const start = new Date(min);
    start.setDate(start.getDate() - 1);
    const days = daysBetween(start, max) + 3;

    const headers: { label: string; date: Date }[] = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      headers.push({ label: formatDate(d), date: d });
    }

    return {
      datedTasks: dated,
      timelineStart: start,
      totalDays: days,
      dayHeaders: headers,
    };
  }, [tasks]);

  if (datedTasks.length === 0) {
    return (
      <p className="text-sm text-gray-500">
        No tasks with dates. Add start_date or due_date to see the timeline.
      </p>
    );
  }

  return (
    <div className="overflow-auto">
      <div style={{ minWidth: totalDays * DAY_WIDTH + 200 }}>
        {/* Header row */}
        <div className="flex border-b border-gray-200">
          <div className="w-[200px] shrink-0 px-2 py-1 text-xs font-medium text-gray-500">
            Task
          </div>
          <div className="flex">
            {dayHeaders.map((h, i) => (
              <div
                key={i}
                className="text-center text-[10px] text-gray-400 border-l border-gray-100"
                style={{ width: DAY_WIDTH }}
              >
                {i % 3 === 0 ? h.label : ""}
              </div>
            ))}
          </div>
        </div>

        {/* Task bars */}
        {datedTasks.map((task) => {
          const start = task.start_date
            ? new Date(task.start_date)
            : new Date(task.due_date!);
          const end = task.due_date
            ? new Date(task.due_date)
            : new Date(task.start_date!);
          const left = daysBetween(timelineStart, start) * DAY_WIDTH;
          const width = Math.max(daysBetween(start, end), 1) * DAY_WIDTH;

          const hasDependency = dependencies.some(
            (d) => d.task_id === task.id || d.blocked_by_task_id === task.id,
          );

          return (
            <div
              key={task.id}
              className="flex items-center border-b border-gray-50"
            >
              <div className="w-[200px] shrink-0 truncate px-2 py-1.5 text-xs text-gray-700">
                {task.title}
              </div>
              <div className="relative h-8 flex-1">
                <div
                  className="absolute top-1 h-6 rounded bg-blue-500 opacity-80"
                  style={{ left, width }}
                  title={`${task.title}: ${formatDate(start)} – ${formatDate(end)}`}
                />
                {hasDependency && (
                  <div
                    className="absolute top-3.5 h-0.5 bg-red-400"
                    style={{ left: left + width, width: 20 }}
                    title="dependency line"
                  />
                )}
              </div>
            </div>
          );
        })}

        {/* Milestone markers */}
        {milestones.length > 0 && (
          <div className="mt-2 flex items-center gap-3 px-2">
            {milestones.map((m) => (
              <span
                key={m.id}
                className="inline-flex items-center gap-1 text-xs text-amber-600"
                title={m.title}
              >
                <span className="inline-block h-3 w-3 rotate-45 bg-amber-500 diamond" />
                {m.title}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
