import { getAnthropicClient, DEFAULT_MODEL } from "./client";
import { PRIORITIZER_SYSTEM_PROMPT } from "./prompts/prioritizer-system";
import {
  computePriority,
  deadlineUrgency,
  urgencyToFactor,
  getPriorityTier,
} from "../lib/scoring";
import type { ScoredItem, ScoringWeights } from "../lib/scoring";
import { getTasks, getTaskDependencies } from "../queries/tasks";
import { getProjects } from "../queries/projects";
import { logActivity } from "../lib/activity-logger";
import type { Task, Project } from "../types";

export interface FlaggedItem {
  id: string;
  reason: string;
  suggestedAction: string;
}

export interface PrioritizerResult {
  scoredItems: ScoredItem[];
  flaggedItems: FlaggedItem[];
  insights: string;
  blockedTasks: Task[];
  dependencies: Record<string, { id: string; task_id: string; blocked_by_task_id: string }[]>;
}

function scoreTask(task: Task, weights: ScoringWeights): ScoredItem {
  const urg =
    task.urgency !== "none" ? task.urgency : deadlineUrgency(task.due_date);
  const impactDefault = 5;
  const priority = computePriority(
    impactDefault,
    urg,
    task.expected_hours,
    weights,
  );
  return {
    id: task.id,
    type: "task",
    title: task.title,
    impact_score: impactDefault,
    urgency: urg,
    urgencyFactor: urgencyToFactor(urg),
    effort: task.expected_hours ?? 4,
    expected_hours: task.expected_hours,
    due_date: task.due_date,
    priority,
    tier: getPriorityTier(priority),
  };
}

function scoreProject(project: Project, weights: ScoringWeights): ScoredItem {
  const urg = deadlineUrgency(project.target_date);
  const impactDefault = 5;
  const priority = computePriority(
    impactDefault,
    urg,
    project.expected_hours,
    weights,
  );
  return {
    id: project.id,
    type: "project",
    title: project.name,
    impact_score: impactDefault,
    urgency: urg,
    urgencyFactor: urgencyToFactor(urg),
    effort: project.expected_hours ?? 4,
    expected_hours: project.expected_hours,
    due_date: project.target_date,
    priority,
    tier: getPriorityTier(priority),
  };
}

function detectFlaggedItems(
  scoredItems: ScoredItem[],
  blockedTasks: Task[],
  dependencies: Record<string, { id: string; task_id: string; blocked_by_task_id: string }[]>,
): FlaggedItem[] {
  const flagged: FlaggedItem[] = [];

  for (const item of scoredItems) {
    // Flag approaching deadlines (due within 3 days)
    if (item.due_date) {
      const daysUntil =
        (new Date(item.due_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
      if (daysUntil >= 0 && daysUntil <= 3) {
        flagged.push({
          id: item.id,
          reason: `Approaching deadline: due in ${Math.ceil(daysUntil)} day(s)`,
          suggestedAction: "Prioritize this item immediately",
        });
      } else if (daysUntil < 0) {
        flagged.push({
          id: item.id,
          reason: `Overdue by ${Math.abs(Math.floor(daysUntil))} day(s)`,
          suggestedAction: "Address immediately or reschedule",
        });
      }
    }

    // Flag blocked high-impact items
    const blocked = blockedTasks.find((t) => t.id === item.id);
    if (blocked && item.impact_score >= 7) {
      const deps = dependencies[item.id] || [];
      flagged.push({
        id: item.id,
        reason: `High-impact item is blocked by ${deps.length} dependency(ies)`,
        suggestedAction: "Resolve blocking tasks to unblock this high-impact work",
      });
    }
  }

  return flagged;
}

export async function runPrioritizer(
  weights: ScoringWeights = { impact: 1, urgency: 1, effort: 1 },
): Promise<PrioritizerResult> {
  const anthropic = getAnthropicClient();

  // Fetch all data
  const [tasks, projects] = await Promise.all([getTasks(), getProjects()]);

  // Filter to active items
  const activeTasks = tasks.filter(
    (t) => t.status !== "archived" && t.status !== "complete",
  );
  const activeProjects = projects.filter(
    (p) => p.status !== "archived" && p.status !== "complete",
  );

  // Score items locally (fast path)
  const scoredTasks = activeTasks.map((t) => scoreTask(t, weights));
  const scoredProjects = activeProjects.map((p) => scoreProject(p, weights));
  const scoredItems = [...scoredTasks, ...scoredProjects].sort(
    (a, b) => b.priority - a.priority,
  );

  // Build dependency map for blocked tasks
  const blockedTasks = activeTasks.filter((t) => t.status === "blocked");
  const dependencies: Record<string, { id: string; task_id: string; blocked_by_task_id: string }[]> = {};
  await Promise.all(
    blockedTasks.map(async (t) => {
      dependencies[t.id] = await getTaskDependencies(t.id);
    }),
  );

  // Detect flagged items locally
  const flagged = detectFlaggedItems(scoredItems, blockedTasks, dependencies);

  // Use Claude for nuanced analysis only when there are items to analyze
  let insights = "No active items to prioritize.";
  if (scoredItems.length > 0) {
    const itemsSummary = scoredItems
      .slice(0, 20)
      .map(
        (item) =>
          `- ${item.title} (${item.type}, priority: ${item.priority}, urgency: ${item.urgency}, effort: ${item.effort}h, due: ${item.due_date || "none"})`,
      )
      .join("\n");

    const blockedSummary =
      blockedTasks.length > 0
        ? `\n\nBlocked items:\n${blockedTasks.map((t) => `- ${t.title} (blocked by ${(dependencies[t.id] || []).length} deps)`).join("\n")}`
        : "";

    const flaggedSummary =
      flagged.length > 0
        ? `\n\nFlagged items:\n${flagged.map((f) => `- ${f.reason}: ${f.suggestedAction}`).join("\n")}`
        : "";

    try {
      const response = await anthropic.messages.create({
        model: DEFAULT_MODEL,
        max_tokens: 512,
        system: PRIORITIZER_SYSTEM_PROMPT,
        messages: [
          {
            role: "user",
            content: `Analyze these prioritized items and provide brief insights:\n\n${itemsSummary}${blockedSummary}${flaggedSummary}`,
          },
        ],
      });

      const textBlock = response.content.find((b) => b.type === "text");
      if (textBlock && textBlock.type === "text") {
        insights = textBlock.text;
      }
    } catch (err) {
      console.error("Prioritizer AI analysis failed, using local results:", err);
      insights = `Prioritized ${scoredItems.length} items. ${flagged.length} item(s) flagged for attention.`;
    }
  }

  // Log activity
  await logActivity({
    actor: "ai",
    actor_name: "ai_prioritizer",
    action: "update",
    object_id: "planner",
    object_type: "project",
    next: {
      action: "prioritize",
      itemCount: scoredItems.length,
      flaggedCount: flagged.length,
    },
  });

  return {
    scoredItems,
    flaggedItems: flagged,
    insights,
    blockedTasks,
    dependencies,
  };
}
