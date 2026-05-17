import { getSupabase, query } from "../lib/supabase";
import type { Task, TaskDependency } from "../types";
import type { CreateTaskInput, UpdateTaskInput } from "../schemas";

export async function getTasks(projectId?: string) {
  let qb = getSupabase()
    .from("tasks")
    .select("*")
    .order("position", { ascending: true });
  if (projectId) {
    qb = qb.eq("project_id", projectId);
  }
  return query<Task[]>(qb);
}

export async function getTask(id: string) {
  return query<Task>(
    getSupabase().from("tasks").select("*").eq("id", id).single(),
  );
}

export async function getSubtasks(parentId: string) {
  return query<Task[]>(
    getSupabase()
      .from("tasks")
      .select("*")
      .eq("parent_id", parentId)
      .order("position", { ascending: true }),
  );
}

export async function createTask(input: CreateTaskInput) {
  return query<Task>(
    getSupabase().from("tasks").insert(input).select().single(),
  );
}

export async function updateTask(id: string, input: UpdateTaskInput) {
  return query<Task>(
    getSupabase().from("tasks").update(input).eq("id", id).select().single(),
  );
}

export async function deleteTask(id: string) {
  await query(getSupabase().from("tasks").delete().eq("id", id));
}

export async function addTaskDependency(
  taskId: string,
  blockedByTaskId: string,
) {
  return query<TaskDependency>(
    getSupabase()
      .from("task_dependencies")
      .insert({ task_id: taskId, blocked_by_task_id: blockedByTaskId })
      .select()
      .single(),
  );
}

export async function removeTaskDependency(
  taskId: string,
  blockedByTaskId: string,
) {
  await query(
    getSupabase()
      .from("task_dependencies")
      .delete()
      .eq("task_id", taskId)
      .eq("blocked_by_task_id", blockedByTaskId),
  );
}

export async function getTaskDependencies(taskId: string) {
  return query<TaskDependency[]>(
    getSupabase().from("task_dependencies").select("*").eq("task_id", taskId),
  );
}
