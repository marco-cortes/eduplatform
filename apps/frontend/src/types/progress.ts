export type LessonResource = {
  id: string;
  fileUrl: string;
  fileName: string;
  sortOrder: number;
};

export type LessonWithProgress = {
  id: string;
  sectionId: string;
  title: string;
  description: string | null;
  videoUrl: string | null;
  durationSeconds: number;
  isPreviewFree: boolean;
  sortOrder: number;
  completed: boolean;
  resources?: LessonResource[];
};

export type QuizInStructure = {
  id: string;
  sectionId: string;
  title: string;
  sortOrder: number;
  passingScore: number;
  completed?: boolean;
};

export type QuizQuestionForStudent = {
  id: string;
  questionText: string;
  questionType: string;
  options: string[];
};

export type QuizWithQuestions = QuizInStructure & {
  questions: QuizQuestionForStudent[];
};

export type SectionWithLessons = {
  section: { id: string; title: string; sortOrder: number };
  lessons: LessonWithProgress[];
  quizzes?: QuizInStructure[];
};

export type CoursePlayerData = {
  enrollmentId: string;
  courseId: string;
  structure: SectionWithLessons[];
  lastLessonId: string | null;
  lastPositionSeconds: number;
  completedCount: number;
  totalLessons: number;
  totalQuizzes?: number;
  percent: number;
  isCompleted: boolean;
  enrolledAt?: string;
  amountPaid?: number;
  status?: string;
};
