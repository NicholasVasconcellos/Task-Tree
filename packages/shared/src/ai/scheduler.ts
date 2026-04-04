import { getAnthropicClient, DEFAULT_MODEL } from "./client";
import { schedulerSystemPrompt } from "./prompts/scheduler-system";
import {
  listEvents,
  checkAvailability,
  createEvent,
  findNextAvailableSlot,
  WorkingHours,
} from "../integrations/google-calendar";
import { computePriority, urgencyToFactor, getPriorityTier } from "../lib/scoring";
import { logActivity } from "../lib/activity-logger";
import { getSupabase } from "../lib/supabase";
import type { Task } from "../types";
import type { UrgencyLevel } from "../types";

interface SchedulerOptions {
  userId: string;
  calendarId?: string;
  workingHours?: WorkingHours;
  taskIds?: string[]; // Specific tasks to schedule, or all high-priority if empty
}

interface ScheduleResult {
  scheduled: Array<{
    taskId: string;
    title: string;
    scheduledStart: string;
    scheduledEnd: string;
    duration: number;
  }>;
  skipped: Array<{
    taskId: string;
    title: string;
    reason: string;
  }>;
  summary: string;
}

export async function runScheduler(
  options: SchedulerOptions,
): Promise<ScheduleResult> {
  const {
    userId,
    calendarId = "primary",
    workingHours = { startHour: 9, endHour: 17, workDays: [1, 2, 3, 4, 5] },
  } = options;

  const supabase = getSupabase();
  const client = getAnthropicClient();

  // Fetch tasks to schedule
  let tasks: Task[];
  if (options.taskIds && options.taskIds.length > 0) {
    const { data } = await supabase
      .from("tasks")
      .select("*")
      .in("id", options.taskIds)
      .not("status", "in", '("complete","archived")');
    tasks = (data as Task[]) || [];
  } else {
    // Fetch all active tasks that aren't scheduled yet
    const { data } = await supabase
      .from("tasks")
      .select("*")
      .not("status", "in", '("complete","archived","blocked")')
      .is("start_date", null);
    tasks = (data as Task[]) || [];
  }

  if (tasks.length === 0) {
    return { scheduled: [], skipped: [], summary: "No tasks to schedule." };
  }

  // Score and sort tasks by priority
  const scoredTasks = tasks.map((task) => {
    const priority = computePriority(
      5, // default impact
      task.urgency as UrgencyLevel,
      task.expected_hours,
    );
    const tier = getPriorityTier(priority);
    return { ...task, priority, tier };
  });
  scoredTasks.sort((a, b) => b.priority - a.priority);

  // Get current calendar events for availability context
  const now = new Date();
  const twoWeeksOut = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
  const existingEvents = await listEvents(
    userId,
    calendarId,
    now.toISOString(),
    twoWeeksOut.toISOString(),
  );

  // Ask Claude to plan the schedule
  const taskContext = scoredTasks.map((t) => ({
    id: t.id,
    title: t.title,
    urgency: t.urgency,
    expected_hours: t.expected_hours || 2,
    priority: t.priority,
    tier: t.tier,
    due_date: t.due_date,
  }));

  const calendarContext = existingEvents.map((e) => ({
    summary: e.summary,
    start: e.start.dateTime,
    end: e.end.dateTime,
  }));

  const message = await client.messages.create({
    model: DEFAULT_MODEL,
    max_tokens: 2048,
    system: schedulerSystemPrompt,
    messages: [
      {
        role: "user",
        content: `Schedule the following tasks on the calendar. Working hours: ${workingHours.startHour}:00 to ${workingHours.endHour}:00, work days: ${workingHours.workDays.join(",")}.

Current date/time: ${now.toISOString()}

Tasks to schedule (sorted by priority):
${JSON.stringify(taskContext, null, 2)}

Existing calendar events (do not conflict with these):
${JSON.stringify(calendarContext, null, 2)}

For each task, respond with a JSON array of scheduling decisions:
[{"taskId": "...", "action": "schedule", "reason": "..."}, {"taskId": "...", "action": "skip", "reason": "..."}]

Only include the JSON array in your response.`,
      },
    ],
  });

  // Extract scheduling plan from Claude's response
  const responseText =
    message.content[0].type === "text" ? message.content[0].text : "";

  // Now execute the schedule — find slots and create events
  const scheduled: ScheduleResult["scheduled"] = [];
  const skipped: ScheduleResult["skipped"] = [];

  for (const task of scoredTasks) {
    const hours = task.expected_hours || 2;
    const duration = Math.min(hours, 4); // Cap at 4-hour blocks

    try {
      const slot = await findNextAvailableSlot(
        userId,
        calendarId,
        duration,
        workingHours,
      );

      // Verify no conflict / double-book before creating
      const { available } = await checkAvailability(
        userId,
        calendarId,
        slot.start,
        slot.end,
      );

      if (!available) {
        skipped.push({
          taskId: task.id,
          title: task.title,
          reason: "No available slot without conflict",
        });
        continue;
      }

      await createEvent(userId, calendarId, {
        summary: task.title,
        description: `Focused work time for: ${task.title}\nPriority: ${task.tier}\nEstimated: ${hours}h`,
        startTime: slot.start,
        endTime: slot.end,
        taskId: task.id,
      });

      // Update task's start_date with scheduled time
      await supabase
        .from("tasks")
        .update({ start_date: slot.start })
        .eq("id", task.id);

      scheduled.push({
        taskId: task.id,
        title: task.title,
        scheduledStart: slot.start,
        scheduledEnd: slot.end,
        duration,
      });
    } catch (err) {
      skipped.push({
        taskId: task.id,
        title: task.title,
        reason: err instanceof Error ? err.message : "Unknown error",
      });
    }
  }

  const summary =
    `Scheduled ${scheduled.length} task(s), skipped ${skipped.length}. ` +
    (responseText ? `AI notes: ${responseText.slice(0, 200)}` : "");

  // Log activity as ai_scheduler
  await logActivity({
    actor: "ai_scheduler" as "user",
    action: "create",
    object_type: "task",
    object_id: scheduled[0]?.taskId || "batch",
    object_title: `Scheduled ${scheduled.length} tasks`,
    diff: { scheduled: scheduled.length, skipped: skipped.length },
  });

  return { scheduled, skipped, summary };
}

export async function scheduleTask(
  userId: string,
  taskId: string,
  calendarId: string = "primary",
  workingHours?: WorkingHours,
): Promise<{ scheduledStart: string; scheduledEnd: string }> {
  const supabase = getSupabase();
  const { data: task } = await supabase
    .from("tasks")
    .select("*")
    .eq("id", taskId)
    .single();

  if (!task) throw new Error("Task not found");

  const hours = (task as Task).expected_hours || 2;
  const duration = Math.min(hours, 4);

  const slot = await findNextAvailableSlot(
    userId,
    calendarId,
    duration,
    workingHours,
  );

  await createEvent(userId, calendarId, {
    summary: (task as Task).title,
    description: `Focused work time for: ${(task as Task).title}`,
    startTime: slot.start,
    endTime: slot.end,
    taskId,
  });

  await supabase
    .from("tasks")
    .update({ start_date: slot.start })
    .eq("id", taskId);

  await logActivity({
    actor: "ai_scheduler" as "user",
    action: "create",
    object_type: "task",
    object_id: taskId,
    object_title: (task as Task).title,
  });

  return { scheduledStart: slot.start, scheduledEnd: slot.end };
}
