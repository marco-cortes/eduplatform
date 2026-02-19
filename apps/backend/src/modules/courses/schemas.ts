import { z } from "zod";

const courseLevelEnum = z.enum(["beginner", "intermediate", "advanced"]);
const languageSchema = z.string().min(1).max(10);

export const createCourseSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(10000),
  thumbnailUrl: z.string().url().optional().nullable(),
  price: z.number().min(0).default(0),
  language: languageSchema.default("es"),
  level: courseLevelEnum.default("beginner"),
  requirements: z.string().max(2000).optional().nullable(),
  learningObjectives: z.string().max(2000).optional().nullable(),
  targetAudience: z.string().max(1000).optional().nullable(),
  categoryId: z.string().optional().nullable(),
  subcategoryId: z.string().optional().nullable(),
  tags: z.array(z.string().max(50)).max(20).optional().default([]),
});

export const updateCourseSchema = createCourseSchema.partial();

export const createSectionSchema = z.object({
  title: z.string().min(1).max(200),
  sortOrder: z.number().int().min(0).optional().default(0),
});

export const updateSectionSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export const createLessonSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional().nullable(),
  videoUrl: z.string().url().optional().nullable(),
  durationSeconds: z.number().int().min(0).optional().default(0),
  isPreviewFree: z.boolean().optional().default(false),
  sortOrder: z.number().int().min(0).optional().default(0),
});

export const updateLessonSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional().nullable(),
  videoUrl: z.string().url().optional().nullable(),
  durationSeconds: z.number().int().min(0).optional(),
  isPreviewFree: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export const createResourceSchema = z.object({
  fileUrl: z.string().url(),
  fileName: z.string().min(1).max(255),
  sortOrder: z.number().int().min(0).optional().default(0),
});

export const createQuizSchema = z.object({
  title: z.string().min(1).max(200),
  sortOrder: z.number().int().min(0).optional().default(0),
  passingScore: z.number().int().min(0).max(100).optional().default(70),
});

export const updateQuizSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  passingScore: z.number().int().min(0).max(100).optional(),
});

const quizQuestionTypeEnum = z.enum(["multiple_choice", "true_false"]);
export const createQuizQuestionSchema = z.object({
  questionText: z.string().min(1).max(2000),
  questionType: quizQuestionTypeEnum.default("multiple_choice"),
  options: z.array(z.string().min(1).max(500)).min(2).max(10),
  correctAnswer: z.string().min(1).max(50),
});

export const reorderSchema = z.object({
  ids: z.array(z.string().uuid()),
});

export const approveCourseSchema = z.object({
  courseId: z.string().uuid(),
});

export const rejectCourseSchema = z.object({
  courseId: z.string().uuid(),
  reason: z.string().min(1),
});
