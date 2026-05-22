import { getSupabase, query } from "../lib/supabase";
import type { Idea } from "../types";
import type { CreateIdeaInput, UpdateIdeaInput } from "../schemas";

export async function getIdeas() {
  return query<Idea[]>(
    getSupabase()
      .from("ideas")
      .select("*")
      .order("created_at", { ascending: false }),
  );
}

export async function getIdea(id: string) {
  return query<Idea>(
    getSupabase().from("ideas").select("*").eq("id", id).single(),
  );
}

export async function createIdea(input: CreateIdeaInput) {
  return query<Idea>(
    getSupabase().from("ideas").insert(input).select().single(),
  );
}

export async function updateIdea(id: string, input: UpdateIdeaInput) {
  return query<Idea>(
    getSupabase().from("ideas").update(input).eq("id", id).select().single(),
  );
}

export async function deleteIdea(id: string) {
  await query(getSupabase().from("ideas").delete().eq("id", id));
}
