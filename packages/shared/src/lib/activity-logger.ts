import type { ActorType, ObjectType } from "../types";
import { createActivityLogEntry } from "../queries/activity-log";

/**
 * Compute a diff of changed fields between previous and next states.
 * Returns an object with field names as keys, each containing { before, after }.
 * Only includes fields that actually changed (not the entire object).
 */
function computeDiff(
  previous: Record<string, unknown> | null,
  next: Record<string, unknown> | null,
): Record<string, { before: unknown; after: unknown }> | null {
  if (!previous && !next) return null;

  const diff: Record<string, { before: unknown; after: unknown }> = {};

  if (!previous && next) {
    // Create: all fields are new
    for (const key of Object.keys(next)) {
      diff[key] = { before: null, after: next[key] };
    }
    return Object.keys(diff).length > 0 ? diff : null;
  }

  if (previous && !next) {
    // Delete/archive: all fields removed
    for (const key of Object.keys(previous)) {
      diff[key] = { before: previous[key], after: null };
    }
    return Object.keys(diff).length > 0 ? diff : null;
  }

  // Update: only changed fields
  const allKeys = new Set([
    ...Object.keys(previous!),
    ...Object.keys(next!),
  ]);

  for (const key of allKeys) {
    const prevVal = previous![key];
    const nextVal = next![key];
    if (JSON.stringify(prevVal) !== JSON.stringify(nextVal)) {
      diff[key] = { before: prevVal ?? null, after: nextVal ?? null };
    }
  }

  return Object.keys(diff).length > 0 ? diff : null;
}

export interface LogActivityInput {
  actor: ActorType;
  actor_name?: string;
  action: "create" | "update" | "archive" | "delete";
  object_id: string;
  object_type: ObjectType;
  previous?: Record<string, unknown> | null;
  next?: Record<string, unknown> | null;
  diff?: Record<string, unknown> | null;
}

/**
 * Log an activity entry for a CUD operation.
 * Automatically computes a field-level diff from previous/next states,
 * or accepts an explicit diff. Does NOT log read operations.
 */
export async function logActivity(input: LogActivityInput) {
  const diff =
    input.diff ?? computeDiff(input.previous ?? null, input.next ?? null);

  return createActivityLogEntry({
    actor: input.actor,
    actor_name: input.actor_name,
    action: input.action,
    object_id: input.object_id,
    object_type: input.object_type,
    diff: diff ?? undefined,
  });
}
