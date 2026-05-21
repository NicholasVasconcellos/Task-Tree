"use client";

import Link from "next/link";
import type { Idea, Tag } from "@task-tree/shared";
import { updateIdea, deleteIdea } from "@task-tree/shared";
import TagChip from "@/components/shared/TagChip";
import RefineButton from "@/components/ai/RefineButton";

interface IdeaRowProps {
  idea: Idea & { tags?: Pick<Tag, "id" | "name" | "color">[] };
  onMutate: () => void;
}

const statusColors: Record<string, string> = {
  new: "bg-accent/10 text-accent",
  processing: "bg-ready/10 text-ready",
  processed: "bg-check/10 text-check",
  archived: "bg-panel text-ink-mute",
};

export default function IdeaRow({ idea, onMutate }: IdeaRowProps) {
  const handleArchive = async () => {
    await updateIdea(idea.id, { status: "archived" });
    onMutate();
  };

  const handleDelete = async () => {
    await deleteIdea(idea.id);
    onMutate();
  };

  const date = new Date(idea.created_at).toLocaleDateString();

  return (
    <div className="flex items-center justify-between p-4 border-b border-rule hover:bg-panel">
      <div className="flex-1 min-w-0">
        <Link
          href={`/ideas/${idea.id}`}
          className="text-sm font-medium text-ink hover:text-accent truncate block"
        >
          {idea.title}
        </Link>
        <span className="text-xs text-ink-dim">{date}</span>
      </div>

      <div className="flex items-center gap-3 ml-4">
        {(idea.tags ?? []).map((tag) => (
          <TagChip key={tag.id} tag={tag} />
        ))}
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${statusColors[idea.status] ?? "bg-panel text-ink"}`}
        >
          {idea.status}
        </span>

        <div className="flex items-center gap-1">
          <RefineButton
            objectType="idea"
            objectId={idea.id}
            objectData={idea as unknown as Record<string, unknown>}
            onRefine={onMutate}
          />
          <Link
            href={`/ideas/${idea.id}`}
            className="text-xs text-ink-dim hover:text-accent"
          >
            Edit
          </Link>
          <button
            onClick={handleArchive}
            className="text-xs text-ink-dim hover:text-ready"
          >
            Archive
          </button>
          <button
            onClick={handleDelete}
            className="text-xs text-ink-dim hover:text-warn"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
