import { z } from "zod";

export const createCommentSchema = z.object({
  content: z.string().min(1, "Content required").max(2000),
  parentId: z.string().max(100).optional(),
});

export const updateCommentSchema = z.object({
  content: z.string().min(1).max(2000),
});
