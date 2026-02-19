import { z } from "zod";

const MAX_QUERY_LENGTH = 200;
const MAX_PAGE = 100;
const MAX_LIMIT = 24;

const sanitizeSearch = (s: string) =>
  s.replace(/[%_\\]/g, "").slice(0, MAX_QUERY_LENGTH).trim();

export const discoverCoursesSchema = z.object({
  q: z.string().max(MAX_QUERY_LENGTH).optional().transform((v) => (v ? sanitizeSearch(v) : undefined)),
  category: z.string().min(1).max(50).optional(),
  subcategory: z.string().min(1).max(50).optional(),
  price: z.enum(["free", "paid", "all"]).optional().default("all"),
  level: z.enum(["beginner", "intermediate", "advanced"]).optional(),
  language: z.string().max(10).optional(),
  rating: z.coerce.number().min(0).max(5).optional(),
  durationMin: z.coerce.number().int().min(0).optional(),
  durationMax: z.coerce.number().int().min(0).optional(),
  sort: z
    .enum(["recent", "popular", "rating", "price_asc", "price_desc"])
    .optional()
    .default("recent"),
  page: z.coerce.number().int().min(1).max(MAX_PAGE).optional().default(1),
  limit: z.coerce.number().int().min(1).max(MAX_LIMIT).optional().default(12),
});

export const autocompleteSchema = z.object({
  q: z.string().min(1).max(MAX_QUERY_LENGTH).transform(sanitizeSearch),
  limit: z.coerce.number().int().min(1).max(10).optional().default(5),
});

export type DiscoverCoursesInput = z.infer<typeof discoverCoursesSchema>;
export type AutocompleteInput = z.infer<typeof autocompleteSchema>;
