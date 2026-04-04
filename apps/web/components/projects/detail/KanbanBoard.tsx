"use client";

import { useState, useMemo } from "react";
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import { useDroppable } from "@dnd-kit/core";
import type { Task, TaskStatus } from "@task-tree/shared";
import { updateTask } from "@task-tree/shared";
import KanbanCard from "./KanbanCard";

interface KanbanBoardProps {
  tasks: Task[];
  onTaskUpdate?: (updated: Task) => void;
}

const COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: "not_started", label: "Not Started" },
  { status: "in_progress", label: "In Progress" },
  { status: "blocked", label: "Blocked" },
  { status: "complete", label: "Complete" },
];

function KanbanColumn({
  status,
  label,
  tasks,
}: {
  status: TaskStatus;
  label: string;
  tasks: Task[];
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div
      ref={setNodeRef}
      className={`flex-1 min-w-[220px] rounded-lg border p-3 ${
        isOver ? "border-blue-400 bg-blue-50" : "border-gray-200 bg-gray-50"
      }`}
    >
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
        {label}{" "}
        <span className="text-gray-400">({tasks.length})</span>
      </h3>
      <div className="space-y-2">
        {tasks.map((task) => (
          <div key={task.id} data-task-id={task.id}>
            <KanbanCard task={task} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function KanbanBoard({ tasks, onTaskUpdate }: KanbanBoardProps) {
  const [localTasks, setLocalTasks] = useState<Task[]>(tasks);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const columns = useMemo(() => {
    const map: Record<string, Task[]> = {};
    for (const col of COLUMNS) {
      map[col.status] = localTasks.filter((t) => t.status === col.status);
    }
    return map;
  }, [localTasks]);

  function handleDragStart(event: DragStartEvent) {
    const task = localTasks.find((t) => t.id === event.active.id);
    setActiveTask(task ?? null);
  }

  async function handleDragEnd(event: DragEndEvent) {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const newStatus = over.id as TaskStatus;
    const taskId = active.id as string;
    const task = localTasks.find((t) => t.id === taskId);
    if (!task || task.status === newStatus) return;

    setLocalTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)),
    );

    try {
      const updated = await updateTask(taskId, { status: newStatus });
      onTaskUpdate?.(updated);
    } catch {
      setLocalTasks((prev) =>
        prev.map((t) =>
          t.id === taskId ? { ...t, status: task.status } : t,
        ),
      );
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {COLUMNS.map((col) => (
          <KanbanColumn
            key={col.status}
            status={col.status}
            label={col.label}
            tasks={columns[col.status] ?? []}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask ? <KanbanCard task={activeTask} /> : null}
      </DragOverlay>
    </DndContext>
  );
}
