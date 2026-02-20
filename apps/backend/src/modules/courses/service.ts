import { createDb } from "../../db";
import { CourseRepository } from "./repository";
import { NotFoundError, ForbiddenError, ConflictError } from "../../shared/errors";
import type { CourseStatus } from "./repository";

export class CourseService {
  constructor(private db: ReturnType<typeof createDb>) {}

  private get repo() {
    return new CourseRepository(this.db);
  }

  // --- Instructor: Courses ---
  async createCourse(
    instructorId: string,
    data: {
      title: string;
      description: string;
      thumbnailUrl?: string | null;
      price?: number;
      language?: string;
      level?: string;
      requirements?: string | null;
      learningObjectives?: string | null;
      targetAudience?: string | null;
      categoryId?: string | null;
      subcategoryId?: string | null;
      tags?: string[];
    }
  ) {
    const id = crypto.randomUUID();
    const tagsStr = data.tags?.length ? JSON.stringify(data.tags) : null;
    const course = await this.repo.create({
      id,
      instructorId,
      title: data.title,
      description: data.description,
      thumbnailUrl: data.thumbnailUrl ?? null,
      price: data.price ?? 0,
      language: data.language ?? "es",
      level: data.level ?? "beginner",
      requirements: data.requirements ?? null,
      learningObjectives: data.learningObjectives ?? null,
      targetAudience: data.targetAudience ?? null,
      categoryId: data.categoryId ?? null,
      subcategoryId: data.subcategoryId ?? null,
      tags: tagsStr,
    });
    return course;
  }

  async getCourseForInstructor(courseId: string, instructorId: string) {
    const course = await this.repo.findByIdForInstructor(courseId, instructorId);
    if (!course) throw new NotFoundError("Course not found");

    const structure = await this.repo.getLessonsByCourse(courseId);
    const categories = await this.repo.listCategories();
    const subcategories = await this.repo.listSubcategories();
    const snapshot = await this.repo.getApprovedSnapshot(courseId);

    const tags = course.tags ? (JSON.parse(course.tags) as string[]) : [];
    const result: Record<string, unknown> = {
      ...course,
      tags,
      structure,
      categories,
      subcategories,
    };
    if (snapshot) {
      const snapshotTags = snapshot.tags ? (JSON.parse(snapshot.tags) as string[]) : [];
      result.lastApprovedVersion = {
        ...snapshot,
        tags: snapshotTags,
        structure: JSON.parse(snapshot.contentJson) as typeof structure,
      };
      const needsReReview = ["approved", "published", "unpublished"].includes(course.status);
      const reviewedAt = course.reviewedAt;
      const updatedMs = reviewedAt && course.updatedAt ? new Date(course.updatedAt).getTime() - new Date(reviewedAt).getTime() : 0;
      result.hasUnapprovedEdits = needsReReview && !!reviewedAt && updatedMs > 5000;
    }
    return result;
  }

  async listCoursesByInstructor(instructorId: string) {
    return this.repo.listByInstructor(instructorId);
  }

  async listAllCourses() {
    return this.repo.listAll();
  }

  async getCourseOwnerId(courseId: string): Promise<string | null> {
    const course = await this.repo.findById(courseId);
    return course?.instructorId ?? null;
  }

  async updateCourse(
    courseId: string,
    instructorId: string,
    data: Partial<{
      title: string;
      description: string;
      thumbnailUrl: string | null;
      price: number;
      language: string;
      level: string;
      requirements: string | null;
      learningObjectives: string | null;
      targetAudience: string | null;
      categoryId: string | null;
      subcategoryId: string | null;
      tags: string[];
    }>
  ) {
    const course = await this.repo.findByIdForInstructor(courseId, instructorId);
    if (!course) throw new NotFoundError("Course not found");

    if (course.status === "pending_review") {
      throw new ConflictError("Course is under review. Wait for admin approval.");
    }

    const updateData: Record<string, unknown> = { ...data };
    if (data.tags !== undefined) {
      updateData.tags = data.tags.length ? JSON.stringify(data.tags) : null;
    }

    await this.repo.update(courseId, updateData as Parameters<typeof this.repo.update>[1]);
  }

