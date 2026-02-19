import { Hono } from "hono";
import { createDb } from "../../db";
import { DiscoveryRepository } from "./repository";
import { AdminBannersRepository } from "../admin/banners/repository";
import { successResponse, paginatedResponse } from "../../shared/responses";
import { discoverCoursesSchema, autocompleteSchema } from "./schemas";
import type { Env } from "../../config";

function createDiscoveryRepo(env: Env) {
  const db = createDb(env.DB);
  return new DiscoveryRepository(db);
}

function createBannersRepo(env: Env) {
  const db = createDb(env.DB);
  return new AdminBannersRepository(db);
}

export function createDiscoveryRouter(env: Env) {
  const app = new Hono<{ Bindings: Env }>();

  app.get("/courses", async (c) => {
    const params = c.req.query();
    const input = discoverCoursesSchema.parse(params);
    const repo = createDiscoveryRepo(env);
    const { items, total } = await repo.discoverCourses(input);
    return paginatedResponse(c, items, {
      page: input.page,
      limit: input.limit,
      total,
    });
  });

  app.get("/courses/:courseId", async (c) => {
    const courseId = c.req.param("courseId");
    const repo = createDiscoveryRepo(env);
    const course = await repo.getCourseForStudent(courseId);
    if (!course) {
      return c.json({ success: false, error: { message: "Course not found" } }, 404);
    }
    return successResponse(c, course);
  });

  app.get("/autocomplete", async (c) => {
    const params = c.req.query();
    const input = autocompleteSchema.parse(params);
    const repo = createDiscoveryRepo(env);
    const results = await repo.autocomplete(input.q, input.limit);
    return successResponse(c, { suggestions: results });
  });

  app.get("/recommended", async (c) => {
    const limit = Math.min(12, Math.max(1, parseInt(c.req.query("limit") ?? "8", 10) || 8));
    const repo = createDiscoveryRepo(env);
    const courses = await repo.getRecommended(limit);
    return successResponse(c, { courses });
  });

  app.get("/trending", async (c) => {
    const limit = Math.min(12, Math.max(1, parseInt(c.req.query("limit") ?? "8", 10) || 8));
    const repo = createDiscoveryRepo(env);
    const courses = await repo.getTrending(limit);
    return successResponse(c, { courses });
  });

  app.get("/banners", async (c) => {
    const repo = createBannersRepo(env);
    const banners = await repo.listActive();
    return successResponse(c, { banners });
  });

  return app;
}
