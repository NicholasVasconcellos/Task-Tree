import { z } from "zod";

const taskStatusEnum = z.enum([
  "not_started",
  "in_progress",
  "blocked",
  "complete",
  "archived",
]);
const urgencyLevelEnum = z.enum(["none", "low", "medium", "high", "critical"]);

export const createTaskSchema = z.object({
  title: z.string().min(1),
  description: z.string().nullable().optional(),
  status: taskStatusEnum.optional(),
  urgency: urgencyLevelEnum.optional(),
  progress: z.number().nullable().optional(),
  expected_hours: z.number().nullable().optional(),
  actual_hours: z.number().nullable().optional(),
  start_date: z.string().nullable().optional(),
  due_date: z.string().nullable().optional(),
  project_id: z.string().uuid().nullable().optional(),
  milestone_id: z.string().uuid().nullable().optional(),
  parent_id: z.string().uuid().nullable().optional(),
  position: z.number().nullable().optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  status: taskStatusEnum.optional(),
  urgency: urgencyLevelEnum.optional(),
  progress: z.number().nullable().optional(),
  expected_hours: z.number().nullable().optional(),
  actual_hours: z.number().nullable().optional(),
  start_date: z.string().nullable().optional(),
  due_date: z.string().nullable().optional(),
  completed_at: z.string().nullable().optional(),
  project_id: z.string().uuid().nullable().optional(),
  milestone_id: z.string().uuid().nullable().optional(),
  parent_id: z.string().uuid().nullable().optional(),
  position: z.number().nullable().optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
