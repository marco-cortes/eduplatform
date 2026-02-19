import { z } from "zod";

export const markLessonCompleteSchema = z.object({
  positionSeconds: z.number().int().min(0).optional().default(0),
});

export const updateLastLessonSchema = z.object({
  lessonId: z.string().min(1).max(100),
  positionSeconds: z.number().int().min(0).optional().default(0),
});

export const submitQuizSchema = z.object({
  answers: z.record(z.string(), z.string()),
});
