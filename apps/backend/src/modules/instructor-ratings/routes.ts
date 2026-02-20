import { Hono } from "hono";
import { createDb } from "../../db";
import { NotificationsRepository } from "../notifications/repository";
import { NotificationsService } from "../notifications/service";
import { InstructorRatingsService } from "./service";
import { successResponse } from "../../shared/responses";
import { rateInstructorSchema } from "./schemas";
import { authMiddleware } from "../../middleware/auth";
import type { AuthVariables } from "../../middleware/auth";
import type { Env } from "../../config";

export function createInstructorRatingsRouter(env: Env) {
  const app = new Hono<{ Bindings: Env }>();

  app.get("/ranking", async (c) => {
    const limit = Math.min(parseInt(c.req.query("limit") ?? "20", 10), 50);
    const db = createDb(env.DB);
    const service = new InstructorRatingsService(db);
    const ranking = await service.getRanking(limit);
    return successResponse(c, { instructors: ranking });
  });

  app.get("/:id/ratings", async (c) => {
    const instructorId = c.req.param("id");
    const page = Math.max(1, parseInt(c.req.query("page") ?? "1", 10));
    const limit = Math.min(parseInt(c.req.query("limit") ?? "20", 10), 50);
    const db = createDb(env.DB);
    const service = new InstructorRatingsService(db);
    const result = await service.getRatings(instructorId, page, limit);
    return successResponse(c, result);
  });

  const authApp = new Hono<{ Bindings: Env; Variables: AuthVariables }>()
    .use("*", authMiddleware);

  authApp.post("/:id/rate", async (c) => {
    const instructorId = c.req.param("id");
    const body = await c.req.json();
    const input = rateInstructorSchema.parse(body);
    const user = c.get("user");
    const db = createDb(env.DB);
    const service = new InstructorRatingsService(db);
    const result = await service.rateInstructor(instructorId, user.sub, input);
    const notifService = new NotificationsService(new NotificationsRepository(db));
    await notifService.create({
      userId: instructorId,
      type: "instructor_rating",
      title: "Nueva calificación",
      body: "Un alumno te ha dejado una calificación.",
      metadata: { instructorId, rating: input.rating },
    });
    return successResponse(c, result);
  });

  authApp.get("/:id/my-rating", async (c) => {
    const instructorId = c.req.param("id");
    const user = c.get("user");
    const db = createDb(env.DB);
    const service = new InstructorRatingsService(db);
    const rating = await service.getUserRating(instructorId, user.sub);
    return successResponse(c, rating ? { rating: rating.rating, comment: rating.comment } : null);
  });

  authApp.delete("/:id/my-rating", async (c) => {
    const instructorId = c.req.param("id");
    const user = c.get("user");
    const db = createDb(env.DB);
    const service = new InstructorRatingsService(db);
    await service.deleteRating(instructorId, user.sub);
    return successResponse(c, { success: true });
  });

  app.route("/", authApp);

  return app;
}
