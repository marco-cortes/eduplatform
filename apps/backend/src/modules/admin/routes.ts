import { Hono } from "hono";
import { createDb } from "../../db";
import { authMiddleware } from "../../middleware/auth";
import { requireRoles } from "../../middleware/rbac";
import { adminRateLimitMiddleware } from "../../middleware/rateLimit";
import { successResponse, paginatedResponse } from "../../shared/responses";
import { NotFoundError, ForbiddenError } from "../../shared/errors";
import { stripDangerousHtml } from "../../lib/sanitize";
import { createId } from "../../db/schema/common";
import type { AuthVariables } from "../../middleware/auth";
import type { Env } from "../../config";

import { AdminAnalyticsRepository } from "./analytics/repository";
import { AdminAnalyticsService } from "./analytics/service";
import { AdminUsersRepository } from "./users/repository";
import { AdminCouponsRepository } from "./coupons/repository";
import { AdminBannersRepository } from "./banners/repository";
import { AdminCmsRepository } from "./cms/repository";
import { AdminCategoriesRepository } from "./categories/repository";
import { CommentsRepository } from "../comments/repository";

import { analyticsQuerySchema } from "./analytics/schemas";
import {
  listUsersSchema,
  suspendUserSchema,
  createCategorySchema,
  updateCategorySchema,
  createSubcategorySchema,
  updateSubcategorySchema,
  createCouponSchema,
  updateCouponSchema,
  createBannerSchema,
  updateBannerSchema,
  createCmsPageSchema,
  updateCmsPageSchema,
  moderateCommentSchema,
} from "./schemas";

