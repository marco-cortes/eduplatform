import { api } from "./api";

export type ApiResponse<T> = {
  success: boolean;
  data: T;
};

export type CourseStatus =
  | "draft"
  | "pending_review"
  | "approved"
  | "rejected"
  | "published"
  | "unpublished";

export type CourseLevel = "beginner" | "intermediate" | "advanced";

export type Course = {
  id: string;
  instructorId: string;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  price: number;
  language: string;
  level: CourseLevel;
  requirements: string | null;
  learningObjectives: string | null;
  targetAudience: string | null;
  categoryId: string | null;
  subcategoryId: string | null;
  tags: string[];
  status: CourseStatus;
  rejectionReason: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CourseSection = {
  id: string;
  courseId: string;
  title: string;
  sortOrder: number;
  createdAt: string;
};

export type CourseLesson = {
  id: string;
  sectionId: string;
  title: string;
  description: string | null;
  videoUrl: string | null;
  durationSeconds: number;
  isPreviewFree: boolean;
  sortOrder: number;
  createdAt: string;
};

export type LessonResource = {
  id: string;
  lessonId: string;
  fileUrl: string;
  fileName: string;
  sortOrder: number;
};

export type CourseQuiz = {
  id: string;
  sectionId: string;
  title: string;
  sortOrder: number;
  passingScore: number;
};

export type QuizQuestion = {
  id: string;
  questionText: string;
  questionType: "multiple_choice" | "true_false";
  optionsJson: string;
  correctAnswer: string;
  sortOrder: number;
};

export type CourseQuizWithQuestions = CourseQuiz & { questions?: QuizQuestion[] };

export type CourseStructureItem = {
  section: CourseSection;
  lessons: (CourseLesson & { resources?: LessonResource[] })[];
  quizzes?: CourseQuizWithQuestions[];
};

export type CourseWithStructure = Course & {
  structure: CourseStructureItem[];
  categories: { id: string; name: string; slug: string }[];
  subcategories: { id: string; categoryId: string; name: string; slug: string }[];
  lastApprovedVersion?: {
    title: string;
    description: string;
    structure: CourseStructureItem[];
    approvedAt: string;
  };
  hasUnapprovedEdits?: boolean;
};

export type Category = { id: string; name: string; slug: string };
export type Subcategory = { id: string; categoryId: string; name: string; slug: string };

export const courseService = {
  async listMyCourses() {
    const res = await api.get<ApiResponse<{ courses: Course[] }>>("/courses/my-courses");
    return res.data?.courses ?? [];
  },

  async getCourse(courseId: string) {
    const res = await api.get<ApiResponse<CourseWithStructure>>(`/courses/${courseId}`);
    return res.data;
  },

  async createCourse(data: {
    title: string;
    description: string;
    thumbnailUrl?: string | null;
    price?: number;
    language?: string;
    level?: CourseLevel;
    requirements?: string | null;
    learningObjectives?: string | null;
    targetAudience?: string | null;
    categoryId?: string | null;
    subcategoryId?: string | null;
    tags?: string[];
  }) {
    const res = await api.post<ApiResponse<Course>>("/courses", data);
    return res.data;
  },

  async updateCourse(
    courseId: string,
    data: Partial<{
      title: string;
      description: string;
      thumbnailUrl: string | null;
      price: number;
      language: string;
      level: CourseLevel;
      requirements: string | null;
      learningObjectives: string | null;
      targetAudience: string | null;
      categoryId: string | null;
      subcategoryId: string | null;
      tags: string[];
    }>
  ) {
    await api.patch(`/courses/${courseId}`, data);
  },

  async submitForReview(courseId: string) {
    await api.post(`/courses/${courseId}/submit`);
  },

  async publish(courseId: string) {
    await api.post(`/courses/${courseId}/publish`);
  },

  async unpublish(courseId: string) {
    await api.post(`/courses/${courseId}/unpublish`);
  },

  async addSection(courseId: string, title: string, sortOrder?: number) {
    const res = await api.post<ApiResponse<CourseSection>>(`/courses/${courseId}/sections`, {
      title,
      sortOrder,
    });
    return res.data;
  },

  async updateSection(
    courseId: string,
    sectionId: string,
    data: { title?: string; sortOrder?: number }
  ) {
    await api.patch(`/courses/${courseId}/sections/${sectionId}`, data);
  },

  async reorderSections(courseId: string, ids: string[]) {
    await api.post(`/courses/${courseId}/sections/reorder`, { ids });
  },

  async deleteSection(courseId: string, sectionId: string) {
    await api.delete(`/courses/${courseId}/sections/${sectionId}`);
  },

  async addLesson(
    courseId: string,
    sectionId: string,
    data: {
      title: string;
      description?: string | null;
      videoUrl?: string | null;
      durationSeconds?: number;
      isPreviewFree?: boolean;
      sortOrder?: number;
    }
  ) {
    const res = await api.post<ApiResponse<CourseLesson>>(
      `/courses/${courseId}/sections/${sectionId}/lessons`,
      data
    );
    return res.data;
  },

  async updateLesson(
    courseId: string,
    sectionId: string,
    lessonId: string,
    data: Partial<{
      title: string;
      description: string | null;
      videoUrl: string | null;
      durationSeconds: number;
      isPreviewFree: boolean;
      sortOrder: number;
    }>
  ) {
    await api.patch(
      `/courses/${courseId}/sections/${sectionId}/lessons/${lessonId}`,
      data
    );
  },

  async reorderLessons(courseId: string, sectionId: string, ids: string[]) {
    await api.post(`/courses/${courseId}/sections/${sectionId}/lessons/reorder`, {
      ids,
    });
  },

  async deleteLesson(courseId: string, sectionId: string, lessonId: string) {
    await api.delete(
      `/courses/${courseId}/sections/${sectionId}/lessons/${lessonId}`
    );
  },

  async addQuiz(
    courseId: string,
    sectionId: string,
    data: { title: string; sortOrder?: number; passingScore?: number }
  ) {
    const res = await api.post<ApiResponse<CourseQuiz>>(
      `/courses/${courseId}/sections/${sectionId}/quizzes`,
      data
    );
    return res.data;
  },

  async updateQuiz(
    courseId: string,
    sectionId: string,
    quizId: string,
    data: { title?: string; passingScore?: number }
  ) {
    await api.patch(
      `/courses/${courseId}/sections/${sectionId}/quizzes/${quizId}`,
      data
    );
  },

  async deleteQuiz(courseId: string, sectionId: string, quizId: string) {
    await api.delete(
      `/courses/${courseId}/sections/${sectionId}/quizzes/${quizId}`
    );
  },

  async addQuizQuestion(
    courseId: string,
    sectionId: string,
    quizId: string,
    data: {
      questionText: string;
      questionType: "multiple_choice" | "true_false";
      options: string[];
      correctAnswer: string;
    }
  ) {
    const res = await api.post<ApiResponse<QuizQuestion>>(
      `/courses/${courseId}/sections/${sectionId}/quizzes/${quizId}/questions`,
      data
    );
    return res.data;
  },

  async deleteQuizQuestion(
    courseId: string,
    sectionId: string,
    quizId: string,
    questionId: string
  ) {
    await api.delete(
      `/courses/${courseId}/sections/${sectionId}/quizzes/${quizId}/questions/${questionId}`
    );
  },

  async addResource(
    courseId: string,
    sectionId: string,
    lessonId: string,
    data: { fileUrl: string; fileName: string; sortOrder?: number }
  ) {
    const res = await api.post<ApiResponse<LessonResource>>(
      `/courses/${courseId}/sections/${sectionId}/lessons/${lessonId}/resources`,
      data
    );
    return res.data;
  },

  async deleteResource(
    courseId: string,
    sectionId: string,
    lessonId: string,
    resourceId: string
  ) {
    await api.delete(
      `/courses/${courseId}/sections/${sectionId}/lessons/${lessonId}/resources/${resourceId}`
    );
  },

  async listCategories() {
    const res = await api.get<ApiResponse<{ categories: Category[] }>>(
      "/courses/categories"
    );
    return res.data.categories;
  },

  async listSubcategories(categoryId: string) {
    const res = await api.get<ApiResponse<{ subcategories: Subcategory[] }>>(
      `/courses/categories/${categoryId}/subcategories`
    );
    return res.data.subcategories;
  },
};
