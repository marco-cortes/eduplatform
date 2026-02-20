import { Hono } from "hono";
import { createDb } from "../../db";
import { CourseRepository } from "../courses/repository";
import { NotificationsRepository } from "../notifications/repository";
import { NotificationsService } from "../notifications/service";
import { CommentsRepository } from "./repository";
import { authMiddleware } from "../../middleware/auth";
import { successResponse } from "../../shared/responses";
import { createCommentSchema, updateCommentSchema } from "./schemas";
import { createId } from "../../db/schema/common";
import { NotFoundError, ForbiddenError } from "../../shared/errors";
import type { Env } from "../../config";

function createCommentsRepo(env: Env) {
  const db = createDb(env.DB);
  return new CommentsRepository(db);
}

export function createCommentsRouter(env: Env) {
  const app = new Hono<{ Bindings: Env }>();

  app.get("/courses/:courseId", async (c) => {
    const courseId = c.req.param("courseId");
    const page = Math.max(1, parseInt(c.req.query("page") ?? "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(c.req.query("limit") ?? "20", 10)));
    const offset = (page - 1) * limit;

    const repo = createCommentsRepo(env);
    const items = await repo.findByCourse(courseId, limit, offset, null);
    return successResponse(c, { comments: items });
  });

  app.post("/courses/:courseId", authMiddleware, async (c) => {
    const courseId = c.req.param("courseId");
    const user = c.get("user") as { sub: string };
    const body = await c.req.json();
    const input = createCommentSchema.parse(body);

    const repo = createCommentsRepo(env);
    const id = createId();
    await repo.create({
      id,
      userId: user.sub,
      courseId,
      parentId: input.parentId,
      content: input.content.trim(),
    });
    const db = createDb(env.DB);
    const notifService = new NotificationsService(new NotificationsRepository(db));
    const course = await new CourseRepository(db).findById(courseId);
    if (course?.instructorId && course.instructorId !== user.sub) {
      await notifService.create({
        userId: course.instructorId,
        type: "new_comment",
        title: "Nuevo comentario en tu curso",
        body: `Hay un nuevo comentario en "${course.title}".`,
        metadata: { courseId, commentId: id },
      });
    }
    if (input.parentId) {
      const parent = await repo.findById(input.parentId);
      if (parent && parent.userId !== user.sub) {
        await notifService.create({
          userId: parent.userId,
          type: "comment_reply",
          title: "Respuesta a tu comentario",
          body: `Alguien ha respondido a tu comentario en el curso.`,
          metadata: { courseId, commentId: id, parentId: input.parentId },
        });
      }
    }
    const created = await repo.findById(id);
    return successResponse(c, created, 201);
  });

  app.patch("/:commentId", authMiddleware, async (c) => {
    const commentId = c.req.param("commentId");
    const user = c.get("user") as { sub: string };
    const body = await c.req.json();
    const input = updateCommentSchema.parse(body);

    const repo = createCommentsRepo(env);
    const existing = await repo.findById(commentId);
    if (!existing) throw new NotFoundError("Comment", commentId);
    if (existing.userId !== user.sub) throw new ForbiddenError("Not your comment");

    await repo.update(commentId, user.sub, input.content.trim());
    const updated = await repo.findById(commentId);
    return successResponse(c, updated);
  });

  app.delete("/:commentId", authMiddleware, async (c) => {
    const commentId = c.req.param("commentId");
    const user = c.get("user") as { sub: string };

    const repo = createCommentsRepo(env);
    const existing = await repo.findById(commentId);
    if (!existing) throw new NotFoundError("Comment", commentId);
    if (existing.userId !== user.sub) throw new ForbiddenError("Not your comment");

    await repo.delete(commentId, user.sub);
    return successResponse(c, { deleted: true });
  });

  return app;
}
