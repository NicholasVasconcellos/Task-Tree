"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { getIdeas, getTags } from "@task-tree/shared";
import type { Idea, Tag } from "@task-tree/shared";
import IdeaList from "@/components/ideas/IdeaList";

function IdeasContent() {
  const searchParams = useSearchParams();
  const statusFilter = searchParams.get("status");
  const tagFilterParam = searchParams.get("tag_id");
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [tagFilter, setTagFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (tagFilterParam) setTagFilter(tagFilterParam);
  }, [tagFilterParam]);

  useEffect(() => {
    getTags()
      .then(setTags)
      .catch(() => setTags([]));
  }, []);

  const fetchIdeas = useCallback(async () => {
    setLoading(true);
    try {
      const all = await getIdeas();
      // Filter: default view excludes archived
      const filtered = statusFilter
        ? all.filter((i) => i.status === statusFilter)
        : all.filter((i) => i.status !== "archived");
      setIdeas(filtered);
    } catch {
      // silently handle — no Supabase in dev
      setIdeas([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchIdeas();
  }, [fetchIdeas]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Ideas</h1>
      </div>

      {/* Tag filter */}
      <div className="mb-4">
        <select
          value={tagFilter}
          onChange={(e) => setTagFilter(e.target.value)}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
        >
          <option value="all">All Tags</option>
          {tags.map((tag) => (
            <option key={tag.id} value={tag.id}>
              {tag.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-gray-500 text-sm">Loading...</p>
      ) : (
        <IdeaList ideas={ideas} onMutate={fetchIdeas} />
      )}
    </div>
  );
}

export default function IdeasPage() {
  return (
    <Suspense fallback={<p className="text-gray-500 text-sm">Loading...</p>}>
      <IdeasContent />
    </Suspense>
  );
}
