import { getProjects } from "../queries/projects";
import { getTasks, getTaskDependencies } from "../queries/tasks";
import { getIdeas } from "../queries/ideas";
import { logActivity } from "../lib/activity-logger";
import type { Project, Task, Idea } from "../types";

export interface ArchiverConfig {
  completedThresholdDays: number;
  staleIdeaThresholdDays: number;
  staleTaskThresholdDays: number;
}

export interface ArchiveSuggestion {
  id: string;
  type: "project" | "task" | "idea";
  title: string;
  reason: string;
}

export interface ArchiverResult {
  suggestions: ArchiveSuggestion[];
}

const DEFAULT_CONFIG: ArchiverConfig = {
  completedThresholdDays: 30,
  staleIdeaThresholdDays: 90,
  staleTaskThresholdDays: 60,
};

function daysSince(dateStr: string | null | undefined): number {
  if (!dateStr) return Infinity;
  const then = new Date(dateStr);
  const now = new Date();
  return Math.floor((now.getTime() - then.getTime()) / (1000 * 60 * 60 * 24));
}

function hasUpcomingDeadline(item: {
  due_date?: string | null;
  target_date?: string | null;
}): boolean {
  const now = new Date();
  if (item.due_date && new Date(item.due_date) > now) return true;
  if (item.target_date && new Date(item.target_date) > now) return true;
  return false;
}

async function hasActiveDependencies(taskId: string): Promise<boolean> {
  try {
    const deps = await getTaskDependencies(taskId);
    return deps.length > 0;
  } catch {
    return false;
  }
}

async function findBlockedByReferences(
  taskId: string,
  allTasks: Task[],
): Promise<boolean> {
  // Check if any other non-archived task is blocked by this task
  for (const task of allTasks) {
    if (task.id === taskId || task.status === "archived") continue;
    try {
      const deps = await getTaskDependencies(task.id);
      if (deps.some((d) => d.blocked_by_task_id === taskId)) {
        return true;
      }
    } catch {
      // continue
    }
  }
  return false;
}

function identifyCompletedProjects(
  projects: Project[],
  thresholdDays: number,
): ArchiveSuggestion[] {
  const suggestions: ArchiveSuggestion[] = [];
  for (const project of projects) {
    if (project.status !== "complete") continue;
    if (project.status === ("archived" as string)) continue;
    if (hasUpcomingDeadline(project)) continue;

    const days = daysSince(project.updated_at);
    if (days >= thresholdDays) {
      suggestions.push({
        id: project.id,
        type: "project",
        title: project.name,
        reason: `Completed project with no updates in ${days} days (threshold: ${thresholdDays} days)`,
      });
    }
  }
  return suggestions;
}

async function identifyCompletedTasks(
  tasks: Task[],
  thresholdDays: number,
  allTasks: Task[],
): Promise<ArchiveSuggestion[]> {
  const suggestions: ArchiveSuggestion[] = [];
  for (const task of tasks) {
    if (task.status !== "complete") continue;
    if (task.status === ("archived" as string)) continue;
    if (hasUpcomingDeadline(task)) continue;

    // Skip if other tasks depend on this one
    const isBlocking = await findBlockedByReferences(task.id, allTasks);
    if (isBlocking) continue;

    const days = daysSince(task.completed_at || task.updated_at);
    if (days >= thresholdDays) {
      suggestions.push({
        id: task.id,
        type: "task",
        title: task.title,
        reason: `Completed task finished ${days} days ago (threshold: ${thresholdDays} days)`,
      });
    }
  }
  return suggestions;
}

function identifyStaleIdeas(
  ideas: Idea[],
  thresholdDays: number,
): ArchiveSuggestion[] {
  const suggestions: ArchiveSuggestion[] = [];
  for (const idea of ideas) {
    if (idea.status === "archived" || idea.status === "processed") continue;

    const days = daysSince(idea.created_at);
    if (days >= thresholdDays) {
      suggestions.push({
        id: idea.id,
        type: "idea",
        title: idea.title,
        reason: `Unprocessed idea created ${days} days ago (threshold: ${thresholdDays} days)`,
      });
    }
  }
  return suggestions;
}

