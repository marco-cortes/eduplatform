import { Hono } from "hono";
import { createDb } from "../../db";
import { NotificationsRepository } from "../notifications/repository";
import { NotificationsService } from "../notifications/service";
import { ProgressRepository } from "./repository";
import { ProgressService } from "./service";
import { authMiddleware } from "../../middleware/auth";
import { successResponse } from "../../shared/responses";
import { markLessonCompleteSchema, updateLastLessonSchema, submitQuizSchema } from "./schemas";
import type { Env } from "../../config";

function createProgressRepo(env: Env) {
  const db = createDb(env.DB);
  return new ProgressRepository(db);
}

export function createProgressRouter(env: Env) {
  const app = new Hono<{ Bindings: Env }>();

  app.get("/enrollments/:enrollmentId/player", authMiddleware, async (c) => {
    const enrollmentId = c.req.param("enrollmentId");
    const user = c.get("user") as { sub: string };
    const repo = createProgressRepo(env);
    const service = new ProgressService(repo, env);
    try {
      const data = await service.getCoursePlayerData(enrollmentId, user.sub);
      return successResponse(c, data);
    } catch (e) {
      if ((e as { name?: string }).name === "NotFoundError") {
        return c.json({ success: false, error: { message: "Enrollment not found" } }, 404);
      }
      throw e;
    }
  });

  app.post("/enrollments/:enrollmentId/lessons/:lessonId/complete", authMiddleware, async (c) => {
    const enrollmentId = c.req.param("enrollmentId");
    const lessonId = c.req.param("lessonId");
    const user = c.get("user") as { sub: string };
    const body = await c.req.json().catch(() => ({}));
    const input = markLessonCompleteSchema.parse(body);
    const repo = createProgressRepo(env);
    const service = new ProgressService(repo, env);
    try {
      const result = await service.markLessonComplete(
        enrollmentId,
        user.sub,
        lessonId,
        input.positionSeconds
      );
      if (result.courseJustCompleted && result.enrollmentId && result.courseId) {
        const db = createDb(env.DB);
        const notifService = new NotificationsService(new NotificationsRepository(db));
        await notifService.create({
          userId: user.sub,
          type: "course_completed",
          title: "¡Curso completado!",
          body: "Has completado el curso. Puedes ver y descargar tu certificado.",
          metadata: { enrollmentId: result.enrollmentId, courseId: result.courseId },
        });
      }
      return successResponse(c, result);
    } catch (e) {
      if ((e as { name?: string }).name === "NotFoundError") {
        return c.json({ success: false, error: { message: "Enrollment not found" } }, 404);
      }
      throw e;
    }
  });

  app.patch("/enrollments/:enrollmentId/last-lesson", authMiddleware, async (c) => {
    const enrollmentId = c.req.param("enrollmentId");
    const user = c.get("user") as { sub: string };
    const body = await c.req.json();
    const input = updateLastLessonSchema.parse(body);
    const repo = createProgressRepo(env);
    const service = new ProgressService(repo, env);
    try {
      await service.updateLastViewed(
        enrollmentId,
        user.sub,
        input.lessonId,
        input.positionSeconds
      );
      return successResponse(c, { ok: true });
    } catch (e) {
      if ((e as { name?: string }).name === "NotFoundError") {
        return c.json({ success: false, error: { message: "Enrollment not found" } }, 404);
      }
      throw e;
    }
  });

  app.get("/enrollments/:enrollmentId/quizzes/:quizId", authMiddleware, async (c) => {
    const enrollmentId = c.req.param("enrollmentId");
    const quizId = c.req.param("quizId");
    const user = c.get("user") as { sub: string };
    const repo = createProgressRepo(env);
    const service = new ProgressService(repo, env);
    try {
      const data = await service.getQuizForPlayer(enrollmentId, quizId, user.sub);
      return successResponse(c, data);
    } catch (e) {
      if ((e as { name?: string }).name === "NotFoundError") {
        return c.json({ success: false, error: { message: "Enrollment or quiz not found" } }, 404);
      }
      throw e;
    }
  });

  app.post("/enrollments/:enrollmentId/quizzes/:quizId/submit", authMiddleware, async (c) => {
    const enrollmentId = c.req.param("enrollmentId");
    const quizId = c.req.param("quizId");
    const user = c.get("user") as { sub: string };
    const body = await c.req.json().catch(() => ({}));
    const input = submitQuizSchema.parse(body);
    const repo = createProgressRepo(env);
    const service = new ProgressService(repo, env);
    try {
      const result = await service.submitQuizAttempt(
        enrollmentId,
        quizId,
        user.sub,
        input.answers
      );
      if (result.courseJustCompleted && result.enrollmentId && result.courseId) {
        const db = createDb(env.DB);
        const notifService = new NotificationsService(new NotificationsRepository(db));
        await notifService.create({
          userId: user.sub,
          type: "course_completed",
          title: "¡Curso completado!",
          body: "Has completado el curso. Puedes ver y descargar tu certificado.",
          metadata: { enrollmentId: result.enrollmentId, courseId: result.courseId },
        });
      }
      return successResponse(c, result);
    } catch (e) {
      if ((e as { name?: string }).name === "NotFoundError") {
        return c.json({ success: false, error: { message: "Enrollment or quiz not found" } }, 404);
      }
      throw e;
    }
  });

  return app;
}
