import { getSupabase, throwOnError } from "../lib/supabase";
import type { Project } from "../types";
import type { CreateProjectInput, UpdateProjectInput } from "../schemas";

export async function getProjects() {
  const { data, error } = await getSupabase()
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });
  throwOnError(error, "getProjects");
  return data as Project[];
}

export async function getProject(id: string) {
  const { data, error } = await getSupabase()
    .from("projects")
    .select("*")
    .eq("id", id)
    .single();
  throwOnError(error, `getProject(${id})`);
  return data as Project;
}

export async function createProject(input: CreateProjectInput) {
  const { data, error } = await getSupabase()
    .from("projects")
    .insert(input)
    .select()
    .single();
  throwOnError(error, "createProject");
  return data as Project;
}

export async function updateProject(id: string, input: UpdateProjectInput) {
  const { data, error } = await getSupabase()
    .from("projects")
    .update(input)
    .eq("id", id)
    .select()
    .single();
  throwOnError(error, `updateProject(${id})`);
  return data as Project;
}

export async function deleteProject(id: string) {
  const { error } = await getSupabase().from("projects").delete().eq("id", id);
  throwOnError(error, `deleteProject(${id})`);
}
