"use client";

import { useState, useEffect } from "react";
import type { Tag } from "@task-tree/shared";
import { getTags } from "@task-tree/shared";
import TagChip from "./TagChip";

interface TagPickerProps {
  selectedTagIds: string[];
  onToggle: (tagId: string) => void;
  tags?: Tag[];
}

export default function TagPicker({
  selectedTagIds,
  onToggle,
  tags: propTags,
}: TagPickerProps) {
  const [tags, setTags] = useState<Tag[]>(propTags ?? []);

  useEffect(() => {
    if (propTags) {
      setTags(propTags);
      return;
    }
    getTags()
      .then(setTags)
      .catch(() => setTags([]));
  }, [propTags]);

  if (tags.length === 0) {
    return <p className="text-xs text-gray-400">No tags available.</p>;
  }

  return (
    <div className="flex flex-wrap gap-1">
      {tags.map((tag) => {
        const selected = selectedTagIds.includes(tag.id);
        return (
          <button
            key={tag.id}
            type="button"
            onClick={() => onToggle(tag.id)}
            className={`rounded-full border px-2 py-0.5 text-xs transition-colors ${
              selected
                ? "border-blue-400 ring-1 ring-blue-300"
                : "border-transparent hover:border-gray-300"
            }`}
          >
            <TagChip tag={tag} />
          </button>
        );
      })}
    </div>
  );
}
