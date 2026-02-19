import { z } from "zod";

const isoDateRegex = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?)?$/;

export const instructorAnalyticsQuerySchema = z.object({
  periodStart: z
    .string()
    .optional()
    .refine((v) => !v || isoDateRegex.test(v), { message: "Invalid date format" }),
  periodEnd: z
    .string()
    .optional()
    .refine((v) => !v || isoDateRegex.test(v), { message: "Invalid date format" }),
  months: z.coerce.number().min(1).max(24).optional().default(6),
  groupBy: z.enum(["day", "week", "month"]).optional().default("month"),
});

export const instructorAnalyticsCourseIdSchema = z.object({
  courseId: z.string().min(1, "Course ID is required"),
});

export type InstructorAnalyticsQuery = z.infer<typeof instructorAnalyticsQuerySchema>;
export type InstructorAnalyticsCourseIdParams = z.infer<typeof instructorAnalyticsCourseIdSchema>;
