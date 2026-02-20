import { createId } from "../../db/schema/common";
import { ProgressRepository } from "./repository";
import { NotFoundError, ForbiddenError } from "../../shared/errors";
import type { Env } from "../../config";

export class ProgressService {
  constructor(
    private repo: ProgressRepository,
    private env: Env
  ) {}

  async getCoursePlayerData(enrollmentId: string, userId: string) {
    const enrollment = await this.repo.getEnrollmentWithProgress(enrollmentId, userId);
    if (!enrollment) {
      throw new NotFoundError("Enrollment", enrollmentId);
    }

    const [structure, completedIds, completedQuizIds, completion] = await Promise.all([
      this.repo.getCourseStructure(enrollment.courseId),
      this.repo.getCompletedLessonIds(enrollmentId),
      this.repo.getCompletedQuizIds(enrollmentId),
      this.repo.getCompletion(enrollmentId),
    ]);

    const totalLessons = structure.reduce((sum, s) => sum + s.lessons.length, 0);
    const totalQuizzes = structure.reduce((sum, s) => sum + (s.quizzes?.length ?? 0), 0);
    const totalItems = totalLessons + totalQuizzes;
    const completedCount = completedIds.size + completedQuizIds.size;
    const percent = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

    const structureWithProgress = structure.map((sec) => ({
      ...sec,
      lessons: sec.lessons.map((l) => ({
        ...l,
        completed: completedIds.has(l.id),
      })),
      quizzes: (sec.quizzes ?? []).map((q) => ({
        ...q,
        completed: completedQuizIds.has(q.id),
      })),
    }));

    return {
      enrollmentId,
      courseId: enrollment.courseId,
      structure: structureWithProgress,
      lastLessonId: enrollment.lastLessonId,
      lastPositionSeconds: enrollment.lastPositionSeconds ?? 0,
      completedCount,
      totalLessons,
      totalQuizzes,
      percent,
      isCompleted: !!completion,
      enrolledAt: enrollment.enrolledAt,
      amountPaid: enrollment.amountPaid ?? 0,
      status: enrollment.status,
    };
  }

  async getQuizForPlayer(enrollmentId: string, quizId: string, userId: string) {
    const enrollment = await this.repo.getEnrollmentWithProgress(enrollmentId, userId);
    if (!enrollment) throw new NotFoundError("Enrollment", enrollmentId);

    const quiz = await this.repo.getQuizByCourseAndId(enrollment.courseId, quizId);
    if (!quiz) throw new NotFoundError("Quiz", quizId);

    const questions = await this.repo.getQuizQuestionsForStudent(quizId);
    return { ...quiz, questions };
  }

  async submitQuizAttempt(
    enrollmentId: string,
    quizId: string,
    userId: string,
    answers: Record<string, string>
  ) {
    const enrollment = await this.repo.getEnrollmentWithProgress(enrollmentId, userId);
    if (!enrollment) throw new NotFoundError("Enrollment", enrollmentId);

    const quiz = await this.repo.getQuizByCourseAndId(enrollment.courseId, quizId);
    if (!quiz) throw new NotFoundError("Quiz", quizId);

    const questionsWithCorrect = await this.repo.getQuizQuestionsWithCorrect(quizId);
    if (questionsWithCorrect.length === 0) {
      return { scorePercent: 0, passed: false };
    }

    let correct = 0;
    for (const q of questionsWithCorrect) {
      const userAnswer = (answers[q.id] ?? "").trim();
      let correctText: string;
      const options = JSON.parse(q.optionsJson || "[]") as string[];
      const idx = parseInt(q.correctAnswer, 10);
      if (!Number.isNaN(idx) && idx >= 0 && idx < options.length) {
        correctText = options[idx];
      } else {
        correctText = q.correctAnswer;
      }
      if (userAnswer === correctText) correct++;
    }
    const scorePercent = Math.round((correct / questionsWithCorrect.length) * 100);
    const passed = scorePercent >= quiz.passingScore;

    const id = createId();
    await this.repo.createQuizAttempt({
      id,
      enrollmentId,
      quizId,
      scorePercent,
      passed,
      answersJson: JSON.stringify(answers),
    });

    let courseJustCompleted = false;
    if (passed) {
      const [completedIds, completedQuizIds, totalLessons, totalQuizzes, existingCompletion] = await Promise.all([
        this.repo.getCompletedLessonIds(enrollmentId),
        this.repo.getCompletedQuizIds(enrollmentId),
        this.repo.countLessonsForCourse(enrollment.courseId),
        this.repo.countQuizzesForCourse(enrollment.courseId),
        this.repo.getCompletion(enrollmentId),
      ]);
      const totalItems = totalLessons + totalQuizzes;
      if (totalItems > 0 && completedIds.size >= totalLessons && completedQuizIds.size >= totalQuizzes && !existingCompletion) {
        await this.repo.createCompletion(createId(), enrollmentId, userId, enrollment.courseId);
        courseJustCompleted = true;
      }
    }

    return {
      scorePercent,
      passed,
      ...(courseJustCompleted && { courseJustCompleted: true, enrollmentId, courseId: enrollment.courseId }),
    };
  }

  async markLessonComplete(enrollmentId: string, userId: string, lessonId: string, positionSeconds: number) {
    const enrollment = await this.repo.getEnrollmentWithProgress(enrollmentId, userId);
    if (!enrollment) throw new NotFoundError("Enrollment", enrollmentId);

    const alreadyCompleted = await this.repo.isLessonCompleted(enrollmentId, lessonId);
    if (!alreadyCompleted) {
      const id = createId();
      await this.repo.markLessonComplete(enrollmentId, lessonId, id);
    }

    await this.repo.updateLastLesson(enrollmentId, userId, lessonId, positionSeconds);

    const [totalLessons, totalQuizzes, completedIds, completedQuizIds] = await Promise.all([
      this.repo.countLessonsForCourse(enrollment.courseId),
      this.repo.countQuizzesForCourse(enrollment.courseId),
      this.repo.getCompletedLessonIds(enrollmentId),
      this.repo.getCompletedQuizIds(enrollmentId),
    ]);
    const newLessonCount = alreadyCompleted ? completedIds.size : completedIds.size + 1;
    const totalItems = totalLessons + totalQuizzes;

    let courseJustCompleted = false;
    if (totalItems > 0 && newLessonCount >= totalLessons && completedQuizIds.size >= totalQuizzes) {
      const existing = await this.repo.getCompletion(enrollmentId);
      if (!existing) {
        await this.repo.createCompletion(
          createId(),
          enrollmentId,
          userId,
          enrollment.courseId
        );
        courseJustCompleted = true;
      }
    }

    return {
      completed: true,
      ...(courseJustCompleted && { courseJustCompleted: true, enrollmentId, courseId: enrollment.courseId }),
    };
  }

  async updateLastViewed(enrollmentId: string, userId: string, lessonId: string, positionSeconds: number) {
    const enrollment = await this.repo.getEnrollmentWithProgress(enrollmentId, userId);
    if (!enrollment) throw new NotFoundError("Enrollment", enrollmentId);

    await this.repo.updateLastLesson(enrollmentId, userId, lessonId, positionSeconds);
    return { ok: true };
  }
}
