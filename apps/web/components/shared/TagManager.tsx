"use client";

import { useState, useEffect } from "react";
import type { Tag, ObjectType } from "@task-tree/shared";
import {
  getTags,
  createTag,
  addTagToObject,
  removeTagFromObject,
  getTagsForObject,
} from "@task-tree/shared";
import TagChip from "./TagChip";

interface TagManagerProps {
  objectId: string;
  objectType: ObjectType;
}

export default function TagManager({ objectId, objectType }: TagManagerProps) {
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [assignedTagIds, setAssignedTagIds] = useState<Set<string>>(new Set());
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState("#3b82f6");
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    getTags()
      .then(setAllTags)
      .catch(() => setAllTags([]));
    getTagsForObject(objectId, objectType)
      .then((data) => {
        const ids = new Set(data.map((ot: { tag_id: string }) => ot.tag_id));
        setAssignedTagIds(ids);
      })
      .catch(() => setAssignedTagIds(new Set()));
  }, [objectId, objectType]);

  async function handleCreate() {
    if (!newName.trim()) return;
    try {
      const tag = await createTag({ name: newName.trim(), color: newColor });
      setAllTags((prev) => [...prev, tag]);
      await addTagToObject(tag.id, objectId, objectType);
      setAssignedTagIds((prev) => new Set([...prev, tag.id]));
      setNewName("");
      setShowCreate(false);
    } catch {
      // fallback
    }
  }

  async function handleToggle(tagId: string) {
    if (assignedTagIds.has(tagId)) {
      await removeTagFromObject(tagId, objectId, objectType).catch(() => {});
      setAssignedTagIds((prev) => {
        const next = new Set(prev);
        next.delete(tagId);
        return next;
      });
    } else {
      await addTagToObject(tagId, objectId, objectType).catch(() => {});
      setAssignedTagIds((prev) => new Set([...prev, tagId]));
    }
  }

  const assignedTags = allTags.filter((t) => assignedTagIds.has(t.id));

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-700">Tags</span>
        <button
          type="button"
          onClick={() => setShowCreate(!showCreate)}
          className="text-xs text-blue-600 hover:underline"
        >
          + New Tag
        </button>
      </div>

      {/* Assigned tags */}
      <div className="flex flex-wrap gap-1">
        {assignedTags.map((tag) => (
          <TagChip
            key={tag.id}
            tag={tag}
            onRemove={() => handleToggle(tag.id)}
          />
        ))}
      </div>

      {/* Available tags to assign */}
      <div className="flex flex-wrap gap-1">
        {allTags
          .filter((t) => !assignedTagIds.has(t.id))
          .map((tag) => (
            <button
              key={tag.id}
              type="button"
              onClick={() => handleToggle(tag.id)}
              className="rounded-full border border-dashed border-gray-300 px-2 py-0.5 text-xs text-gray-500 hover:border-blue-400 hover:text-blue-600"
            >
              + {tag.name}
            </button>
          ))}
      </div>

      {/* Create tag form */}
      {showCreate && (
        <div className="flex items-center gap-2 pt-1">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Tag name"
            className="rounded-md border border-gray-300 px-2 py-1 text-sm"
          />
          <input
            type="color"
            value={newColor}
            onChange={(e) => setNewColor(e.target.value)}
            className="h-8 w-8 cursor-pointer rounded border border-gray-300"
            title="Pick a color"
          />
          <button
            type="button"
            onClick={handleCreate}
            disabled={!newName.trim()}
            className="rounded-md bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Create
          </button>
        </div>
      )}
    </div>
  );
}
