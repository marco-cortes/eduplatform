import { eq, and, inArray, asc } from "drizzle-orm";
import type { DrizzleDB } from "../../db";
import {
  enrollments,
  lessonProgress,
  courseCompletions,
  courseSections,
  courseLessons,
  lessonResources,
  courseQuizzes,
  quizQuestions,
  quizAttempts,
} from "../../db/schema";

export type LessonResource = {
  id: string;
  fileUrl: string;
  fileName: string;
  sortOrder: number;
};

export type LessonForStudent = {
  id: string;
  sectionId: string;
  title: string;
  description: string | null;
  videoUrl: string | null;
  durationSeconds: number;
  isPreviewFree: boolean;
  sortOrder: number;
  resources?: LessonResource[];
};

export type QuizForStudent = {
  id: string;
  sectionId: string;
  title: string;
  sortOrder: number;
  passingScore: number;
};

export type SectionWithLessons = {
  section: { id: string; title: string; sortOrder: number };
  lessons: LessonForStudent[];
  quizzes: QuizForStudent[];
};

export class ProgressRepository {
  constructor(private db: DrizzleDB) {}

  async getCourseStructure(courseId: string): Promise<SectionWithLessons[]> {
    const sections = await this.db
      .select({
        id: courseSections.id,
        title: courseSections.title,
        sortOrder: courseSections.sortOrder,
      })
      .from(courseSections)
      .where(eq(courseSections.courseId, courseId))
      .orderBy(asc(courseSections.sortOrder), asc(courseSections.createdAt));

    const result: SectionWithLessons[] = [];
    const allLessonIds: string[] = [];

    for (const section of sections) {
      const [lessons, quizzes] = await Promise.all([
        this.db
          .select({
            id: courseLessons.id,
            sectionId: courseLessons.sectionId,
            title: courseLessons.title,
            description: courseLessons.description,
            videoUrl: courseLessons.videoUrl,
            durationSeconds: courseLessons.durationSeconds ?? 0,
            isPreviewFree: courseLessons.isPreviewFree ?? false,
            sortOrder: courseLessons.sortOrder,
          })
          .from(courseLessons)
          .where(eq(courseLessons.sectionId, section.id))
          .orderBy(asc(courseLessons.sortOrder), asc(courseLessons.createdAt)),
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
      result.push({
        section: { id: section.id, title: section.title, sortOrder: section.sortOrder },
        lessons: lessons.map((l) => ({
          ...l,
          isPreviewFree: Boolean(l.isPreviewFree),
        })),
        quizzes: quizzes.map((q) => ({
          id: q.id,
          sectionId: q.sectionId,
          title: q.title,
          sortOrder: q.sortOrder,
          passingScore: q.passingScore,
        })),
      });
    }

    // Fetch resources for all lessons
    const resourcesByLesson = new Map<string, LessonResource[]>();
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
        .orderBy(asc(lessonResources.sortOrder));

      for (const r of resources) {
        const list = resourcesByLesson.get(r.lessonId) ?? [];
        list.push({ id: r.id, fileUrl: r.fileUrl, fileName: r.fileName, sortOrder: r.sortOrder });
        resourcesByLesson.set(r.lessonId, list);
      }
    }

    for (const sec of result) {
      for (const l of sec.lessons) {
        (l as LessonForStudent).resources = resourcesByLesson.get(l.id) ?? [];
      }
    }
    return result;
  }

  async getCompletedLessonIds(enrollmentId: string): Promise<Set<string>> {
    const rows = await this.db
      .select({ lessonId: lessonProgress.lessonId })
      .from(lessonProgress)
      .where(eq(lessonProgress.enrollmentId, enrollmentId));
    return new Set(rows.map((r) => r.lessonId));
  }

  async getEnrollmentWithProgress(enrollmentId: string, userId: string) {
    const cond = and(eq(enrollments.id, enrollmentId), eq(enrollments.userId, userId));
    const [row] = await this.db
      .select({
        id: enrollments.id,
        courseId: enrollments.courseId,
        lastLessonId: enrollments.lastLessonId,
        lastPositionSeconds: enrollments.lastPositionSeconds ?? 0,
        enrolledAt: enrollments.enrolledAt,
        amountPaid: enrollments.amountPaid,
        status: enrollments.status,
      })
      .from(enrollments)
      .where(cond)
      .limit(1);
    return row ?? null;
  }

  async markLessonComplete(enrollmentId: string, lessonId: string, id: string) {
    await this.db.insert(lessonProgress).values({
      id,
      enrollmentId,
      lessonId,
    });
  }

  async isLessonCompleted(enrollmentId: string, lessonId: string): Promise<boolean> {
    const cond = and(
      eq(lessonProgress.enrollmentId, enrollmentId),
      eq(lessonProgress.lessonId, lessonId)
    );
    const [row] = await this.db
      .select({ id: lessonProgress.id })
      .from(lessonProgress)
      .where(cond)
      .limit(1);
    return !!row;
  }

  async updateLastLesson(enrollmentId: string, userId: string, lessonId: string, positionSeconds: number) {
    await this.db
      .update(enrollments)
      .set({
        lastLessonId: lessonId,
        lastPositionSeconds: positionSeconds,
      })
      .where(
        and(eq(enrollments.id, enrollmentId), eq(enrollments.userId, userId))
    );
  }

  async getCompletion(enrollmentId: string) {
    const [row] = await this.db
      .select()
      .from(courseCompletions)
      .where(eq(courseCompletions.enrollmentId, enrollmentId))
      .limit(1);
    return row ?? null;
  }

  async createCompletion(id: string, enrollmentId: string, userId: string, courseId: string) {
    await this.db.insert(courseCompletions).values({
      id,
      enrollmentId,
      userId,
      courseId,
    });
  }

  async countLessonsForCourse(courseId: string): Promise<number> {
    const rows = await this.db
      .select({ id: courseLessons.id })
      .from(courseLessons)
      .innerJoin(courseSections, eq(courseLessons.sectionId, courseSections.id))
      .where(eq(courseSections.courseId, courseId));
    return rows.length;
  }

  async countQuizzesForCourse(courseId: string): Promise<number> {
    const rows = await this.db
      .select({ id: courseQuizzes.id })
      .from(courseQuizzes)
      .innerJoin(courseSections, eq(courseQuizzes.sectionId, courseSections.id))
      .where(eq(courseSections.courseId, courseId));
    return rows.length;
  }

  async getProgressSummary(
    enrollmentId: string,
    courseId: string
  ): Promise<{ completedCount: number; totalLessons: number; totalQuizzes: number; percent: number; isCompleted: boolean }> {
    const [completedIds, completedQuizIds, totalLessons, totalQuizzes, completion] = await Promise.all([
      this.getCompletedLessonIds(enrollmentId),
      this.getCompletedQuizIds(enrollmentId),
      this.countLessonsForCourse(courseId),
      this.countQuizzesForCourse(courseId),
      this.getCompletion(enrollmentId),
    ]);
    const totalItems = totalLessons + totalQuizzes;
    const completedCount = completedIds.size + completedQuizIds.size;
    const percent = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;
    return {
      completedCount,
      totalLessons,
      totalQuizzes,
      percent,
      isCompleted: !!completion,
    };
  }

  /** Quiz belongs to a section of this course */
  async getQuizByCourseAndId(courseId: string, quizId: string): Promise<{ id: string; title: string; passingScore: number } | null> {
    const rows = await this.db
      .select({
        id: courseQuizzes.id,
        title: courseQuizzes.title,
        passingScore: courseQuizzes.passingScore,
      })
      .from(courseQuizzes)
      .innerJoin(courseSections, eq(courseQuizzes.sectionId, courseSections.id))
      .where(and(eq(courseSections.courseId, courseId), eq(courseQuizzes.id, quizId)))
      .limit(1);
    return rows[0] ?? null;
  }

  /** Questions for student: no correctAnswer. Options as parsed array. */
  async getQuizQuestionsForStudent(quizId: string): Promise<Array<{ id: string; questionText: string; questionType: string; options: string[] }>> {
    const rows = await this.db
      .select({
        id: quizQuestions.id,
        questionText: quizQuestions.questionText,
        questionType: quizQuestions.questionType,
        optionsJson: quizQuestions.optionsJson,
      })
      .from(quizQuestions)
      .where(eq(quizQuestions.quizId, quizId))
      .orderBy(asc(quizQuestions.sortOrder));
    return rows.map((r) => ({
      id: r.id,
      questionText: r.questionText,
      questionType: r.questionType,
      options: JSON.parse(r.optionsJson || "[]") as string[],
    }));
  }

  /** Questions with correctAnswer and options for grading (correctAnswer may be stored as option index "0","1",...) */
  async getQuizQuestionsWithCorrect(quizId: string): Promise<Array<{ id: string; correctAnswer: string; optionsJson: string }>> {
    return this.db
      .select({
        id: quizQuestions.id,
        correctAnswer: quizQuestions.correctAnswer,
        optionsJson: quizQuestions.optionsJson,
      })
      .from(quizQuestions)
      .where(eq(quizQuestions.quizId, quizId))
      .orderBy(asc(quizQuestions.sortOrder));
  }

  async getCompletedQuizIds(enrollmentId: string): Promise<Set<string>> {
    const rows = await this.db
      .select({ quizId: quizAttempts.quizId })
      .from(quizAttempts)
      .where(and(eq(quizAttempts.enrollmentId, enrollmentId), eq(quizAttempts.passed, true)));
    return new Set(rows.map((r) => r.quizId));
  }

  async createQuizAttempt(data: {
    id: string;
    enrollmentId: string;
    quizId: string;
    scorePercent: number;
    passed: boolean;
    answersJson: string;
  }) {
    await this.db.insert(quizAttempts).values({
      id: data.id,
      enrollmentId: data.enrollmentId,
      quizId: data.quizId,
      scorePercent: data.scorePercent,
      passed: data.passed,
      answersJson: data.answersJson,
    });
  }
}
