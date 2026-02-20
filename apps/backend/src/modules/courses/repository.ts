import { eq, and, sql, desc, inArray, asc } from "drizzle-orm";
import type { DrizzleDB } from "../../db";
import {
  courses,
  courseSections,
  courseLessons,
  lessonResources,
  courseQuizzes,
  quizQuestions,
  courseApprovedSnapshots,
  categories,
  subcategories,
  users,
  userProfiles,
} from "../../db/schema";

export type CourseStatus =
  | "draft"
  | "pending_review"
  | "approved"
  | "rejected"
  | "published"
  | "unpublished";

export class CourseRepository {
  constructor(private db: DrizzleDB) {}

  // --- Courses ---
  async create(data: {
    id: string;
    instructorId: string;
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
    tags?: string | null;
  }) {
    const level = (data.level ?? "beginner") as "beginner" | "intermediate" | "advanced";
    const [row] = await this.db
      .insert(courses)
      .values({
        id: data.id,
        instructorId: data.instructorId,
        title: data.title,
        description: data.description,
        thumbnailUrl: data.thumbnailUrl ?? null,
        price: data.price ?? 0,
        language: data.language ?? "es",
        level,
        requirements: data.requirements ?? null,
        learningObjectives: data.learningObjectives ?? null,
        targetAudience: data.targetAudience ?? null,
        categoryId: data.categoryId ?? null,
        subcategoryId: data.subcategoryId ?? null,
        tags: data.tags ?? null,
        status: "draft",
      })
      .returning();
    return row!;
  }

  async findById(id: string) {
    const [row] = await this.db
      .select()
      .from(courses)
      .where(eq(courses.id, id))
      .limit(1);
    return row ?? null;
  }

  async findByIdForInstructor(id: string, instructorId: string) {
    const [row] = await this.db
      .select()
      .from(courses)
      .where(and(eq(courses.id, id), eq(courses.instructorId, instructorId)))
      .limit(1);
    return row ?? null;
  }

  async listByInstructor(instructorId: string) {
    return this.db
      .select()
      .from(courses)
      .where(eq(courses.instructorId, instructorId))
      .orderBy(desc(courses.updatedAt));
  }

  async listAll() {
    return this.db
      .select()
      .from(courses)
      .orderBy(desc(courses.updatedAt));
  }

