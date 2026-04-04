'use client';

import { useState } from 'react';
import type { Tag, TaskStatus } from '@task-tree/shared';
import { addTagToObject, updateTask } from '@task-tree/shared';
import TagPicker from './TagPicker';

interface MultiSelectToolbarProps {
  selectedIds: string[];
  objectType: 'task';
  tags?: Tag[];
  onClear: () => void;
  onMutate: () => void;
}

const statusOptions: TaskStatus[] = [
  'not_started',
  'in_progress',
  'blocked',
  'complete',
  'archived',
];

export default function MultiSelectToolbar({
  selectedIds,
  objectType,
  tags,
  onClear,
  onMutate,
}: MultiSelectToolbarProps) {
  const [showTagPicker, setShowTagPicker] = useState(false);
  const [bulkStatus, setBulkStatus] = useState<TaskStatus | ''>('');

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
      selectedIds.map((id) =>
        updateTask(id, { status }).catch(() => {}),
      ),
    );
    setBulkStatus('');
    onMutate();
  }

  return (
    <div className="flex items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2">
      <span className="text-sm font-medium text-blue-700">
        {selectedIds.length} selected
      </span>

      {/* Bulk tag assign */}
      <button
        type="button"
        onClick={() => setShowTagPicker(!showTagPicker)}
        className="rounded-md border border-gray-300 bg-white px-3 py-1 text-sm hover:bg-gray-50"
      >
        Assign Tag
      </button>

      {showTagPicker && (
        <div className="absolute mt-24 z-10 rounded-md border bg-white p-2 shadow-lg">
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
        className="rounded-md border border-gray-300 bg-white px-3 py-1 text-sm"
      >
        <option value="">Change Status...</option>
        {statusOptions.map((s) => (
          <option key={s} value={s}>
            {s.replace('_', ' ')}
          </option>
        ))}
      </select>

      <button
        type="button"
        onClick={onClear}
        className="ml-auto text-sm text-gray-500 hover:text-gray-700"
      >
        Clear
      </button>
    </div>
  );
}
