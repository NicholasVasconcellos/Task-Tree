import { getSupabase, query } from "../lib/supabase";
import type { Link, ObjectType } from "../types";

export async function getLinks(objectId: string, objectType: ObjectType) {
  return query<Link[]>(
    getSupabase()
      .from("links")
      .select("*")
      .eq("object_id", objectId)
      .eq("object_type", objectType)
      .order("created_at", { ascending: false }),
  );
}

export async function createLink(input: {
  url: string;
  label?: string;
  object_id: string;
  object_type: ObjectType;
}) {
  return query<Link>(
    getSupabase().from("links").insert(input).select().single(),
  );
}

export async function deleteLink(id: string) {
  await query(getSupabase().from("links").delete().eq("id", id));
}
