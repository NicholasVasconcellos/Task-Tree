"use client";

import { useEffect, useState, useCallback } from "react";
import { getActivityFeed } from "@task-tree/shared";
import type { ActivityLogEntry } from "@task-tree/shared";
import ActivityEntry from "./ActivityEntry";
import ActivityFilters, { type ActivityFilterValues } from "./ActivityFilters";

interface ActivityFeedProps {
  objectId?: string;
  objectType?: string;
}

const PAGE_SIZE = 20;

export default function ActivityFeed({
  objectId,
  objectType,
}: ActivityFeedProps) {
  const [entries, setEntries] = useState<ActivityLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [offset, setOffset] = useState(0);
  const [filters, setFilters] = useState<ActivityFilterValues>({});

  const fetchEntries = useCallback(
    async (currentOffset: number, append = false) => {
      setLoading(true);
      try {
        const feedFilters: Record<string, string | undefined> = {
          actor: filters.actor,
          object_type: filters.objectType ?? objectType,
          action: filters.actionType,
          startDate: filters.startDate,
          endDate: filters.endDate,
        };

        const { data, count } = await getActivityFeed(
          feedFilters,
          PAGE_SIZE,
          currentOffset,
        );

        // If this is a per-object feed, further filter by objectId client-side
        const filtered =
          objectId && objectType
            ? data.filter(
                (e) =>
                  e.object_id === objectId &&
                  e.object_type === objectType,
              )
            : data;

        setEntries((prev) => (append ? [...prev, ...filtered] : filtered));
        setTotalCount(count);
      } catch {
        if (!append) setEntries([]);
      } finally {
        setLoading(false);
      }
    },
    [filters, objectId, objectType],
  );

  useEffect(() => {
    setOffset(0);
    fetchEntries(0);
  }, [fetchEntries]);

  const loadMore = () => {
    const nextOffset = offset + PAGE_SIZE;
    setOffset(nextOffset);
    fetchEntries(nextOffset, true);
  };

  const hasMore = offset + PAGE_SIZE < totalCount;

  return (
    <div>
      <ActivityFilters filters={filters} onChange={setFilters} />

      {loading && entries.length === 0 ? (
        <p className="text-gray-500 text-sm">Loading activity...</p>
      ) : entries.length === 0 ? (
        <p className="text-gray-500 text-sm">No activity found.</p>
      ) : (
        <>
          <div>
            {entries.map((entry) => (
              <ActivityEntry key={entry.id} entry={entry} />
            ))}
          </div>

          {hasMore && (
            <div className="mt-4 text-center">
              <button
                onClick={loadMore}
                disabled={loading}
                className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded text-gray-700"
              >
                {loading ? "Loading..." : "Load More"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