async function identifyStaleTasks(
  tasks: Task[],
  thresholdDays: number,
  allTasks: Task[],
): Promise<ArchiveSuggestion[]> {
  const suggestions: ArchiveSuggestion[] = [];
  for (const task of tasks) {
    if (
      task.status === "complete" ||
      task.status === "archived" ||
      task.status === ("archived" as string)
    )
      continue;
    if (hasUpcomingDeadline(task)) continue;

    // Skip tasks with active dependencies blocking them
    const hasDeps = await hasActiveDependencies(task.id);
    if (hasDeps) continue;

    // Skip if other tasks depend on this one
    const isBlocking = await findBlockedByReferences(task.id, allTasks);
    if (isBlocking) continue;

    const days = daysSince(task.updated_at);
    if (days >= thresholdDays) {
      suggestions.push({
        id: task.id,
        type: "task",
        title: task.title,
        reason: `Stale task with no updates in ${days} days (threshold: ${thresholdDays} days)`,
      });
    }
  }
  return suggestions;
}

export async function runArchiver(
  config?: Partial<ArchiverConfig>,
): Promise<ArchiverResult> {
  const settings: ArchiverConfig = { ...DEFAULT_CONFIG, ...config };

  const [projects, tasks, ideas] = await Promise.all([
    getProjects(),
    getTasks(),
    getIdeas(),
  ]);

  const activeProjects = projects.filter((p) => p.status !== "archived");
  const activeTasks = tasks.filter((t) => t.status !== "archived");
  const activeIdeas = ideas.filter((i) => i.status !== "archived");

  const completedProjectSuggestions = identifyCompletedProjects(
    activeProjects,
    settings.completedThresholdDays,
  );

  const completedTaskSuggestions = await identifyCompletedTasks(
    activeTasks,
    settings.completedThresholdDays,
    activeTasks,
  );

  const staleIdeaSuggestions = identifyStaleIdeas(
    activeIdeas,
    settings.staleIdeaThresholdDays,
  );

  const staleTaskSuggestions = await identifyStaleTasks(
    activeTasks,
    settings.staleTaskThresholdDays,
    activeTasks,
  );

  const suggestions = [
    ...completedProjectSuggestions,
    ...completedTaskSuggestions,
    ...staleIdeaSuggestions,
    ...staleTaskSuggestions,
  ];

  return { suggestions };
}

export async function archiveItem(
  id: string,
  type: "project" | "task" | "idea",
): Promise<void> {
  const { updateProject } = await import("../queries/projects");
  const { updateTask } = await import("../queries/tasks");
  const { updateIdea } = await import("../queries/ideas");

  switch (type) {
    case "project":
      await updateProject(id, { status: "archived" } as Parameters<
        typeof updateProject
      >[1]);
      break;
    case "task":
      await updateTask(id, { status: "archived" } as Parameters<
        typeof updateTask
      >[1]);
      break;
    case "idea":
      await updateIdea(id, { status: "archived" } as Parameters<
        typeof updateIdea
      >[1]);
      break;
  }

  await logActivity({
    actor: "ai",
    actor_name: "ai_archiver",
    action: "archive",
    object_id: id,
    object_type: type,
    next: { status: "archived" },
  });
}

export async function unarchiveItem(
  id: string,
  type: "project" | "task" | "idea",
): Promise<void> {
  const { updateProject } = await import("../queries/projects");
  const { updateTask } = await import("../queries/tasks");
  const { updateIdea } = await import("../queries/ideas");

  switch (type) {
    case "project":
      await updateProject(id, { status: "not_started" } as Parameters<
        typeof updateProject
      >[1]);
      break;
    case "task":
      await updateTask(id, { status: "not_started" } as Parameters<
        typeof updateTask
      >[1]);
      break;
    case "idea":
      await updateIdea(id, { status: "new" } as Parameters<
        typeof updateIdea
      >[1]);
      break;
  }

  await logActivity({
    actor: "ai",
    actor_name: "ai_archiver",
    action: "update",
    object_id: id,
    object_type: type,
    previous: { status: "archived" },
    next: { status: type === "idea" ? "new" : "not_started" },
  });
}
