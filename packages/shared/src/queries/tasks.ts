import { getSupabase } from "../lib/supabase";
import type { Task, TaskDependency } from "../types";
import type { CreateTaskInput, UpdateTaskInput } from "../schemas";

export async function getTasks(projectId?: string) {
  let query = getSupabase()
    .from("tasks")
    .select("*")
    .order("position", { ascending: true });
  if (projectId) {
    query = query.eq("project_id", projectId);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data as Task[];
}

export async function getTask(id: string) {
  const { data, error } = await getSupabase()
    .from("tasks")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data as Task;
}

export async function getSubtasks(parentId: string) {
  const { data, error } = await getSupabase()
    .from("tasks")
    .select("*")
    .eq("parent_id", parentId)
    .order("position", { ascending: true });
  if (error) throw error;
  return data as Task[];
}

export async function createTask(input: CreateTaskInput) {
  const { data, error } = await getSupabase()
    .from("tasks")
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as Task;
}

export async function updateTask(id: string, input: UpdateTaskInput) {
  const { data, error } = await getSupabase()
    .from("tasks")
    .update(input)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Task;
}

export async function deleteTask(id: string) {
  const { error } = await getSupabase().from("tasks").delete().eq("id", id);
  if (error) throw error;
}

export async function addTaskDependency(
  taskId: string,
  blockedByTaskId: string,
) {
  const { data, error } = await getSupabase()
    .from("task_dependencies")
    .insert({ task_id: taskId, blocked_by_task_id: blockedByTaskId })
    .select()
    .single();
  if (error) throw error;
  return data as TaskDependency;
}

export async function removeTaskDependency(
  taskId: string,
  blockedByTaskId: string,
) {
  const { error } = await getSupabase()
    .from("task_dependencies")
    .delete()
    .eq("task_id", taskId)
    .eq("blocked_by_task_id", blockedByTaskId);
  if (error) throw error;
}

export async function getTaskDependencies(taskId: string) {
  const { data, error } = await getSupabase()
    .from("task_dependencies")
    .select("*")
    .eq("task_id", taskId);
  if (error) throw error;
  return data as TaskDependency[];
}