  async submitForReview(courseId: string, instructorId: string) {
    const course = await this.repo.findByIdForInstructor(courseId, instructorId);
    if (!course) throw new NotFoundError("Course not found");

    if (course.status === "pending_review") {
      throw new ConflictError("Course is already under review");
    }

    const structure = await this.repo.getLessonsByCourse(courseId);
    const hasSections = structure.length > 0;
    const hasLessons = structure.some((s) => s.lessons.length > 0);
    if (!hasSections || !hasLessons) {
      throw new ConflictError("Add at least one section and one lesson before submitting");
    }

    await this.repo.update(courseId, {
      status: "pending_review",
      rejectionReason: null,
      submittedAt: new Date().toISOString(),
    });
  }

  async publishCourse(courseId: string, instructorId: string) {
    const course = await this.repo.findByIdForInstructor(courseId, instructorId);
    if (!course) throw new NotFoundError("Course not found");

    if (course.status !== "approved" && course.status !== "unpublished") {
      throw new ConflictError("Only approved or unpublished courses can be published");
    }

    const snapshot = await this.repo.getApprovedSnapshot(courseId);
    if (!snapshot) {
      throw new ConflictError("Course approval snapshot not found");
    }

    await this.repo.update(courseId, {
      status: "published",
      publishedAt: new Date().toISOString(),
      unpublishedAt: null,
      updatedAt: course.updatedAt,
    });
  }

  async unpublishCourse(courseId: string, instructorId: string) {
    const course = await this.repo.findByIdForInstructor(courseId, instructorId);
    if (!course) throw new NotFoundError("Course not found");

    if (course.status !== "published") {
      throw new ConflictError("Only published courses can be unpublished");
    }

    await this.repo.update(courseId, {
      status: "unpublished",
      unpublishedAt: new Date().toISOString(),
      updatedAt: course.updatedAt,
    });
  }

  private async touchCourseIfApproved(courseId: string, currentStatus: string) {
    if (["approved", "published", "unpublished"].includes(currentStatus)) {
      await this.repo.touchCourse(courseId);
    }
  }

  // --- Sections ---
  async addSection(courseId: string, instructorId: string, title: string, sortOrder?: number) {
    const course = await this.repo.findByIdForInstructor(courseId, instructorId);
    if (!course) throw new NotFoundError("Course not found");
    if (course.status === "pending_review") {
      throw new ConflictError("Cannot edit course under review");
    }

    const sections = await this.repo.getSections(courseId);
    const order = sortOrder ?? sections.length;
    const section = await this.repo.createSection({
      id: crypto.randomUUID(),
      courseId,
      title,
      sortOrder: order,
    });
    await this.touchCourseIfApproved(courseId, course.status);
    return section;
  }

  async updateSection(
    courseId: string,
    sectionId: string,
    instructorId: string,
    data: { title?: string; sortOrder?: number }
  ) {
    const course = await this.repo.findByIdForInstructor(courseId, instructorId);
    if (!course) throw new NotFoundError("Course not found");
    if (course.status === "pending_review") {
      throw new ConflictError("Cannot edit course under review");
    }

    const section = await this.repo.getSectionById(sectionId, courseId);
    if (!section) throw new NotFoundError("Section not found");

    await this.repo.updateSection(sectionId, data);
    await this.touchCourseIfApproved(courseId, course.status);
  }

  async reorderSections(courseId: string, instructorId: string, ids: string[]) {
    const course = await this.repo.findByIdForInstructor(courseId, instructorId);
    if (!course) throw new NotFoundError("Course not found");
    if (course.status === "pending_review") {
      throw new ConflictError("Cannot edit course under review");
    }

    await this.repo.updateSectionsOrder(courseId, ids);
    await this.touchCourseIfApproved(courseId, course.status);
  }

  async deleteSection(courseId: string, sectionId: string, instructorId: string) {
    const course = await this.repo.findByIdForInstructor(courseId, instructorId);
    if (!course) throw new NotFoundError("Course not found");
    if (course.status === "pending_review") {
      throw new ConflictError("Cannot edit course under review");
    }

    const section = await this.repo.getSectionById(sectionId, courseId);
    if (!section) throw new NotFoundError("Section not found");

    await this.repo.deleteSection(sectionId);
    await this.touchCourseIfApproved(courseId, course.status);
  }

