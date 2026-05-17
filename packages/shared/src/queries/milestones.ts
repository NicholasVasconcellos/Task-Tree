import { getSupabase, query } from "../lib/supabase";
import type { Milestone } from "../types";
import type { CreateMilestoneInput, UpdateMilestoneInput } from "../schemas";

export async function getMilestones(projectId: string) {
  return query<Milestone[]>(
    getSupabase()
      .from("milestones")
      .select("*")
      .eq("project_id", projectId)
      .order("position", { ascending: true }),
  );
}

export async function getMilestone(id: string) {
  return query<Milestone>(
    getSupabase().from("milestones").select("*").eq("id", id).single(),
  );
}

export async function createMilestone(input: CreateMilestoneInput) {
  return query<Milestone>(
    getSupabase().from("milestones").insert(input).select().single(),
  );
}

export async function updateMilestone(id: string, input: UpdateMilestoneInput) {
  return query<Milestone>(
    getSupabase()
      .from("milestones")
      .update(input)
      .eq("id", id)
      .select()
      .single(),
  );
}

export async function deleteMilestone(id: string) {
  await query(getSupabase().from("milestones").delete().eq("id", id));
}
