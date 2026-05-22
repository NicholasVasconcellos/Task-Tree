"use client";

import { useState } from "react";
import type { Tag, TaskStatus } from "@task-tree/shared";
import { addTagToObject, updateTask } from "@task-tree/shared";
import TagPicker from "./TagPicker";

interface MultiSelectToolbarProps {
  selectedIds: string[];
  objectType: "task";
  tags?: Tag[];
  onClear: () => void;
  onMutate: () => void;
}

const statusOptions: TaskStatus[] = [
  "not_started",
  "in_progress",
  "blocked",
  "complete",
  "archived",
];

export default function MultiSelectToolbar({
  selectedIds,
  objectType,
  tags,
  onClear,
  onMutate,
}: MultiSelectToolbarProps) {
  const [showTagPicker, setShowTagPicker] = useState(false);
  const [bulkStatus, setBulkStatus] = useState<TaskStatus | "">("");

  if (selectedIds.length === 0) return null;

  async function handleBulkTagAssign(tagId: string) {
    await Promise.all(
      selectedIds.map((id) =>
        addTagToObject(tagId, id, objectType).catch(() => {}),
      ),
    );
    setShowTagPicker(false);
    onMutate();
  }

  async function handleBulkStatusChange(status: TaskStatus) {
    await Promise.all(
      selectedIds.map((id) => updateTask(id, { status }).catch(() => {})),
    );
    setBulkStatus("");
    onMutate();
  }

  return (
    <div className="flex items-center gap-3 rounded-lg border border-accent/30 bg-accent/5 px-4 py-2">
      <span className="text-sm font-medium text-accent">
        {selectedIds.length} selected
      </span>

      {/* Bulk tag assign */}
      <button
        type="button"
        onClick={() => setShowTagPicker(!showTagPicker)}
        className="rounded-md border border-rule bg-paper text-ink px-3 py-1 text-sm hover:bg-panel"
      >
        Assign Tag
      </button>

      {showTagPicker && (
        <div className="absolute mt-24 z-10 rounded-md border border-rule bg-paper p-2 shadow-card">
          <TagPicker
            selectedTagIds={[]}
            onToggle={handleBulkTagAssign}
            tags={tags}
          />
        </div>
      )}

      {/* Bulk status change */}
      <select
        value={bulkStatus}
        onChange={(e) => {
          const status = e.target.value as TaskStatus;
          if (status) handleBulkStatusChange(status);
        }}
        className="rounded-md border border-rule bg-paper text-ink px-3 py-1 text-sm"
      >
        <option value="">Change Status...</option>
        {statusOptions.map((s) => (
          <option key={s} value={s}>
            {s.replace("_", " ")}
          </option>
        ))}
      </select>

      <button
        type="button"
        onClick={onClear}
        className="ml-auto text-sm text-ink-dim hover:text-ink"
      >
        Clear
      </button>
    </div>
  );
}
