import { getSupabase } from "../lib/supabase";
import type { Milestone } from "../types";
import type {
  CreateMilestoneInput,
  UpdateMilestoneInput,
} from "../schemas";

export async function getMilestones(projectId: string) {
  const { data, error } = await getSupabase()
    .from("milestones")
    .select("*")
    .eq("project_id", projectId)
    .order("position", { ascending: true });
  if (error) throw error;
  return data as Milestone[];
}

export async function getMilestone(id: string) {
  const { data, error } = await getSupabase()
    .from("milestones")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data as Milestone;
}

export async function createMilestone(input: CreateMilestoneInput) {
  const { data, error } = await getSupabase()
    .from("milestones")
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as Milestone;
}

export async function updateMilestone(
  id: string,
  input: UpdateMilestoneInput,
) {
  const { data, error } = await getSupabase()
    .from("milestones")
    .update(input)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Milestone;
}

export async function deleteMilestone(id: string) {
  const { error } = await getSupabase()
    .from("milestones")
    .delete()
    .eq("id", id);
  if (error) throw error;
}
