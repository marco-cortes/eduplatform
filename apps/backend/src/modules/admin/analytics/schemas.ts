import { z } from "zod";

export const analyticsQuerySchema = z.object({
  periodStart: z.string().optional(),
  periodEnd: z.string().optional(),
  months: z.coerce.number().min(1).max(24).optional().default(6),
});

export type AnalyticsQuery = z.infer<typeof analyticsQuerySchema>;
