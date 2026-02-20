import { Hono } from "hono";
import { createDb } from "../../db";
import { CourseService } from "./service";
import { CourseRepository } from "./repository";
import { AuthRepository } from "../auth/repository";
import { EnrollmentsRepository } from "../enrollments/repository";
import { NotificationsRepository } from "../notifications/repository";
import { NotificationsService } from "../notifications/service";
import { successResponse } from "../../shared/responses";
import {
  createCourseSchema,
  updateCourseSchema,
  createSectionSchema,
  updateSectionSchema,
  createLessonSchema,
  updateLessonSchema,
  createResourceSchema,
  createQuizSchema,
  updateQuizSchema,
  createQuizQuestionSchema,
  reorderSchema,
  approveCourseSchema,
  rejectCourseSchema,
} from "./schemas";
import { authMiddleware } from "../../middleware/auth";
import { requireRoles } from "../../middleware/rbac";
import type { AuthVariables } from "../../middleware/auth";
import type { Env } from "../../config";

function createCourseService(env: Env) {
  const db = createDb(env.DB);
  return new CourseService(db);
}

export function createCourseRouter(env: Env) {
  const app = new Hono<{ Bindings: Env }>();

  // Public: categories
  app.get("/categories", async (c) => {
    const service = createCourseService(env);
    const list = await service.listCategories();
    return successResponse(c, { categories: list });
  });

  app.get("/categories/:categoryId/subcategories", async (c) => {
    const categoryId = c.req.param("categoryId");
    const service = createCourseService(env);
    const list = await service.listSubcategories(categoryId);
    return successResponse(c, { subcategories: list });
  });

  // Instructor routes (admin can access for parity with frontend /instructor access)
  const instructorApp = new Hono<{ Bindings: Env; Variables: AuthVariables }>()
    .use("*", authMiddleware)
    .use("*", requireRoles("instructor", "admin"));

  instructorApp.get("/my-courses", async (c) => {
    const user = c.get("user");
    const service = createCourseService(env);
    const list = user.role === "admin"
      ? await service.listAllCourses()
      : await service.listCoursesByInstructor(user.sub);
    return successResponse(c, { courses: list });
  });

  instructorApp.post("/", async (c) => {
    const body = await c.req.json();
    const input = createCourseSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    const course = await service.createCourse(user.sub, input);
    return successResponse(c, course, 201);
  });

  instructorApp.get("/:courseId", async (c) => {
    const courseId = c.req.param("courseId");
    const user = c.get("user");
    const service = createCourseService(env);
    const effectiveId = user.role === "admin" ? await service.getCourseOwnerId(courseId) : user.sub;
    if (!effectiveId) return c.json({ success: false, error: { message: "Course not found" } }, 404);
    const course = await service.getCourseForInstructor(courseId, effectiveId);
    return successResponse(c, course);
  });

  instructorApp.patch("/:courseId", async (c) => {
    const courseId = c.req.param("courseId");
    const body = await c.req.json();
    const input = updateCourseSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    const effectiveId = user.role === "admin" ? await service.getCourseOwnerId(courseId) : user.sub;
    if (!effectiveId) return c.json({ success: false, error: { message: "Course not found" } }, 404);
    await service.updateCourse(courseId, effectiveId, input);
    return successResponse(c, { success: true });
  });

  instructorApp.post("/:courseId/submit", async (c) => {
    const courseId = c.req.param("courseId");
    const user = c.get("user");
    const service = createCourseService(env);
    const effectiveId = user.role === "admin" ? await service.getCourseOwnerId(courseId) : user.sub;
    if (!effectiveId) return c.json({ success: false, error: { message: "Course not found" } }, 404);
    await service.submitForReview(courseId, effectiveId);
    const db = createDb(env.DB);
    const course = await new CourseRepository(db).findById(courseId);
    if (course) {
      const adminIds = await new AuthRepository(db).listUserIdsByRole("admin");
      const notifService = new NotificationsService(new NotificationsRepository(db));
      const title = "Nuevo curso pendiente de revisión";
      const body = `El curso "${course.title}" ha sido enviado para aprobación.`;
      for (const adminId of adminIds) {
        await notifService.create({
          userId: adminId,
          type: "course_requested",
          title,
          body,
          metadata: { courseId },
        });
      }
    }
    return successResponse(c, { success: true });
  });

  instructorApp.post("/:courseId/publish", async (c) => {
    const courseId = c.req.param("courseId");
    const user = c.get("user");
    const service = createCourseService(env);
    const effectiveId = user.role === "admin" ? await service.getCourseOwnerId(courseId) : user.sub;
    if (!effectiveId) return c.json({ success: false, error: { message: "Course not found" } }, 404);
    await service.publishCourse(courseId, effectiveId);
    return successResponse(c, { success: true });
  });

  instructorApp.post("/:courseId/unpublish", async (c) => {
    const courseId = c.req.param("courseId");
    const user = c.get("user");
    const service = createCourseService(env);
    const effectiveId = user.role === "admin" ? await service.getCourseOwnerId(courseId) : user.sub;
    if (!effectiveId) return c.json({ success: false, error: { message: "Course not found" } }, 404);
    await service.unpublishCourse(courseId, effectiveId);
    return successResponse(c, { success: true });
  });

  // Sections
  instructorApp.post("/:courseId/sections", async (c) => {
    const courseId = c.req.param("courseId");
    const body = await c.req.json();
    const { title, sortOrder } = createSectionSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    const effectiveId = user.role === "admin" ? await service.getCourseOwnerId(courseId) : user.sub;
    if (!effectiveId) return c.json({ success: false, error: { message: "Course not found" } }, 404);
    const section = await service.addSection(courseId, effectiveId, title, sortOrder);
    return successResponse(c, section, 201);
  });

  instructorApp.patch("/:courseId/sections/:sectionId", async (c) => {
    const { courseId, sectionId } = c.req.param();
    const body = await c.req.json();
    const input = updateSectionSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    const effectiveId = user.role === "admin" ? await service.getCourseOwnerId(courseId) : user.sub;
    if (!effectiveId) return c.json({ success: false, error: { message: "Course not found" } }, 404);
    await service.updateSection(courseId, sectionId, effectiveId, input);
    return successResponse(c, { success: true });
  });

  instructorApp.post("/:courseId/sections/reorder", async (c) => {
    const courseId = c.req.param("courseId");
    const body = await c.req.json();
    const { ids } = reorderSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    const effectiveId = user.role === "admin" ? await service.getCourseOwnerId(courseId) : user.sub;
    if (!effectiveId) return c.json({ success: false, error: { message: "Course not found" } }, 404);
    await service.reorderSections(courseId, effectiveId, ids);
    return successResponse(c, { success: true });
  });

  instructorApp.delete("/:courseId/sections/:sectionId", async (c) => {
    const { courseId, sectionId } = c.req.param();
    const user = c.get("user");
    const service = createCourseService(env);
    const effectiveId = user.role === "admin" ? await service.getCourseOwnerId(courseId) : user.sub;
    if (!effectiveId) return c.json({ success: false, error: { message: "Course not found" } }, 404);
    await service.deleteSection(courseId, sectionId, effectiveId);
    return successResponse(c, { success: true });
  });

  // Lessons
  instructorApp.post("/:courseId/sections/:sectionId/lessons", async (c) => {
    const { courseId, sectionId } = c.req.param();
    const body = await c.req.json();
    const input = createLessonSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    const effectiveId = user.role === "admin" ? await service.getCourseOwnerId(courseId) : user.sub;
    if (!effectiveId) return c.json({ success: false, error: { message: "Course not found" } }, 404);
    const lesson = await service.addLesson(courseId, sectionId, effectiveId, input);
    return successResponse(c, lesson, 201);
  });

  instructorApp.patch("/:courseId/sections/:sectionId/lessons/:lessonId", async (c) => {
    const { courseId, sectionId, lessonId } = c.req.param();
    const body = await c.req.json();
    const input = updateLessonSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    const effectiveId = user.role === "admin" ? await service.getCourseOwnerId(courseId) : user.sub;
    if (!effectiveId) return c.json({ success: false, error: { message: "Course not found" } }, 404);
    await service.updateLesson(courseId, sectionId, lessonId, effectiveId, input);
    return successResponse(c, { success: true });
  });

  instructorApp.post("/:courseId/sections/:sectionId/lessons/reorder", async (c) => {
    const { courseId, sectionId } = c.req.param();
    const body = await c.req.json();
    const { ids } = reorderSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    const effectiveId = user.role === "admin" ? await service.getCourseOwnerId(courseId) : user.sub;
    if (!effectiveId) return c.json({ success: false, error: { message: "Course not found" } }, 404);
    await service.reorderLessons(courseId, sectionId, effectiveId, ids);
    return successResponse(c, { success: true });
  });

  instructorApp.delete("/:courseId/sections/:sectionId/lessons/:lessonId", async (c) => {
    const { courseId, sectionId, lessonId } = c.req.param();
    const user = c.get("user");
    const service = createCourseService(env);
    const effectiveId = user.role === "admin" ? await service.getCourseOwnerId(courseId) : user.sub;
    if (!effectiveId) return c.json({ success: false, error: { message: "Course not found" } }, 404);
    await service.deleteLesson(courseId, sectionId, lessonId, effectiveId);
    return successResponse(c, { success: true });
  });

  // Resources
  instructorApp.post("/:courseId/sections/:sectionId/lessons/:lessonId/resources", async (c) => {
    const { courseId, sectionId, lessonId } = c.req.param();
    const body = await c.req.json();
    const input = createResourceSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    const effectiveId = user.role === "admin" ? await service.getCourseOwnerId(courseId) : user.sub;
    if (!effectiveId) return c.json({ success: false, error: { message: "Course not found" } }, 404);
    const resource = await service.addResource(courseId, sectionId, lessonId, effectiveId, input);
    return successResponse(c, resource, 201);
  });

  instructorApp.delete("/:courseId/sections/:sectionId/lessons/:lessonId/resources/:resourceId", async (c) => {
    const { courseId, sectionId, lessonId, resourceId } = c.req.param();
    const user = c.get("user");
    const service = createCourseService(env);
    const effectiveId = user.role === "admin" ? await service.getCourseOwnerId(courseId) : user.sub;
    if (!effectiveId) return c.json({ success: false, error: { message: "Course not found" } }, 404);
    await service.deleteResource(courseId, sectionId, lessonId, resourceId, effectiveId);
    return successResponse(c, { success: true });
  });

  // Quizzes
  instructorApp.post("/:courseId/sections/:sectionId/quizzes", async (c) => {
    const { courseId, sectionId } = c.req.param();
    const body = await c.req.json();
    const input = createQuizSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    const effectiveId = user.role === "admin" ? await service.getCourseOwnerId(courseId) : user.sub;
    if (!effectiveId) return c.json({ success: false, error: { message: "Course not found" } }, 404);
    const quiz = await service.addQuiz(courseId, sectionId, effectiveId, input);
    return successResponse(c, quiz, 201);
  });

  instructorApp.patch("/:courseId/sections/:sectionId/quizzes/:quizId", async (c) => {
    const { courseId, sectionId, quizId } = c.req.param();
    const body = await c.req.json();
    const input = updateQuizSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    const effectiveId = user.role === "admin" ? await service.getCourseOwnerId(courseId) : user.sub;
    if (!effectiveId) return c.json({ success: false, error: { message: "Course not found" } }, 404);
    await service.updateQuiz(courseId, sectionId, quizId, effectiveId, input);
    return successResponse(c, { success: true });
  });

  instructorApp.delete("/:courseId/sections/:sectionId/quizzes/:quizId", async (c) => {
    const { courseId, sectionId, quizId } = c.req.param();
    const user = c.get("user");
    const service = createCourseService(env);
    const effectiveId = user.role === "admin" ? await service.getCourseOwnerId(courseId) : user.sub;
    if (!effectiveId) return c.json({ success: false, error: { message: "Course not found" } }, 404);
    await service.deleteQuiz(courseId, sectionId, quizId, effectiveId);
    return successResponse(c, { success: true });
  });

  instructorApp.post("/:courseId/sections/:sectionId/quizzes/:quizId/questions", async (c) => {
    const { courseId, sectionId, quizId } = c.req.param();
    const body = await c.req.json();
    const input = createQuizQuestionSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    const effectiveId = user.role === "admin" ? await service.getCourseOwnerId(courseId) : user.sub;
    if (!effectiveId) return c.json({ success: false, error: { message: "Course not found" } }, 404);
    const question = await service.addQuizQuestion(courseId, sectionId, quizId, effectiveId, {
      questionText: input.questionText,
      questionType: input.questionType as "multiple_choice" | "true_false",
      options: input.options,
      correctAnswer: input.correctAnswer,
    });
    return successResponse(c, question, 201);
  });

  instructorApp.delete("/:courseId/sections/:sectionId/quizzes/:quizId/questions/:questionId", async (c) => {
    const { courseId, sectionId, quizId, questionId } = c.req.param();
    const user = c.get("user");
    const service = createCourseService(env);
    const effectiveId = user.role === "admin" ? await service.getCourseOwnerId(courseId) : user.sub;
    if (!effectiveId) return c.json({ success: false, error: { message: "Course not found" } }, 404);
    await service.deleteQuizQuestion(courseId, sectionId, quizId, questionId, effectiveId);
    return successResponse(c, { success: true });
  });

  // Admin routes (must be registered BEFORE instructor routes so /admin/* matches before /:courseId)
  const adminApp = new Hono<{ Bindings: Env; Variables: AuthVariables }>()
    .use("*", authMiddleware)
    .use("*", requireRoles("admin"));

  adminApp.get("/applications", async (c) => {
    const service = createCourseService(env);
    const status = c.req.query("status");
    const search = c.req.query("search");
    const list = await service.listForAdmin({
      ...(status && { status }),
      ...(search && { search }),
    });
    return successResponse(c, { applications: list });
  });

  adminApp.get("/applications/:courseId", async (c) => {
    const courseId = c.req.param("courseId");
    const service = createCourseService(env);
    const course = await service.getForAdmin(courseId);
    return successResponse(c, course);
  });

  adminApp.post("/approve", async (c) => {
    const body = await c.req.json();
    const { courseId } = approveCourseSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    await service.approveCourse(courseId, user.sub);
    const db = createDb(env.DB);
    const course = await new CourseRepository(db).findById(courseId);
    const notifService = new NotificationsService(new NotificationsRepository(db));
    if (course?.instructorId) {
      await notifService.create({
        userId: course.instructorId,
        type: "course_approved",
        title: "Curso aprobado",
        body: `Tu curso "${course.title}" ha sido aprobado. Ya puedes publicarlo.`,
        metadata: { courseId },
      });
    }
    const enrolledUserIds = await new EnrollmentsRepository(db).getEnrolledUserIdsByCourse(courseId);
    for (const userId of enrolledUserIds) {
      await notifService.create({
        userId,
        type: "course_updated",
        title: "Curso actualizado",
        body: `El curso "${course?.title ?? "en el que estás inscrito"}" se ha actualizado con nuevo contenido.`,
        metadata: { courseId },
      });
    }
    return successResponse(c, { success: true });
  });

  adminApp.post("/reject", async (c) => {
    const body = await c.req.json();
    const input = rejectCourseSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    await service.rejectCourse(input.courseId, user.sub, input.reason);
    return successResponse(c, { success: true });
  });

  adminApp.post("/:courseId/unpublish", async (c) => {
    const courseId = c.req.param("courseId");
    const service = createCourseService(env);
    await service.unpublishByAdmin(courseId);
    return successResponse(c, { success: true });
  });

  app.route("/admin", adminApp);
  app.route("/", instructorApp);

  return app;
}
