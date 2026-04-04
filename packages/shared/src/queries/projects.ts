import { getSupabase } from "../lib/supabase";
import type { Project } from "../types";
import type { CreateProjectInput, UpdateProjectInput } from "../schemas";

export async function getProjects() {
  const { data, error } = await getSupabase()
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as Project[];
}

export async function getProject(id: string) {
  const { data, error } = await getSupabase()
    .from("projects")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data as Project;
}

export async function createProject(input: CreateProjectInput) {
  const { data, error } = await getSupabase()
    .from("projects")
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as Project;
}

export async function updateProject(id: string, input: UpdateProjectInput) {
  const { data, error } = await getSupabase()
    .from("projects")
    .update(input)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Project;
}

export async function deleteProject(id: string) {
  const { error } = await getSupabase()
    .from("projects")
    .delete()
    .eq("id", id);
  if (error) throw error;
}
