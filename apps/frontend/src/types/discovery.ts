export type CourseLevel = "beginner" | "intermediate" | "advanced";

export type DiscoverSort =
  | "recent"
  | "popular"
  | "rating"
  | "price_asc"
  | "price_desc";

export type DiscoverFilters = {
  q?: string;
  category?: string;
  subcategory?: string;
  price?: "free" | "paid" | "all";
  level?: CourseLevel;
  language?: string;
  rating?: number;
  durationMin?: number;
  durationMax?: number;
  sort?: DiscoverSort;
  page?: number;
  limit?: number;
};

export type DiscoverCourseCard = {
  id: string;
  instructorId: string;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  price: number;
  language: string;
  level: CourseLevel;
  categoryId: string | null;
  subcategoryId: string | null;
  categoryName: string | null;
  subcategoryName: string | null;
  publishedAt: string | null;
  instructorName: string | null;
  durationSeconds: number;
  rating: number | null;
  studentsCount: number;
};

export type AutocompleteSuggestion = {
  id: string;
  title: string;
};

export type CourseDetailForStudent = {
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
  publishedAt: string | null;
  instructorName: string | null;
  structure: Array<{
    section: { id: string; title: string };
    lessons: Array<{
      id: string;
      title: string;
      durationSeconds?: number;
      isPreviewFree?: boolean;
    }>;
    quizzes?: Array<{ id: string; title: string; passingScore: number }>;
  }>;
};

export type InstructorPublicProfile = {
  id: string;
  displayName: string | null;
  headline: string | null;
  bio: string | null;
  avatarUrl: string | null;
  websiteUrl: string | null;
  expertise?: string | null;
  experienceYears?: number | null;
  languagesSpoken?: string | null;
  phone?: string | null;
  averageRating: number;
  totalRatings: number;
  courses: Array<{
    id: string;
    title: string;
    description: string;
    thumbnailUrl: string | null;
    price: number;
    language: string;
    level: CourseLevel;
    durationSeconds: number;
    rating: number | null;
    studentsCount: number;
  }>;
};

export type PaginatedMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type PublicBanner = {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string | null;
  linkUrl: string | null;
  linkText: string | null;
  position: number;
};
