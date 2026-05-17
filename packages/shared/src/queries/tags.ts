import { getSupabase, query } from "../lib/supabase";
import type { Tag, ObjectTag, ObjectType } from "../types";

export async function getTags() {
  return query<Tag[]>(
    getSupabase().from("tags").select("*").order("name", { ascending: true }),
  );
}

export async function getTag(id: string) {
  return query<Tag>(
    getSupabase().from("tags").select("*").eq("id", id).single(),
  );
}

export async function createTag(input: { name: string; color?: string }) {
  return query<Tag>(
    getSupabase().from("tags").insert(input).select().single(),
  );
}

export async function updateTag(
  id: string,
  input: { name?: string; color?: string },
) {
  return query<Tag>(
    getSupabase().from("tags").update(input).eq("id", id).select().single(),
  );
}

export async function deleteTag(id: string) {
  await query(getSupabase().from("tags").delete().eq("id", id));
}

export async function addTagToObject(
  tagId: string,
  objectId: string,
  objectType: ObjectType,
) {
  return query<ObjectTag>(
    getSupabase()
      .from("object_tags")
      .insert({ tag_id: tagId, object_id: objectId, object_type: objectType })
      .select()
      .single(),
  );
}

export async function removeTagFromObject(
  tagId: string,
  objectId: string,
  objectType: ObjectType,
) {
  await query(
    getSupabase()
      .from("object_tags")
      .delete()
      .eq("tag_id", tagId)
      .eq("object_id", objectId)
      .eq("object_type", objectType),
  );
}

export async function getTagsForObject(
  objectId: string,
  objectType: ObjectType,
) {
  return query(
    getSupabase()
      .from("object_tags")
      .select("*, tags(*)")
      .eq("object_id", objectId)
      .eq("object_type", objectType),
  );
}
