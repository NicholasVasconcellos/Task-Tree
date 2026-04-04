'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { getIdeas } from '@task-tree/shared';
import type { Idea } from '@task-tree/shared';
import IdeaList from '@/components/ideas/IdeaList';

export default function IdeasPage() {
  const searchParams = useSearchParams();
  const statusFilter = searchParams.get('status');
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchIdeas = useCallback(async () => {
    setLoading(true);
    try {
      const all = await getIdeas();
      // Filter: default view excludes archived
      const filtered = statusFilter
        ? all.filter((i) => i.status === statusFilter)
        : all.filter((i) => i.status !== 'archived');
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

      {loading ? (
        <p className="text-gray-500 text-sm">Loading...</p>
      ) : (
        <IdeaList ideas={ideas} onMutate={fetchIdeas} />
      )}
    </div>
  );
}
