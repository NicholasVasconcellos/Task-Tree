import { getSupabase } from "../lib/supabase";
import type { Tag, ObjectTag, ObjectType } from "../types";

export async function getTags() {
  const { data, error } = await getSupabase()
    .from("tags")
    .select("*")
    .order("name", { ascending: true });
  if (error) throw error;
  return data as Tag[];
}

export async function getTag(id: string) {
  const { data, error } = await getSupabase()
    .from("tags")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data as Tag;
}

export async function createTag(input: { name: string; color?: string }) {
  const { data, error } = await getSupabase()
    .from("tags")
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as Tag;
}

export async function updateTag(
  id: string,
  input: { name?: string; color?: string },
) {
  const { data, error } = await getSupabase()
    .from("tags")
    .update(input)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Tag;
}

export async function deleteTag(id: string) {
  const { error } = await getSupabase().from("tags").delete().eq("id", id);
  if (error) throw error;
}

export async function addTagToObject(
  tagId: string,
  objectId: string,
  objectType: ObjectType,
) {
  const { data, error } = await getSupabase()
    .from("object_tags")
    .insert({ tag_id: tagId, object_id: objectId, object_type: objectType })
    .select()
    .single();
  if (error) throw error;
  return data as ObjectTag;
}

export async function removeTagFromObject(
  tagId: string,
  objectId: string,
  objectType: ObjectType,
) {
  const { error } = await getSupabase()
    .from("object_tags")
    .delete()
    .eq("tag_id", tagId)
    .eq("object_id", objectId)
    .eq("object_type", objectType);
  if (error) throw error;
}

export async function getTagsForObject(
  objectId: string,
  objectType: ObjectType,
) {
  const { data, error } = await getSupabase()
    .from("object_tags")
    .select("*, tags(*)")
    .eq("object_id", objectId)
    .eq("object_type", objectType);
  if (error) throw error;
  return data;
}
