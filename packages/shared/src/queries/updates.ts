import { getSupabase } from "../lib/supabase";
import type { Update, ObjectType } from "../types";

export async function getUpdates(parentId: string, parentType: ObjectType) {
  const { data, error } = await getSupabase()
    .from("updates")
    .select("*")
    .eq("parent_id", parentId)
    .eq("parent_type", parentType)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as Update[];
}

export async function createUpdate(input: {
  body: string;
  parent_id: string;
  parent_type: ObjectType;
}) {
  const { data, error } = await getSupabase()
    .from("updates")
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as Update;
}

export async function updateUpdate(id: string, input: { body: string }) {
  const { data, error } = await getSupabase()
    .from("updates")
    .update(input)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Update;
}

export async function deleteUpdate(id: string) {
  const { error } = await getSupabase().from("updates").delete().eq("id", id);
  if (error) throw error;
}
