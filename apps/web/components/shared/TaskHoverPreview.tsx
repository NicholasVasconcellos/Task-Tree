"use client";

import { useState } from "react";
import type { Task } from "@task-tree/shared";

interface TaskHoverPreviewProps {
  task: Task;
  children: React.ReactNode;
}

export default function TaskHoverPreview({
  task,
  children,
}: TaskHoverPreviewProps) {
  const [show, setShow] = useState(false);

  return (
    <div
      className="relative group inline-block"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}
      {show && (
        <div className="absolute left-0 top-full z-50 mt-1 w-64 rounded-lg border border-gray-200 bg-white p-3 shadow-lg">
          <p className="font-medium text-sm text-gray-900 truncate">
            {task.title}
          </p>
          <div className="mt-2 space-y-1 text-xs text-gray-600">
            <div className="flex justify-between">
              <span>Status</span>
              <span className="font-medium">
                {task.status.replace("_", " ")}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Progress</span>
              <span className="font-medium">
                {task.progress != null ? `${task.progress}%` : "—"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Due date</span>
              <span className="font-medium">
                {task.due_date
                  ? new Date(task.due_date).toLocaleDateString()
                  : "—"}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
