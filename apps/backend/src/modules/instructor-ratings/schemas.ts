import { z } from "zod";

export const rateInstructorSchema = z.object({
  rating: z.number().min(1).max(5).int(),
  comment: z.string().max(2000).optional(),
});
