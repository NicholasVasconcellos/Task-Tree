import { getAnthropicClient, DEFAULT_MODEL } from "./client";
import { PLANNER_SYSTEM_PROMPT } from "./prompts/planner-system";
import { getTasks, getTaskDependencies } from "../queries/tasks";
import { getProjects } from "../queries/projects";
import { logActivity } from "../lib/activity-logger";
import type { Task, Project } from "../types";

export interface PlannerSuggestion {
  type:
    | "reorder"
    | "regroup"
    | "reschedule"
    | "scope_change"
    | "new_task"
    | "unblock"
    | "focus";
  title: string;
  description: string;
  targetId?: string;
  impact: "high" | "medium" | "low";
}

export interface PlannerResult {
  suggestions: PlannerSuggestion[];
  summary: string;
  focusItems: string[];
}

interface DepEntry {
  id: string;
  task_id: string;
  blocked_by_task_id: string;
}

function buildContext(
  tasks: Task[],
  projects: Project[],
  dependencies: Record<string, DepEntry[]>,
  projectId?: string,
): string {
  const filteredTasks = projectId
    ? tasks.filter((t) => t.project_id === projectId)
    : tasks.filter(
        (t) => t.status !== "archived" && t.status !== "complete",
      );

  const filteredProjects = projectId
    ? projects.filter((p) => p.id === projectId)
    : projects.filter(
        (p) => p.status !== "archived" && p.status !== "complete",
      );

  const projectsSummary = filteredProjects
    .map(
      (p) =>
        `- ${p.name} (id: ${p.id}, stage: ${p.stage}, status: ${p.status}, progress: ${p.progress ?? 0}%, hours: ${p.expected_hours ?? "?"}, target: ${p.target_date || "none"})`,
    )
    .join("\n");

  const tasksSummary = filteredTasks
    .map(
      (t) =>
        `- ${t.title} (id: ${t.id}, status: ${t.status}, urgency: ${t.urgency}, project: ${t.project_id || "none"}, parent: ${t.parent_id || "none"}, due: ${t.due_date || "none"}, hours: ${t.expected_hours ?? "?"})`,
    )
    .join("\n");

  const blockedChains = Object.entries(dependencies)
    .map(
      ([taskId, deps]) =>
        `- Task ${taskId} blocked by: ${deps.map((d) => d.blocked_by_task_id).join(", ")}`,
    )
    .join("\n");

  return `## Projects\n${projectsSummary || "None"}\n\n## Tasks\n${tasksSummary || "None"}\n\n## Dependency Chains\n${blockedChains || "None"}`;
}

function parseSuggestions(text: string): {
  suggestions: PlannerSuggestion[];
  summary: string;
  focusItems: string[];
} {
  // Try to extract JSON from the response
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        suggestions: (parsed.suggestions || []).map(
          (s: Record<string, unknown>) => ({
            type: s.type || "focus",
            title: s.title || "Suggestion",
            description: s.description || "",
            targetId: s.targetId,
            impact: s.impact || "medium",
          }),
        ),
        summary: parsed.summary || text,
        focusItems: parsed.focusItems || [],
      };
    } catch {
      // Fall through to text parsing
    }
  }

  // Fallback: treat the whole response as a summary
  return {
    suggestions: [],
    summary: text,
    focusItems: [],
  };
}

export async function runPlanner(
  projectId?: string,
): Promise<PlannerResult> {
  const anthropic = getAnthropicClient();

  // Fetch all data
  const [tasks, projects] = await Promise.all([
    getTasks(),
    getProjects(),
  ]);

  // Build dependency map for blocked tasks
  const blockedTasks = tasks.filter((t) => t.status === "blocked");
  const dependencies: Record<string, DepEntry[]> = {};
  await Promise.all(
    blockedTasks.map(async (t) => {
      dependencies[t.id] = await getTaskDependencies(t.id);
    }),
  );

  const context = buildContext(
    tasks,
    projects,
    dependencies,
    projectId,
  );

  const prompt = projectId
    ? `Analyze this project and provide planning suggestions:\n\n${context}`
    : `Analyze all active work and provide holistic planning suggestions:\n\n${context}`;

  try {
    const response = await anthropic.messages.create({
      model: DEFAULT_MODEL,
      max_tokens: 1500,
      system: PLANNER_SYSTEM_PROMPT,
      messages: [{ role: "user", content: prompt }],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    const responseText =
      textBlock && textBlock.type === "text" ? textBlock.text : "";

    const result = parseSuggestions(responseText);

    // Log activity
    await logActivity({
      actor: "ai",
      actor_name: "ai_planner",
      action: "create",
      object_id: projectId || "planner",
      object_type: "project",
      next: {
        action: "plan",
        suggestionsCount: result.suggestions.length,
        summary: result.summary.slice(0, 200),
      },
    });

    return result;
  } catch (error) {
    console.error("Planner AI analysis failed:", error);

    await logActivity({
      actor: "ai",
      actor_name: "ai_planner",
      action: "update",
      object_id: projectId || "planner",
      object_type: "project",
      next: { action: "plan", error: "AI analysis failed" },
    });

    return {
      suggestions: [],
      summary: "Planning analysis could not be completed. Please try again.",
      focusItems: [],
    };
  }
}