  async update(
    id: string,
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
      tags: string | null;
      status: CourseStatus;
      rejectionReason: string | null;
      submittedAt: string | null;
      updatedAt?: string;
      reviewedAt: string | null;
      reviewedBy: string | null;
      publishedAt: string | null;
      unpublishedAt: string | null;
    }>
  ) {
    const setData = {
      ...data,
      level: data.level as "beginner" | "intermediate" | "advanced" | undefined,
      updatedAt: (data as { updatedAt?: string }).updatedAt ?? new Date().toISOString(),
    };
    await this.db
      .update(courses)
      .set(setData as Partial<typeof courses.$inferInsert>)
      .where(eq(courses.id, id));
  }

  async touchCourse(id: string) {
    await this.db
      .update(courses)
      .set({ updatedAt: new Date().toISOString() })
      .where(eq(courses.id, id));
  }

  // Admin: list courses pending review
  async listForAdmin(filters: { status?: string; search?: string }) {
    const whereCond = filters.status
      ? eq(courses.status, filters.status as CourseStatus)
      : sql`1=1`;

    const rows = await this.db
      .select({
        id: courses.id,
        instructorId: courses.instructorId,
        title: courses.title,
        description: courses.description,
        status: courses.status,
        submittedAt: courses.submittedAt,
        reviewedAt: courses.reviewedAt,
        instructorEmail: users.email,
        instructorName: userProfiles.displayName,
      })
      .from(courses)
      .innerJoin(users, eq(courses.instructorId, users.id))
      .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
      .where(whereCond)
      .orderBy(desc(courses.submittedAt));

    if (filters.search?.trim()) {
      const term = filters.search.trim().toLowerCase();
      return rows.filter(
        (r) =>
          (r.title?.toLowerCase() ?? "").includes(term) ||
          (r.instructorEmail?.toLowerCase() ?? "").includes(term) ||
          (r.instructorName?.toLowerCase() ?? "").includes(term)
      );
    }
    return rows;
  }

  async getForAdmin(id: string) {
    const [row] = await this.db
      .select({
        course: courses,
        instructorEmail: users.email,
        instructorName: userProfiles.displayName,
      })
      .from(courses)
      .innerJoin(users, eq(courses.instructorId, users.id))
      .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
      .where(eq(courses.id, id))
      .limit(1);
    return row ?? null;
  }

  // --- Sections ---
  async createSection(data: {
    id: string;
    courseId: string;
    title: string;
    sortOrder?: number;
  }) {
    const [row] = await this.db
      .insert(courseSections)
      .values({ ...data, sortOrder: data.sortOrder ?? 0 })
      .returning();
    return row!;
  }

  async getSections(courseId: string) {
    return this.db
      .select()
      .from(courseSections)
      .where(eq(courseSections.courseId, courseId))
      .orderBy(courseSections.sortOrder, courseSections.createdAt);
  }

  async getSectionById(id: string, courseId: string) {
    const [row] = await this.db
      .select()
      .from(courseSections)
      .where(
        and(
          eq(courseSections.id, id),
          eq(courseSections.courseId, courseId)
        )
      )
      .limit(1);
    return row ?? null;
  }

  async updateSection(id: string, data: { title?: string; sortOrder?: number }) {
    await this.db
      .update(courseSections)
      .set(data)
      .where(eq(courseSections.id, id));
  }

  async updateSectionsOrder(courseId: string, orderedIds: string[]) {
    for (let i = 0; i < orderedIds.length; i++) {
      await this.db
        .update(courseSections)
        .set({ sortOrder: i })
        .where(
          and(
            eq(courseSections.id, orderedIds[i]),
            eq(courseSections.courseId, courseId)
          )
        );
    }
  }

  async deleteSection(id: string) {
    await this.db.delete(courseSections).where(eq(courseSections.id, id));
  }

  // --- Lessons ---
  async createLesson(data: {
    id: string;
    sectionId: string;
    title: string;
    description?: string | null;
    videoUrl?: string | null;
    durationSeconds?: number;
    isPreviewFree?: boolean;
    sortOrder?: number;
  }) {
    const [row] = await this.db
      .insert(courseLessons)
      .values({
        ...data,
        durationSeconds: data.durationSeconds ?? 0,
        isPreviewFree: data.isPreviewFree ?? false,
        sortOrder: data.sortOrder ?? 0,
      })
      .returning();
    return row!;
  }

  async getLessonsBySection(sectionId: string) {
    return this.db
      .select()
      .from(courseLessons)
      .where(eq(courseLessons.sectionId, sectionId))
      .orderBy(courseLessons.sortOrder, courseLessons.createdAt);
  }

  async getLessonsByCourse(courseId: string) {
    const sections = await this.getSections(courseId);
    const allLessonIds: string[] = [];
    type QuizWithQuestions = {
      id: string;
      sectionId: string;
      title: string;
      sortOrder: number;
      passingScore: number;
      questions: Array<{ id: string; questionText: string; questionType: string; optionsJson: string; correctAnswer: string; sortOrder: number }>;
    };
    const result: Array<{
      section: (typeof sections)[0];
      lessons: (Awaited<ReturnType<CourseRepository["getLessonsBySection"]>>[0] & { resources?: Array<{ id: string; fileUrl: string; fileName: string; sortOrder: number }> })[];
      quizzes: QuizWithQuestions[];
    }> = [];
    for (const section of sections) {
      const [lessons, quizzes] = await Promise.all([
        this.getLessonsBySection(section.id),
        this.db
          .select({
            id: courseQuizzes.id,
            sectionId: courseQuizzes.sectionId,
            title: courseQuizzes.title,
            sortOrder: courseQuizzes.sortOrder,
            passingScore: courseQuizzes.passingScore,
          })
          .from(courseQuizzes)
          .where(eq(courseQuizzes.sectionId, section.id))
          .orderBy(asc(courseQuizzes.sortOrder)),
      ]);
      allLessonIds.push(...lessons.map((l) => l.id));
      const quizzesWithQuestions: QuizWithQuestions[] = [];
      for (const q of quizzes) {
        const questions = await this.db
          .select({
            id: quizQuestions.id,
            questionText: quizQuestions.questionText,
            questionType: quizQuestions.questionType,
            optionsJson: quizQuestions.optionsJson,
            correctAnswer: quizQuestions.correctAnswer,
            sortOrder: quizQuestions.sortOrder,
          })
          .from(quizQuestions)
          .where(eq(quizQuestions.quizId, q.id))
          .orderBy(asc(quizQuestions.sortOrder));
        quizzesWithQuestions.push({ ...q, questions });
      }
      result.push({ section, lessons: lessons.map((l) => ({ ...l })), quizzes: quizzesWithQuestions });
    }
    if (allLessonIds.length > 0) {
      const resources = await this.db
        .select({
          id: lessonResources.id,
          lessonId: lessonResources.lessonId,
          fileUrl: lessonResources.fileUrl,
          fileName: lessonResources.fileName,
          sortOrder: lessonResources.sortOrder,
        })
        .from(lessonResources)
        .where(inArray(lessonResources.lessonId, allLessonIds))
        .orderBy(lessonResources.sortOrder);
      const byLesson = new Map<string, typeof resources>();
      for (const r of resources) {
        const list = byLesson.get(r.lessonId) ?? [];
        list.push(r);
        byLesson.set(r.lessonId, list);
      }
      for (const item of result) {
        for (const l of item.lessons) {
          (l as { resources?: typeof resources }).resources = byLesson.get(l.id) ?? [];
        }
      }
    }
    return result;
  }

  async createQuiz(data: {
    id: string;
    sectionId: string;
    title: string;
    sortOrder?: number;
    passingScore?: number;
  }) {
    const [row] = await this.db
      .insert(courseQuizzes)
      .values({
        ...data,
        sortOrder: data.sortOrder ?? 0,
        passingScore: data.passingScore ?? 70,
      })
      .returning();
    return row!;
  }

  async getQuizzesBySection(sectionId: string) {
    return this.db
      .select()
      .from(courseQuizzes)
      .where(eq(courseQuizzes.sectionId, sectionId))
      .orderBy(asc(courseQuizzes.sortOrder));
  }

  async getQuizById(id: string, sectionId: string) {
    const [row] = await this.db
      .select()
      .from(courseQuizzes)
      .where(and(eq(courseQuizzes.id, id), eq(courseQuizzes.sectionId, sectionId)))
      .limit(1);
    return row ?? null;
  }

  async deleteQuiz(id: string) {
    await this.db.delete(courseQuizzes).where(eq(courseQuizzes.id, id));
  }

  async updateQuiz(id: string, data: { title?: string; passingScore?: number }) {
    await this.db
      .update(courseQuizzes)
      .set(data)
      .where(eq(courseQuizzes.id, id));
  }

  async getQuestionsByQuiz(quizId: string) {
    return this.db
      .select()
      .from(quizQuestions)
      .where(eq(quizQuestions.quizId, quizId))
      .orderBy(asc(quizQuestions.sortOrder));
  }

  async createQuizQuestion(data: {
    id: string;
    quizId: string;
    questionText: string;
    questionType: "multiple_choice" | "true_false";
    optionsJson: string;
    correctAnswer: string;
    sortOrder?: number;
  }) {
    const [row] = await this.db
      .insert(quizQuestions)
      .values({
        ...data,
        sortOrder: data.sortOrder ?? 0,
      })
      .returning();
    return row!;
  }

  async deleteQuizQuestion(id: string) {
    await this.db.delete(quizQuestions).where(eq(quizQuestions.id, id));
  }

  async getLessonById(id: string, sectionId: string) {
    const [row] = await this.db
      .select()
      .from(courseLessons)
      .where(
        and(
          eq(courseLessons.id, id),
          eq(courseLessons.sectionId, sectionId)
        )
      )
      .limit(1);
    return row ?? null;
  }

  async updateLesson(
    id: string,
    data: Partial<{
      title: string;
      description: string | null;
      videoUrl: string | null;
      durationSeconds: number;
      isPreviewFree: boolean;
      sortOrder: number;
    }>
  ) {
    await this.db
      .update(courseLessons)
      .set(data)
      .where(eq(courseLessons.id, id));
  }

  async updateLessonsOrder(sectionId: string, orderedIds: string[]) {
    for (let i = 0; i < orderedIds.length; i++) {
      await this.db
        .update(courseLessons)
        .set({ sortOrder: i })
        .where(
          and(
            eq(courseLessons.id, orderedIds[i]),
            eq(courseLessons.sectionId, sectionId)
          )
        );
    }
  }

  async deleteLesson(id: string) {
    await this.db.delete(courseLessons).where(eq(courseLessons.id, id));
  }

  // --- Resources ---
  async createResource(data: {
    id: string;
    lessonId: string;
    fileUrl: string;
    fileName: string;
    sortOrder?: number;
  }) {
    const [row] = await this.db
      .insert(lessonResources)
      .values({ ...data, sortOrder: data.sortOrder ?? 0 })
      .returning();
    return row!;
  }

  async getResourcesByLesson(lessonId: string) {
    return this.db
      .select()
      .from(lessonResources)
      .where(eq(lessonResources.lessonId, lessonId))
      .orderBy(lessonResources.sortOrder);
  }

  async deleteResource(id: string) {
    await this.db.delete(lessonResources).where(eq(lessonResources.id, id));
  }

  // --- Approved snapshot ---
  async createOrUpdateApprovedSnapshot(data: {
    id: string;
    courseId: string;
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
    tags: string | null;
    contentJson: string;
    approvedBy: string;
  }) {
    const existing = await this.db
      .select({ id: courseApprovedSnapshots.id })
      .from(courseApprovedSnapshots)
      .where(eq(courseApprovedSnapshots.courseId, data.courseId))
      .limit(1);

    const snapshotData = {
      title: data.title,
      description: data.description,
      thumbnailUrl: data.thumbnailUrl,
      price: data.price,
      language: data.language,
      level: data.level,
      requirements: data.requirements,
      learningObjectives: data.learningObjectives,
      targetAudience: data.targetAudience,
      categoryId: data.categoryId,
      subcategoryId: data.subcategoryId,
      tags: data.tags,
      contentJson: data.contentJson,
      approvedAt: new Date().toISOString(),
      approvedBy: data.approvedBy,
    };

    if (existing.length > 0) {
      await this.db
        .update(courseApprovedSnapshots)
        .set(snapshotData)
        .where(eq(courseApprovedSnapshots.courseId, data.courseId));
    } else {
      await this.db.insert(courseApprovedSnapshots).values({
        id: data.id,
        courseId: data.courseId,
        ...snapshotData,
      });
    }
  }

  async getApprovedSnapshot(courseId: string) {
    const [row] = await this.db
      .select()
      .from(courseApprovedSnapshots)
      .where(eq(courseApprovedSnapshots.courseId, courseId))
      .limit(1);
    return row ?? null;
  }

  // --- Categories ---
  async listCategories() {
    return this.db.select().from(categories).orderBy(categories.name);
  }

  async listSubcategories(categoryId?: string) {
    if (categoryId) {
      return this.db
        .select()
        .from(subcategories)
        .where(eq(subcategories.categoryId, categoryId))
        .orderBy(subcategories.name);
    }
    return this.db.select().from(subcategories).orderBy(subcategories.name);
  }
}
