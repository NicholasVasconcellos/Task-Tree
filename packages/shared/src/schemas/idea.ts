import { z } from "zod";

const ideaStatusEnum = z.enum(["new", "processing", "processed", "archived"]);

export const createIdeaSchema = z.object({
  title: z.string().min(1),
  body: z.string().nullable().optional(),
  status: ideaStatusEnum.optional(),
  source: z.string().nullable().optional(),
});

export const updateIdeaSchema = z.object({
  title: z.string().min(1).optional(),
  body: z.string().nullable().optional(),
  status: ideaStatusEnum.optional(),
  source: z.string().nullable().optional(),
});

export type CreateIdeaInput = z.infer<typeof createIdeaSchema>;
export type UpdateIdeaInput = z.infer<typeof updateIdeaSchema>;
