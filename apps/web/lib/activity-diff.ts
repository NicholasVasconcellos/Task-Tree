// Converts DB activity-log diff shape to the prototype Log view's display shape.

import type { ActivityLogEntry } from '@task-tree/shared';

export interface DisplayDiff {
  prev?: Record<string, unknown>;
  next?: Record<string, unknown>;
}

// Returns null for empty/null input; maps {before,after} pairs into prev/next.
export function toDisplayDiff(diff: ActivityLogEntry['diff']): DisplayDiff | null {
  if (!diff) return null;

  const entries = Object.entries(diff);
  if (entries.length === 0) return null;

  const prev: Record<string, unknown> = {};
  const next: Record<string, unknown> = {};

  for (const [field, change] of entries) {
    // Standard {before, after} shape from computeDiff
    if (change !== null && typeof change === 'object' && ('before' in change || 'after' in change)) {
      const c = change as { before?: unknown; after?: unknown };
      if ('before' in c) prev[field] = c.before;
      if ('after' in c) next[field] = c.after;
    } else {
      // Non-standard explicit diff value goes into next only
      next[field] = change;
    }
  }

  // Omit prev if empty or every value is null/undefined (create case)
  const hasPrev =
    Object.keys(prev).length > 0 &&
    Object.values(prev).some((v) => v !== null && v !== undefined);

  // Omit next if empty or every value is null/undefined (delete case)
  const hasNext =
    Object.keys(next).length > 0 &&
    Object.values(next).some((v) => v !== null && v !== undefined);

  if (!hasPrev && !hasNext) return null;

  const result: DisplayDiff = {};
  if (hasPrev) result.prev = prev;
  if (hasNext) result.next = next;
  return result;
}
