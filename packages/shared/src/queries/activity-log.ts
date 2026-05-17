import { getSupabase, query, queryPaged } from "../lib/supabase";
import type { ActivityLogEntry, ActorType, ObjectType } from "../types";

export async function getActivityLog(objectId: string, objectType: ObjectType) {
  return query<ActivityLogEntry[]>(
    getSupabase()
      .from("activity_log")
      .select("*")
      .eq("object_id", objectId)
      .eq("object_type", objectType)
      .order("created_at", { ascending: false }),
  );
}

export interface ActivityFeedFilters {
  actor?: ActorType;
  object_type?: ObjectType;
  action?: string;
  startDate?: string;
  endDate?: string;
}

export async function getActivityFeed(
  filters: ActivityFeedFilters = {},
  limit = 20,
  offset = 0,
) {
  let qb = getSupabase().from("activity_log").select("*", { count: "exact" });

  if (filters.actor) qb = qb.eq("actor", filters.actor);
  if (filters.object_type) qb = qb.eq("object_type", filters.object_type);
  if (filters.action) qb = qb.eq("action", filters.action);
  if (filters.startDate) qb = qb.gte("created_at", filters.startDate);
  if (filters.endDate) qb = qb.lte("created_at", filters.endDate);

  return queryPaged<ActivityLogEntry[]>(
    qb
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1),
  );
}

export async function createActivityLogEntry(input: {
  actor: ActorType;
  actor_name?: string;
  action: string;
  object_id: string | null;
  object_type: ObjectType;
  diff?: Record<string, unknown>;
}) {
  return query<ActivityLogEntry>(
    getSupabase().from("activity_log").insert(input).select().single(),
  );
}