  // --- Lessons ---
  async addLesson(
    courseId: string,
    sectionId: string,
    instructorId: string,
    data: {
      title: string;
      description?: string | null;
      videoUrl?: string | null;
      durationSeconds?: number;
      isPreviewFree?: boolean;
      sortOrder?: number;
    }
  ) {
    const course = await this.repo.findByIdForInstructor(courseId, instructorId);
    if (!course) throw new NotFoundError("Course not found");
    if (course.status === "pending_review") {
      throw new ConflictError("Cannot edit course under review");
    }

    const section = await this.repo.getSectionById(sectionId, courseId);
    if (!section) throw new NotFoundError("Section not found");

    const lessons = await this.repo.getLessonsBySection(sectionId);
    const order = data.sortOrder ?? lessons.length;

    const lesson = await this.repo.createLesson({
      id: crypto.randomUUID(),
      sectionId,
      title: data.title,
      description: data.description ?? null,
      videoUrl: data.videoUrl ?? null,
      durationSeconds: data.durationSeconds ?? 0,
      isPreviewFree: data.isPreviewFree ?? false,
      sortOrder: order,
    });
    await this.touchCourseIfApproved(courseId, course.status);
    return lesson;
  }

  async updateLesson(
    courseId: string,
    sectionId: string,
    lessonId: string,
    instructorId: string,
    data: Partial<{
      title: string;
      description: string | null;
      videoUrl: string | null;
      durationSeconds: number;
      isPreviewFree: boolean;
      sortOrder: number;
    }>
  ) {
    const course = await this.repo.findByIdForInstructor(courseId, instructorId);
    if (!course) throw new NotFoundError("Course not found");
    if (course.status === "pending_review") {
      throw new ConflictError("Cannot edit course under review");
    }

    const lesson = await this.repo.getLessonById(lessonId, sectionId);
    if (!lesson) throw new NotFoundError("Lesson not found");

    await this.repo.updateLesson(lessonId, data);
    await this.touchCourseIfApproved(courseId, course.status);
  }

  async reorderLessons(
    courseId: string,
    sectionId: string,
    instructorId: string,
    ids: string[]
  ) {
    const course = await this.repo.findByIdForInstructor(courseId, instructorId);
    if (!course) throw new NotFoundError("Course not found");
    if (course.status === "pending_review") {
      throw new ConflictError("Cannot edit course under review");
    }

    await this.repo.updateLessonsOrder(sectionId, ids);
    await this.touchCourseIfApproved(courseId, course.status);
  }

  async deleteLesson(
    courseId: string,
    sectionId: string,
    lessonId: string,
    instructorId: string
  ) {
    const course = await this.repo.findByIdForInstructor(courseId, instructorId);
    if (!course) throw new NotFoundError("Course not found");
    if (course.status === "pending_review") {
      throw new ConflictError("Cannot edit course under review");
    }

    const lesson = await this.repo.getLessonById(lessonId, sectionId);
    if (!lesson) throw new NotFoundError("Lesson not found");

    await this.repo.deleteLesson(lessonId);
    await this.touchCourseIfApproved(courseId, course.status);
  }

  // --- Resources ---
  async addResource(
    courseId: string,
    sectionId: string,
    lessonId: string,
    instructorId: string,
    data: { fileUrl: string; fileName: string; sortOrder?: number }
  ) {
    const course = await this.repo.findByIdForInstructor(courseId, instructorId);
    if (!course) throw new NotFoundError("Course not found");
    if (course.status === "pending_review") {
      throw new ConflictError("Cannot edit course under review");
    }

    const lesson = await this.repo.getLessonById(lessonId, sectionId);
    if (!lesson) throw new NotFoundError("Lesson not found");

    const resources = await this.repo.getResourcesByLesson(lessonId);
    const order = data.sortOrder ?? resources.length;

    const resource = await this.repo.createResource({
      id: crypto.randomUUID(),
      lessonId,
      fileUrl: data.fileUrl,
      fileName: data.fileName,
      sortOrder: order,
    });
    await this.touchCourseIfApproved(courseId, course.status);
    return resource;
  }

