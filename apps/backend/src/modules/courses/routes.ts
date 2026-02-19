import { Hono } from "hono";
import { createDb } from "../../db";
import { CourseService } from "./service";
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
    const list = await service.listCoursesByInstructor(user.sub);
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
    const course = await service.getCourseForInstructor(courseId, user.sub);
    return successResponse(c, course);
  });

  instructorApp.patch("/:courseId", async (c) => {
    const courseId = c.req.param("courseId");
    const body = await c.req.json();
    const input = updateCourseSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    await service.updateCourse(courseId, user.sub, input);
    return successResponse(c, { success: true });
  });

  instructorApp.post("/:courseId/submit", async (c) => {
    const courseId = c.req.param("courseId");
    const user = c.get("user");
    const service = createCourseService(env);
    await service.submitForReview(courseId, user.sub);
    return successResponse(c, { success: true });
  });

  instructorApp.post("/:courseId/publish", async (c) => {
    const courseId = c.req.param("courseId");
    const user = c.get("user");
    const service = createCourseService(env);
    await service.publishCourse(courseId, user.sub);
    return successResponse(c, { success: true });
  });

  instructorApp.post("/:courseId/unpublish", async (c) => {
    const courseId = c.req.param("courseId");
    const user = c.get("user");
    const service = createCourseService(env);
    await service.unpublishCourse(courseId, user.sub);
    return successResponse(c, { success: true });
  });

  // Sections
  instructorApp.post("/:courseId/sections", async (c) => {
    const courseId = c.req.param("courseId");
    const body = await c.req.json();
    const { title, sortOrder } = createSectionSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    const section = await service.addSection(courseId, user.sub, title, sortOrder);
    return successResponse(c, section, 201);
  });

  instructorApp.patch("/:courseId/sections/:sectionId", async (c) => {
    const { courseId, sectionId } = c.req.param();
    const body = await c.req.json();
    const input = updateSectionSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    await service.updateSection(courseId, sectionId, user.sub, input);
    return successResponse(c, { success: true });
  });

  instructorApp.post("/:courseId/sections/reorder", async (c) => {
    const courseId = c.req.param("courseId");
    const body = await c.req.json();
    const { ids } = reorderSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    await service.reorderSections(courseId, user.sub, ids);
    return successResponse(c, { success: true });
  });

  instructorApp.delete("/:courseId/sections/:sectionId", async (c) => {
    const { courseId, sectionId } = c.req.param();
    const user = c.get("user");
    const service = createCourseService(env);
    await service.deleteSection(courseId, sectionId, user.sub);
    return successResponse(c, { success: true });
  });

  // Lessons
  instructorApp.post("/:courseId/sections/:sectionId/lessons", async (c) => {
    const { courseId, sectionId } = c.req.param();
    const body = await c.req.json();
    const input = createLessonSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    const lesson = await service.addLesson(courseId, sectionId, user.sub, input);
    return successResponse(c, lesson, 201);
  });

  instructorApp.patch("/:courseId/sections/:sectionId/lessons/:lessonId", async (c) => {
    const { courseId, sectionId, lessonId } = c.req.param();
    const body = await c.req.json();
    const input = updateLessonSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    await service.updateLesson(courseId, sectionId, lessonId, user.sub, input);
    return successResponse(c, { success: true });
  });

  instructorApp.post("/:courseId/sections/:sectionId/lessons/reorder", async (c) => {
    const { courseId, sectionId } = c.req.param();
    const body = await c.req.json();
    const { ids } = reorderSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    await service.reorderLessons(courseId, sectionId, user.sub, ids);
    return successResponse(c, { success: true });
  });

  instructorApp.delete("/:courseId/sections/:sectionId/lessons/:lessonId", async (c) => {
    const { courseId, sectionId, lessonId } = c.req.param();
    const user = c.get("user");
    const service = createCourseService(env);
    await service.deleteLesson(courseId, sectionId, lessonId, user.sub);
    return successResponse(c, { success: true });
  });

  // Resources
  instructorApp.post("/:courseId/sections/:sectionId/lessons/:lessonId/resources", async (c) => {
    const { courseId, sectionId, lessonId } = c.req.param();
    const body = await c.req.json();
    const input = createResourceSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    const resource = await service.addResource(courseId, sectionId, lessonId, user.sub, input);
    return successResponse(c, resource, 201);
  });

  instructorApp.delete("/:courseId/sections/:sectionId/lessons/:lessonId/resources/:resourceId", async (c) => {
    const { courseId, sectionId, lessonId, resourceId } = c.req.param();
    const user = c.get("user");
    const service = createCourseService(env);
    await service.deleteResource(courseId, sectionId, lessonId, resourceId, user.sub);
    return successResponse(c, { success: true });
  });

  // Quizzes
  instructorApp.post("/:courseId/sections/:sectionId/quizzes", async (c) => {
    const { courseId, sectionId } = c.req.param();
    const body = await c.req.json();
    const input = createQuizSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    const quiz = await service.addQuiz(courseId, sectionId, user.sub, input);
    return successResponse(c, quiz, 201);
  });

  instructorApp.patch("/:courseId/sections/:sectionId/quizzes/:quizId", async (c) => {
    const { courseId, sectionId, quizId } = c.req.param();
    const body = await c.req.json();
    const input = updateQuizSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    await service.updateQuiz(courseId, sectionId, quizId, user.sub, input);
    return successResponse(c, { success: true });
  });

  instructorApp.delete("/:courseId/sections/:sectionId/quizzes/:quizId", async (c) => {
    const { courseId, sectionId, quizId } = c.req.param();
    const user = c.get("user");
    const service = createCourseService(env);
    await service.deleteQuiz(courseId, sectionId, quizId, user.sub);
    return successResponse(c, { success: true });
  });

  instructorApp.post("/:courseId/sections/:sectionId/quizzes/:quizId/questions", async (c) => {
    const { courseId, sectionId, quizId } = c.req.param();
    const body = await c.req.json();
    const input = createQuizQuestionSchema.parse(body);
    const user = c.get("user");
    const service = createCourseService(env);
    const question = await service.addQuizQuestion(courseId, sectionId, quizId, user.sub, {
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
    await service.deleteQuizQuestion(courseId, sectionId, quizId, questionId, user.sub);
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
