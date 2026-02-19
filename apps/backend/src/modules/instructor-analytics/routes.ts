import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { createDb } from "../../db";
import { InstructorAnalyticsRepository } from "./repository";
import { InstructorAnalyticsService } from "./service";
import { successResponse } from "../../shared/responses";
import {
  instructorAnalyticsQuerySchema,
  instructorAnalyticsCourseIdSchema,
} from "./schemas";
import { authMiddleware } from "../../middleware/auth";
import { requireRoles } from "../../middleware/rbac";
import { instructorAnalyticsRateLimitMiddleware } from "../../middleware/rateLimit";
import type { AuthVariables } from "../../middleware/auth";
import type { Env } from "../../config";

function parseRevenueShare(env: Env): number {
  const raw = env.INSTRUCTOR_REVENUE_SHARE;
  if (!raw) return 0.7;
  const n = parseFloat(raw);
  if (Number.isNaN(n) || n <= 0 || n > 1) return 0.7;
  return n;
}

export function createInstructorAnalyticsRouter(env: Env) {
  const db = createDb(env.DB);
  const repo = new InstructorAnalyticsRepository(db);
  const revenueShare = parseRevenueShare(env);
  const service = new InstructorAnalyticsService(repo, revenueShare);

  const app = new Hono<{ Bindings: Env; Variables: AuthVariables }>()
    .use("*", authMiddleware)
    .use("*", requireRoles("instructor", "admin"))
    .use("*", instructorAnalyticsRateLimitMiddleware());

  const queryValidator = zValidator("query", instructorAnalyticsQuerySchema, (result, c) => {
    if (!result.success) {
      return c.json(
        {
          success: false,
          error: {
            message: "Validation failed",
            code: "VALIDATION_ERROR",
            details: result.error.flatten(),
          },
        },
        400
      );
    }
  });

  app.get("/overview", queryValidator, async (c) => {
    const user = c.get("user");
    const query = c.req.valid("query");
    const instructorId = user.role === "admin" ? (c.req.query("instructorId") ?? user.sub) : user.sub;
    const overview = await service.getOverview(instructorId, query);
    return successResponse(c, overview);
  });

  app.get("/earnings", queryValidator, async (c) => {
    const user = c.get("user");
    const query = c.req.valid("query");
    const instructorId = user.role === "admin" ? (c.req.query("instructorId") ?? user.sub) : user.sub;
    const data = await service.getEarnings(instructorId, query);
    return successResponse(c, data);
  });

  app.get("/courses", queryValidator, async (c) => {
    const user = c.get("user");
    const query = c.req.valid("query");
    const instructorId = user.role === "admin" ? (c.req.query("instructorId") ?? user.sub) : user.sub;
    const data = await service.getCoursesStats(instructorId, query);
    return successResponse(c, data);
  });

  app.get("/courses/:courseId/students", async (c) => {
    const user = c.get("user");
    const courseId = c.req.param("courseId");
    const instructorId = user.role === "admin" ? (c.req.query("instructorId") ?? user.sub) : user.sub;
    const students = await service.getCourseEnrolledStudents(instructorId, courseId);
    return successResponse(c, { students });
  });

  app.get(
    "/courses/:courseId",
    zValidator("param", instructorAnalyticsCourseIdSchema, (result, c) => {
      if (!result.success) {
        return c.json(
          {
            success: false,
            error: {
              message: "Validation failed",
              code: "VALIDATION_ERROR",
              details: result.error.flatten(),
            },
          },
          400
        );
      }
    }),
    queryValidator,
    async (c) => {
      const user = c.get("user");
      const { courseId } = c.req.valid("param");
      const query = c.req.valid("query");
      const instructorId = user.role === "admin" ? (c.req.query("instructorId") ?? user.sub) : user.sub;
      const stats = await service.getCourseDetailStats(instructorId, courseId, query);
      return successResponse(c, stats);
    }
  );

  return app;
}
