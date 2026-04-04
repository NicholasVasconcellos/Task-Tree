'use client';

import type { Tag } from '@task-tree/shared';

interface TagChipProps {
  tag: Pick<Tag, 'name' | 'color'>;
  onRemove?: () => void;
}

export default function TagChip({ tag, onRemove }: TagChipProps) {
  const backgroundColor = tag.color ? `${tag.color}20` : '#e5e7eb';
  const color = tag.color ?? '#6b7280';

  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
      style={{ backgroundColor, color }}
    >
      {tag.name}
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 hover:opacity-70"
        >
          ×
        </button>
      )}
    </span>
  );
}
