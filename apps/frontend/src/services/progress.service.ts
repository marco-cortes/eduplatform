import { api } from "./api";
import type { CoursePlayerData, QuizWithQuestions } from "@/types/progress";

export const progressService = {
  async getPlayerData(enrollmentId: string): Promise<CoursePlayerData> {
    const res = await api.get<{ success: boolean; data: CoursePlayerData }>(
      `/progress/enrollments/${enrollmentId}/player`
    );
    return res.data!;
  },

  async getQuizWithQuestions(enrollmentId: string, quizId: string): Promise<QuizWithQuestions> {
    const res = await api.get<{ success: boolean; data: QuizWithQuestions }>(
      `/progress/enrollments/${enrollmentId}/quizzes/${quizId}`
    );
    return res.data!;
  },

  async submitQuizAttempt(
    enrollmentId: string,
    quizId: string,
    answers: Record<string, string>
  ): Promise<{ scorePercent: number; passed: boolean }> {
    const res = await api.post<{ success: boolean; data: { scorePercent: number; passed: boolean } }>(
      `/progress/enrollments/${enrollmentId}/quizzes/${quizId}/submit`,
      { answers }
    );
    return res.data!;
  },

  async markLessonComplete(
    enrollmentId: string,
    lessonId: string,
    positionSeconds = 0
  ): Promise<void> {
    await api.post(
      `/progress/enrollments/${enrollmentId}/lessons/${lessonId}/complete`,
      { positionSeconds }
    );
  },

  async updateLastLesson(
    enrollmentId: string,
    lessonId: string,
    positionSeconds = 0
  ): Promise<void> {
    await api.patch(`/progress/enrollments/${enrollmentId}/last-lesson`, {
      lessonId,
      positionSeconds,
    });
  },
};
