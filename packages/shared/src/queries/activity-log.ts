import { getSupabase } from "../lib/supabase";
import type { ActivityLogEntry, ActorType, ObjectType } from "../types";

export async function getActivityLog(
  objectId: string,
  objectType: ObjectType,
) {
  const { data, error } = await getSupabase()
    .from("activity_log")
    .select("*")
    .eq("object_id", objectId)
    .eq("object_type", objectType)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as ActivityLogEntry[];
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
  let query = getSupabase()
    .from("activity_log")
    .select("*", { count: "exact" });

  if (filters.actor) {
    query = query.eq("actor", filters.actor);
  }
  if (filters.object_type) {
    query = query.eq("object_type", filters.object_type);
  }
  if (filters.action) {
    query = query.eq("action", filters.action);
  }
  if (filters.startDate) {
    query = query.gte("created_at", filters.startDate);
  }
  if (filters.endDate) {
    query = query.lte("created_at", filters.endDate);
  }

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw error;
  return { data: data as ActivityLogEntry[], count: count ?? 0 };
}

export async function createActivityLogEntry(input: {
  actor: ActorType;
  actor_name?: string;
  action: string;
  object_id: string;
  object_type: ObjectType;
  diff?: Record<string, unknown>;
}) {
  const { data, error } = await getSupabase()
    .from("activity_log")
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as ActivityLogEntry;
}
