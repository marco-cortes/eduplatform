import { Hono } from "hono";
import { createDb } from "../../db";
import { CourseRepository } from "../courses/repository";
import { MediaRepository } from "./repository";
import { MediaService } from "./service";
import { successResponse } from "../../shared/responses";
import { authMiddleware } from "../../middleware/auth";
import { requireRoles } from "../../middleware/rbac";
import type { AuthVariables } from "../../middleware/auth";
import type { Env } from "../../config";

/** Base URL for media links - must point to the API so browsers can fetch /api/media/serve/* */
function getMediaBaseUrl(c: { req: { url: string } }, env: Env): string {
  return env.API_URL ?? new URL(c.req.url).origin;
}

export function createMediaRouter(env: Env) {
  const app = new Hono<{ Bindings: Env; Variables: AuthVariables }>();
  const bucket = env.MEDIA_BUCKET;
  const repo = new MediaRepository(bucket);
  const service = new MediaService(repo);

  app.post("/avatar", authMiddleware, async (c) => {
    const user = c.get("user");
    const body = await c.req.parseBody();
    const file = body["avatar"] ?? body["file"];

    if (!file || typeof file === "string") {
      return c.json(
        { success: false, error: { message: "No file provided. Use form field 'avatar' or 'file'." } },
        400
      );
    }

    const baseUrl = getMediaBaseUrl(c, env);
    const result = await service.uploadAvatar(user.sub, file as File, baseUrl);
    return successResponse(c, result, 201);
  });

  const instructorMedia = new Hono<{ Bindings: Env; Variables: AuthVariables }>()
    .use(authMiddleware)
    .use(requireRoles("instructor", "admin"));

  instructorMedia.post("/course-thumbnail", async (c) => {
    const user = c.get("user");
    const body = await c.req.parseBody();
    const courseId = (body["courseId"] ?? body["course_id"]) as string;
    const file = body["file"] ?? body["thumbnail"];
    if (!courseId || typeof courseId !== "string") {
      return c.json({ success: false, error: { message: "courseId required" } }, 400);
    }
    if (!file || typeof file === "string") {
      return c.json({ success: false, error: { message: "file required" } }, 400);
    }
    const instructorId = user.role === "admin"
      ? (await new CourseRepository(createDb(env.DB)).findById(courseId))?.instructorId ?? null
      : user.sub;
    if (!instructorId) {
      return c.json({ success: false, error: { message: "Course not found" } }, 404);
    }
    const result = await service.uploadCourseThumbnail(instructorId, courseId, file as File, getMediaBaseUrl(c, env));
    return successResponse(c, result, 201);
  });

  instructorMedia.post("/lesson-video", async (c) => {
    const user = c.get("user");
    const body = await c.req.parseBody();
    const courseId = (body["courseId"] ?? body["course_id"]) as string;
    const lessonId = (body["lessonId"] ?? body["lesson_id"]) as string;
    const file = body["file"] ?? body["video"];
    if (!courseId || !lessonId || typeof file === "string") {
      return c.json({ success: false, error: { message: "courseId, lessonId and file required" } }, 400);
    }
    const instructorId = user.role === "admin"
      ? (await new CourseRepository(createDb(env.DB)).findById(courseId))?.instructorId ?? null
      : user.sub;
    if (!instructorId) {
      return c.json({ success: false, error: { message: "Course not found" } }, 404);
    }
    const result = await service.uploadLessonVideo(instructorId, courseId, lessonId, file as File, getMediaBaseUrl(c, env));
    return successResponse(c, result, 201);
  });

  instructorMedia.post("/lesson-resource", async (c) => {
    const user = c.get("user");
    const body = await c.req.parseBody();
    const courseId = (body["courseId"] ?? body["course_id"]) as string;
    const lessonId = (body["lessonId"] ?? body["lesson_id"]) as string;
    const file = body["file"] ?? body["resource"];
    if (!courseId || !lessonId || typeof file === "string") {
      return c.json({ success: false, error: { message: "courseId, lessonId and file required" } }, 400);
    }
    const instructorId = user.role === "admin"
      ? (await new CourseRepository(createDb(env.DB)).findById(courseId))?.instructorId ?? null
      : user.sub;
    if (!instructorId) {
      return c.json({ success: false, error: { message: "Course not found" } }, 404);
    }
    const result = await service.uploadLessonResource(instructorId, courseId, lessonId, file as File, getMediaBaseUrl(c, env));
    return successResponse(c, result, 201);
  });

  app.route("/instructor", instructorMedia);

  const adminMedia = new Hono<{ Bindings: Env; Variables: AuthVariables }>()
    .use(authMiddleware)
    .use(requireRoles("admin"));

  adminMedia.post("/banner-image", async (c) => {
    const body = await c.req.parseBody();
    const file = body["file"] ?? body["image"];
    if (!file || typeof file === "string") {
      return c.json({ success: false, error: { message: "file required" } }, 400);
    }
    const result = await service.uploadBannerImage(file as File, getMediaBaseUrl(c, env));
    return successResponse(c, result, 201);
  });

  app.route("/admin", adminMedia);

  app.get("/serve/:path{.+}", async (c) => {
    const path = c.req.param("path");
    if (!path) {
      return c.json({ success: false, error: { message: "Path required" } }, 400);
    }

    const result = await service.serveFile(path);
    if (!result) {
      return c.json({ success: false, error: { message: "Not found" } }, 404);
    }

    return new Response(result.body, {
      headers: {
        "Content-Type": result.contentType,
        "Cache-Control": "public, max-age=86400",
      },
    });
  });

  return app;
}
