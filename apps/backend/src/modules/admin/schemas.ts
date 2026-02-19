import { z } from "zod";

export const listUsersSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  search: z.string().optional(),
  role: z.enum(["student", "instructor", "admin"]).optional(),
  status: z.enum(["active", "suspended", "deleted"]).optional(),
});

export const suspendUserSchema = z.object({ userId: z.string().min(1) });

export const createCategorySchema = z.object({
  name: z.string().min(1).max(100),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
});

export const updateCategorySchema = createCategorySchema.partial();

export const createSubcategorySchema = z.object({
  categoryId: z.string().min(1),
  name: z.string().min(1).max(100),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
});

export const updateSubcategorySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/).optional(),
  categoryId: z.string().min(1).optional(),
});

export const createCouponSchema = z.object({
  code: z.string().min(2).max(50).regex(/^[A-Z0-9_-]+$/i),
  discountType: z.enum(["percentage", "fixed"]),
  discountValue: z.number().positive(),
  currency: z.string().length(3).optional().default("usd"),
  minPurchase: z.number().min(0).optional().default(0),
  maxUses: z.number().int().positive().optional(),
  validFrom: z.string().optional(),
  validUntil: z.string().optional(),
});

export const updateCouponSchema = createCouponSchema.partial().extend({
  active: z.boolean().optional(),
});

export const createBannerSchema = z.object({
  title: z.string().min(1).max(200),
  subtitle: z.string().max(500).optional(),
  imageUrl: z.string().optional(),
  linkUrl: z.string().optional(),
  linkText: z.string().max(100).optional(),
  position: z.number().int().min(0).optional().default(0),
  startAt: z.string().optional(),
  endAt: z.string().optional(),
});

export const updateBannerSchema = createBannerSchema.partial().extend({
  active: z.boolean().optional(),
});

export const createCmsPageSchema = z.object({
  slug: z.string().min(1).max(100).regex(/^[a-z0-9/-]+$/),
  title: z.string().min(1).max(200),
  content: z.string().max(500_000),
  metaDescription: z.string().max(500).optional(),
  published: z.boolean().optional().default(false),
});

export const updateCmsPageSchema = createCmsPageSchema.partial();

export const moderateCommentSchema = z.object({
  status: z.enum(["approved", "rejected", "hidden"]),
});
