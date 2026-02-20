import { Hono } from "hono";
import { createDb } from "../../db";
import { CourseRepository } from "../courses/repository";
import { NotificationsRepository } from "../notifications/repository";
import { NotificationsService } from "../notifications/service";
import { ReviewsRepository } from "./repository";
import { authMiddleware } from "../../middleware/auth";
import { successResponse, paginatedResponse } from "../../shared/responses";
import { createReviewSchema } from "./schemas";
import { createId } from "../../db/schema/common";
import { ForbiddenError } from "../../shared/errors";
import type { Env } from "../../config";

function createReviewsRepo(env: Env) {
  const db = createDb(env.DB);
  return new ReviewsRepository(db);
}

export function createReviewsRouter(env: Env) {
  const app = new Hono<{ Bindings: Env }>();

  app.get("/courses/:courseId/me", authMiddleware, async (c) => {
    const courseId = c.req.param("courseId");
    const user = c.get("user") as { sub: string };
    const repo = createReviewsRepo(env);
    const review = await repo.findByUserAndCourse(user.sub, courseId);
    return successResponse(c, review);
  });

  app.get("/courses/:courseId", async (c) => {
    const courseId = c.req.param("courseId");
    const page = Math.max(1, parseInt(c.req.query("page") ?? "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(c.req.query("limit") ?? "10", 10)));
    const offset = (page - 1) * limit;

    const repo = createReviewsRepo(env);
    const [items, total] = await Promise.all([
      repo.findByCourse(courseId, limit, offset),
      repo.countByCourse(courseId),
    ]);

    const avgRating = await repo.getAvgRating(courseId);

    return c.json({
      success: true,
      data: items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        avgRating,
      },
    });
  });

  app.post("/courses/:courseId", authMiddleware, async (c) => {
    const courseId = c.req.param("courseId");
    const user = c.get("user") as { sub: string };
    const body = await c.req.json();
    const input = createReviewSchema.parse(body);

    const repo = createReviewsRepo(env);
    const hasEnrollment = await repo.hasEnrollment(user.sub, courseId);
    if (!hasEnrollment) {
      throw new ForbiddenError("Must be enrolled to review");
    }

    const existing = await repo.findByUserAndCourse(user.sub, courseId);
    if (existing) {
      await repo.update(user.sub, courseId, {
        rating: input.rating,
        reviewText: input.reviewText,
      });
      const updated = await repo.findByUserAndCourse(user.sub, courseId);
      return successResponse(c, updated);
    }

    const id = createId();
    await repo.create({
      id,
      userId: user.sub,
      courseId,
      rating: input.rating,
      reviewText: input.reviewText,
    });
    const course = await new CourseRepository(createDb(env.DB)).findById(courseId);
    if (course?.instructorId) {
      const db = createDb(env.DB);
      const notifService = new NotificationsService(new NotificationsRepository(db));
      await notifService.create({
        userId: course.instructorId,
        type: "new_review",
        title: "Nueva reseña en tu curso",
        body: `Has recibido una reseña de ${input.rating} estrellas en "${course.title}".`,
        metadata: { courseId, reviewId: id },
      });
    }
    const created = await repo.findByUserAndCourse(user.sub, courseId);
    return successResponse(c, created, 201);
  });

  return app;
}
