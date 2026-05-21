import { z } from "zod";

const projectStatusEnum = z.enum([
  "not_started",
  "active",
  "on_hold",
  "complete",
  "archived",
]);
const projectStageEnum = z.enum([
  "idea",
  "refinement",
  "planning",
  "execution",
  "complete",
]);

export const createProjectSchema = z.object({
  name: z.string().min(1),
  description: z.string().nullable().optional(),
  status: projectStatusEnum.optional(),
  stage: projectStageEnum.optional(),
  progress: z.number().nullable().optional(),
  expected_hours: z.number().nullable().optional(),
  actual_hours: z.number().nullable().optional(),
  start_date: z.string().nullable().optional(),
  target_date: z.string().nullable().optional(),
  goal: z.string().nullable().optional(),
  impact: z.number().int().min(1).max(10).nullable().optional(),
  impact_notes: z.string().nullable().optional(),
  urgency_score: z.number().int().min(1).max(10).nullable().optional(),
  effort_score: z.number().int().min(1).max(10).nullable().optional(),
  plan_position: z.number().int().nullable().optional(),
  pinned: z.boolean().optional(),
  category: z.string().nullable().optional(),
});

export const updateProjectSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  status: projectStatusEnum.optional(),
  stage: projectStageEnum.optional(),
  progress: z.number().nullable().optional(),
  expected_hours: z.number().nullable().optional(),
  actual_hours: z.number().nullable().optional(),
  start_date: z.string().nullable().optional(),
  target_date: z.string().nullable().optional(),
  goal: z.string().nullable().optional(),
  impact: z.number().int().min(1).max(10).nullable().optional(),
  impact_notes: z.string().nullable().optional(),
  urgency_score: z.number().int().min(1).max(10).nullable().optional(),
  effort_score: z.number().int().min(1).max(10).nullable().optional(),
  plan_position: z.number().int().nullable().optional(),
  pinned: z.boolean().optional(),
  category: z.string().nullable().optional(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