  async deleteResource(
    courseId: string,
    _sectionId: string,
    lessonId: string,
    resourceId: string,
    instructorId: string
  ) {
    const course = await this.repo.findByIdForInstructor(courseId, instructorId);
    if (!course) throw new NotFoundError("Course not found");
    if (course.status === "pending_review") {
      throw new ConflictError("Cannot edit course under review");
    }

    await this.repo.deleteResource(resourceId);
    await this.touchCourseIfApproved(courseId, course.status);
  }

  // --- Quizzes ---
  async addQuiz(
    courseId: string,
    sectionId: string,
    instructorId: string,
    data: { title: string; sortOrder?: number; passingScore?: number }
  ) {
    const course = await this.repo.findByIdForInstructor(courseId, instructorId);
    if (!course) throw new NotFoundError("Course not found");
    if (course.status === "pending_review") {
      throw new ConflictError("Cannot edit course under review");
    }

    const section = await this.repo.getSectionById(sectionId, courseId);
    if (!section) throw new NotFoundError("Section not found");

    const existingQuizzes = await this.repo.getQuizzesBySection(sectionId);
    const order = data.sortOrder ?? existingQuizzes.length;

    const quiz = await this.repo.createQuiz({
      id: crypto.randomUUID(),
      sectionId,
      title: data.title,
      sortOrder: order,
      passingScore: data.passingScore ?? 70,
    });
    await this.touchCourseIfApproved(courseId, course.status);
    return quiz;
  }

  async deleteQuiz(courseId: string, sectionId: string, quizId: string, instructorId: string) {
    const course = await this.repo.findByIdForInstructor(courseId, instructorId);
    if (!course) throw new NotFoundError("Course not found");
    if (course.status === "pending_review") {
      throw new ConflictError("Cannot edit course under review");
    }

    const quiz = await this.repo.getQuizById(quizId, sectionId);
    if (!quiz) throw new NotFoundError("Quiz not found");

    await this.repo.deleteQuiz(quizId);
    await this.touchCourseIfApproved(courseId, course.status);
  }

  async updateQuiz(
    courseId: string,
    sectionId: string,
    quizId: string,
    instructorId: string,
    data: { title?: string; passingScore?: number }
  ) {
    const course = await this.repo.findByIdForInstructor(courseId, instructorId);
    if (!course) throw new NotFoundError("Course not found");
    if (course.status === "pending_review") {
      throw new ConflictError("Cannot edit course under review");
    }
    const quiz = await this.repo.getQuizById(quizId, sectionId);
    if (!quiz) throw new NotFoundError("Quiz not found");
    await this.repo.updateQuiz(quizId, data);
    await this.touchCourseIfApproved(courseId, course.status);
  }

  async addQuizQuestion(
    courseId: string,
    sectionId: string,
    quizId: string,
    instructorId: string,
    data: { questionText: string; questionType: "multiple_choice" | "true_false"; options: string[]; correctAnswer: string }
  ) {
    const course = await this.repo.findByIdForInstructor(courseId, instructorId);
    if (!course) throw new NotFoundError("Course not found");
    if (course.status === "pending_review") {
      throw new ConflictError("Cannot edit course under review");
    }
    const quiz = await this.repo.getQuizById(quizId, sectionId);
    if (!quiz) throw new NotFoundError("Quiz not found");
    const existing = await this.repo.getQuestionsByQuiz(quizId);
    const sortOrder = existing.length;
    const optionsJson = JSON.stringify(data.options);
    const question = await this.repo.createQuizQuestion({
      id: crypto.randomUUID(),
      quizId,
      questionText: data.questionText,
      questionType: data.questionType,
      optionsJson,
      correctAnswer: data.correctAnswer,
      sortOrder,
    });
    await this.touchCourseIfApproved(courseId, course.status);
    return question;
  }

