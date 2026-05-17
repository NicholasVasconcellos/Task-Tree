import { getSupabase, query } from "../lib/supabase";
import type { Project } from "../types";
import type { CreateProjectInput, UpdateProjectInput } from "../schemas";

export async function getProjects() {
  return query<Project[]>(
    getSupabase()
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false }),
  );
}

export async function getProject(id: string) {
  return query<Project>(
    getSupabase().from("projects").select("*").eq("id", id).single(),
  );
}

export async function createProject(input: CreateProjectInput) {
  return query<Project>(
    getSupabase().from("projects").insert(input).select().single(),
  );
}

export async function updateProject(id: string, input: UpdateProjectInput) {
  return query<Project>(
    getSupabase()
      .from("projects")
      .update(input)
      .eq("id", id)
      .select()
      .single(),
  );
}

export async function deleteProject(id: string) {
  await query(getSupabase().from("projects").delete().eq("id", id));
}
