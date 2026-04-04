"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { Tag } from "@task-tree/shared";
import { getTags } from "@task-tree/shared";
import TagChip from "@/components/shared/TagChip";

export default function TagsPage() {
  const [tags, setTags] = useState<Tag[]>([]);

  useEffect(() => {
    getTags()
      .then(setTags)
      .catch(() => setTags([]));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Tags</h1>
      <p className="text-sm text-gray-500">
        View all ideas, projects, and tasks grouped by tag.
      </p>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <Link key={tag.id} href={`/tags/${tag.id}`}>
            <TagChip tag={tag} />
          </Link>
        ))}
      </div>
    </div>
  );
}
