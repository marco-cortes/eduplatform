import { Hono } from "hono";
import { createDb } from "../../db";
import { NotificationsRepository } from "./repository";
import { NotificationsService } from "./service";
import { authMiddleware } from "../../middleware/auth";
import { successResponse, paginatedResponse } from "../../shared/responses";
import { listNotificationsQuerySchema } from "./schemas";
import type { Env } from "../../config";

function createNotificationsRepo(env: Env) {
  const db = createDb(env.DB);
  return new NotificationsRepository(db);
}

function createNotificationsService(env: Env) {
  const repo = createNotificationsRepo(env);
  return new NotificationsService(repo);
}

export function createNotificationsRouter(env: Env) {
  const app = new Hono<{ Bindings: Env }>();
  const service = createNotificationsService(env);

  app.get("/", authMiddleware, async (c) => {
    const user = c.get("user") as { sub: string };
    const query = listNotificationsQuerySchema.parse({
      page: c.req.query("page"),
      limit: c.req.query("limit"),
      unreadOnly: c.req.query("unreadOnly"),
    });
    const result = await service.listForUser(
      user.sub,
      query.page,
      query.limit,
      query.unreadOnly
    );
    return c.json({
      success: true,
      data: result.notifications,
      meta: result.meta,
    });
  });

  app.get("/unread-count", authMiddleware, async (c) => {
    const user = c.get("user") as { sub: string };
    const count = await service.getUnreadCount(user.sub);
    return successResponse(c, { count });
  });

  app.patch("/:id/read", authMiddleware, async (c) => {
    const id = c.req.param("id");
    const user = c.get("user") as { sub: string };
    await service.markAsRead(id, user.sub);
    return successResponse(c, { read: true });
  });

  app.post("/mark-all-read", authMiddleware, async (c) => {
    const user = c.get("user") as { sub: string };
    await service.markAllAsRead(user.sub);
    return successResponse(c, { marked: true });
  });

  return app;
}
