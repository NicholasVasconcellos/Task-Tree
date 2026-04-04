import { getSupabase } from "../lib/supabase";
import type { Link, ObjectType } from "../types";

export async function getLinks(objectId: string, objectType: ObjectType) {
  const { data, error } = await getSupabase()
    .from("links")
    .select("*")
    .eq("object_id", objectId)
    .eq("object_type", objectType)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as Link[];
}

export async function createLink(input: {
  url: string;
  label?: string;
  object_id: string;
  object_type: ObjectType;
}) {
  const { data, error } = await getSupabase()
    .from("links")
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as Link;
}

export async function deleteLink(id: string) {
  const { error } = await getSupabase().from("links").delete().eq("id", id);
  if (error) throw error;
}
