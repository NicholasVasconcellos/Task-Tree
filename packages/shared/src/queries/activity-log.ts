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
