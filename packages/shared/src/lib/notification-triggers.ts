import type { NotificationSettings } from "../types/notification";

/**
 * Default deadline warning days: 1, 3, 7 days before deadline.
 */
const DEFAULT_DEADLINE_DAYS = [1, 3, 7];

export interface DeadlineCheckInput {
  taskId: string;
  taskTitle: string;
  deadline: Date;
  now?: Date;
}

export interface UnblockedCheckInput {
  taskId: string;
  taskTitle: string;
  completedDependencyTitle: string;
}

export interface AiCompleteInput {
  objectType: "idea" | "project" | "task" | "milestone";
  objectId: string;
  objectTitle: string;
  agentName: string;
}

export interface PlannerAttentionInput {
  objectType: "idea" | "project" | "task" | "milestone";
  objectId: string;
  objectTitle: string;
  reason: string;
}

/**
 * Check if a deadline trigger should fire for a task.
 * Returns notification data if the deadline is within the configured warning days,
 * or null if no notification should be created.
 */
export function checkDeadlineTrigger(
  input: DeadlineCheckInput,
  settings?: NotificationSettings | null,
) {
  // Respect the enabled flag — if notifications are disabled, skip
  if (settings && !settings.inapp_enabled && !settings.push_enabled) {
    return null;
  }
  if (settings && settings.trigger_deadline === false) {
    return null;
  }

  const now = input.now ?? new Date();
  const deadlineTime = input.deadline.getTime();
  const nowTime = now.getTime();
  const daysUntilDeadline = Math.ceil(
    (deadlineTime - nowTime) / (1000 * 60 * 60 * 24),
  );

  const warningDays =
    settings?.deadline_days ?? DEFAULT_DEADLINE_DAYS;

  // Check if deadline falls on any of the configured warning days (1, 3, 7)
  if (daysUntilDeadline > 0 && warningDays.includes(daysUntilDeadline)) {
    return {
      type: "deadline_approaching" as const,
      title: `Deadline approaching: ${input.taskTitle}`,
      message: `Due in ${daysUntilDeadline} day${daysUntilDeadline !== 1 ? "s" : ""}`,
      object_type: "task" as const,
      object_id: input.taskId,
    };
  }

  return null;
}

/**
 * Create notification data when a blocked task becomes unblocked
 * because a dependency was completed.
 */
export function checkUnblockedTrigger(
  input: UnblockedCheckInput,
  settings?: NotificationSettings | null,
) {
  if (settings && !settings.inapp_enabled && !settings.push_enabled) {
    return null;
  }
  if (settings && settings.trigger_unblocked === false) {
    return null;
  }

  return {
    type: "task_unblocked" as const,
    title: `Task unblocked: ${input.taskTitle}`,
    message: `Dependency completed: ${input.completedDependencyTitle}`,
    object_type: "task" as const,
    object_id: input.taskId,
  };
}

/**
 * Create notification data when an AI agent completes processing.
 */
export function checkAiCompleteTrigger(
  input: AiCompleteInput,
  settings?: NotificationSettings | null,
) {
  if (settings && !settings.inapp_enabled && !settings.push_enabled) {
    return null;
  }
  if (settings && settings.trigger_ai_complete === false) {
    return null;
  }

  return {
    type: "ai_processing_complete" as const,
    title: `AI agent completed: ${input.objectTitle}`,
    message: `${input.agentName} finished processing`,
    object_type: input.objectType,
    object_id: input.objectId,
  };
}

/**
 * Create notification data when the Planner flags an item for attention.
 */
export function checkPlannerAttentionTrigger(
  input: PlannerAttentionInput,
  settings?: NotificationSettings | null,
) {
  if (settings && !settings.inapp_enabled && !settings.push_enabled) {
    return null;
  }
  if (settings && settings.trigger_planner === false) {
    return null;
  }

  return {
    type: "planner_attention" as const,
    title: `Needs attention: ${input.objectTitle}`,
    message: input.reason,
    object_type: input.objectType,
    object_id: input.objectId,
  };
}