export function createAdminRouter(env: Env) {
  const app = new Hono<{ Bindings: Env; Variables: AuthVariables }>()
    .use("*", authMiddleware)
    .use("*", requireRoles("admin"))
    .use("*", adminRateLimitMiddleware());

  const db = createDb(env.DB);

  // --- Analytics ---
  app.get("/analytics", async (c) => {
    const query = analyticsQuerySchema.parse({
      periodStart: c.req.query("periodStart"),
      periodEnd: c.req.query("periodEnd"),
      months: c.req.query("months"),
    });
    const repo = new AdminAnalyticsRepository(db);
    const service = new AdminAnalyticsService(repo);
    const data = await service.getDashboardMetrics(query);
    return successResponse(c, data);
  });

  // --- Users ---
  app.get("/users", async (c) => {
    const input = listUsersSchema.parse({
      page: c.req.query("page"),
      limit: c.req.query("limit"),
      search: c.req.query("search"),
      role: c.req.query("role"),
      status: c.req.query("status"),
    });
    const repo = new AdminUsersRepository(db);
    const { list, total } = await repo.listUsers(input);
    return paginatedResponse(c, list, {
      page: input.page,
      limit: input.limit,
      total,
    });
  });

  app.post("/users/suspend", async (c) => {
    const body = await c.req.json();
    const { userId } = suspendUserSchema.parse(body);
    const adminId = c.get("user").sub;
    if (userId === adminId) {
      throw new ForbiddenError("Cannot suspend yourself");
    }
    const repo = new AdminUsersRepository(db);
    const user = await repo.findById(userId);
    if (!user) throw new NotFoundError("User", userId);
    await repo.suspendUser(userId);
    return successResponse(c, { success: true });
  });

  app.post("/users/unsuspend", async (c) => {
    const body = await c.req.json();
    const { userId } = suspendUserSchema.parse(body);
    const repo = new AdminUsersRepository(db);
    const user = await repo.findById(userId);
    if (!user) throw new NotFoundError("User", userId);
    await repo.unsuspendUser(userId);
    return successResponse(c, { success: true });
  });

  // --- Categories ---
  app.get("/categories", async (c) => {
    const repo = new AdminCategoriesRepository(db);
    const categories = await repo.listCategories();
    const subcategories = await repo.listSubcategories();
    return successResponse(c, { categories, subcategories });
  });

  app.post("/categories", async (c) => {
    const body = await c.req.json();
    const input = createCategorySchema.parse(body);
    const repo = new AdminCategoriesRepository(db);
    const id = createId();
    await repo.createCategory({ id, ...input });
    return successResponse(c, { id, ...input }, 201);
  });

  app.patch("/categories/:id", async (c) => {
    const id = c.req.param("id");
    const body = await c.req.json();
    const input = updateCategorySchema.parse(body);
    const repo = new AdminCategoriesRepository(db);
    await repo.updateCategory(id, input);
    return successResponse(c, { success: true });
  });

  app.delete("/categories/:id", async (c) => {
    const id = c.req.param("id");
    const repo = new AdminCategoriesRepository(db);
    await repo.deleteCategory(id);
    return successResponse(c, { success: true });
  });

  app.post("/subcategories", async (c) => {
    const body = await c.req.json();
    const input = createSubcategorySchema.parse(body);
    const repo = new AdminCategoriesRepository(db);
    const id = createId();
    await repo.createSubcategory({ id, ...input });
    return successResponse(c, { id, ...input }, 201);
  });

  app.patch("/subcategories/:id", async (c) => {
    const id = c.req.param("id");
    const body = await c.req.json();
    const input = updateSubcategorySchema.parse(body);
    const repo = new AdminCategoriesRepository(db);
    await repo.updateSubcategory(id, input);
    return successResponse(c, { success: true });
  });

  app.delete("/subcategories/:id", async (c) => {
    const id = c.req.param("id");
    const repo = new AdminCategoriesRepository(db);
    await repo.deleteSubcategory(id);
    return successResponse(c, { success: true });
  });

  // --- Coupons ---
  app.get("/coupons", async (c) => {
    const page = Math.max(1, parseInt(c.req.query("page") ?? "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(c.req.query("limit") ?? "20", 10)));
    const offset = (page - 1) * limit;
    const repo = new AdminCouponsRepository(db);
    const list = await repo.list(limit, offset);
    const total = await repo.count();
    return paginatedResponse(c, list, { page, limit, total });
  });

  app.post("/coupons", async (c) => {
    const body = await c.req.json();
    const input = createCouponSchema.parse(body);
    const repo = new AdminCouponsRepository(db);
    const existing = await repo.findByCode(input.code);
    if (existing) {
      return c.json({ success: false, error: { message: "Coupon code already exists" } }, 409);
    }
    const id = createId();
    await repo.create({ id, ...input });
    return successResponse(c, { id, ...input }, 201);
  });

  app.patch("/coupons/:id", async (c) => {
    const id = c.req.param("id");
    const body = await c.req.json();
    const input = updateCouponSchema.parse(body);
    const repo = new AdminCouponsRepository(db);
    const coupon = await repo.findById(id);
    if (!coupon) throw new NotFoundError("Coupon", id);
    await repo.update(id, input);
    return successResponse(c, { success: true });
  });

  app.delete("/coupons/:id", async (c) => {
    const id = c.req.param("id");
    const repo = new AdminCouponsRepository(db);
    const coupon = await repo.findById(id);
    if (!coupon) throw new NotFoundError("Coupon", id);
    await repo.delete(id);
    return successResponse(c, { success: true });
  });

  // --- Banners ---
  app.get("/banners", async (c) => {
    const repo = new AdminBannersRepository(db);
    const list = await repo.list();
    return successResponse(c, { banners: list });
  });

  app.post("/banners", async (c) => {
    const body = await c.req.json();
    const input = createBannerSchema.parse(body);
    const repo = new AdminBannersRepository(db);
    const id = createId();
    await repo.create({ id, ...input });
    return successResponse(c, { id, ...input }, 201);
  });

  app.patch("/banners/:id", async (c) => {
    const id = c.req.param("id");
    const body = await c.req.json();
    const input = updateBannerSchema.parse(body);
    const repo = new AdminBannersRepository(db);
    const banner = await repo.findById(id);
    if (!banner) throw new NotFoundError("Banner", id);
    await repo.update(id, input);
    return successResponse(c, { success: true });
  });

  app.delete("/banners/:id", async (c) => {
    const id = c.req.param("id");
    const repo = new AdminBannersRepository(db);
    const banner = await repo.findById(id);
    if (!banner) throw new NotFoundError("Banner", id);
    await repo.delete(id);
    return successResponse(c, { success: true });
  });

  // --- CMS ---
  app.get("/cms/pages", async (c) => {
    const page = Math.max(1, parseInt(c.req.query("page") ?? "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(c.req.query("limit") ?? "20", 10)));
    const offset = (page - 1) * limit;
    const repo = new AdminCmsRepository(db);
    const [list, total] = await Promise.all([repo.list(limit, offset), repo.count()]);
    return paginatedResponse(c, list, { page, limit, total });
  });

  app.post("/cms/pages", async (c) => {
    const body = await c.req.json();
    const input = createCmsPageSchema.parse(body);
    const content = stripDangerousHtml(input.content);
    const repo = new AdminCmsRepository(db);
    const existing = await repo.findBySlug(input.slug, false);
    if (existing) {
      return c.json({ success: false, error: { message: "Slug already exists" } }, 409);
    }
    const id = createId();
    const adminId = c.get("user").sub;
    await repo.create({
      id,
      ...input,
      content,
      createdBy: adminId,
    });
    return successResponse(c, { id, ...input }, 201);
  });

  app.patch("/cms/pages/:id", async (c) => {
    const id = c.req.param("id");
    const body = await c.req.json();
    const input = updateCmsPageSchema.parse(body);
    const repo = new AdminCmsRepository(db);
    const page = await repo.findById(id);
    if (!page) throw new NotFoundError("Page", id);
    const updates: Record<string, unknown> = { ...input };
    if (input.content !== undefined) {
      updates.content = stripDangerousHtml(input.content);
    }
    (updates as { updatedBy?: string }).updatedBy = c.get("user").sub;
    await repo.update(id, updates as { slug?: string; title?: string; content?: string; metaDescription?: string; published?: boolean; updatedBy?: string });
    return successResponse(c, { success: true });
  });

  app.delete("/cms/pages/:id", async (c) => {
    const id = c.req.param("id");
    const repo = new AdminCmsRepository(db);
    const page = await repo.findById(id);
    if (!page) throw new NotFoundError("Page", id);
    await repo.delete(id);
    return successResponse(c, { success: true });
  });

  // --- Content moderation (comments) ---
  app.post("/moderation/comments/:id", async (c) => {
    const commentId = c.req.param("id");
    const body = await c.req.json();
    const { status } = moderateCommentSchema.parse(body);
    const commentsRepo = new CommentsRepository(db);
    const comment = await commentsRepo.findById(commentId);
    if (!comment) throw new NotFoundError("Comment", commentId);
    await commentsRepo.moderateComment(commentId, c.get("user").sub, status);
    return successResponse(c, { success: true });
  });

  return app;
}
