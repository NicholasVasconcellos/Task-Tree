import { getSupabase } from "../lib/supabase";
import type { Idea } from "../types";
import type { CreateIdeaInput, UpdateIdeaInput } from "../schemas";

export async function getIdeas() {
  const { data, error } = await getSupabase()
    .from("ideas")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as Idea[];
}

export async function getIdea(id: string) {
  const { data, error } = await getSupabase()
    .from("ideas")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data as Idea;
}

export async function createIdea(input: CreateIdeaInput) {
  const { data, error } = await getSupabase()
    .from("ideas")
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as Idea;
}

export async function updateIdea(id: string, input: UpdateIdeaInput) {
  const { data, error } = await getSupabase()
    .from("ideas")
    .update(input)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Idea;
}

export async function deleteIdea(id: string) {
  const { error } = await getSupabase().from("ideas").delete().eq("id", id);
  if (error) throw error;
}
