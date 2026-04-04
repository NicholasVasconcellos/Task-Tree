import { z } from "zod";

const executionModeEnum = z.enum(["sequential", "parallel"]);

export const createMilestoneSchema = z.object({
  title: z.string().min(1),
  description: z.string().nullable().optional(),
  project_id: z.string().uuid(),
  execution_mode: executionModeEnum.optional(),
  position: z.number().nullable().optional(),
});

export const updateMilestoneSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  execution_mode: executionModeEnum.optional(),
  position: z.number().nullable().optional(),
});

export type CreateMilestoneInput = z.infer<typeof createMilestoneSchema>;
export type UpdateMilestoneInput = z.infer<typeof updateMilestoneSchema>;