  async deleteQuizQuestion(
    courseId: string,
    sectionId: string,
    quizId: string,
    questionId: string,
    instructorId: string
  ) {
    const course = await this.repo.findByIdForInstructor(courseId, instructorId);
    if (!course) throw new NotFoundError("Course not found");
    if (course.status === "pending_review") {
      throw new ConflictError("Cannot edit course under review");
    }
    const quiz = await this.repo.getQuizById(quizId, sectionId);
    if (!quiz) throw new NotFoundError("Quiz not found");
    const questions = await this.repo.getQuestionsByQuiz(quizId);
    const q = questions.find((x) => x.id === questionId);
    if (!q) throw new NotFoundError("Question not found");
    await this.repo.deleteQuizQuestion(questionId);
    await this.touchCourseIfApproved(courseId, course.status);
  }

  // --- Admin ---
  async listForAdmin(filters: { status?: string; search?: string }) {
    return this.repo.listForAdmin(filters);
  }

  async getForAdmin(courseId: string) {
    const row = await this.repo.getForAdmin(courseId);
    if (!row) throw new NotFoundError("Course not found");

    const structure = await this.repo.getLessonsByCourse(courseId);
    const tags = row.course.tags ? (JSON.parse(row.course.tags) as string[]) : [];
    const snapshot = await this.repo.getApprovedSnapshot(courseId);

    const result: Record<string, unknown> = {
      ...row.course,
      tags,
      structure,
      instructorEmail: row.instructorEmail,
      instructorName: row.instructorName,
    };
    if (snapshot) {
      const snapshotTags = snapshot.tags ? (JSON.parse(snapshot.tags) as string[]) : [];
      result.lastApprovedVersion = {
        ...snapshot,
        tags: snapshotTags,
        structure: JSON.parse(snapshot.contentJson) as typeof structure,
      };
    }
    return result;
  }

  async approveCourse(courseId: string, adminId: string) {
    const course = await this.repo.findById(courseId);
    if (!course) throw new NotFoundError("Course not found");

    if (course.status !== "pending_review") {
      throw new ConflictError("Only pending courses can be approved");
    }

    const structure = await this.repo.getLessonsByCourse(courseId);
    const contentJson = JSON.stringify(structure);

    await this.repo.createOrUpdateApprovedSnapshot({
      id: crypto.randomUUID(),
      courseId,
      title: course.title,
      description: course.description,
      thumbnailUrl: course.thumbnailUrl,
      price: course.price,
      language: course.language,
      level: course.level,
      requirements: course.requirements,
      learningObjectives: course.learningObjectives,
      targetAudience: course.targetAudience,
      categoryId: course.categoryId,
      subcategoryId: course.subcategoryId,
      tags: course.tags,
      contentJson,
      approvedBy: adminId,
    });

    // Siempre aprobar; el instructor debe publicar manualmente. No auto-publicar al re-validar.
    const now = new Date().toISOString();
    await this.repo.update(courseId, {
      status: "approved",
      rejectionReason: null,
      reviewedAt: now,
      reviewedBy: adminId,
      updatedAt: now,
    });
  }

  async rejectCourse(courseId: string, adminId: string, reason: string) {
    const course = await this.repo.findById(courseId);
    if (!course) throw new NotFoundError("Course not found");

    if (course.status !== "pending_review") {
      throw new ConflictError("Only pending courses can be rejected");
    }

    const now = new Date().toISOString();
    await this.repo.update(courseId, {
      status: "rejected",
      rejectionReason: reason,
      reviewedAt: now,
      reviewedBy: adminId,
      updatedAt: now,
    });
  }

  async unpublishByAdmin(courseId: string) {
    const course = await this.repo.findById(courseId);
    if (!course) throw new NotFoundError("Course not found");

    if (course.status !== "published") {
      throw new ConflictError("Only published courses can be unpublished");
    }

    await this.repo.update(courseId, {
      status: "unpublished",
      unpublishedAt: new Date().toISOString(),
    });
  }

  // --- Categories (public) ---
  async listCategories() {
    return this.repo.listCategories();
  }

  async listSubcategories(categoryId?: string) {
    return this.repo.listSubcategories(categoryId);
  }
}
