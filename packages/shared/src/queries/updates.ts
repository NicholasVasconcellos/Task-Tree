import { getSupabase, query } from "../lib/supabase";
import type { Update, ObjectType } from "../types";

export async function getUpdates(parentId: string, parentType: ObjectType) {
  return query<Update[]>(
    getSupabase()
      .from("updates")
      .select("*")
      .eq("parent_id", parentId)
      .eq("parent_type", parentType)
      .order("created_at", { ascending: false }),
  );
}

export async function createUpdate(input: {
  body: string;
  parent_id: string;
  parent_type: ObjectType;
}) {
  return query<Update>(
    getSupabase().from("updates").insert(input).select().single(),
  );
}

export async function updateUpdate(id: string, input: { body: string }) {
  return query<Update>(
    getSupabase().from("updates").update(input).eq("id", id).select().single(),
  );
}

export async function deleteUpdate(id: string) {
  await query(getSupabase().from("updates").delete().eq("id", id));
}
